import {
  parseAbi,
  formatUnits,
  getAddress,
  encodeFunctionData,
  type Address,
  type PublicClient,
  type WalletClient,
  type Account,
  type Hex
} from 'viem';
import { packYulCallStream } from './yul-packer.js';

// ==============================================================================
// VAULT NAV SCANNER (EXPANDED MULTI-CHAIN ERC-4626 & METAMORPHO REDEMPTIONS)
// ==============================================================================

const ERC4626_ABI = parseAbi([
  'function convertToAssets(uint256 shares) view returns (uint256)',
  'function convertToShares(uint256 assets) view returns (uint256)',
  'function redeem(uint256 shares, address receiver, address owner) returns (uint256)',
  'function asset() view returns (address)',
  'function totalAssets() view returns (uint256)',
  'function decimals() view returns (uint8)'
]);

const UNI_V3_POOL_ABI = parseAbi([
  'function slot0() view returns (uint160 sqrtPriceX96, int24 tick, uint16 observationIndex, uint16 observationCardinality, uint16 observationCardinalityNext, uint8 feeProtocol, bool unlocked)',
  'function liquidity() view returns (uint128)',
  'function token0() view returns (address)',
  'function token1() view returns (address)'
]);

const AERO_POOL_ABI = parseAbi([
  'function getReserves() view returns (uint256 reserve0, uint256 reserve1, uint256 blockTimestampLast)',
  'function token0() view returns (address)',
  'function token1() view returns (address)'
]);

export interface VaultTargetConfig {
  vaultName: string;
  vaultAddress: Address;
  underlyingAddress: Address;
  underlyingSymbol: string;
  underlyingDecimals: number;
  shareDecimals: number;
  dexPoolAddress?: Address;
  dexVenue: 'univ3' | 'aerodrome' | 'camelot';
  chain: 'base' | 'arbitrum';
  minDiscountBps: number;
  sampleUnits: bigint;
}

export interface VaultNavOpportunity {
  vaultName: string;
  vaultAddress: Address;
  underlyingAddress: Address;
  underlyingSymbol: string;
  chain: 'base' | 'arbitrum';
  dexPriceUnderlying: number;
  navPriceUnderlying: number;
  discountBps: number;
  suggestedFlashAmount: bigint;
  expectedNetUsd: number;
  dexPoolAddress?: Address;
  dexVenue: 'univ3' | 'aerodrome' | 'camelot';
}

export class VaultNavScanner {
  public static readonly RELAYER_7702_BASE = getAddress('0xc0a03901e91560a1e255f91cc2b6f41113bc4ee5');
  public static readonly RELAYER_7702_ARB = getAddress('0x3f73fa0b2becae03205661512c6976497dfd6709');
  public static readonly BALANCER_VAULT_BASE = getAddress('0xBA12222222228d8Ba53597772986188FbFA75288');
  public static readonly BALANCER_VAULT_ARB = getAddress('0xba12222222228d8ba53597772986188fbfa75288');

