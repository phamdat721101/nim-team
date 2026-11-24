import {
  type PublicClient,
  type WalletClient,
  parseAbi,
  parseUnits,
  formatUnits,
  getAddress,
  keccak256
} from 'viem';
import { BASE_FLASH_EXECUTOR_ABI } from '../contracts/BaseFlashLoanLiquidationExecutorArtifact.js';
import { FLASH_EXECUTOR_ABI } from '../contracts/ArbitrumFlashLoanExecutorArtifact.js';
import {
  initSuiContext,
  type SuiOperatorContext,
  SUI_TYPE,
  USDC_TYPE,
  DEEP_TYPE,
  NAVX_TYPE,
  DEEPBOOK_PACKAGE_ID,
  DEEPBOOK_SUI_USDC_POOL
} from './sui-operator.js';
import { Transaction } from '@mysten/sui/transactions';

// ==============================================================================
// BASE CANONICAL ADDRESSES
// ==============================================================================
const BASE_WETH = getAddress('0x4200000000000000000000000000000000000006');
const BASE_USDC = getAddress('0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913');

const BASE_AERO = getAddress('0x940181a94A35A4569E4529A3CDfB74e38FD98631');
const BASE_VIRTUAL = getAddress('0x0b3e328455c4059EEb9e3f84b5543F74E24e7E1b');
const BASE_DEGEN = getAddress('0x4ed4E862860beD51a9570b96d89aF5E1B0Efefed');
const BASE_BRETT = getAddress('0x532f27101965dd16442E59d40670FaF5eBB142E4');

const BASE_UNI_QUOTER = getAddress('0x3d4e44Eb1374240CE5F1B871ab261CD16335B76a');
const BASE_AERO_ROUTER = getAddress('0xcF77a3Ba9A5CA399B7c97c74d54e5b1Beb874E43');
const BASE_AERO_FACTORY = getAddress('0x420DD381b31aEf6683db6B902084cB0FFECe40Da');

// ==============================================================================
// ARBITRUM CANONICAL ADDRESSES
// ==============================================================================
const ARB_WETH = getAddress('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1');
const ARB_USDC = getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831');
const ARB_TOKEN = getAddress('0x912CE59144191C1204E64559FE8253a0e49E6548');
const ARB_PENDLE = getAddress('0x0c88DC3b7F792955830c258356972e2B67d40Eb5');

const ARB_UNI_QUOTER = getAddress('0x61fFE014bA17989E743c5F6cB21bF9697530B21e');
const ARB_CAMELOT_QUOTER = getAddress('0x0fcABEB6674f92Da959981887e45eB87f4625bEc');

// ==============================================================================
// ABIS
// ==============================================================================
const UNI_QUOTER_ABI = parseAbi([
  'function quoteExactInputSingle((address tokenIn, address tokenOut, uint256 amountIn, uint24 fee, uint160 sqrtPriceLimitX96)) external returns (uint256 amountOut, uint160 sqrtPriceX96After, uint32 initializedTicksCrossed, uint256 gasEstimate)'
]);

const AERO_ROUTER_ABI = parseAbi([
  'function getAmountsOut(uint256 amountIn, (address from, address to, bool stable, address factory)[] routes) external view returns (uint256[] amounts)'
]);

const CAMELOT_QUOTER_ABI = parseAbi([
  'function quoteExactInputSingle(address tokenIn, address tokenOut, uint256 amountIn, uint160 limitSqrtPrice) external returns (uint256 amountOut, uint160 sqrtPriceX96After, uint32 initializedTicksCrossed, uint256 gasEstimate)'
]);

export interface VolatileSpreadResult {
  chain: 'base' | 'arbitrum' | 'sui';
  pair: string;
  spreadBps: number;
  direction: string;
  estProfitUsd: number;
  actionable: boolean;
  txHash?: string;
  details: string;
}

/**
 * Scan Base Volatile Altcoins (VIRTUAL, AERO, DEGEN, BRETT)
 */
