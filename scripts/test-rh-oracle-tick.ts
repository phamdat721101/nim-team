import { initRobinhoodOperatorContext } from './lib/live-config.js';
import { parseAbi } from 'viem';

const ORACLE_ABI = parseAbi([
  'function latestRoundData() external view returns (uint80 roundId, int256 answer, uint256 startedAt, uint256 updatedAt, uint80 answeredInRound)',
  'function price() external view returns (uint256)'
]);

async function check() {
  const ctx = await initRobinhoodOperatorContext();

  const feeds = [
    { name: 'NVDA Morpho Oracle', addr: '0xC5b8A6C5fDF14f9744dB1C8595f49E42Ce23031a' },
    { name: 'NVDA Chainlink Aggregator', addr: '0x379EC4f7C378F34a1B47E4F3cbeBCbAC3E8E9F15' },
    { name: 'SPY Morpho Oracle', addr: '0xe8dAb19184f72b5a5a9d51A6C50A1b04b0669ce7' },
    { name: 'COIN Morpho Oracle', addr: '0x05dd0593082aEA1f5fBbE560D0a6a4D52451e980' }
  ];

  for (const f of feeds) {
    try {
      const price = await ctx.publicClient.readContract({
        address: f.addr as `0x${string}`,
        abi: ORACLE_ABI,
        functionName: 'price'
      });
      console.log(`Feed ${f.name} price():`, price.toString());
    } catch {
      try {
        const round = await ctx.publicClient.readContract({
          address: f.addr as `0x${string}`,
          abi: ORACLE_ABI,
          functionName: 'latestRoundData'
        });
        console.log(`Feed ${f.name} latestRoundData(): Round ${round[0]} Answer ${round[1]} UpdatedAt ${new Date(Number(round[3])*1000).toISOString()}`);
      } catch (err: any) {
        console.log(`Feed ${f.name} failed:`, err.message);
      }
    }
  }
}

check().catch(console.error);
