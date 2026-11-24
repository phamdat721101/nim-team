import { createPublicClient, http, getAddress, parseAbi, parseUnits, formatUnits } from 'viem';
import { arbitrum } from 'viem/chains';

const client = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });

const EXECUTOR = getAddress('0x8fcfe59c5c1dcdf5e570984bd88b58ca0e31e9e0');
const OPERATOR = getAddress('0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a');

const FLASH_EXECUTOR_ABI = parseAbi([
  'function executeDexPairArbitrage((address flashToken, uint256 flashAmount, address targetToken, uint8 buyVenue, uint8 sellVenue, uint24 uniFee, uint256 minProfit)) external returns (uint256 netProfit)'
]);

enum DexVenue {
  CAMELOT_V3 = 0,
  UNISWAP_V3 = 1,
  PANCAKESWAP_V3 = 2
}

const TOKENS = {
  WETH: getAddress('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1'),
  USDC: getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831'),
  ARB: getAddress('0x912CE59144191C1204E64559FE8253a0e49E6548'),
  GNS: getAddress('0x18c11FD286C5EC11c3b683Caa813B77f5163A122'),
  GMX: getAddress('0xfc5A1A6EB076a2C7aD06eD22C90d7E710E35ad0a'),
  RDNT: getAddress('0x3082CC23568eA640225c2467653dB90e9250AaA0'),
  MAGIC: getAddress('0x539bdE0d7Dbd336b79148AA742883198BBF60342'),
  PENDLE: getAddress('0x0c880f6761F1af8d9Aa9C466984b80DAb9a8c9e8')
};

interface TestCand {
  name: string;
  flashToken: `0x${string}`;
  flashSymbol: 'USDC' | 'WETH';
  targetToken: `0x${string}`;
  buyVenue: DexVenue;
  sellVenue: DexVenue;
  uniFee: number;
  testSizesUsd: number[];
}

const CANDIDATES: TestCand[] = [
  // 1. ARB / USDC: Buy Uni (5bps) -> Sell Pancake (1bps) -> wait, executor uses uniFee for both uni & pancake
  {
    name: 'ARB / USDC (Buy Uni 5bps -> Sell Camelot)',
    flashToken: TOKENS.USDC,
    flashSymbol: 'USDC',
    targetToken: TOKENS.ARB,
    buyVenue: DexVenue.UNISWAP_V3,
    sellVenue: DexVenue.CAMELOT_V3,
    uniFee: 500,
    testSizesUsd: [100, 250, 500, 1000]
  },
  {
    name: 'ARB / USDC (Buy Camelot -> Sell Uni 5bps)',
    flashToken: TOKENS.USDC,
    flashSymbol: 'USDC',
    targetToken: TOKENS.ARB,
    buyVenue: DexVenue.CAMELOT_V3,
    sellVenue: DexVenue.UNISWAP_V3,
    uniFee: 500,
    testSizesUsd: [100, 250, 500, 1000]
  },
  {
    name: 'ARB / WETH (Buy Camelot -> Sell Pancake 1bps / 5bps)',
    flashToken: TOKENS.WETH,
    flashSymbol: 'WETH',
    targetToken: TOKENS.ARB,
    buyVenue: DexVenue.CAMELOT_V3,
    sellVenue: DexVenue.PANCAKESWAP_V3,
    uniFee: 100,
    testSizesUsd: [100, 250, 500, 1000]
  },
  {
    name: 'GNS / USDC (Buy Uni 5bps -> Sell Camelot)',
    flashToken: TOKENS.USDC,
    flashSymbol: 'USDC',
    targetToken: TOKENS.GNS,
    buyVenue: DexVenue.UNISWAP_V3,
    sellVenue: DexVenue.CAMELOT_V3,
    uniFee: 500,
    testSizesUsd: [50, 100, 200, 500]
  },
  {
    name: 'GMX / USDC (Buy Camelot -> Sell Uni 30bps)',
    flashToken: TOKENS.USDC,
    flashSymbol: 'USDC',
    targetToken: TOKENS.GMX,
    buyVenue: DexVenue.CAMELOT_V3,
    sellVenue: DexVenue.UNISWAP_V3,
    uniFee: 3000,
    testSizesUsd: [50, 100, 200, 500]
  },
  {
    name: 'RDNT / WETH (Buy Camelot -> Sell Uni 30bps)',
    flashToken: TOKENS.WETH,
    flashSymbol: 'WETH',
    targetToken: TOKENS.RDNT,
    buyVenue: DexVenue.CAMELOT_V3,
    sellVenue: DexVenue.UNISWAP_V3,
    uniFee: 3000,
    testSizesUsd: [50, 100, 200, 500]
  },
  {
    name: 'MAGIC / WETH (Buy Camelot -> Sell Uni 30bps)',
    flashToken: TOKENS.WETH,
    flashSymbol: 'WETH',
    targetToken: TOKENS.MAGIC,
    buyVenue: DexVenue.CAMELOT_V3,
    sellVenue: DexVenue.UNISWAP_V3,
    uniFee: 3000,
    testSizesUsd: [50, 100, 200, 500]
  }
];

async function main() {
  console.log('Testing Preflight eth_call Simulation on Executor Contract for Altcoins...');
  console.log('Executor Address:', EXECUTOR);

  for (const cand of CANDIDATES) {
    console.log(`\n================================================================`);
    console.log(`Candidate: ${cand.name}`);
    console.log(`Flash: ${cand.flashSymbol} | Target: ${cand.targetToken}`);
    console.log(`Route: ${DexVenue[cand.buyVenue]} -> ${DexVenue[cand.sellVenue]}`);
    console.log(`================================================================`);

    for (const sizeUsd of cand.testSizesUsd) {
      let flashAmount: bigint;
      if (cand.flashSymbol === 'USDC') {
        flashAmount = parseUnits(sizeUsd.toString(), 6);
      } else {
        const eth = sizeUsd / 2720;
        flashAmount = parseUnits(eth.toFixed(6), 18);
      }

      // minProfit set to 1 wei to see if it produces ANY net profit
      const minProfit = 1n;

      const params = {
        flashToken: cand.flashToken,
        flashAmount,
        targetToken: cand.targetToken,
        buyVenue: cand.buyVenue,
        sellVenue: cand.sellVenue,
        uniFee: cand.uniFee,
        minProfit
      };

      try {
        const res = await client.simulateContract({
          address: EXECUTOR,
          abi: FLASH_EXECUTOR_ABI,
          functionName: 'executeDexPairArbitrage',
          args: [params],
          account: OPERATOR
        });

        const profitDec = cand.flashSymbol === 'USDC' ? 6 : 18;
        const profit = formatUnits(res.result, profitDec);
        console.log(`  ✅ $${sizeUsd} size: SUCCESS! Net Profit: +${profit} ${cand.flashSymbol} (Passed eth_call!)`);
      } catch (err: any) {
        const reason = err.shortMessage || err.message;
        console.log(`  ❌ $${sizeUsd} size: Reverted (${reason.slice(0, 80)})`);
      }
    }
  }
}

main().catch(console.error);
