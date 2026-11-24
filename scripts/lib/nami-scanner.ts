/**
 * NAMI CLAMM DEX SCANNER & ARBITRAGE ENGINE (Base & Robinhood Chain)
 *
 * Architecture:
 * - Algebra Integral v1.2 Core with Dynamic Fee & MEV-X Plugins
 * - Multi-Chain Deployment: Base Mainnet (8453) & Robinhood Chain (4663)
 * - Zero-Capital Funding: Uncollateralized Morpho Blue / Balancer Flashloans (0% fee)
 * - Cross-Venue Arbitrage Pairs:
 *     1. Tokenized US Equities (Backed Finance B20): NVDAc, MSTRc, GOOGLc, METAc vs USDC
 *     2. Blue-chip Assets: cbBTC, WETH vs USDC
 * - Reference Venues: Aerodrome Slipstream CLAMM & Uniswap v3
 */

import {
  type PublicClient,
  parseAbi,
  getAddress,
  encodeFunctionData,
  formatUnits
} from 'viem';

// ============================================================================
// 1. CONTRACT ADDRESSES & CONFIGURATION
// ============================================================================

export const NAMI_BASE_CONFIG = {
  chainId: 8453,
  factory: getAddress('0xf4502A98A15e82D66d28D2381E2F3A407ea45b83'),
  poolDeployer: getAddress('0x79Ea2E90590089bbD13A0C6B5593D71C9E6f78ad'),
  quoterV2: getAddress('0x262E2B7a85979B438991Afb7086eFA48e5bd5bD0'),
  swapRouter: getAddress('0xDB5F3B86f2CE75a8b2aD0120C01193CaDA30F4c8'),
  zeroDeployer: getAddress('0x0000000000000000000000000000000000000000'),
  morphoBlue: getAddress('0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb'),
  usdc: getAddress('0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913'),
  weth: getAddress('0x4200000000000000000000000000000000000006'),
  cbBtc: getAddress('0xcbB7C0000aB88B473b1f5aFd9ef808440eed33Bf')
};

export const NAMI_ROBINHOOD_CONFIG = {
  chainId: 4663,
  factory: getAddress('0xDeDB80903df19f9dB9b393eb66E07511CB9ABdA2'),
  quoterV2: getAddress('0x872Bf9b51BA274e60902cC4Cd60dBf355CfFa19d'),
  swapRouter: getAddress('0x77CCb6e518e86C0d6cebE8C34Cb392267213E6bA'),
  weth: getAddress('0x0bd7d308f8e1639fab988df18a8011f41eacad73'),
  nami: getAddress('0x8888CDad9Ef66382f89E68f95Ec384d89ec28888')
};

export const AERODROME_SLIPSTREAM_CONFIG = {
  factory: getAddress('0x5e7BB104d84c7CB9B682AaC2F3d509f5F406809A'),
  quoterV2: getAddress('0x24754589255850e0413b5F61c8D1d2449d038F36')
};

export const UNISWAP_V3_BASE_CONFIG = {
  quoterV2: getAddress('0x3d4e44Eb1374240CE5F1B871ab261CD16335B76a')
};

// ============================================================================
// 2. VERIFIED TOKENIZED STOCK & CRYPTO POOL REGISTRY (BASE)
// ============================================================================

export interface MonitoredPair {
  symbol: string;
  name: string;
  tokenAddress: `0x${string}`;
  decimals: number;
  namiPool: `0x${string}`;
  aeroPool?: `0x${string}`;
  uniFee?: number;
  isEquity: boolean;
  minFlashAmountUsd: number;
  maxFlashAmountUsd: number;
}

