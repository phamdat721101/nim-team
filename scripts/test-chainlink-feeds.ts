import { initOperatorContext, initBaseOperatorContext } from './lib/live-config.js';
import { parseAbi, getAddress, formatUnits } from 'viem';

const CHAINLINK_ABI = parseAbi([
  'function latestRoundData() view returns (uint80 roundId, int256 answer, uint256 startedAt, uint256 updatedAt, uint80 answeredInRound)',
  'function description() view returns (string)'
]);

async function main() {
  const arbCtx = await initOperatorContext();
  const baseCtx = await initBaseOperatorContext();

  const feeds = [
    { chain: 'arb', name: 'ETH/USD', address: '0x639Fe6ab55C921f74e7fac1ee960C0B6293ba612' },
    { chain: 'arb', name: 'BTC/USD', address: '0x6ce185860a4963106506C203335A2910413708e9' },
    { chain: 'base', name: 'ETH/USD', address: '0x71041dddad3595F9CEd3DcCFBe3D1F4b0a16Bb70' },
    { chain: 'base', name: 'BTC/USD (Aave SVR)', address: '0x3A932b286715abc4A86a4ACAF68A6cdD89E0d446' }
  ];

  for (const f of feeds) {
    const client = f.chain === 'arb' ? arbCtx.publicClient : baseCtx.publicClient;
    try {
      const addr = getAddress(f.address);
      const [desc, round] = await Promise.all([
        client.readContract({ address: addr, abi: CHAINLINK_ABI, functionName: 'description' }).catch(() => f.name),
        client.readContract({ address: addr, abi: CHAINLINK_ABI, functionName: 'latestRoundData' })
      ]);
      const price = Number(formatUnits(round[1], 8));
      const updated = new Date(Number(round[3]) * 1000).toISOString();
      console.log(`[${f.chain.toUpperCase()}] ${desc}: $${price.toFixed(2)} USD (Updated: ${updated})`);
    } catch (err: any) {
      console.log(`[${f.chain.toUpperCase()}] ${f.name} error:`, err.shortMessage || err.message?.slice(0, 80));
    }
  }
}

main().catch(console.error);
