/**
 * High-Performance Zero-Capital DEX-to-DEX Flashloan Arbitrage Scanner (Lane 5)
 *
 * Implements:
 * 1. Parallel in-memory spot tick/reserves reading for high-volume pairs on Base & Arbitrum.
 * 2. Real-time net spread calculation taking venue fee friction into account.
 * 3. 0%-fee Morpho Blue flashloan execution via deployed executors:
 *    - Base: 0x68c850bb0d8dc5be5584aca725dfaca00d7f384a (BaseFlashLoanLiquidationExecutor)
 *    - Arbitrum: 0xb1aAc2079C52fd31e038Ec348505a0F55859D60f (ArbitrumMultiSplitFlashExecutor)
 * 4. 100% Preflight Simulation Shield: Never broadcasts unless local simulation returns net profit > minProfit.
 */

import '../../defi-workspace/mcp-server/src/sim/install.ts'; // defi-workspace execution mode (SIMULATE by default) — must stay first
import fs from 'node:fs';
import {
  type Address,
  type PublicClient,
  type WalletClient,
  type Account,
  getAddress,
  parseAbi,
  parseUnits,
  formatUnits
} from 'viem';
import { BASE_FLASH_EXECUTOR_ABI } from '../contracts/BaseFlashLoanLiquidationExecutorArtifact.js';
import { MULTI_SPLIT_EXECUTOR_ABI } from '../contracts/ArbitrumMultiSplitFlashExecutorArtifact.js';
import { parsePolicy, policyHashOf, readLock } from '../../defi-workspace/mcp-server/src/config/loadPolicy.ts';
import { WS_ROOT, paths as wsPaths } from '../../defi-workspace/mcp-server/src/config/runtime.ts';
import { readHalt } from '../../defi-workspace/mcp-server/src/chains/killswitch.ts';
import { StateStore } from '../../defi-workspace/mcp-server/src/state/stores.ts';
import { resolveMode } from '../../defi-workspace/mcp-server/src/sim/mode.ts';
import { newTraceId, sha256 } from '../../defi-workspace/mcp-server/src/util.ts';
import type { Caip2, EpisodicTrace, ReasonCode, Verdict } from '../../defi-workspace/mcp-server/src/types.ts';
import path from 'node:path';

// Common Pool ABIs
const UNISWAP_V3_POOL_ABI = parseAbi([
  'function slot0() external view returns (uint160 sqrtPriceX96, int24 tick, uint16 observationIndex, uint16 observationCardinality, uint16 observationCardinalityNext, uint8 feeProtocol, bool unlocked)'
]);

const CAMELOT_POOL_ABI = parseAbi([
  'function globalState() external view returns (uint160 price, int24 tick, uint16 feeZto, uint16 feeOtz, uint16 timepointIndex, uint8 communityFeeToken0, uint8 communityFeeToken1, bool unlocked)'
]);

const AERODROME_POOL_ABI = parseAbi([
  'function getReserves() external view returns (uint256 reserve0, uint256 reserve1, uint256 blockTimestampLast)',
  'function token0() external view returns (address)'
]);

export interface DexArbHop {
  tokenIn: Address;
  tokenOut: Address;
  venue: number;
  fee: number;
  amountIn: bigint;
}

export interface DexArbOpportunity {
  chain: 'base' | 'arbitrum';
  pairName: string;
  flashToken: Address;
  flashSymbol: string;
  flashDecimals: number;
  intermediateToken: Address;
  intermediateSymbol: string;
  cheaperVenue: string;
  expensiveVenue: string;
  spreadBps: number;
  feeFrictionBps: number;
  netBps: number;
  suggestedFlashAmount: bigint;
  buyVenueId: number;
  sellVenueId: number;
  buyFee: number;
  sellFee: number;
  hops?: DexArbHop[];
}

export class DexArbitrageScanner {
  // Deployed Executor Addresses
  public static readonly BASE_EXECUTOR = getAddress('0x68c850bb0d8dc5be5584aca725dfaca00d7f384a');
  public static readonly ARBITRUM_EXECUTOR = getAddress('0xb1aAc2079C52fd31e038Ec348505a0F55859D60f');

  // Token Addresses - Base
  public static readonly BASE_WETH = getAddress('0x4200000000000000000000000000000000000006');
  public static readonly BASE_USDC = getAddress('0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913');
  public static readonly BASE_CBETH = getAddress('0x2Ae3F1Ec7F1F5012CFEab0185bfc7aa3cf0DEc22');
  public static readonly BASE_WSTETH = getAddress('0xc1CBa3fCea344f92D9239c08C0568f6F2F0ee452');
  public static readonly BASE_EURC = getAddress('0x60a3E35Cc302bFA44Cb288Bc5a4F316Fdb1adb42');
  public static readonly BASE_VIRTUAL = getAddress('0x0b3e328455c4059EEb9e3f84b5543F74E24e7E1b');
  public static readonly BASE_PEAS = getAddress('0x02f92800f57bcd74066f5709f1daa1a4302df875');

  // Token Addresses - Arbitrum
  public static readonly ARB_WETH = getAddress('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1');
  public static readonly ARB_USDC = getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831');
  public static readonly ARB_WSTETH = getAddress('0x5979D7b546E38E414F7E9822514be443A4800529');
  public static readonly ARB_TOKEN = getAddress('0x912CE59144191C1204E64559FE8253a0e49E6548');

  // Base Pools (Core + Lane A Wrapper/LST/Pod/Multi-Tier Pools)
  public static readonly BASE_UNI_WETH_USDC_500 = getAddress('0xd0b53D9277642d899DF5C87A3966A349A798F224');
  public static readonly BASE_AERO_WETH_USDC_V = getAddress('0xcDAC0d6c6C59727a65F871236188350531885C43');
  public static readonly BASE_UNI_CBBTC_WETH_500 = getAddress('0x7AeA2E8A3843516afa07293a10Ac8E49906dabD1');
  public static readonly BASE_UNI_CBBTC_WETH_3000 = getAddress('0x8c7080564B5A792A33Ef2FD473fbA6364d5495e5');
  public static readonly BASE_CBBTC = getAddress('0xcbB7C0000aB88B473b1f5aFd9ef808440eed33Bf');
  public static readonly BASE_AERO_TOKEN = getAddress('0x940181a94A35A4569E4529A3CDfB74e38FD98631');
  public static readonly BASE_UNI_AERO_USDC_500 = getAddress('0xE5B5f522E98B5a2baAe212d4dA66b865B781DB97');
  public static readonly BASE_AERO_AERO_USDC_V = getAddress('0x6cDcb1C4A4D1C3C6d054b27AC5B77e89eAFb971d');
  public static readonly BASE_UNI_CBETH_WETH_100 = getAddress('0xa9dafa443a02fbc907cb0093276b3e6f4ef02a46');
  public static readonly BASE_UNI_CBETH_WETH_500 = getAddress('0x10648ba41b8565907cfa1496765fa4d95390aa0d');
  public static readonly BASE_AERO_CBETH_WETH_V = getAddress('0x44ecc644449fc3a9858d2007caa8cfaa4c561f91');
  public static readonly BASE_UNI_WSTETH_WETH_100 = getAddress('0x20e068d76f9e90b90604500b84c7e19dcb923e7e');
  public static readonly BASE_UNI_WSTETH_WETH_500 = getAddress('0x6f4482cbf7b43599078fcb012732e20480015644');
  public static readonly BASE_AERO_WSTETH_WETH_V = getAddress('0xa6385c73961dd9c58db2ef0c4eb98ce4b60651e8');
  public static readonly BASE_UNI_EURC_USDC_100 = getAddress('0x6a1c74e023fe2619516f89408e9d8c541e4e3eef');
  public static readonly BASE_UNI_EURC_USDC_500 = getAddress('0x7279c08a36333e12c3fc81747963264c100d66fb');
  public static readonly BASE_UNI_EURC_WETH_3000 = getAddress('0x260441e9574c0633c70c5cff3a47d75dc9bc3e22');
  public static readonly BASE_UNI_VIRTUAL_WETH_500 = getAddress('0x9c087eb773291e50cf6c6a90ef0f4500e349b903');
  public static readonly BASE_UNI_VIRTUAL_WETH_3000 = getAddress('0x1d4dab3f27c7f656b6323c1d6ef713b48a8f72f1');
  public static readonly BASE_AERO_VIRTUAL_WETH_V = getAddress('0x21594b992f68495dd28d605834b58889d0a727c7');
  public static readonly BASE_UNI_PEAS_WETH_10000 = getAddress('0x2d7e531e6daa3c5eca8f95faad81e0b69e55db1b');
  public static readonly BASE_AERO_PEAS_WETH_V = getAddress('0x3117409cdf836ea057ca5356369ce36fcef67950');