export const MONITORED_BASE_PAIRS: MonitoredPair[] = [
  {
    symbol: 'NVDAc',
    name: 'NVIDIA Backed Tokenized Equity',
    tokenAddress: getAddress('0xb20000000000000000000078ee7ce2fE4908108C'),
    decimals: 8,
    namiPool: getAddress('0x337bea70489cd71a8c3951c1aa49c637b4b9b122'),
    aeroPool: getAddress('0xf668e21993f0acd7ab00bb1cfbaed0df28a3c8ec'),
    isEquity: true,
    minFlashAmountUsd: 100,
    maxFlashAmountUsd: 2500
  },
  {
    symbol: 'MSTRc',
    name: 'MicroStrategy Backed Tokenized Equity',
    tokenAddress: getAddress('0xb2000000000000000000004884b426556b92883d'),
    decimals: 8,
    namiPool: getAddress('0x60b36e1f414f9fa1052c68ab4791fa4640e6c8a6'),
    aeroPool: getAddress('0x66dcd42e6314b287110922ae36cb2a8bdeecc153'),
    isEquity: true,
    minFlashAmountUsd: 100,
    maxFlashAmountUsd: 1500
  },
  {
    symbol: 'GOOGLc',
    name: 'Alphabet Class A Backed Equity',
    tokenAddress: getAddress('0xb2000000000000000000002D0BA3164cc74f58B7'),
    decimals: 8,
    namiPool: getAddress('0x00baeedb7f9e7c990af09fc882cf92778f652444'),
    aeroPool: getAddress('0x16c70f04c3080a127486cdf5a4c33c066bbf47c3'),
    isEquity: true,
    minFlashAmountUsd: 100,
    maxFlashAmountUsd: 1000
  },
  {
    symbol: 'METAc',
    name: 'Meta Platforms Backed Equity',
    tokenAddress: getAddress('0xb2000000000000000000008bC8786B856E61707C'),
    decimals: 8,
    namiPool: getAddress('0x6dbf1772aee6f453c6dafe705bb388685d5df1ea'),
    aeroPool: getAddress('0xd072410fa13d242e1d53721bcf7af02e3455dc96'),
    isEquity: true,
    minFlashAmountUsd: 100,
    maxFlashAmountUsd: 1000
  },
  {
    symbol: 'cbBTC',
    name: 'Coinbase Wrapped BTC',
    tokenAddress: getAddress('0xcbB7C0000aB88B473b1f5aFd9ef808440eed33Bf'),
    decimals: 8,
    namiPool: getAddress('0x0b32f738a582126d395c796332b51e534e04c7d0'),
    uniFee: 500, // 5 bps
    isEquity: false,
    minFlashAmountUsd: 250,
    maxFlashAmountUsd: 10000
  },
  {
    symbol: 'WETH',
    name: 'Wrapped Ether',
    tokenAddress: getAddress('0x4200000000000000000000000000000000000006'),
    decimals: 18,
    namiPool: getAddress('0x0e8af367dba0c9cb4674d38539ef3465a25a7237'),
    uniFee: 500, // 5 bps
    isEquity: false,
    minFlashAmountUsd: 250,
    maxFlashAmountUsd: 10000
  }
];

// ============================================================================
// 3. ABIS
// ============================================================================

export const ALGEBRA_QUOTER_V2_ABI = parseAbi([
  'function quoteExactInputSingle((address tokenIn, address tokenOut, address deployer, uint256 amountIn, uint160 limitSqrtPrice)) external returns (uint256 amountOut, uint256 fee, uint160 sqrtPriceX96After, uint32 initializedTicksCrossed, uint256 gasEstimate, uint16 feeUnits)'
]);

export const ALGEBRA_POOL_ABI = parseAbi([
  'function globalState() external view returns (uint160 price, int24 tick, uint16 fee, uint8 timepointIndex, uint16 communityFeeToken0, bool unlocked)',
  'function liquidity() external view returns (uint128)'
]);

export const UNISWAP_V3_QUOTER_V2_ABI = parseAbi([
  'function quoteExactInputSingle((address tokenIn, address tokenOut, uint256 amountIn, uint24 fee, uint160 sqrtPriceLimitX96)) external returns (uint256 amountOut, uint160 sqrtPriceX96After, uint32 initializedTicksCrossed, uint256 gasEstimate)'
]);

export const SLIPSTREAM_POOL_ABI = parseAbi([
  'function slot0() external view returns (uint160 sqrtPriceX96, int24 tick, uint16 observationIndex, uint16 observationCardinality, uint16 observationCardinalityNext, bool unlocked)',
  'function fee() external view returns (uint24)'
]);

export const ALGEBRA_FACTORY_ABI = parseAbi([
  'event Pool(address indexed token0, address indexed token1, address pool)',
  'function poolByPair(address tokenA, address tokenB) external view returns (address pool)'
]);

// ============================================================================
// 4. SCANNER & QUOTE FUNCTIONS
// ============================================================================

export interface ArbitrageOpportunity {
  symbol: string;
  isEquity: boolean;
  direction: 'BUY_NAMI_SELL_AERO' | 'BUY_AERO_SELL_NAMI' | 'BUY_NAMI_SELL_UNI' | 'BUY_UNI_SELL_NAMI';
  tradeSizeUsd: number;
  grossSpreadUsd: number;
  spreadBps: number;
  feeDragUsd: number;
  estimatedGasUsd: number;
  netProfitUsd: number;
  isExecutable: boolean;
  namiSpotPrice: number;
  referenceSpotPrice: number;
  namiPool: `0x${string}`;
}

/**
 * Perform exact on-chain quote on Nami QuoterV2 via static eth_call
 */