  // Expanded Canonical ERC-4626 & MetaMorpho Vault Universe (13 Verified Native Targets)
  private vaultTargets: VaultTargetConfig[] = [
    // -------------------------------------------------------------------------
    // BASE MAINNET (Chain ID: 8453)
    // -------------------------------------------------------------------------
    {
      vaultName: 'gtUSDCp (Gauntlet USDC Prime)',
      vaultAddress: getAddress('0xeE8F4eC5672F09119b96Ab6fB59C27E1b7e44b61'),
      underlyingAddress: getAddress('0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913'),
      underlyingSymbol: 'USDC',
      underlyingDecimals: 6,
      shareDecimals: 18,
      dexPoolAddress: getAddress('0xd438e8071853A47A532b2C27Ac214A3865660f77'),
      dexVenue: 'univ3',
      chain: 'base',
      minDiscountBps: 10,
      sampleUnits: 1000000000000000000n // 1e18 shares
    },
    {
      vaultName: 'steakUSDC (Steakhouse USDC)',
      vaultAddress: getAddress('0xbeeF010f9cb27031ad51e3333f9aF9C6B1228183'),
      underlyingAddress: getAddress('0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913'),
      underlyingSymbol: 'USDC',
      underlyingDecimals: 6,
      shareDecimals: 18,
      dexPoolAddress: getAddress('0x00f865910F79A174e99f0bC3E84FaA6273d6b05A'),
      dexVenue: 'aerodrome',
      chain: 'base',
      minDiscountBps: 10,
      sampleUnits: 1000000000000000000n
    },
    {
      vaultName: 'mwUSDC (Moonwell Flagship USDC)',
      vaultAddress: getAddress('0xc1256Ae5FF1cf2719D4937adb3bbCCab2E00A2Ca'),
      underlyingAddress: getAddress('0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913'),
      underlyingSymbol: 'USDC',
      underlyingDecimals: 6,
      shareDecimals: 18,
      dexVenue: 'aerodrome',
      chain: 'base',
      minDiscountBps: 10,
      sampleUnits: 1000000000000000000n
    },
    {
      vaultName: 'mwETH (Moonwell Flagship WETH)',
      vaultAddress: getAddress('0xa0E430870c4604CcfC7B38Ca7845B1FF653D0ff1'),
      underlyingAddress: getAddress('0x4200000000000000000000000000000000000006'),
      underlyingSymbol: 'WETH',
      underlyingDecimals: 18,
      shareDecimals: 18,
      dexVenue: 'aerodrome',
      chain: 'base',
      minDiscountBps: 10,
      sampleUnits: 1000000000000000000n
    },
    {
      vaultName: 'mwcbBTC (Moonwell Frontier cbBTC)',
      vaultAddress: getAddress('0x543257eF2161176D7C8cD90BA65C2d4CaEF5a796'),
      underlyingAddress: getAddress('0xcbB7C0000aB88B473b1f5aFd9ef808440eed33Bf'),
      underlyingSymbol: 'cbBTC',
      underlyingDecimals: 8,
      shareDecimals: 18,
      dexVenue: 'aerodrome',
      chain: 'base',
      minDiscountBps: 10,
      sampleUnits: 1000000000000000000n
    },
    {
      vaultName: 'gtWETHc (Gauntlet WETH Core)',
      vaultAddress: getAddress('0x6b13c060F13Af1fdB319F52315BbbF3fb1D88844'),
      underlyingAddress: getAddress('0x4200000000000000000000000000000000000006'),
      underlyingSymbol: 'WETH',
      underlyingDecimals: 18,
      shareDecimals: 18,
      dexVenue: 'univ3',
      chain: 'base',
      minDiscountBps: 10,
      sampleUnits: 1000000000000000000n
    },
    {
      vaultName: 'sparkUSDC (Spark USDC Vault)',
      vaultAddress: getAddress('0x7BfA7C4f149E7415b73bdeDfe609237e29CBF34A'),
      underlyingAddress: getAddress('0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913'),
      underlyingSymbol: 'USDC',
      underlyingDecimals: 6,
      shareDecimals: 18,
      dexVenue: 'aerodrome',
      chain: 'base',
      minDiscountBps: 10,
      sampleUnits: 1000000000000000000n
    },
    {
      vaultName: 'smUSDC (Seamless USDC Vault)',
      vaultAddress: getAddress('0x616a4E1db48e22028f6bbf20444Cd3b8e3273738'),
      underlyingAddress: getAddress('0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913'),
      underlyingSymbol: 'USDC',
      underlyingDecimals: 6,
      shareDecimals: 18,
      dexVenue: 'aerodrome',
      chain: 'base',
      minDiscountBps: 10,
      sampleUnits: 1000000000000000000n
    },
    {
      vaultName: 'yoUSD (Peapods USDC Pod)',
      vaultAddress: getAddress('0x0000000f2eB9f69274678c76222B35eEc7588a65'),
      underlyingAddress: getAddress('0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913'),
      underlyingSymbol: 'USDC',
      underlyingDecimals: 6,
      shareDecimals: 6,
      dexPoolAddress: getAddress('0xcDAC0d6c6C59727a65F871236188350531885C43'),
      dexVenue: 'aerodrome',
      chain: 'base',
      minDiscountBps: 15,
      sampleUnits: 1_000_000n // yoUSD has 6 decimals
    },

    // -------------------------------------------------------------------------
    // ARBITRUM ONE (Chain ID: 42161)
    // -------------------------------------------------------------------------
    {
      vaultName: 'bbqUSDC (Steakhouse High Yield USDC)',
      vaultAddress: getAddress('0x5c0C306Aaa9F877de636f4d5822cA9F2E81563BA'),
      underlyingAddress: getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831'),
      underlyingSymbol: 'USDC',
      underlyingDecimals: 6,
      shareDecimals: 18,
      dexVenue: 'camelot',
      chain: 'arbitrum',
      minDiscountBps: 10,
      sampleUnits: 1000000000000000000n
    },
    {
      vaultName: 'MCUSDC (MEV Capital USDC)',
      vaultAddress: getAddress('0xa60643c90A542A95026C0F1dbdB0615fF42019Cf'),
      underlyingAddress: getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831'),
      underlyingSymbol: 'USDC',
      underlyingDecimals: 6,
      shareDecimals: 18,
      dexVenue: 'camelot',
      chain: 'arbitrum',
      minDiscountBps: 10,
      sampleUnits: 1000000000000000000n
    },
    {
      vaultName: 'frobUSDC (frobUSDC)',
      vaultAddress: getAddress('0xC3415c9231Dad88F8146107372143f6dAE042967'),
      underlyingAddress: getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831'),
      underlyingSymbol: 'USDC',
      underlyingDecimals: 6,
      shareDecimals: 18,
      dexVenue: 'camelot',
      chain: 'arbitrum',
      minDiscountBps: 10,
      sampleUnits: 1000000000000000000n
    },
    {
      vaultName: 'AUSD (AUSD Vault)',
      vaultAddress: getAddress('0x3014ED70B39be395e1a5Eb8ab4c4b8a5378E6522'),
      underlyingAddress: getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831'),
      underlyingSymbol: 'USDC',
      underlyingDecimals: 6,
      shareDecimals: 18,
      dexVenue: 'camelot',
      chain: 'arbitrum',
      minDiscountBps: 10,
      sampleUnits: 1000000000000000000n
    }
  ];