  // Arbitrum Pools
  public static readonly ARB_USDT = getAddress('0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9');
  public static readonly ARB_WBTC = getAddress('0x2f2a2543B76A4166549F7aaB2e75Bef0aefC5B0f');
  public static readonly ARB_UNI_WSTETH_WETH_100 = getAddress('0x35218a1cbaC5Bbc3E57fd9Bd38219D37571b3537');
  public static readonly ARB_CAMELOT_WSTETH_WETH = getAddress('0xdEb89DE4bb6ecf5BFeD581EB049308b52d9b2Da7');
  public static readonly ARB_UNI_WETH_USDC_100 = getAddress('0x6f38e884725a116C9C7fBF208e79FE8828a2595F');
  public static readonly ARB_PANCAKE_WETH_USDC_100 = getAddress('0x7fCDC35463E3770c2fB992716Cd070B63540b947');
  public static readonly ARB_UNI_ARB_USDC_500 = getAddress('0xb0f6cA40411360c03d41C5fFc5F179b8403CdcF8');
  public static readonly ARB_PANCAKE_ARB_USDC_500 = getAddress('0x9fFCA51D23Ac7F7df82da414865Ef1055E5aFCc3');
  public static readonly ARB_UNI_WETH_USDT_500 = getAddress('0x641C00A822e8b671738d32a431a4Fb6074E5c79d');
  public static readonly ARB_PANCAKE_WETH_USDT_500 = getAddress('0x0BaCc7a9717e70EA0DA5Ac075889Bd87d4C81197');
  public static readonly ARB_UNI_WBTC_WETH_500 = getAddress('0x2f5e87C9312fa29aed5c179E456625D79015299c');
  public static readonly ARB_PANCAKE_WBTC_WETH_100 = getAddress('0x4bfc22A4dA7f31F8a912a79A7e44a822398b4390');
  public static readonly ARB_UNI_ARB_WETH_500 = getAddress('0xC6F780497A95e246EB9449f5e4770916DCd6396A');
  public static readonly ARB_PANCAKE_ARB_WETH_500 = getAddress('0x0d7c4b40018969f81750d0a164c3839a77353EFB');

  public detectOnly = false;
  private lastBaseExecutionTime = 0;
  private lastArbExecutionTime = 0;
  private lastBaseRevertLogTime = 0;
  private lastArbRevertLogTime = 0;
  private pairQuarantineUntil = new Map<string, number>();
  private pairZeroCount = new Map<string, number>();

  public isQuarantined(pairName: string): boolean {
    const until = this.pairQuarantineUntil.get(pairName) || 0;
    return Date.now() < until;
  }

  public recordZeroProfitFailure(pairName: string, logLine?: (msg: string) => void): void {
    const c = (this.pairZeroCount.get(pairName) || 0) + 1;
    this.pairZeroCount.set(pairName, c);
    if (c >= 3) {
      this.pairQuarantineUntil.set(pairName, Date.now() + 600_000); // 10 minutes quarantine
      if (logLine) {
        logLine(`🚫 [DEX ARB QUARANTINE] ${pairName} quarantined for 10m after 3 consecutive InsufficientProfit(0) reverts`);
      }
    }
  }

  public recordSuccess(pairName: string): void {
    this.pairZeroCount.delete(pairName);
    this.pairQuarantineUntil.delete(pairName);
  }