export async function scanBaseVolatiles(
  client: PublicClient,
  walletClient?: WalletClient,
  executorAddress?: `0x${string}`,
  operatorAddress?: `0x${string}`
): Promise<VolatileSpreadResult[]> {
  const results: VolatileSpreadResult[] = [];
  const testTrancheWeth = parseUnits('0.1', 18); // 0.1 WETH (~$310 USD)

  const tokens = [
    { name: 'AERO', addr: BASE_AERO, fee: 3000 },
    { name: 'VIRTUAL', addr: BASE_VIRTUAL, fee: 3000 },
    { name: 'DEGEN', addr: BASE_DEGEN, fee: 3000 },
    { name: 'BRETT', addr: BASE_BRETT, fee: 3000 }
  ];

  for (const t of tokens) {
    try {
      // 1. Uni v3 -> Aerodrome
      const qUni = await client.simulateContract({
        address: BASE_UNI_QUOTER,
        abi: UNI_QUOTER_ABI,
        functionName: 'quoteExactInputSingle',
        args: [{ tokenIn: BASE_WETH, tokenOut: t.addr, amountIn: testTrancheWeth, fee: t.fee, sqrtPriceLimitX96: 0n }]
      });
      const tokensOut = (qUni.result as any)[0];

      const resAero = await client.readContract({
        address: BASE_AERO_ROUTER,
        abi: AERO_ROUTER_ABI,
        functionName: 'getAmountsOut',
        args: [tokensOut, [{ from: t.addr, to: BASE_WETH, stable: false, factory: BASE_AERO_FACTORY }]]
      });
      const wethBack1 = resAero[1];
      const diff1 = wethBack1 - testTrancheWeth;
      const bps1 = Number(diff1 * 10000n / testTrancheWeth);
      const profitUsd1 = Number(formatUnits(diff1, 18)) * 3100;

      // 2. Aerodrome -> Uni v3 (Reverse)
      const resAeroRev = await client.readContract({
        address: BASE_AERO_ROUTER,
        abi: AERO_ROUTER_ABI,
        functionName: 'getAmountsOut',
        args: [testTrancheWeth, [{ from: BASE_WETH, to: t.addr, stable: false, factory: BASE_AERO_FACTORY }]]
      });
      const tokensOutRev = resAeroRev[1];

      const qUniRev = await client.simulateContract({
        address: BASE_UNI_QUOTER,
        abi: UNI_QUOTER_ABI,
        functionName: 'quoteExactInputSingle',
        args: [{ tokenIn: t.addr, tokenOut: BASE_WETH, amountIn: tokensOutRev, fee: t.fee, sqrtPriceLimitX96: 0n }]
      });
      const wethBack2 = (qUniRev.result as any)[0];
      const diff2 = wethBack2 - testTrancheWeth;
      const bps2 = Number(diff2 * 10000n / testTrancheWeth);
      const profitUsd2 = Number(formatUnits(diff2, 18)) * 3100;

      const bestBps = Math.max(bps1, bps2);
      const bestProfit = Math.max(profitUsd1, profitUsd2);
      const bestDir = bps1 >= bps2 ? 'UniV3 -> Aero' : 'Aero -> UniV3';

      const isActionable = bestBps > 15 && bestProfit > 1.0;
      let txHash: string | undefined;

      if (isActionable && walletClient && executorAddress && operatorAddress) {
        console.log(`\n🚨🚨🚨 [INSTANT VOLATILE ARBITRAGE TRIGGER ON BASE: ${t.name}] 🚨🚨🚨`);
        console.log(`    Direction: ${bestDir} | Spread: ${bestBps} bps | Est Profit: +$${bestProfit.toFixed(2)} USD`);

        const buyVenue = bestDir.startsWith('UniV3') ? 0 : 1;
        const sellVenue = bestDir.startsWith('UniV3') ? 1 : 0;

        const arbParams = {
          flashToken: BASE_WETH,
          flashAmount: testTrancheWeth,
          minProfit: 1n,
          legs: [{
            targetToken: t.addr,
            amountIn: testTrancheWeth,
            buyVenue,
            sellVenue,
            buyFee: t.fee,
            sellFee: 0
          }]
        };

        // Preflight simulation shield
        await client.simulateContract({
          address: executorAddress,
          abi: BASE_FLASH_EXECUTOR_ABI,
          functionName: 'executeMultiSplitPairArbitrage',
          args: [arbParams],
          account: operatorAddress
        });

        // Instant broadcast
        txHash = await walletClient.writeContract({
          address: executorAddress,
          abi: BASE_FLASH_EXECUTOR_ABI,
          functionName: 'executeMultiSplitPairArbitrage',
          args: [arbParams]
        });
        console.log(`    🚀 BROADCASTED BASE ARB TX: https://basescan.org/tx/${txHash}`);
      }

      results.push({
        chain: 'base',
        pair: `${t.name} / WETH`,
        spreadBps: bestBps,
        direction: bestDir,
        estProfitUsd: bestProfit,
        actionable: isActionable,
        txHash,
        details: `${bestDir} (${bestBps} bps, ${bestProfit >= 0 ? '+' : ''}$${bestProfit.toFixed(2)})`
      });

    } catch {}
  }

  return results;
}