export async function quoteNamiExactInput(
  client: PublicClient,
  tokenIn: `0x${string}`,
  tokenOut: `0x${string}`,
  amountIn: bigint
): Promise<{ amountOut: bigint; feeUnits: number; gasEstimate: bigint } | null> {
  try {
    const { result } = await client.simulateContract({
      address: NAMI_BASE_CONFIG.quoterV2,
      abi: ALGEBRA_QUOTER_V2_ABI,
      functionName: 'quoteExactInputSingle',
      args: [
        {
          tokenIn,
          tokenOut,
          deployer: NAMI_BASE_CONFIG.zeroDeployer,
          amountIn,
          limitSqrtPrice: 0n
        }
      ]
    });
    return {
      amountOut: result[0],
      feeUnits: result[5],
      gasEstimate: result[4]
    };
  } catch {
    return null;
  }
}

/**
 * Perform exact on-chain quote on Uniswap v3 QuoterV2
 */
export async function quoteUniswapV3ExactInput(
  client: PublicClient,
  tokenIn: `0x${string}`,
  tokenOut: `0x${string}`,
  amountIn: bigint,
  fee: number
): Promise<{ amountOut: bigint; gasEstimate: bigint } | null> {
  try {
    const { result } = await client.simulateContract({
      address: UNISWAP_V3_BASE_CONFIG.quoterV2,
      abi: UNISWAP_V3_QUOTER_V2_ABI,
      functionName: 'quoteExactInputSingle',
      args: [
        {
          tokenIn,
          tokenOut,
          amountIn,
          fee,
          sqrtPriceLimitX96: 0n
        }
      ]
    });
    return {
      amountOut: result[0],
      gasEstimate: result[3]
    };
  } catch {
    return null;
  }
}

/**
 * Scan all Nami pairs on Base against reference DEXes
 */