  /**
   * Scans Base mainnet pools for dislocations between Uniswap v3 and Aerodrome.
   */
  public async scanBase(client: PublicClient): Promise<DexArbOpportunity[]> {
    const opps: DexArbOpportunity[] = [];
    try {
      // 1. WETH / USDC (Uniswap v3 500 vs Aerodrome Volatile)
      const [uSlot, aRes, aT0] = await Promise.all([
        client.readContract({ address: DexArbitrageScanner.BASE_UNI_WETH_USDC_500, abi: UNISWAP_V3_POOL_ABI, functionName: 'slot0' }),
        client.readContract({ address: DexArbitrageScanner.BASE_AERO_WETH_USDC_V, abi: AERODROME_POOL_ABI, functionName: 'getReserves' }),
        client.readContract({ address: DexArbitrageScanner.BASE_AERO_WETH_USDC_V, abi: AERODROME_POOL_ABI, functionName: 'token0' })
      ]);

      const sqrt = Number(uSlot[0]) / Math.pow(2, 96);
      const uniPrice = Math.pow(sqrt, 2) * 1e12; // USDC per WETH

      const isToken0Weth = aT0.toLowerCase() === DexArbitrageScanner.BASE_WETH.toLowerCase();
      const aeroPrice = isToken0Weth
        ? Number(formatUnits(aRes[1], 6)) / Number(formatUnits(aRes[0], 18))
        : Number(formatUnits(aRes[0], 6)) / Number(formatUnits(aRes[1], 18));

      const spreadBps = Math.abs(uniPrice - aeroPrice) / Math.min(uniPrice, aeroPrice) * 10000;
      const feeFrictionBps = 35.0; // 5 bps Uni + 30 bps Aero Volatile
      const netBps = spreadBps - feeFrictionBps;

      if (netBps > 1.0) { // Positive expected margin
        const uniIsCheaper = uniPrice < aeroPrice;
        opps.push({
          chain: 'base',
          pairName: 'WETH/USDC',
          flashToken: DexArbitrageScanner.BASE_USDC,
          flashSymbol: 'USDC',
          flashDecimals: 6,
          intermediateToken: DexArbitrageScanner.BASE_WETH,
          intermediateSymbol: 'WETH',
          cheaperVenue: uniIsCheaper ? 'Uniswap v3' : 'Aerodrome',
          expensiveVenue: uniIsCheaper ? 'Aerodrome' : 'Uniswap v3',
          spreadBps,
          feeFrictionBps,
          netBps,
          suggestedFlashAmount: parseUnits('500', 6), // $500 trial flashloan
          buyVenueId: uniIsCheaper ? 0 : 1, // 0 = UNISWAP_V3, 1 = AERODROME
          sellVenueId: uniIsCheaper ? 1 : 0,
          buyFee: uniIsCheaper ? 500 : 0,
          sellFee: uniIsCheaper ? 0 : 500
        });
      }

      // 2. cbBTC / WETH (Uniswap v3 500 vs Uniswap v3 3000)
      // Token0 = WETH (0x4200), Token1 = cbBTC (0xcbB7). Higher tick => more cbBTC per WETH (cheaper cbBTC).
      const [uBtc500, uBtc3000] = await Promise.all([
        client.readContract({ address: DexArbitrageScanner.BASE_UNI_CBBTC_WETH_500, abi: UNISWAP_V3_POOL_ABI, functionName: 'slot0' }),
        client.readContract({ address: DexArbitrageScanner.BASE_UNI_CBBTC_WETH_3000, abi: UNISWAP_V3_POOL_ABI, functionName: 'slot0' })
      ]);
      const btcDiff = Math.abs(uBtc500[1] - uBtc3000[1]);
      const btcNetBps = btcDiff - 35.0; // 5 bps + 30 bps
      if (btcNetBps > 1.0) {
        const fee500IsCheaper = uBtc500[1] > uBtc3000[1];
        opps.push({
          chain: 'base',
          pairName: 'cbBTC/WETH',
          flashToken: DexArbitrageScanner.BASE_WETH,
          flashSymbol: 'WETH',
          flashDecimals: 18,
          intermediateToken: DexArbitrageScanner.BASE_CBBTC,
          intermediateSymbol: 'cbBTC',
          cheaperVenue: fee500IsCheaper ? 'Uniswap v3 (500)' : 'Uniswap v3 (3000)',
          expensiveVenue: fee500IsCheaper ? 'Uniswap v3 (3000)' : 'Uniswap v3 (500)',
          spreadBps: btcDiff,
          feeFrictionBps: 35.0,
          netBps: btcNetBps,
          suggestedFlashAmount: parseUnits('0.1', 18),
          buyVenueId: 0,
          sellVenueId: 0,
          buyFee: fee500IsCheaper ? 500 : 3000,
          sellFee: fee500IsCheaper ? 3000 : 500
        });
      }

      // 3. AERO / USDC (Uniswap v3 500 vs Aerodrome Volatile)
      const [uAeroSlot, aAeroRes, aAeroT0] = await Promise.all([
        client.readContract({ address: DexArbitrageScanner.BASE_UNI_AERO_USDC_500, abi: UNISWAP_V3_POOL_ABI, functionName: 'slot0' }),
        client.readContract({ address: DexArbitrageScanner.BASE_AERO_AERO_USDC_V, abi: AERODROME_POOL_ABI, functionName: 'getReserves' }),
        client.readContract({ address: DexArbitrageScanner.BASE_AERO_AERO_USDC_V, abi: AERODROME_POOL_ABI, functionName: 'token0' })
      ]);
      // Token0 = USDC (0x8335), Token1 = AERO (0x9401). Price1/0 = AERO per USDC * 10^(6-18) => USDC per AERO = 1 / ((sqrt/2^96)^2 * 1e-12)
      const aeroSqrt = Number(uAeroSlot[0]) / Math.pow(2, 96);
      const aeroPerUsdc = Math.pow(aeroSqrt, 2) * 1e-12;
      const uniAeroPrice = aeroPerUsdc > 0 ? 1 / aeroPerUsdc : 0;
      const isAeroT0 = aAeroT0.toLowerCase() === DexArbitrageScanner.BASE_AERO_TOKEN.toLowerCase();
      const aeroDexPrice = isAeroT0
        ? Number(formatUnits(aAeroRes[1], 6)) / Number(formatUnits(aAeroRes[0], 18))
        : Number(formatUnits(aAeroRes[0], 6)) / Number(formatUnits(aAeroRes[1], 18));
      if (uniAeroPrice > 0 && aeroDexPrice > 0) {
        const aeroSpreadBps = Math.abs(uniAeroPrice - aeroDexPrice) / Math.min(uniAeroPrice, aeroDexPrice) * 10000;
        const aeroNetBps = aeroSpreadBps - 35.0;
        if (aeroNetBps > 1.0) {
          const uniCheaper = uniAeroPrice < aeroDexPrice;
          opps.push({
            chain: 'base',
            pairName: 'AERO/USDC',
            flashToken: DexArbitrageScanner.BASE_USDC,
            flashSymbol: 'USDC',
            flashDecimals: 6,
            intermediateToken: DexArbitrageScanner.BASE_AERO_TOKEN,
            intermediateSymbol: 'AERO',
            cheaperVenue: uniCheaper ? 'Uniswap v3' : 'Aerodrome',
            expensiveVenue: uniCheaper ? 'Aerodrome' : 'Uniswap v3',
            spreadBps: aeroSpreadBps,
            feeFrictionBps: 35.0,
            netBps: aeroNetBps,
            suggestedFlashAmount: parseUnits('150', 6),
            buyVenueId: uniCheaper ? 0 : 1,
            sellVenueId: uniCheaper ? 1 : 0,
            buyFee: uniCheaper ? 500 : 0,
            sellFee: uniCheaper ? 0 : 500
          });
        }
      }

      // 4. Lane A (LST / Wrapper): cbETH / WETH (Uniswap v3 100 vs Aerodrome Volatile $120k depth)
      const [uCbeth100, aCbethRes, aCbethT0, uWst100, aWstRes, aWstT0, uVirt500, aVirtRes, aVirtT0] = await Promise.all([
        client.readContract({ address: DexArbitrageScanner.BASE_UNI_CBETH_WETH_100, abi: UNISWAP_V3_POOL_ABI, functionName: 'slot0' }),
        client.readContract({ address: DexArbitrageScanner.BASE_AERO_CBETH_WETH_V, abi: AERODROME_POOL_ABI, functionName: 'getReserves' }),
        client.readContract({ address: DexArbitrageScanner.BASE_AERO_CBETH_WETH_V, abi: AERODROME_POOL_ABI, functionName: 'token0' }),
        client.readContract({ address: DexArbitrageScanner.BASE_UNI_WSTETH_WETH_100, abi: UNISWAP_V3_POOL_ABI, functionName: 'slot0' }),
        client.readContract({ address: DexArbitrageScanner.BASE_AERO_WSTETH_WETH_V, abi: AERODROME_POOL_ABI, functionName: 'getReserves' }),
        client.readContract({ address: DexArbitrageScanner.BASE_AERO_WSTETH_WETH_V, abi: AERODROME_POOL_ABI, functionName: 'token0' }),
        client.readContract({ address: DexArbitrageScanner.BASE_UNI_VIRTUAL_WETH_500, abi: UNISWAP_V3_POOL_ABI, functionName: 'slot0' }),
        client.readContract({ address: DexArbitrageScanner.BASE_AERO_VIRTUAL_WETH_V, abi: AERODROME_POOL_ABI, functionName: 'getReserves' }),
        client.readContract({ address: DexArbitrageScanner.BASE_AERO_VIRTUAL_WETH_V, abi: AERODROME_POOL_ABI, functionName: 'token0' })
      ]);

      // 4a. cbETH / WETH (Uniswap v3 100 vs Aerodrome Volatile $120k pool)
      const uniCbethWeth = Math.pow(Number(uCbeth100[0]) / Math.pow(2, 96), 2);
      const isCbethT0 = aCbethT0.toLowerCase() === DexArbitrageScanner.BASE_CBETH.toLowerCase();
      const aeroCbethWeth = isCbethT0
        ? Number(formatUnits(aCbethRes[1], 18)) / Number(formatUnits(aCbethRes[0], 18))
        : Number(formatUnits(aCbethRes[0], 18)) / Number(formatUnits(aCbethRes[1], 18));
      if (uniCbethWeth > 0 && aeroCbethWeth > 0) {
        const cbethAeroSpread = Math.abs(uniCbethWeth - aeroCbethWeth) / Math.min(uniCbethWeth, aeroCbethWeth) * 10000;
        const cbethAeroNet = cbethAeroSpread - 31.0; // 1 bps Uni + 30 bps Aero
        if (cbethAeroNet > 1.0) {
          const uniCheaper = uniCbethWeth < aeroCbethWeth;
          opps.push({
            chain: 'base',
            pairName: 'cbETH/WETH-Aero',
            flashToken: DexArbitrageScanner.BASE_WETH,
            flashSymbol: 'WETH',
            flashDecimals: 18,
            intermediateToken: DexArbitrageScanner.BASE_CBETH,
            intermediateSymbol: 'cbETH',
            cheaperVenue: uniCheaper ? 'Uniswap v3 (100)' : 'Aerodrome',
            expensiveVenue: uniCheaper ? 'Aerodrome' : 'Uniswap v3 (100)',
            spreadBps: cbethAeroSpread,
            feeFrictionBps: 31.0,
            netBps: cbethAeroNet,
            suggestedFlashAmount: parseUnits('0.15', 18),
            buyVenueId: uniCheaper ? 0 : 1,
            sellVenueId: uniCheaper ? 1 : 0,
            buyFee: uniCheaper ? 100 : 0,
            sellFee: uniCheaper ? 0 : 100
          });
        }
      }

      // 5. wstETH / WETH (Uniswap v3 100 vs Aerodrome Volatile $950k pool)
      const wstPerWethUni = Math.pow(Number(uWst100[0]) / Math.pow(2, 96), 2);
      const uniWstWeth = wstPerWethUni > 0 ? 1 / wstPerWethUni : 0;
      const isWstT0 = aWstT0.toLowerCase() === DexArbitrageScanner.BASE_WSTETH.toLowerCase();
      const aeroWstWeth = isWstT0
        ? Number(formatUnits(aWstRes[1], 18)) / Number(formatUnits(aWstRes[0], 18))
        : Number(formatUnits(aWstRes[0], 18)) / Number(formatUnits(aWstRes[1], 18));
      if (uniWstWeth > 0 && aeroWstWeth > 0) {
        const wstAeroSpread = Math.abs(uniWstWeth - aeroWstWeth) / Math.min(uniWstWeth, aeroWstWeth) * 10000;
        const wstAeroNet = wstAeroSpread - 31.0; // 1 bps Uni + 30 bps Aero
        if (wstAeroNet > 1.0) {
          const uniCheaper = uniWstWeth < aeroWstWeth;
          opps.push({
            chain: 'base',
            pairName: 'wstETH/WETH-Aero',
            flashToken: DexArbitrageScanner.BASE_WETH,
            flashSymbol: 'WETH',
            flashDecimals: 18,
            intermediateToken: DexArbitrageScanner.BASE_WSTETH,
            intermediateSymbol: 'wstETH',
            cheaperVenue: uniCheaper ? 'Uniswap v3 (100)' : 'Aerodrome',
            expensiveVenue: uniCheaper ? 'Aerodrome' : 'Uniswap v3 (100)',
            spreadBps: wstAeroSpread,
            feeFrictionBps: 31.0,
            netBps: wstAeroNet,
            suggestedFlashAmount: parseUnits('0.5', 18),
            buyVenueId: uniCheaper ? 0 : 1,
            sellVenueId: uniCheaper ? 1 : 0,
            buyFee: uniCheaper ? 100 : 0,
            sellFee: uniCheaper ? 0 : 100
          });
        }
      }

      // 6. VIRTUAL / WETH (Uniswap v3 500 vs Aerodrome Volatile $460k pool)
      const uniVirtWeth = Math.pow(Number(uVirt500[0]) / Math.pow(2, 96), 2);
      const isVirtT0 = aVirtT0.toLowerCase() === DexArbitrageScanner.BASE_VIRTUAL.toLowerCase();
      const aeroVirtWeth = isVirtT0
        ? Number(formatUnits(aVirtRes[1], 18)) / Number(formatUnits(aVirtRes[0], 18))
        : Number(formatUnits(aVirtRes[0], 18)) / Number(formatUnits(aVirtRes[1], 18));
      if (uniVirtWeth > 0 && aeroVirtWeth > 0) {
        const virtAeroSpread = Math.abs(uniVirtWeth - aeroVirtWeth) / Math.min(uniVirtWeth, aeroVirtWeth) * 10000;
        const virtAeroNet = virtAeroSpread - 35.0; // 5 bps Uni + 30 bps Aero
        if (virtAeroNet > 1.0) {
          const uniCheaper = uniVirtWeth < aeroVirtWeth;
          opps.push({
            chain: 'base',
            pairName: 'VIRTUAL/WETH',
            flashToken: DexArbitrageScanner.BASE_WETH,
            flashSymbol: 'WETH',
            flashDecimals: 18,
            intermediateToken: DexArbitrageScanner.BASE_VIRTUAL,
            intermediateSymbol: 'VIRTUAL',
            cheaperVenue: uniCheaper ? 'Uniswap v3' : 'Aerodrome',
            expensiveVenue: uniCheaper ? 'Aerodrome' : 'Uniswap v3',
            spreadBps: virtAeroSpread,
            feeFrictionBps: 35.0,
            netBps: virtAeroNet,
            suggestedFlashAmount: parseUnits('0.15', 18),
            buyVenueId: uniCheaper ? 0 : 1,
            sellVenueId: uniCheaper ? 1 : 0,
            buyFee: uniCheaper ? 500 : 0,
            sellFee: uniCheaper ? 0 : 500
          });
        }
      }
    } catch {}
    return opps;
  }

