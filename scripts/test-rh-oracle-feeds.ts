import { parseAbi } from 'viem';
import { initRobinhoodOperatorContext } from './lib/live-config.js';

const STOCK_ORACLES: Record<string, `0x${string}`> = {
  NVDA: '0xC5b8A6C5fDF14f9744dB1C8595f49E42Ce23031a',
  TSLA: '0xCa76875634e0b9759AA6610dC3092e92fcefE46E',
  SPY: '0xe8dAb19184f72b5a5a9d51A6C50A1b04b0669ce7',
  COIN: '0x05dd0593082aEA1f5fBbE560D0a6a4D52451e980',
  GOOGL: '0x75e5f0E2Fa72E6633371868EC62Ddeaf534914D0',
  AAPL: '0xD625d488D552775D2867194C618B945E5dDfE097',
};

const ORACLE_ABI = parseAbi([
  'function price() external view returns (uint256)',
  'function BASE_FEED_1() external view returns (address)',
  'function BASE_FEED_2() external view returns (address)',
  'function baseFeed() external view returns (address)',
  'function feed() external view returns (address)',
  'function aggregator() external view returns (address)'
]);

async function main() {
  const ctx = await initRobinhoodOperatorContext();
  const client = ctx.publicClient;

  console.log('--- Probing Robinhood Stock Morpho Oracles ---');
  for (const [sym, addr] of Object.entries(STOCK_ORACLES)) {
    try {
      const p = await client.readContract({
        address: addr,
        abi: ORACLE_ABI,
        functionName: 'price'
      });
      console.log(`[${sym}] price(): ${p.toString()} (approx $${(Number(p) / 1e36).toFixed(4)})`);
    } catch (e: any) {
      console.log(`[${sym}] price() failed: ${e.message}`);
    }

    // Try finding underlying aggregator
    for (const getter of ['BASE_FEED_1', 'BASE_FEED_2', 'baseFeed', 'feed', 'aggregator'] as const) {
      try {
        const feedAddr = await client.readContract({
          address: addr,
          abi: ORACLE_ABI,
          functionName: getter
        });
        console.log(`  -> ${getter}: ${feedAddr}`);
      } catch (e) {}
    }
  }
}

main().catch(console.error);
