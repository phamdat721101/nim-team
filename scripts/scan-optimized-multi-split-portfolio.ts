import { createPublicClient, createWalletClient, http, parseUnits, formatUnits, getAddress, parseAbi } from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import { arbitrum } from 'viem/chains';

const RPC_URL = process.env.ARBITRUM_RPC_URL || 'https://arb1.arbitrum.io/rpc';

const client = createPublicClient({
  chain: arbitrum,
  transport: http(RPC_URL, { batch: true })
});

const OPERATOR_KEY = process.env.PRIVATE_KEY as `0x${string}`;
const EXECUTOR_ADDRESS = getAddress('0xb1aAc2079C52fd31e038Ec348505a0F55859D60f');

const UNI_QUOTER = getAddress('0x61fFE014bA17989E743c5F6cB21bF9697530B21e');
const PANCAKE_QUOTER = getAddress('0xB048Bbc1Ee6b733FFfCFb9e9CeF7375518e25997');
const CAMELOT_QUOTER = getAddress('0x0Fc73040b26E9bC8514fA028D998E73A254Fa76E');

const UNI_QUOTER_ABI = parseAbi([
  'function quoteExactInputSingle((address tokenIn, address tokenOut, uint256 amountIn, uint24 fee, uint160 sqrtPriceLimitX96)) external returns (uint256 amountOut, uint160 sqrtPriceX96After, uint32 initializedTicksCrossed, uint256 gasEstimate)'
]);

const CAMELOT_QUOTER_ABI = parseAbi([
  'function quoteExactInputSingle(address tokenIn, address tokenOut, uint256 amountIn, uint160 limitSqrtPrice) external returns (uint256 amountOut, uint16 fee)'
]);

const EXECUTOR_ABI = parseAbi([
  'struct TriangularHop { address tokenIn; address tokenOut; uint8 venue; uint24 fee; uint256 amountIn; }',
  'struct TriangularParams { address flashToken; uint256 flashAmount; uint256 minProfit; TriangularHop[] hops; }',
  'function executeTriangularArbitrage(TriangularParams calldata params) external',
  'struct SplitPairLeg { address targetToken; uint256 amountIn; uint8 buyVenue; uint8 sellVenue; uint24 buyFee; uint24 sellFee; }',
  'struct MultiSplitPairParams { address flashToken; uint256 flashAmount; uint256 minProfit; SplitPairLeg[] legs; }',
  'function executeMultiSplitPairArbitrage(MultiSplitPairParams calldata params) external'
]);

const USDC = getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831');
const WETH = getAddress('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1');
const WBTC = getAddress('0x2f2a2543B76A4166549F7aaB2e75Bef0aefC5B0f');

const TOKENS = {
  CHIP: { address: getAddress('0x0C1c1C109FE34733fca54b82d7B46B75CFb71F6e') },
  tBTC: { address: getAddress('0x6c84a8f1c29108F47a79964b5Fe888D4f4D0dE40') },
  LDO:  { address: getAddress('0x13Ad51ed4F1B7e9Dc168d8a00cB3f4dDD85EfA60') },
  ZRO:  { address: getAddress('0x6985884C4392D348587B19cb9eAAf157F13271cd') },
  Cake: { address: getAddress('0x1b896893dfc86bb67Cf57767298b9073D2c1bA2c') },
  XAI:  { address: getAddress('0x4Cb9a7AE498CEDcBb5EAe9f25736aE7d428C9D66') }
};

enum DexVenue { PANCAKESWAP_V3 = 0, CAMELOT_V3 = 1, UNISWAP_V3 = 2 }