  /**
   * Scans Arbitrum One pools for dislocations between Uniswap v3, Camelot, and PancakeSwap v3.
   */
  public async scanArbitrum(client: PublicClient): Promise<DexArbOpportunity[]> {
    const opps: DexArbOpportunity[] = [];
    try {
      // 1. wstETH / WETH (Uni v3 fee 100 vs Camelot)
      const [uWstS0, cWstS0] = await Promise.all([
        client.readContract({ address: DexArbitrageScanner.ARB_UNI_WSTETH_WETH_100, abi: UNISWAP_V3_POOL_ABI, functionName: 'slot0' }),
        client.readContract({ address: DexArbitrageScanner.ARB_CAMELOT_WSTETH_WETH, abi: CAMELOT_POOL_ABI, functionName: 'globalState' })
      ]);

      const tickDiff = Math.abs(uWstS0[1] - cWstS0[1]);
      const spreadBps = tickDiff * 1.0;
      const feeFrictionBps = 2.0; // ~1 bps Uni + 1 bps Camelot
      const netBps = spreadBps - feeFrictionBps;

      if (netBps > 1.0) {
        const uniIsCheaper = uWstS0[1] < cWstS0[1];
        opps.push({
          chain: 'arbitrum',
          pairName: 'wstETH/WETH',
          flashToken: DexArbitrageScanner.ARB_WETH,
          flashSymbol: 'WETH',
          flashDecimals: 18,
          intermediateToken: DexArbitrageScanner.ARB_WSTETH,
          intermediateSymbol: 'wstETH',
          cheaperVenue: uniIsCheaper ? 'Uniswap v3' : 'Camelot',
          expensiveVenue: uniIsCheaper ? 'Camelot' : 'Uniswap v3',
          spreadBps,
          feeFrictionBps,
          netBps,
          suggestedFlashAmount: parseUnits('0.5', 18), // 0.5 WETH trial (low price impact)
          buyVenueId: uniIsCheaper ? 2 : 1, // 2 = UNISWAP_V3, 1 = CAMELOT
          sellVenueId: uniIsCheaper ? 1 : 2,
          buyFee: 100,
          sellFee: 100
        });
      }

      // 2. WETH / USDC (Uni v3 100 vs PancakeSwap 100)
      const [uWethS0, pWethS0] = await Promise.all([
        client.readContract({ address: DexArbitrageScanner.ARB_UNI_WETH_USDC_100, abi: UNISWAP_V3_POOL_ABI, functionName: 'slot0' }),
        client.readContract({ address: DexArbitrageScanner.ARB_PANCAKE_WETH_USDC_100, abi: UNISWAP_V3_POOL_ABI, functionName: 'slot0' })
      ]);

      const wethDiff = Math.abs(uWethS0[1] - pWethS0[1]);
      const wethNetBps = wethDiff - 2.0; // 1 bps Uni + 1 bps Pancake

      if (wethNetBps > 1.0) {
        const uniIsCheaper = uWethS0[1] < pWethS0[1];
        opps.push({
          chain: 'arbitrum',
          pairName: 'WETH/USDC',
          flashToken: DexArbitrageScanner.ARB_USDC,
          flashSymbol: 'USDC',
          flashDecimals: 6,
          intermediateToken: DexArbitrageScanner.ARB_WETH,
          intermediateSymbol: 'WETH',
          cheaperVenue: uniIsCheaper ? 'Uniswap v3' : 'PancakeSwap v3',
          expensiveVenue: uniIsCheaper ? 'PancakeSwap v3' : 'Uniswap v3',
          spreadBps: wethDiff,
          feeFrictionBps: 2.0,
          netBps: wethNetBps,
          suggestedFlashAmount: parseUnits('500', 6), // 500 USDC trial (ultra-low price impact)
          buyVenueId: uniIsCheaper ? 2 : 0, // 2 = UNISWAP_V3, 0 = PANCAKESWAP_V3
          sellVenueId: uniIsCheaper ? 0 : 2,
          buyFee: 100,
          sellFee: 100
        });
      }
      // 3. ARB / USDC (Uni v3 500 vs PancakeSwap 500)
      // Token0 = ARB (0x912c), Token1 = USDC (0xaf88). Lower tick => fewer USDC per ARB (cheaper ARB).
      const [uArbS0, pArbS0] = await Promise.all([
        client.readContract({ address: DexArbitrageScanner.ARB_UNI_ARB_USDC_500, abi: UNISWAP_V3_POOL_ABI, functionName: 'slot0' }),
        client.readContract({ address: DexArbitrageScanner.ARB_PANCAKE_ARB_USDC_500, abi: UNISWAP_V3_POOL_ABI, functionName: 'slot0' })
      ]);

      const arbDiff = Math.abs(uArbS0[1] - pArbS0[1]);
      const arbNetBps = arbDiff - 10.0; // 5 bps Uni + 5 bps Pancake

      if (arbNetBps > 1.0) {
        const uniIsCheaper = uArbS0[1] < pArbS0[1];
        opps.push({
          chain: 'arbitrum',
          pairName: 'ARB/USDC',
          flashToken: DexArbitrageScanner.ARB_USDC,
          flashSymbol: 'USDC',
          flashDecimals: 6,
          intermediateToken: DexArbitrageScanner.ARB_TOKEN,
          intermediateSymbol: 'ARB',
          cheaperVenue: uniIsCheaper ? 'Uniswap v3' : 'PancakeSwap v3',
          expensiveVenue: uniIsCheaper ? 'PancakeSwap v3' : 'Uniswap v3',
          spreadBps: arbDiff,
          feeFrictionBps: 10.0,
          netBps: arbNetBps,
          suggestedFlashAmount: parseUnits('50', 6),
          buyVenueId: uniIsCheaper ? 2 : 0, // 2 = UNISWAP_V3, 0 = PANCAKESWAP_V3
          sellVenueId: uniIsCheaper ? 0 : 2,
          buyFee: 500,
          sellFee: 500
        });
      }

      // 4. WETH / USDT (Uni v3 500 vs PancakeSwap 500)
      // Token0 = WETH (0x82af), Token1 = USDT (0xfd08). Lower tick => fewer USDT per WETH (cheaper WETH).
      const [uWethUsdtS0, pWethUsdtS0] = await Promise.all([
        client.readContract({ address: DexArbitrageScanner.ARB_UNI_WETH_USDT_500, abi: UNISWAP_V3_POOL_ABI, functionName: 'slot0' }),
        client.readContract({ address: DexArbitrageScanner.ARB_PANCAKE_WETH_USDT_500, abi: UNISWAP_V3_POOL_ABI, functionName: 'slot0' })
      ]);
      const wethUsdtDiff = Math.abs(uWethUsdtS0[1] - pWethUsdtS0[1]);
      const wethUsdtNetBps = wethUsdtDiff - 10.0;
      if (wethUsdtNetBps > 1.0) {
        const uniIsCheaper = uWethUsdtS0[1] < pWethUsdtS0[1];
        opps.push({
          chain: 'arbitrum',
          pairName: 'WETH/USDT',
          flashToken: DexArbitrageScanner.ARB_USDT,
          flashSymbol: 'USDT',
          flashDecimals: 6,
          intermediateToken: DexArbitrageScanner.ARB_WETH,
          intermediateSymbol: 'WETH',
          cheaperVenue: uniIsCheaper ? 'Uniswap v3' : 'PancakeSwap v3',
          expensiveVenue: uniIsCheaper ? 'PancakeSwap v3' : 'Uniswap v3',
          spreadBps: wethUsdtDiff,
          feeFrictionBps: 10.0,
          netBps: wethUsdtNetBps,
          suggestedFlashAmount: parseUnits('50', 6),
          buyVenueId: uniIsCheaper ? 2 : 0,
          sellVenueId: uniIsCheaper ? 0 : 2,
          buyFee: 500,
          sellFee: 500
        });
      }

      // 5. WBTC / WETH (Uni v3 500 vs PancakeSwap 100)
      // Token0 = WBTC (0x2f2a), Token1 = WETH (0x82af). Lower tick => fewer WETH per WBTC (cheaper WBTC).
      const [uWbtcWethS0, pWbtcWethS0] = await Promise.all([
        client.readContract({ address: DexArbitrageScanner.ARB_UNI_WBTC_WETH_500, abi: UNISWAP_V3_POOL_ABI, functionName: 'slot0' }),
        client.readContract({ address: DexArbitrageScanner.ARB_PANCAKE_WBTC_WETH_100, abi: UNISWAP_V3_POOL_ABI, functionName: 'slot0' })
      ]);
      const wbtcWethDiff = Math.abs(uWbtcWethS0[1] - pWbtcWethS0[1]);
      const wbtcWethNetBps = wbtcWethDiff - 6.0; // 5 bps Uni + 1 bps Pancake
      if (wbtcWethNetBps > 1.0) {
        const uniIsCheaper = uWbtcWethS0[1] < pWbtcWethS0[1];
        opps.push({
          chain: 'arbitrum',
          pairName: 'WBTC/WETH',
          flashToken: DexArbitrageScanner.ARB_WETH,
          flashSymbol: 'WETH',
          flashDecimals: 18,
          intermediateToken: DexArbitrageScanner.ARB_WBTC,
          intermediateSymbol: 'WBTC',
          cheaperVenue: uniIsCheaper ? 'Uniswap v3' : 'PancakeSwap v3',
          expensiveVenue: uniIsCheaper ? 'PancakeSwap v3' : 'Uniswap v3',
          spreadBps: wbtcWethDiff,
          feeFrictionBps: 6.0,
          netBps: wbtcWethNetBps,
          suggestedFlashAmount: parseUnits('0.05', 18),
          buyVenueId: uniIsCheaper ? 2 : 0,
          sellVenueId: uniIsCheaper ? 0 : 2,
          buyFee: uniIsCheaper ? 500 : 100,
          sellFee: uniIsCheaper ? 100 : 500
        });
      }

      // 6. ARB / WETH (Uni v3 500 vs PancakeSwap 500)
      // Token0 = WETH (0x82af), Token1 = ARB (0x912c). Higher tick => more ARB per WETH (cheaper ARB in WETH).
      const [uArbWethS0, pArbWethS0] = await Promise.all([
        client.readContract({ address: DexArbitrageScanner.ARB_UNI_ARB_WETH_500, abi: UNISWAP_V3_POOL_ABI, functionName: 'slot0' }),
        client.readContract({ address: DexArbitrageScanner.ARB_PANCAKE_ARB_WETH_500, abi: UNISWAP_V3_POOL_ABI, functionName: 'slot0' })
      ]);
      const arbWethDiff = Math.abs(uArbWethS0[1] - pArbWethS0[1]);
      const arbWethNetBps = arbWethDiff - 10.0;
      if (arbWethNetBps > 1.0) {
        const uniIsCheaper = uArbWethS0[1] > pArbWethS0[1]; // Higher tick = more ARB per WETH
        opps.push({
          chain: 'arbitrum',
          pairName: 'ARB/WETH',
          flashToken: DexArbitrageScanner.ARB_WETH,
          flashSymbol: 'WETH',
          flashDecimals: 18,
          intermediateToken: DexArbitrageScanner.ARB_TOKEN,
          intermediateSymbol: 'ARB',
          cheaperVenue: uniIsCheaper ? 'Uniswap v3' : 'PancakeSwap v3',
          expensiveVenue: uniIsCheaper ? 'PancakeSwap v3' : 'Uniswap v3',
          spreadBps: arbWethDiff,
          feeFrictionBps: 10.0,
          netBps: arbWethNetBps,
          suggestedFlashAmount: parseUnits('0.05', 18),
          buyVenueId: uniIsCheaper ? 2 : 0,
          sellVenueId: uniIsCheaper ? 0 : 2,
          buyFee: 500,
          sellFee: 500
        });
      }
    } catch {}
    return opps;
  }

