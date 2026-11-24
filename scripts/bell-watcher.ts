import { createPublicClient, http, parseAbi, keccak256, encodeAbiParameters, parseAbiParameters } from 'viem';
import { robinhood } from 'viem/chains';

const client = createPublicClient({ chain: robinhood, transport: http('https://rpc.mainnet.chain.robinhood.com') });

const AGGREGATOR_ABI = parseAbi([
  'function latestRoundData() external view returns (uint80 roundId, int256 answer, uint256 startedAt, uint256 updatedAt, uint80 answeredInRound)'
]);
const V4_EXTSLOAD_ABI = parseAbi(['function extsload(bytes32 slot) view returns (bytes32)']);
const RH_V4_POOL_MANAGER = '0x8366a39cc670b4001a1121b8f6a443a643e40951' as const;

const FEEDS = {
  NVDA: { orc: '0xC9d16E4f2569b9E3ea0468fD85844953713DC2a2', poolId: '0x3bb34a441e8c9c67676e10757754b293817fdfc15e856cbf93ba75b85a3c98b6' },
  TSLA: { orc: '0x7A6b81ba7FbCB90104d8C496158Cf383cD7233b1', poolId: '0x8517f8078e6a1d13f9cbe6cbefd1a9386d7088b9c43d78c3b7b2505561a3d905' },
  SPY:  { orc: '0x78BCB218fA04B9b3a278eBc865Ed320BF8DEFBAc', poolId: '0xfe2a80bbca4b76c8cb85ae2f8b50f83d735b5a3eb738f6b86cf0184a4fe498e6' },
  GOOGL:{ orc: '0x11eD6d598eF565DDA86fAfE7E779303e7CC6b2Bd', poolId: '0xd4ecb79f8e83f2dc57f9ea1152a6572e9d2a45fc23d13540d99ef876fb9a51cb' },
  AAPL: { orc: '0xBb11A21267cFDb63d4935d99a499133DD1744ACb', poolId: '0xc748f467eaeb77987258384b6567084534f9a3e20ecba63c5ba6fa7f078ae4e8' }
} as const;

async function watch() {
  console.log(`[BELL WATCHER ARMED] Watching Robinhood feeds leading into 14:30:00 UTC Open...`);
  const prevPrices = new Map<string, number>();

  for (let i = 0; i < 200; i++) {
    const now = new Date().toISOString().slice(11, 23);
    const updates: string[] = [];

    await Promise.all(Object.entries(FEEDS).map(async ([sym, cfg]) => {
      try {
        const round = await client.readContract({ address: cfg.orc as any, abi: AGGREGATOR_ABI, functionName: 'latestRoundData' });
        const price = Number(round[1]) / 1e8;
        const prev = prevPrices.get(sym);
        if (prev !== undefined && prev !== price) {
          const delta = price - prev;
          updates.push(`⚡ [PRICE MOVE] ${sym}: $${prev.toFixed(2)} -> $${price.toFixed(2)} (${delta > 0 ? '+' : ''}${delta.toFixed(2)})`);
        }
        prevPrices.set(sym, price);
      } catch {}
    }));

    if (updates.length > 0) {
      for (const u of updates) console.log(`[${now}] ${u}`);
    } else if (i % 5 === 0) {
      const summary = Array.from(prevPrices.entries()).map(([s, p]) => `${s}:$${p.toFixed(2)}`).join(' | ');
      console.log(`[${now}] Spot: ${summary}`);
    }

    await new Promise(r => setTimeout(r, 750));
  }
}

watch().catch(console.error);
