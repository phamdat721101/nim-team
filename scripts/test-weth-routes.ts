import {
  createPublicClient,
  http,
  getAddress,
  parseUnits,
  formatUnits,
  formatEther,
  parseAbi
} from 'viem';
import { arbitrum } from 'viem/chains';
import { FLASH_EXECUTOR_ABI } from './contracts/ArbitrumFlashLoanExecutorArtifact.js';

const client = createPublicClient({
  chain: arbitrum,
  transport: http('https://arb1.arbitrum.io/rpc')
});

const TOKENS = {
  WETH: getAddress('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1'),
  ARB: getAddress('0x912CE59144191C1204E64559FE8253a0e49E6548'),
  WBTC: getAddress('0x2f2a2543B76A4166549F7aaB2e75Bef0aefC5B0f'),
  weETH: getAddress('0x35751007a407ca6FEFfE80b3cB397736D2cf4dbe'),
  wstETH: getAddress('0x5979D7b546E38E414F7E9822514be443A4800529'),
  GMX: getAddress('0xfc5A1A6EB076a2C7aD06eD22C90d7E710E35ad0a'),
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
  console.log('=== TESTING WETH FLASH LOAN ROUTES ON NITRO ===\n');

  const candidates = [
    // 1. ARB / WETH: Pancake 100 -> Camelot
    {
      name: 'ARB / WETH (Pancake 100 -> Camelot)',
      targetToken: TOKENS.ARB,
      buyVenue: DexVenue.PANCAKESWAP_V3,
      sellVenue: DexVenue.CAMELOT_V3,
      uniFee: 100
    },
    // 2. ARB / WETH: Camelot -> Pancake 100
    {
      name: 'ARB / WETH (Camelot -> Pancake 100)',
      targetToken: TOKENS.ARB,
      buyVenue: DexVenue.CAMELOT_V3,
      sellVenue: DexVenue.PANCAKESWAP_V3,
      uniFee: 100
    },
    // 3. weETH / WETH: Pancake 100 -> Camelot
    {
      name: 'weETH / WETH (Pancake 100 -> Camelot)',
      targetToken: TOKENS.weETH,
      buyVenue: DexVenue.PANCAKESWAP_V3,
      sellVenue: DexVenue.CAMELOT_V3,
      uniFee: 100
    },
    // 4. weETH / WETH: Camelot -> Pancake 100
    {
      name: 'weETH / WETH (Camelot -> Pancake 100)',
      targetToken: TOKENS.weETH,
      buyVenue: DexVenue.CAMELOT_V3,
      sellVenue: DexVenue.PANCAKESWAP_V3,
      uniFee: 100
    },
    // 5. wstETH / WETH: Uni 100 -> Camelot
    {
      name: 'wstETH / WETH (Uni 100 -> Camelot)',
      targetToken: TOKENS.wstETH,
      buyVenue: DexVenue.UNISWAP_V3,
      sellVenue: DexVenue.CAMELOT_V3,
      uniFee: 100
    },
    // 6. wstETH / WETH: Camelot -> Uni 100
    {
      name: 'wstETH / WETH (Camelot -> Uni 100)',
      targetToken: TOKENS.wstETH,
      buyVenue: DexVenue.CAMELOT_V3,
      sellVenue: DexVenue.UNISWAP_V3,
      uniFee: 100
    }
  ];

  const testAmountsEth = ['0.0005', '0.001', '0.002', '0.005', '0.01', '0.05', '0.1', '0.5', '1.0'];

  for (const c of candidates) {
    for (const ethStr of testAmountsEth) {
      const flashAmount = parseUnits(ethStr, 18);
      const arbParams = {
        flashToken: TOKENS.WETH,
        flashAmount,
        targetToken: c.targetToken,
        buyVenue: c.buyVenue,
        sellVenue: c.sellVenue,
        uniFee: c.uniFee,
        minProfit: 1n // > 0 wei
      };

      try {
        await client.simulateContract({
          address: EXECUTOR,
          abi: FLASH_EXECUTOR_ABI,
          functionName: 'executeDexPairArbitrage',
          args: [arbParams],
          account: WALLET
        });
        console.log(`🎉 [PROFITABLE WETH ARB FOUND!]`);
        console.log(`   Route: ${c.name} | Borrow: ${ethStr} WETH (~$${(parseFloat(ethStr) * 2720).toFixed(2)})`);
        console.log(`   Parameters:`, arbParams);
      } catch (e: any) {
        // Not profitable
      }
    }
  }
}

main().catch(console.error);