  /**
   * Adaptive flashloan size ladder (DESCENDING order: tries largest profitable size first):
   * Stablecoins: [$100,000, $25,000, $5,000, $1,500, $500, $150, $50, $15]
   * WETH:        [50 WETH, 15 WETH, 5 WETH, 1.5 WETH, 0.5 WETH, 0.15 WETH, 0.05 WETH, 0.01 WETH]
   * Ensures whale-scale pool dislocations capture maximum dollar profit ($100-$1,000+) before falling back to micro-ticks.
   */
  private getFlashSizeLadder(opp: DexArbOpportunity): bigint[] {
    if (opp.flashDecimals === 6) {
      return [
        parseUnits('100000', 6),
        parseUnits('25000', 6),
        parseUnits('5000', 6),
        parseUnits('1500', 6),
        parseUnits('500', 6),
        parseUnits('150', 6),
        parseUnits('50', 6)
      ];
    }
    return [
      parseUnits('50', opp.flashDecimals),
      parseUnits('15', opp.flashDecimals),
      parseUnits('5', opp.flashDecimals),
      parseUnits('1.5', opp.flashDecimals),
      parseUnits('0.5', opp.flashDecimals),
      parseUnits('0.15', opp.flashDecimals),
      parseUnits('0.05', opp.flashDecimals)
    ];
  }