/**
 * Scan Arbitrum Volatile Tokens (ARB, PENDLE)
 */
export async function scanArbitrumVolatiles(
  client: PublicClient
): Promise<VolatileSpreadResult[]> {
  const results: VolatileSpreadResult[] = [];
  const testTrancheUsdc = parseUnits('250', 6); // $250 USDC

  // ARB / USDC
  try {
    const qUni = await client.simulateContract({
      address: ARB_UNI_QUOTER,
      abi: UNI_QUOTER_ABI,
      functionName: 'quoteExactInputSingle',
      args: [{ tokenIn: ARB_USDC, tokenOut: ARB_TOKEN, amountIn: testTrancheUsdc, fee: 500, sqrtPriceLimitX96: 0n }]
    });
    const arbOut = (qUni.result as any)[0];

    const qCam = await client.simulateContract({
      address: ARB_CAMELOT_QUOTER,
      abi: CAMELOT_QUOTER_ABI,
      functionName: 'quoteExactInputSingle',
      args: [ARB_TOKEN, ARB_USDC, arbOut, 0n]
    });
    const usdcBack = (qCam.result as any)[0];
    const diff = usdcBack - testTrancheUsdc;
    const bps = Number(diff * 10000n / testTrancheUsdc);
    const profitUsd = Number(formatUnits(diff, 6));

    results.push({
      chain: 'arbitrum',
      pair: 'ARB / USDC',
      spreadBps: bps,
      direction: 'UniV3 -> Camelot',
      estProfitUsd: profitUsd,
      actionable: bps > 15 && profitUsd > 1.0,
      details: `UniV3 (500 fee) -> Camelot (${bps} bps, ${profitUsd >= 0 ? '+' : ''}$${profitUsd.toFixed(2)})`
    });
  } catch {}

  return results;
}

/**
 * Scan Sui Volatile Pairs (NAVX, DEEP, SUI)
 */
export async function scanSuiVolatiles(
  ctx: SuiOperatorContext
): Promise<VolatileSpreadResult[]> {
  const results: VolatileSpreadResult[] = [];

  // NAVX / SUI
  try {
    const borrowSui = 50_000_000_000n; // 50 SUI
    const q1 = await ctx.cetus.findRouters({
      from: SUI_TYPE,
      target: NAVX_TYPE,
      amount: Number(borrowSui),
      byAmountIn: true
    });

    if (q1) {
      const navxOut = Number(q1.amountOut);
      const q2 = await ctx.cetus.findRouters({
        from: NAVX_TYPE,
        target: SUI_TYPE,
        amount: navxOut,
        byAmountIn: true
      });

      if (q2) {
        const suiBack = BigInt(q2.amountOut);
        const diff = suiBack - borrowSui;
        const bps = Number(diff * 10000n / borrowSui);
        const profitUsd = (Number(diff) / 1e9) * 0.83;

        results.push({
          chain: 'sui',
          pair: 'NAVX / SUI',
          spreadBps: bps,
          direction: `${q1.paths[0]?.provider} -> ${q2.paths[0]?.provider}`,
          estProfitUsd: profitUsd,
          actionable: bps > 5 && profitUsd > 0.5,
          details: `50 SUI -> NAVX (${q1.paths[0]?.provider}) -> SUI (${q2.paths[0]?.provider})`
        });
      }
    }
  } catch {}

  return results;
}
