import { initRobinhoodOperatorContext } from './lib/live-config.js';
import { parseAbi } from 'viem';

const STOCK_PROXIES: Record<string, string> = {
  NVDA: '0x379EC4f7C378F34a1B47E4F3cbeBCbAC3E8E9F15',
  TSLA: '0x4A1166a659A55625345e9515b32adECea5547C38',
  SPY: '0xa68CA83408bE3f78d1c58a82081c619e9d21486d',
  COIN: '0xA3a468A452940B7D6b69991207B508c609a98Ef2',
  GOOGL: '0xA04EE5c4c8827F17e82f93bE9e19DeA221A749a8',
  AAPL: '0x6B22A786bAa607d76728168703a39Ea9C99f2cD0'
};

const AGG_ABI = parseAbi([
  'function latestRoundData() external view returns (uint80 roundId, int256 answer, uint256 startedAt, uint256 updatedAt, uint80 answeredInRound)'
]);

async function check() {
  const ctx = await initRobinhoodOperatorContext();
  const block = await ctx.publicClient.getBlockNumber();
  console.log('Current Robinhood Chain Block:', block.toString());

  for (const [sym, addr] of Object.entries(STOCK_PROXIES)) {
    try {
      const res = await ctx.publicClient.readContract({
        address: addr as any,
        abi: AGG_ABI,
        functionName: 'latestRoundData'
      });
      const price = Number(res[1]) / 1e8;
      const updated = new Date(Number(res[3]) * 1000).toISOString();
      console.log(`${sym.padEnd(6)}: $${price.toFixed(2)} | Updated: ${updated}`);
    } catch (e: any) {
      console.log(`${sym.padEnd(6)}: Error - ${e.message?.slice(0, 40)}`);
    }
  }
}
check();