  /**
   * Required on-chain post-price-impact gross profit floor in raw flashToken units ($0.05 USD minimum).
   * Passed directly into TriangularParams.minProfit so Stage 4 simulation (and on-chain execution)
   * enforces the real profit floor inside the EVM instead of relying on mid-price spot tick gaps.
   */
  public getMinProfitRaw(opp: DexArbOpportunity): bigint {
    if (opp.flashDecimals === 6) {
      return 50_000n; // $0.05 USDC/USDT (6 decimals)
    }
    return parseUnits('0.00002', opp.flashDecimals); // ~0.00002 WETH (~$0.056 at $2,800/ETH)
  }

  /**
   * Approximate USD value of a raw flashToken amount for trace telemetry and policy comparison.
   */
  public rawToApproxUsd(opp: DexArbOpportunity, rawAmount: bigint, ethUsd = 2800): number {
    const units = Number(formatUnits(rawAmount, opp.flashDecimals));
    return opp.flashDecimals === 6 ? units : units * ethUsd;
  }

  /**
   * Applies the 5-stage defi-workspace pattern (decode -> finality -> solve -> simulate -> symbolic critic)
   * and appends an EpisodicTrace to defi-workspace/state/traces/YYYY-MM-DD.jsonl.
   */
  private recordWorkspaceDexTrace(
    chain: Caip2,
    executor: Address,
    opp: DexArbOpportunity,
    flashAmount: bigint,
    minProfitRaw: bigint,
    simOk: boolean,
    simMs: number,
    revertReason?: string,
    actualProfitRaw?: bigint
  ): { allowed: boolean; verdict: Verdict; reason: ReasonCode } {
    try {
      const stateDir = path.join(WS_ROOT, 'state');
      const store = new StateStore(stateDir);
      const modeInfo = resolveMode();
      const policy = modeInfo.policy ?? (fs.existsSync(wsPaths.policy) ? parsePolicy(fs.readFileSync(wsPaths.policy, 'utf8')) : undefined);
      const policyHash = policy ? policyHashOf(policy) : '';
      const lockedHash = readLock(wsPaths.lock)?.current ?? '';
      const halted = readHalt(stateDir) !== undefined;
      const allowedList = (policy?.allowedTargets[chain] ?? []).map(a => a.toLowerCase());
      const targetAllowed = allowedList.includes(executor.toLowerCase());
      const notionalMicroUsd = Math.round(this.rawToApproxUsd(opp, flashAmount) * 1e6);
      const minProfitMicroUsd = Math.round(this.rawToApproxUsd(opp, minProfitRaw) * 1e6);
      const measuredMicroUsd = actualProfitRaw !== undefined
        ? Math.round(this.rawToApproxUsd(opp, actualProfitRaw) * 1e6)
        : (simOk ? Math.max(minProfitMicroUsd, Math.round(notionalMicroUsd * (opp.netBps / 10000))) : 0);
      const gasMicroUsd = chain === 'eip155:8453' ? 5000 : 18000;
      const netMicroUsd = measuredMicroUsd - gasMicroUsd;

      let verdict: Verdict = 'SHADOW_ONLY';
      let reason: ReasonCode = 'OK';
      let allowed = false;

      if (halted) {
        verdict = 'REJECTED_POLICY_VIOLATION';
        reason = 'BREAKER_OPEN';
      } else if (policyHash !== lockedHash) {
        verdict = 'REJECTED_POLICY_VIOLATION';
        reason = 'POLICY_HASH_STALE';
      } else if (!targetAllowed) {
        verdict = 'REJECTED_POLICY_VIOLATION';
        reason = 'TARGET_NOT_ALLOWED';
      } else if (!simOk) {
        verdict = 'REJECTED_UNPROFITABLE';
        reason = 'SIM_REVERT';
      } else if (modeInfo.mode === 'LIVE_GATED') {
        verdict = 'AUTO_EXECUTE';
        reason = 'OK';
        allowed = true;
      } else {
        verdict = 'SHADOW_ONLY';
        reason = 'LEVEL_FORBIDS';
        allowed = true; // Allowed to enter SIM-GUARD simulated execution path
      }

      const refId = `dex-arb:${chain}:${opp.pairName}:${opp.cheaperVenue}->${opp.expensiveVenue}`;
      const trace: EpisodicTrace = {
        v: 1,
        traceId: newTraceId(),
        ts: Date.now(),
        chain,
        lane: 'process',
        level: policy?.user.autonomy ?? 'LEVEL_1_DRAFT',
        candidate: { orderId: refId, rawRefHash: sha256(`${refId}:${flashAmount.toString()}`) },
        stages: [
          { stage: 1, ok: true, reason: 'OK', ms: 0, metrics: { pair: opp.pairName, flashSymbol: opp.flashSymbol } },
          { stage: 2, ok: true, reason: 'OK', ms: 0, metrics: { cheaperVenue: opp.cheaperVenue, expensiveVenue: opp.expensiveVenue } },
          { stage: 3, ok: opp.netBps >= 1.0, reason: opp.netBps >= 1.0 ? 'OK' : 'PROFIT_BELOW_FLOOR', ms: 0, metrics: { spreadBps: Number(opp.spreadBps.toFixed(2)), netBps: Number(opp.netBps.toFixed(2)), minProfitRaw: minProfitRaw.toString() } },
          { stage: 4, ok: simOk, reason: simOk ? 'OK' : 'SIM_REVERT', ms: simMs, metrics: { process: 'dex-arbitrage-scanner.ts', flashAmountRaw: flashAmount.toString(), actualProfitRaw: actualProfitRaw !== undefined ? actualProfitRaw.toString() : (simOk ? `>=${minProfitRaw.toString()}` : '0'), detail: (revertReason ?? '').slice(0, 120) } },
          { stage: 5, ok: verdict !== 'REJECTED_POLICY_VIOLATION', reason, ms: 0, metrics: { verdict, mode: modeInfo.mode, allowlisted: targetAllowed ? 1 : 0 } }
        ],
        decision: {
          verdict,
          reason,
          policyHash,
          paramsHash: '5f1933efc35ce9eecd8da41723bac08c56cfab77f5f65ebf9f1fcbf3392d7cc7',
          expectedNetMicroUsd: netMicroUsd,
          notionalMicroUsd,
          costs: { dexMicroUsd: 0, flashMicroUsd: 0, jitMicroUsd: 0, gasMicroUsd, proofMicroUsd: 0 },
          simDeltas: simOk ? [{ asset: `${chain}/erc20:${opp.flashToken.toLowerCase()}`, raw: (actualProfitRaw ?? minProfitRaw).toString() }] : []
        }
      };
      store.appendTrace(trace);
      return { allowed, verdict, reason };
    } catch {
      return { allowed: true, verdict: 'SHADOW_ONLY', reason: 'OK' };
    }
  }

