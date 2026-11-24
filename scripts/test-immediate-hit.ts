import { createPublicClient, http, parseUnits, formatUnits, getAddress } from 'viem';
import { arbitrum } from 'viem/chains';
import { initOperatorContext } from './lib/live-config.js';
import { FLASH_EXECUTOR_ABI } from './contracts/ArbitrumFlashLoanExecutorArtifact.js';

const client = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });

const TOKENS = {
  USDC: getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831'),
  ARB: getAddress('0x912CE59144191C1204E64559FE8253a0e49E6548'),
  WETH: getAddress('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1'),
  weETH: getAddress('0x35751007a407ca6FEFfE80b3cB397736D2cf4dbe')
};

async function main() {
  const ctx = await initOperatorContext();
  const executor = ctx.executorAddress;
  console.log('Testing executor on current Arbitrum block:', executor);

  const candidates = [
    // ARB / USDC: Pancake (1bps) <-> Camelot
    { name: 'ARB/USDC Pan->Cam', flash: TOKENS.USDC, dec: 6, target: TOKENS.ARB, buy: 2, sell: 0, uniFee: 100, sizes: [1, 2, 3, 5, 10, 20] },
    { name: 'ARB/USDC Cam->Pan', flash: TOKENS.USDC, dec: 6, target: TOKENS.ARB, buy: 0, sell: 2, uniFee: 100, sizes: [1, 2, 3, 5, 10, 20] },
    // ARB / WETH: Camelot <-> Pancake
    { name: 'ARB/WETH Cam->Pan', flash: TOKENS.WETH, dec: 18, target: TOKENS.ARB, buy: 0, sell: 2, uniFee: 100, sizes: [0.0005, 0.001, 0.002, 0.005] },
    { name: 'ARB/WETH Pan->Cam', flash: TOKENS.WETH, dec: 18, target: TOKENS.ARB, buy: 2, sell: 0, uniFee: 100, sizes: [0.0005, 0.001, 0.002, 0.005] },
    // weETH / WETH
    { name: 'weETH/WETH Pan->Cam', flash: TOKENS.WETH, dec: 18, target: TOKENS.weETH, buy: 2, sell: 0, uniFee: 100, sizes: [0.001, 0.005, 0.01] }
  ];

  for (const c of candidates) {
    for (const sz of c.sizes) {
      const flashAmount = parseUnits(sz.toString(), c.dec);
      const minProfit = 1n; // At least 1 wei
      try {
        await ctx.publicClient.simulateContract({
          address: executor,
          abi: FLASH_EXECUTOR_ABI,
          functionName: 'executeDexPairArbitrage',
          args: [{
            flashToken: c.flash,
            flashAmount,
            targetToken: c.target,
            buyVenue: c.buy,
            sellVenue: c.sell,
            uniFee: c.uniFee,
            minProfit
          }],
          account: ctx.account.address
        });
        console.log(`🎉 [SUCCESS] Candidate ${c.name} at size ${sz} passed simulation!`);
      } catch (err: any) {
        // silent
      }
    }
  }
}

main().catch(console.error);