export async function scanNamiBaseArbitrage(
  client: PublicClient
): Promise<ArbitrageOpportunity[]> {
  const opportunities: ArbitrageOpportunity[] = [];
  const baseGasCostUsd = 0.005; // ~$0.005 L2 Base gas

  for (const pair of MONITORED_BASE_PAIRS) {
    // 1. Read Nami pool spot price
    let namiSpot = 0;
    try {
      const gs = await client.readContract({
        address: pair.namiPool,
        abi: ALGEBRA_POOL_ABI,
        functionName: 'globalState'
      });
      const sqrtP = Number(gs[0]);
      // SqrtPriceX96 to spot: price = (sqrtPrice / 2^96)^2 * 10^(decIn - decOut)
      // token0 is USDC (6dp), token1 is stock/asset (8dp or 18dp)
      const ratio = sqrtP / 2 ** 96;
      const decDiff = 6 - pair.decimals;
      namiSpot = 1 / (ratio * ratio * Math.pow(10, decDiff));
    } catch {
      continue;
    }

    if (pair.isEquity && pair.aeroPool) {
      // Stock pair vs Aerodrome Slipstream
      let aeroSpot = 0;
      let aeroFeeFraction = 0.0005;
      try {
        const [s0, f] = await Promise.all([
          client.readContract({
            address: pair.aeroPool,
            abi: SLIPSTREAM_POOL_ABI,
            functionName: 'slot0'
          }),
          client.readContract({
            address: pair.aeroPool,
            abi: SLIPSTREAM_POOL_ABI,
            functionName: 'fee'
          })
        ]);
        const sqrtP = Number(s0[0]);
        const ratio = sqrtP / 2 ** 96;
        const decDiff = 6 - pair.decimals;
        aeroSpot = 1 / (ratio * ratio * Math.pow(10, decDiff));
        aeroFeeFraction = Number(f) / 1_000_000;
      } catch {
        continue;
      }

      const spreadBps = Math.round(((namiSpot - aeroSpot) / aeroSpot) * 10000);

      // Quote at 3 test sizes: $100, $500, $1500
      for (const testUsd of [pair.minFlashAmountUsd, 500, pair.maxFlashAmountUsd]) {
        const testUsdcRaw = BigInt(Math.round(testUsd * 1e6));

        // Direction A: Buy on Nami, Sell on Aerodrome
        const namiBuy = await quoteNamiExactInput(client, NAMI_BASE_CONFIG.usdc, pair.tokenAddress, testUsdcRaw);
        if (namiBuy) {
          const stockBought = Number(namiBuy.amountOut) / Math.pow(10, pair.decimals);
          const aeroSellReturnUsd = stockBought * aeroSpot * (1 - aeroFeeFraction);
          const grossProfitUsd = aeroSellReturnUsd - testUsd;
          const netProfitUsd = grossProfitUsd - baseGasCostUsd;

          opportunities.push({
            symbol: pair.symbol,
            isEquity: true,
            direction: 'BUY_NAMI_SELL_AERO',
            tradeSizeUsd: testUsd,
            grossSpreadUsd: Math.round(grossProfitUsd * 100) / 100,
            spreadBps,
            feeDragUsd: Math.round(testUsd * (0.0005 + aeroFeeFraction) * 100) / 100,
            estimatedGasUsd: baseGasCostUsd,
            netProfitUsd: Math.round(netProfitUsd * 100) / 100,
            isExecutable: netProfitUsd > 1.0,
            namiSpotPrice: Math.round(namiSpot * 100) / 100,
            referenceSpotPrice: Math.round(aeroSpot * 100) / 100,
            namiPool: pair.namiPool
          });
        }

        // Direction B: Buy on Aerodrome, Sell on Nami
        const stockToBuyRaw = BigInt(Math.round((testUsd / aeroSpot) * (1 - aeroFeeFraction) * Math.pow(10, pair.decimals)));
        const namiSell = await quoteNamiExactInput(client, pair.tokenAddress, NAMI_BASE_CONFIG.usdc, stockToBuyRaw);
        if (namiSell) {
          const usdcReceived = Number(namiSell.amountOut) / 1e6;
          const grossProfitUsd = usdcReceived - testUsd;
          const netProfitUsd = grossProfitUsd - baseGasCostUsd;

          opportunities.push({
            symbol: pair.symbol,
            isEquity: true,
            direction: 'BUY_AERO_SELL_NAMI',
            tradeSizeUsd: testUsd,
            grossSpreadUsd: Math.round(grossProfitUsd * 100) / 100,
            spreadBps: -spreadBps,
            feeDragUsd: Math.round(testUsd * (0.0005 + aeroFeeFraction) * 100) / 100,
            estimatedGasUsd: baseGasCostUsd,
            netProfitUsd: Math.round(netProfitUsd * 100) / 100,
            isExecutable: netProfitUsd > 1.0,
            namiSpotPrice: Math.round(namiSpot * 100) / 100,
            referenceSpotPrice: Math.round(aeroSpot * 100) / 100,
            namiPool: pair.namiPool
          });
        }
      }
    } else if (!pair.isEquity && pair.uniFee) {
      // Crypto pair vs Uniswap v3
      for (const testUsd of [pair.minFlashAmountUsd, 1000, pair.maxFlashAmountUsd]) {
        const testUsdcRaw = BigInt(Math.round(testUsd * 1e6));

        // Direction A: Nami -> Uni
        const nBuy = await quoteNamiExactInput(client, NAMI_BASE_CONFIG.usdc, pair.tokenAddress, testUsdcRaw);
        if (nBuy) {
          const uSell = await quoteUniswapV3ExactInput(client, pair.tokenAddress, NAMI_BASE_CONFIG.usdc, nBuy.amountOut, pair.uniFee);
          if (uSell) {
            const finalUsd = Number(uSell.amountOut) / 1e6;
            const grossProfitUsd = finalUsd - testUsd;
            const netProfitUsd = grossProfitUsd - baseGasCostUsd;
            opportunities.push({
              symbol: pair.symbol,
              isEquity: false,
              direction: 'BUY_NAMI_SELL_UNI',
              tradeSizeUsd: testUsd,
              grossSpreadUsd: Math.round(grossProfitUsd * 100) / 100,
              spreadBps: Math.round((grossProfitUsd / testUsd) * 10000),
              feeDragUsd: Math.round(testUsd * 0.001 * 100) / 100,
              estimatedGasUsd: baseGasCostUsd,
              netProfitUsd: Math.round(netProfitUsd * 100) / 100,
              isExecutable: netProfitUsd > 1.0,
              namiSpotPrice: Math.round(namiSpot * 100) / 100,
              referenceSpotPrice: 0,
              namiPool: pair.namiPool
            });
          }
        }
      }
    }
  }

  return opportunities.sort((a, b) => b.netProfitUsd - a.netProfitUsd);
}

/**
 * Watch Robinhood Chain AlgebraFactory for new Pool events
 */
export async function checkRobinhoodNamiFactoryEvents(
  client: PublicClient,
  fromBlock: bigint
): Promise<Array<{ token0: `0x${string}`; token1: `0x${string}`; pool: `0x${string}`; blockNumber: bigint }>> {
  try {
    const logs = await client.getLogs({
      address: NAMI_ROBINHOOD_CONFIG.factory,
      event: parseAbi(['event Pool(address indexed token0, address indexed token1, address pool)'])[0],
      fromBlock
    });
    return logs.map(l => ({
      token0: (l as any).args.token0,
      token1: (l as any).args.token1,
      pool: (l as any).args.pool,
      blockNumber: l.blockNumber
    }));
  } catch {
    return [];
  }
}