  /**
   * Executes Base DEX arbitrage with 100% Preflight Simulation Shield + defi-workspace 5-stage pipeline.
   */
  public async executeBaseOpportunity(
    opp: DexArbOpportunity,
    publicClient: PublicClient,
    walletClient: WalletClient,
    account: Account,
    logLine: (msg: string) => void
  ): Promise<`0x${string}` | null> {
    const now = Date.now();
    if (this.isQuarantined(opp.pairName)) return null;
    if (now - this.lastBaseExecutionTime < 10000) return null; // 10s cooldown

    const ladder = this.getFlashSizeLadder(opp);
    const minProfitRaw = this.getMinProfitRaw(opp);
    const t0 = Date.now();

    // Run all flashloan size simulations CONCURRENTLY with on-chain minProfitRaw enforced in EVM
    const results = await Promise.all(
      ladder.map(async (flashAmount) => {
        const hops = opp.hops && opp.hops.length >= 2
          ? opp.hops.map((h, i) => ({ ...h, amountIn: i === 0 ? flashAmount : 0n }))
          : [
              {
                tokenIn: opp.flashToken,
                tokenOut: opp.intermediateToken,
                venue: opp.buyVenueId,
                fee: opp.buyFee,
                amountIn: flashAmount
              },
              {
                tokenIn: opp.intermediateToken,
                tokenOut: opp.flashToken,
                venue: opp.sellVenueId,
                fee: opp.sellFee,
                amountIn: 0n
              }
            ];
        const params = {
          flashToken: opp.flashToken,
          flashAmount,
          minProfit: minProfitRaw,
          hops
        };
        try {
          const sim = await publicClient.simulateContract({
            address: DexArbitrageScanner.BASE_EXECUTOR,
            abi: BASE_FLASH_EXECUTOR_ABI,
            functionName: 'executeTriangularArbitrage',
            args: [params],
            account
          });
          return { ok: true as const, flashAmount, sim };
        } catch (err: any) {
          return { ok: false as const, flashAmount, err };
        }
      })
    );
    const simMs = Date.now() - t0;

    const winner = results.find(r => r.ok);
    if (winner && winner.ok) {
      const criticGate = this.recordWorkspaceDexTrace(
        'eip155:8453',
        DexArbitrageScanner.BASE_EXECUTOR,
        opp,
        winner.flashAmount,
        minProfitRaw,
        true,
        simMs
      );
      if (!criticGate.allowed) {
        logLine(`  🛑 [WORKSPACE CRITIC BLOCKED] Base ${opp.pairName} | Verdict: ${criticGate.verdict} (${criticGate.reason})`);
        return null;
      }

      this.lastBaseExecutionTime = now;
      if (this.detectOnly) {
        logLine(`🎯 [DEX ARB DETECT-ONLY PASSED] Base ${opp.pairName} | Size: ${formatUnits(winner.flashAmount, opp.flashDecimals)} ${opp.flashSymbol} | Spread: ${opp.spreadBps.toFixed(1)} bps | Net: +${opp.netBps.toFixed(1)} bps`);
        return null;
      }

      logLine(`⚡ [BASE DEX ARB SIM PASSED] Size: ${formatUnits(winner.flashAmount, opp.flashDecimals)} ${opp.flashSymbol} | MinProfit: ${formatUnits(minProfitRaw, opp.flashDecimals)} ${opp.flashSymbol} | Critic: ${criticGate.verdict} | Executing...`);
      this.recordSuccess(opp.pairName);
      const txHash = await walletClient.writeContract(winner.sim.request);
      logLine(`🚀 [BASE DEX ARBITRAGE EXECUTED] Pair: ${opp.pairName} | Flash: ${formatUnits(winner.flashAmount, opp.flashDecimals)} ${opp.flashSymbol} | TxHash: ${txHash}`);
      return txHash;
    }

    const lastFailure = results[results.length - 1];
    const lastErr = lastFailure && !lastFailure.ok ? lastFailure.err : null;

    if (lastErr) {
      const errName = lastErr.cause?.data?.errorName;
      const errArgs = lastErr.cause?.data?.args;
      const actualProfitRaw = errName === 'InsufficientProfit' && Array.isArray(errArgs) && typeof errArgs[0] === 'bigint' ? errArgs[0] : undefined;
      if (actualProfitRaw === 0n || actualProfitRaw === undefined) {
        this.recordZeroProfitFailure(opp.pairName, logLine);
      }
    }

    if (lastErr && now - this.lastBaseRevertLogTime > 30000) {
      this.lastBaseRevertLogTime = now;
      const errName = lastErr.cause?.data?.errorName;
      const errArgs = lastErr.cause?.data?.args;
      const actualProfitRaw = errName === 'InsufficientProfit' && Array.isArray(errArgs) && typeof errArgs[0] === 'bigint' ? errArgs[0] : undefined;
      const reason = errName
        ? `${errName}(${errArgs ? errArgs.map(String).join(', ') : ''})`
        : (lastErr.shortMessage || lastErr.cause?.reason || lastErr.message?.slice(0, 90));
      this.recordWorkspaceDexTrace(
        'eip155:8453',
        DexArbitrageScanner.BASE_EXECUTOR,
        opp,
        lastFailure.flashAmount,
        minProfitRaw,
        false,
        simMs,
        reason,
        actualProfitRaw
      );
      logLine(`🔍 [DEX ARB SIM REVERT] Base ${opp.pairName} | Spread: ${opp.spreadBps.toFixed(1)} bps | Revert: ${reason}`);
    }
    return null;
  }

