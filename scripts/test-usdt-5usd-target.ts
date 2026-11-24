import {
  createPublicClient,
  http,
  getAddress,
  parseUnits,
  formatUnits,
  parseAbi
} from 'viem';
import { arbitrum } from 'viem/chains';
import { FLASH_EXECUTOR_ABI } from './contracts/ArbitrumFlashLoanExecutorArtifact.js';

const client = createPublicClient({
  chain: arbitrum,
  transport: http('https://arb1.arbitrum.io/rpc')
});

const TOKENS = {
  USDT: getAddress('0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9'),
  USDC: getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831'),
  WETH: getAddress('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1'),
  ARB: getAddress('0x912CE59144191C1204E64559FE8253a0e49E6548'),
  WBTC: getAddress('0x2f2a2543B76A4166549F7aaB2e75Bef0aefC5B0f'),
  LINK: getAddress('0xf97f4df75117a78c1A5a0DBb814Af92458539FB4')
};

const EXECUTOR = getAddress('0x8fcfe59c5c1dcdf5e570984bd88b58ca0e31e9e0');
const WALLET = getAddress('0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a');

enum DexVenue {
  CAMELOT_V3 = 0,
  UNISWAP_V3 = 1,
  PANCAKESWAP_V3 = 2
}

async function main() {
  console.log('=== INVESTIGATING $5 USDT PROFIT FEASIBILITY ON ARBITRUM ONE ===\n');

  const routes = [
    // 1. WETH / USDT
    {
      name: 'WETH/USDT: Uni 500 -> Camelot v3',
      target: TOKENS.WETH,
      buyVenue: DexVenue.UNISWAP_V3,
      sellVenue: DexVenue.CAMELOT_V3,
      uniFee: 500
    },
    {
      name: 'WETH/USDT: Camelot v3 -> Uni 500',
      target: TOKENS.WETH,
      buyVenue: DexVenue.CAMELOT_V3,
      sellVenue: DexVenue.UNISWAP_V3,
      uniFee: 500
    },
    {
      name: 'WETH/USDT: Pancake 100 -> Uni 100',
      target: TOKENS.WETH,
      buyVenue: DexVenue.PANCAKESWAP_V3,
      sellVenue: DexVenue.UNISWAP_V3,
      uniFee: 100
    },
    {
      name: 'WETH/USDT: Uni 100 -> Pancake 100',
      target: TOKENS.WETH,
      buyVenue: DexVenue.UNISWAP_V3,
      sellVenue: DexVenue.PANCAKESWAP_V3,
      uniFee: 100
    },
    // 2. ARB / USDT
    {
      name: 'ARB/USDT: Pancake 100 -> Uni 100',
      target: TOKENS.ARB,
      buyVenue: DexVenue.PANCAKESWAP_V3,
      sellVenue: DexVenue.UNISWAP_V3,
      uniFee: 100
    },
    {
      name: 'ARB/USDT: Uni 100 -> Pancake 100',
      target: TOKENS.ARB,
      buyVenue: DexVenue.UNISWAP_V3,
      sellVenue: DexVenue.PANCAKESWAP_V3,
      uniFee: 100
    },
    {
      name: 'ARB/USDT: Pancake 100 -> Uni 500',
      target: TOKENS.ARB,
      buyVenue: DexVenue.PANCAKESWAP_V3,
      sellVenue: DexVenue.UNISWAP_V3,
      uniFee: 500
    },
    // 3. WBTC / USDT
    {
      name: 'WBTC/USDT: Pancake 100 -> Uni 100',
      target: TOKENS.WBTC,
      buyVenue: DexVenue.PANCAKESWAP_V3,
      sellVenue: DexVenue.UNISWAP_V3,
      uniFee: 100
    },
    {
      name: 'WBTC/USDT: Uni 100 -> Pancake 100',
      target: TOKENS.WBTC,
      buyVenue: DexVenue.UNISWAP_V3,
      sellVenue: DexVenue.PANCAKESWAP_V3,
      uniFee: 100
    },
    // 4. USDC / USDT
    {
      name: 'USDC/USDT: Camelot v3 -> Uni 100',
      target: TOKENS.USDC,
      buyVenue: DexVenue.CAMELOT_V3,
      sellVenue: DexVenue.UNISWAP_V3,
      uniFee: 100
    },
    {
      name: 'USDC/USDT: Pancake 100 -> Uni 100',
      target: TOKENS.USDC,
      buyVenue: DexVenue.PANCAKESWAP_V3,
      sellVenue: DexVenue.UNISWAP_V3,
      uniFee: 100
    }
  ];

  const testSizes = [10, 25, 50, 100, 250, 500, 1000, 2500, 5000, 10000, 25000, 50000];

  for (const r of routes) {
    console.log(`Evaluating Route: ${r.name}`);
    let bestNetUsdt = -Infinity;
    let bestSize = 0;

    for (const size of testSizes) {
      const flashAmount = parseUnits(size.toString(), 6);
      const minProfit = parseUnits('5', 6); // 5.00 USDT hurdle

      // Test with minProfit = 5 USDT
      const arbParams = {
        flashToken: TOKENS.USDT,
        flashAmount,
        targetToken: r.target,
        buyVenue: r.buyVenue,
        sellVenue: r.sellVenue,
        uniFee: r.uniFee,
        minProfit
      };

      try {
        await client.simulateContract({
          address: EXECUTOR,
          abi: FLASH_EXECUTOR_ABI,
          functionName: 'executeDexPairArbitrage',
          args: [arbParams],
          account: WALLET
        });

        console.log(`  🔥 [HIT >= $5 PROFIT!] Size: $${size} USDT | Route: ${r.name}`);
        bestNetUsdt = 5;
        bestSize = size;
        break;
      } catch (e: any) {
        // Did not pass with minProfit = 5 USDT.
        // Let's test with minProfit = 1n to see what actual profit or loss was
        try {
          await client.simulateContract({
            address: EXECUTOR,
            abi: FLASH_EXECUTOR_ABI,
            functionName: 'executeDexPairArbitrage',
            args: [{ ...arbParams, minProfit: 1n }],
            account: WALLET
          });
          console.log(`  ✅ Positive at $${size} USDT (passed with minProfit >= 1n, but < $5 USDT)`);
        } catch {
          // Reverted (slippage / fees exceeded return)
        }
      }
    }
    console.log('');
  }
}

main().catch(console.error);
