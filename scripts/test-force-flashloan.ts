import {
  createPublicClient,
  createWalletClient,
  http,
  parseUnits,
  formatUnits,
  formatEther,
  getAddress
} from 'viem';
import { arbitrum } from 'viem/chains';
import { FLASH_EXECUTOR_ABI } from './contracts/ArbitrumFlashLoanExecutorArtifact.js';
import { initOperatorContext } from './lib/live-config.js';

const client = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });

const EXECUTOR = getAddress('0x8fcfe59c5c1dcdf5e570984bd88b58ca0e31e9e0');
const TOKENS = {
  WETH: getAddress('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1'),
  ARB: getAddress('0x912CE59144191C1204E64559FE8253a0e49E6548'),
  USDC: getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831'),
  weETH: getAddress('0x35751007a407ca6FEFfE80b3cB397736D2cf4dbe')
};

enum DexVenue {
  CAMELOT_V3 = 0,
  UNISWAP_V3 = 1,
  PANCAKESWAP_V3 = 2
}

async function main() {
  const ctx = await initOperatorContext();
  console.log(`Operator Account: ${ctx.account.address}`);
  console.log(`Flash Executor:   ${EXECUTOR}`);

  const testConfigs = [
    {
      name: 'ARB / USDC (Buy Pancake 100 -> Sell Camelot)',
      flashToken: TOKENS.USDC,
      targetToken: TOKENS.ARB,
      flashAmounts: [parseUnits('25', 6), parseUnits('50', 6), parseUnits('100', 6), parseUnits('250', 6), parseUnits('500', 6)],
      buyVenue: DexVenue.PANCAKESWAP_V3,
      sellVenue: DexVenue.CAMELOT_V3,
      uniFee: 100,
      minProfit: 0n
    },
    {
      name: 'ARB / USDC (Buy Pancake 100 -> Sell Uni 500)',
      flashToken: TOKENS.USDC,
      targetToken: TOKENS.ARB,
      flashAmounts: [parseUnits('25', 6), parseUnits('50', 6), parseUnits('100', 6), parseUnits('250', 6)],
      buyVenue: DexVenue.PANCAKESWAP_V3,
      sellVenue: DexVenue.UNISWAP_V3,
      uniFee: 500,
      minProfit: 0n
    },
    {
      name: 'ARB / WETH (Buy Pancake 100 -> Sell Camelot)',
      flashToken: TOKENS.WETH,
      targetToken: TOKENS.ARB,
      flashAmounts: [parseUnits('0.005', 18), parseUnits('0.01', 18), parseUnits('0.02', 18), parseUnits('0.05', 18), parseUnits('0.1', 18)],
      buyVenue: DexVenue.PANCAKESWAP_V3,
      sellVenue: DexVenue.CAMELOT_V3,
      uniFee: 100,
      minProfit: 0n
    },
    {
      name: 'ARB / WETH (Buy Pancake 100 -> Sell Uni 500)',
      flashToken: TOKENS.WETH,
      targetToken: TOKENS.ARB,
      flashAmounts: [parseUnits('0.005', 18), parseUnits('0.01', 18), parseUnits('0.02', 18), parseUnits('0.05', 18)],
      buyVenue: DexVenue.PANCAKESWAP_V3,
      sellVenue: DexVenue.UNISWAP_V3,
      uniFee: 500,
      minProfit: 0n
    },
    {
      name: 'weETH / WETH (Buy Pancake 100 -> Sell Camelot)',
      flashToken: TOKENS.WETH,
      targetToken: TOKENS.weETH,
      flashAmounts: [parseUnits('0.005', 18), parseUnits('0.01', 18), parseUnits('0.05', 18), parseUnits('0.1', 18), parseUnits('0.25', 18)],
      buyVenue: DexVenue.PANCAKESWAP_V3,
      sellVenue: DexVenue.CAMELOT_V3,
      uniFee: 100,
      minProfit: 0n
    },
    {
      name: 'weETH / WETH (Buy Camelot -> Sell Pancake 100)',
      flashToken: TOKENS.WETH,
      targetToken: TOKENS.weETH,
      flashAmounts: [parseUnits('0.005', 18), parseUnits('0.01', 18), parseUnits('0.05', 18), parseUnits('0.1', 18)],
      buyVenue: DexVenue.CAMELOT_V3,
      sellVenue: DexVenue.PANCAKESWAP_V3,
      uniFee: 100,
      minProfit: 0n
    }
  ];

  for (const cfg of testConfigs) {
    console.log(`\n======================================================`);
    console.log(`Testing Route: ${cfg.name}`);
    for (const amt of cfg.flashAmounts) {
      const arbParams = {
        flashToken: cfg.flashToken,
        flashAmount: amt,
        targetToken: cfg.targetToken,
        buyVenue: cfg.buyVenue,
        sellVenue: cfg.sellVenue,
        uniFee: cfg.uniFee,
        minProfit: cfg.minProfit
      };

      try {
        const sim = await client.simulateContract({
          address: EXECUTOR,
          abi: FLASH_EXECUTOR_ABI,
          functionName: 'executeDexPairArbitrage',
          args: [arbParams],
          account: ctx.account.address
        });
        console.log(`  🎉 SIZE ${amt.toString()} PASSED SIMULATION!`, sim);
      } catch (err: any) {
        console.log(`  Size ${amt.toString()} Reverted: ${err.shortMessage || err.message}`);
      }
    }
  }
}

main().catch(console.error);