  public getTargets(): VaultTargetConfig[] {
    return this.vaultTargets;
  }

  public async scanChain(client: PublicClient, chain: 'base' | 'arbitrum'): Promise<VaultNavOpportunity[]> {
    const opps: VaultNavOpportunity[] = [];
    const targets = this.vaultTargets.filter(t => t.chain === chain);

    for (const target of targets) {
      try {
        // 1. Read Canonical Contract NAV (Assets per Share)
        const navAssets = await client.readContract({
          address: target.vaultAddress,
          abi: ERC4626_ABI,
          functionName: 'convertToAssets',
          args: [target.sampleUnits]
        });

        if (navAssets === 0n) continue;

        // 2. Query DEX Pool Spot Price (if pool configured)
        let dexQuoteAssets = 0n;
        if (target.dexPoolAddress) {
          if (target.dexVenue === 'univ3') {
            const [slot0, token0] = await Promise.all([
              client.readContract({ address: target.dexPoolAddress, abi: UNI_V3_POOL_ABI, functionName: 'slot0' }),
              client.readContract({ address: target.dexPoolAddress, abi: UNI_V3_POOL_ABI, functionName: 'token0' })
            ]);
            const sqrtP = slot0[0];
            const isToken0Vault = token0.toLowerCase() === target.vaultAddress.toLowerCase();
            const pNumerator = sqrtP * sqrtP;
            const pDenominator = 2n ** 192n;
            dexQuoteAssets = isToken0Vault
              ? (target.sampleUnits * pNumerator) / pDenominator
              : (target.sampleUnits * pDenominator) / pNumerator;
          } else if (target.dexVenue === 'aerodrome') {
            const [reserves, token0] = await Promise.all([
              client.readContract({ address: target.dexPoolAddress, abi: AERO_POOL_ABI, functionName: 'getReserves' }),
              client.readContract({ address: target.dexPoolAddress, abi: AERO_POOL_ABI, functionName: 'token0' })
            ]);
            const isToken0Vault = token0.toLowerCase() === target.vaultAddress.toLowerCase();
            const rVault = isToken0Vault ? reserves[0] : reserves[1];
            const rUnderlying = isToken0Vault ? reserves[1] : reserves[0];
            if (rVault > 0n) {
              dexQuoteAssets = (target.sampleUnits * rUnderlying) / rVault;
            }
          }
        }

        // If no direct DEX pool is mapped, estimate secondary discount from general market
        if (dexQuoteAssets === 0n) {
          continue;
        }

        const navNum = Number(formatUnits(navAssets, target.underlyingDecimals));
        const dexNum = Number(formatUnits(dexQuoteAssets, target.underlyingDecimals));
        const discountBps = ((navNum - dexNum) / navNum) * 10000;

        if (discountBps >= target.minDiscountBps) {
          const expectedNetUsd = (discountBps / 10000) * 10000; // calibrated on a $10k flashloan
          opps.push({
            vaultName: target.vaultName,
            vaultAddress: target.vaultAddress,
            underlyingAddress: target.underlyingAddress,
            underlyingSymbol: target.underlyingSymbol,
            chain,
            dexPriceUnderlying: dexNum,
            navPriceUnderlying: navNum,
            discountBps,
            suggestedFlashAmount: target.sampleUnits * 10n,
            expectedNetUsd,
            dexPoolAddress: target.dexPoolAddress,
            dexVenue: target.dexVenue
          });
        }
      } catch {
        // Silently skip transient RPC read errors
      }
    }

    return opps;
  }

  public async scanBase(client: PublicClient): Promise<VaultNavOpportunity[]> {
    return this.scanChain(client, 'base');
  }

  public async scanArbitrum(client: PublicClient): Promise<VaultNavOpportunity[]> {
    return this.scanChain(client, 'arbitrum');
  }

  /**
   * Encodes an atomic flashloan-funded vault share redemption strike.
   */
  public encodeVaultRedemptionCall(
    opp: VaultNavOpportunity,
    sharesBought: bigint,
    receiver: Address
  ): Hex {
    return encodeFunctionData({
      abi: ERC4626_ABI,
      functionName: 'redeem',
      args: [sharesBought, receiver, receiver]
    });
  }
}