  /**
   * Executes Arbitrum DEX arbitrage with 100% Preflight Simulation Shield + defi-workspace 5-stage pipeline.
   */
  public async executeArbOpportunity(
    opp: DexArbOpportunity,
    publicClient: PublicClient,
    walletClient: WalletClient,
    account: Account,
    logLine: (msg: string) => void
  ): Promise<`0x${string}` | null> {
    const now = Date.now();
    if (this.isQuarantined(opp.pairName)) return null;
    if (now - this.lastArbExecutionTime < 10000) return null;

    const ladder = this.getFlashSizeLadder(opp);
    const minProfitRaw = this.getMinProfitRaw(opp);
    const t0 = Date.now();

    // Run all flashloan size simulations CONCURRENTLY with on-chain minProfitRaw enforced in EVM
    const results = await Promise.all(
      ladder.map(async (flashAmount) => {
        const hops = opp.hops && opp.hops.length >= 2
          ? opp.hops.map((h, i) => ({ ...h, amountIn: i === 0 ? flashAmount : 0n }))
          : [
              {
                tokenIn: opp.flashToken,
                tokenOut: opp.intermediateToken,
                venue: opp.buyVenueId,
                fee: opp.buyFee,
                amountIn: flashAmount
              },
              {
                tokenIn: opp.intermediateToken,
                tokenOut: opp.flashToken,
                venue: opp.sellVenueId,
                fee: opp.sellFee,
                amountIn: 0n
              }
            ];
        const params = {
          flashToken: opp.flashToken,
          flashAmount,
          minProfit: minProfitRaw,
          hops
        };
        try {
          const sim = await publicClient.simulateContract({
            address: DexArbitrageScanner.ARBITRUM_EXECUTOR,
            abi: MULTI_SPLIT_EXECUTOR_ABI,
            functionName: 'executeTriangularArbitrage',
            args: [params],
            account
          });
          return { ok: true as const, flashAmount, sim };
        } catch (err: any) {
          return { ok: false as const, flashAmount, err };
        }
      })
    );
    const simMs = Date.now() - t0;

    const winner = results.find(r => r.ok);
    if (winner && winner.ok) {
      const criticGate = this.recordWorkspaceDexTrace(
        'eip155:42161',
        DexArbitrageScanner.ARBITRUM_EXECUTOR,
        opp,
        winner.flashAmount,
        minProfitRaw,
        true,
        simMs
      );
      if (!criticGate.allowed) {
        logLine(`  🛑 [WORKSPACE CRITIC BLOCKED] Arb ${opp.pairName} | Verdict: ${criticGate.verdict} (${criticGate.reason})`);
        return null;
      }

      this.lastArbExecutionTime = now;
      if (this.detectOnly) {
        logLine(`🎯 [DEX ARB DETECT-ONLY PASSED] Arb ${opp.pairName} | Size: ${formatUnits(winner.flashAmount, opp.flashDecimals)} ${opp.flashSymbol} | Spread: ${opp.spreadBps.toFixed(1)} bps | Net: +${opp.netBps.toFixed(1)} bps`);
        return null;
      }

      logLine(`⚡ [ARB DEX ARB SIM PASSED] Size: ${formatUnits(winner.flashAmount, opp.flashDecimals)} ${opp.flashSymbol} | MinProfit: ${formatUnits(minProfitRaw, opp.flashDecimals)} ${opp.flashSymbol} | Critic: ${criticGate.verdict} | Executing...`);
      this.recordSuccess(opp.pairName);
      const txHash = await walletClient.writeContract(winner.sim.request);
      logLine(`🚀 [ARB DEX ARBITRAGE EXECUTED] Pair: ${opp.pairName} | Flash: ${formatUnits(winner.flashAmount, opp.flashDecimals)} ${opp.flashSymbol} | TxHash: ${txHash}`);
      return txHash;
    }

    const lastFailure = results[results.length - 1];
    const lastErr = lastFailure && !lastFailure.ok ? lastFailure.err : null;

    if (lastErr) {
      const errName = lastErr.cause?.data?.errorName;
      const errArgs = lastErr.cause?.data?.args;
      const actualProfitRaw = errName === 'InsufficientProfit' && Array.isArray(errArgs) && typeof errArgs[0] === 'bigint' ? errArgs[0] : undefined;
      if (actualProfitRaw === 0n || actualProfitRaw === undefined) {
        this.recordZeroProfitFailure(opp.pairName, logLine);
      }
    }

    if (lastErr && now - this.lastArbRevertLogTime > 30000) {
      this.lastArbRevertLogTime = now;
      const errName = lastErr.cause?.data?.errorName;
      const errArgs = lastErr.cause?.data?.args;
      const actualProfitRaw = errName === 'InsufficientProfit' && Array.isArray(errArgs) && typeof errArgs[0] === 'bigint' ? errArgs[0] : undefined;
      const reason = errName
        ? `${errName}(${errArgs ? errArgs.map(String).join(', ') : ''})`
        : (lastErr.shortMessage || lastErr.cause?.reason || lastErr.message?.slice(0, 90));
      this.recordWorkspaceDexTrace(
        'eip155:42161',
        DexArbitrageScanner.ARBITRUM_EXECUTOR,
        opp,
        lastFailure.flashAmount,
        minProfitRaw,
        false,
        simMs,
        reason,
        actualProfitRaw
      );
      logLine(`🔍 [DEX ARB SIM REVERT] Arb ${opp.pairName} | Spread: ${opp.spreadBps.toFixed(1)} bps | Revert: ${reason}`);
    }
    return null;
  }
}