async function quoteLeg(venue: DexVenue, tokenIn: `0x${string}`, tokenOut: `0x${string}`, fee: number, amountIn: bigint): Promise<bigint | null> {
  if (amountIn <= 0n) return 0n;
  try {
    if (venue === DexVenue.CAMELOT_V3) {
      const res = await client.simulateContract({
        address: CAMELOT_QUOTER,
        abi: CAMELOT_QUOTER_ABI,
        functionName: 'quoteExactInputSingle',
        args: [tokenIn, tokenOut, amountIn, 0n]
      });
      return res.result[0];
    } else {
      const quoter = venue === DexVenue.PANCAKESWAP_V3 ? PANCAKE_QUOTER : UNI_QUOTER;
      const res = await client.simulateContract({
        address: quoter,
        abi: UNI_QUOTER_ABI,
        functionName: 'quoteExactInputSingle',
        args: [{ tokenIn, tokenOut, amountIn, fee, sqrtPriceLimitX96: 0n }]
      });
      return res.result[0];
    }
  } catch {
    return null;
  }
}

// Dynamic Continuous Borrow Sizes
const DYNAMIC_SIZES = [100, 250, 600, 1500, 3500, 7500, 16000, 32000, 64000];

async function main() {
  console.log('================================================================================');
  console.log('PORTFOLIO ENGINE: OPTIMIZED MULTI-SPLIT & ASYMMETRIC RATIO ALLOCATIONS');
  console.log('Timestamp:', new Date().toISOString());
  console.log('================================================================================\n');

  // Let us evaluate 4 asymmetric portfolio multi-split strategies:
  // Strategy A: 60% tBTC (low fee 16 bps) + 20% LDO + 20% CHIP
  // Strategy B: 50% tBTC + 30% Cake + 20% LDO
  // Strategy C: 40% tBTC + 30% XAI + 30% LDO
  // Strategy D: 50% LDO (Reverse triangular) + 50% tBTC (4-hop)

  const strategies = [
    {
      name: 'Asymmetric 3-Way: 60% tBTC (4-Hop) + 20% LDO + 20% CHIP',
      run: async (usd: number) => {
        const totalIn = parseUnits(usd.toString(), 6);
        const tbtcIn = (totalIn * 60n) / 100n;
        const ldoIn = (totalIn * 20n) / 100n;
        const chipIn = totalIn - tbtcIn - ldoIn;

        // tBTC leg
        const t1 = await quoteLeg(DexVenue.UNISWAP_V3, USDC, WBTC, 500, tbtcIn);
        const t2 = t1 ? await quoteLeg(DexVenue.UNISWAP_V3, WBTC, TOKENS.tBTC.address, 100, t1) : null;
        const t3 = t2 ? await quoteLeg(DexVenue.UNISWAP_V3, TOKENS.tBTC.address, WETH, 500, t2) : null;
        const tOut = t3 ? await quoteLeg(DexVenue.UNISWAP_V3, WETH, USDC, 500, t3) : null;

        // LDO leg
        const l1 = await quoteLeg(DexVenue.UNISWAP_V3, USDC, TOKENS.LDO.address, 3000, ldoIn);
        const l2 = l1 ? await quoteLeg(DexVenue.UNISWAP_V3, TOKENS.LDO.address, WETH, 3000, l1) : null;
        const lOut = l2 ? await quoteLeg(DexVenue.UNISWAP_V3, WETH, USDC, 500, l2) : null;

        // CHIP leg
        const c1 = await quoteLeg(DexVenue.UNISWAP_V3, USDC, TOKENS.CHIP.address, 100, chipIn);
        const cOut = c1 ? await quoteLeg(DexVenue.UNISWAP_V3, TOKENS.CHIP.address, USDC, 3000, c1) : null;

        if (!tOut || !lOut || !cOut) return null;
        const totalOut = tOut + lOut + cOut;
        const diff = totalOut - totalIn;
        const profit = Number(formatUnits(diff, 6));
        return { usd, profit, bps: (profit / usd) * 10000 };
      }
    },
    {
      name: 'Hybrid Dual: 50% tBTC (4-Hop) + 50% LDO Triangular',
      run: async (usd: number) => {
        const totalIn = parseUnits(usd.toString(), 6);
        const half = totalIn / 2n;

        // tBTC
        const t1 = await quoteLeg(DexVenue.UNISWAP_V3, USDC, WBTC, 500, half);
        const t2 = t1 ? await quoteLeg(DexVenue.UNISWAP_V3, WBTC, TOKENS.tBTC.address, 100, t1) : null;
        const t3 = t2 ? await quoteLeg(DexVenue.UNISWAP_V3, TOKENS.tBTC.address, WETH, 500, t2) : null;
        const tOut = t3 ? await quoteLeg(DexVenue.UNISWAP_V3, WETH, USDC, 500, t3) : null;

        // LDO
        const l1 = await quoteLeg(DexVenue.UNISWAP_V3, USDC, TOKENS.LDO.address, 3000, half);
        const l2 = l1 ? await quoteLeg(DexVenue.UNISWAP_V3, TOKENS.LDO.address, WETH, 3000, l1) : null;
        const lOut = l2 ? await quoteLeg(DexVenue.UNISWAP_V3, WETH, USDC, 500, l2) : null;

        if (!tOut || !lOut) return null;
        const totalOut = tOut + lOut;
        const diff = totalOut - totalIn;
        const profit = Number(formatUnits(diff, 6));
        return { usd, profit, bps: (profit / usd) * 10000 };
      }
    },
    {
      name: 'Cross-DEX Multi-Split: 50% tBTC (4-Hop) + 50% Cake (PancakeSwap v3)',
      run: async (usd: number) => {
        const totalIn = parseUnits(usd.toString(), 6);
        const half = totalIn / 2n;

        // tBTC
        const t1 = await quoteLeg(DexVenue.UNISWAP_V3, USDC, WBTC, 500, half);
        const t2 = t1 ? await quoteLeg(DexVenue.UNISWAP_V3, WBTC, TOKENS.tBTC.address, 100, t1) : null;
        const t3 = t2 ? await quoteLeg(DexVenue.UNISWAP_V3, TOKENS.tBTC.address, WETH, 500, t2) : null;
        const tOut = t3 ? await quoteLeg(DexVenue.UNISWAP_V3, WETH, USDC, 500, t3) : null;

        // Cake on PancakeSwap v3
        const c1 = await quoteLeg(DexVenue.PANCAKESWAP_V3, USDC, TOKENS.Cake.address, 2500, half);
        const c2 = c1 ? await quoteLeg(DexVenue.PANCAKESWAP_V3, TOKENS.Cake.address, WETH, 2500, c1) : null;
        const cOut = c2 ? await quoteLeg(DexVenue.UNISWAP_V3, WETH, USDC, 500, c2) : null;

        if (!tOut || !cOut) return null;
        const totalOut = tOut + cOut;
        const diff = totalOut - totalIn;
        const profit = Number(formatUnits(diff, 6));
        return { usd, profit, bps: (profit / usd) * 10000 };
      }
    }
  ];

  for (const strat of strategies) {
    console.log(`Evaluating Strategy: ${strat.name}`);
    let bestResult: any = null;

    for (const size of DYNAMIC_SIZES) {
      const res = await strat.run(size);
      if (!res) continue;
      if (!bestResult || res.profit > bestResult.profit) {
        bestResult = res;
      }
      if (res.profit > 1.0) {
        console.log(`  🎉 Target Hit! Size: $${size} | Profit: +$${res.profit.toFixed(2)} (${res.bps.toFixed(1)} bps)`);
      }
    }

    if (bestResult) {
      console.log(`  -> Best Funding: $${bestResult.usd} | Profit: ${bestResult.profit > 0 ? '+' : ''}$${bestResult.profit.toFixed(2)} (${bestResult.bps.toFixed(1)} bps)\n`);
    } else {
      console.log(`  -> Insufficient depth across test sizes.\n`);
    }
  }
}

main().catch(console.error);
