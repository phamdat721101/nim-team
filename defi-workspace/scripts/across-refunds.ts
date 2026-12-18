// npm run ws:across-refunds -- [--days 30] [--window-hours 24]
// Read-only. Matches each Across relayer fill in state/ledger.jsonl to its refund on the repayment chain and prints
// the real result. The engine books only the fill's "gas leg" (the output it paid); Across repays the relayer the
// deposit's inputAmount minus the LP fee hours later via SpokePool.executeRelayerRefundLeaf
// (ExecutedRelayerRefundRoot). Never loads a key, never sends, never writes state.
// Refunds are aggregated per relayer, token and bundle, so they are allocated to fills of the same token in fill order.
import { readFileSync } from 'node:fs';
import { createPublicClient, decodeEventLog, http, parseAbi, parseAbiItem, type Hex, type PublicClient } from 'viem';

const argv = process.argv.slice(2);
const arg = (k: string, d: number) => { const i = argv.indexOf(`--${k}`); return i >= 0 ? Number(argv[i + 1]) : d; };
const DAYS = arg('days', 30), WINDOW_H = arg('window-hours', 24);
if (!(WINDOW_H > 0 && WINDOW_H <= 48)) throw new Error('--window-hours must be in (0, 48] (bounded-RPC rule)');

const LEDGER = new URL('../state/ledger.jsonl', import.meta.url);
const CHAINS: Record<number, { caip: string; rpc: string; spoke: Hex; chunk: bigint; ethUsdFeed: Hex }> = {
  8453: { caip: 'eip155:8453', rpc: process.env.BASE_RPC_URL ?? 'https://base-rpc.publicnode.com', spoke: '0x09aea4b2242abC8bb4BB78D537A67a245A7bEC64', chunk: 10_000n, ethUsdFeed: '0x71041dddad3595F9CEd3DcCFBe3D1F4b0a16Bb70' },
  42161: { caip: 'eip155:42161', rpc: process.env.ARB_RPC_URL ?? 'https://arb1.arbitrum.io/rpc', spoke: '0xe35e9842fceaCA96570B734083f4a58e8F7C5f2A', chunk: 50_000n, ethUsdFeed: '0x639Fe6ab55C921f74e7fac1ee960C0B6293ba612' },
};
const STABLE = new Set(['0x833589fcd6edb6e08f4c7c32d4f71b54bda02913', '0xaf88d065e77c8cc2239327c5edb3a432268e5831']);
const WETH = new Set(['0x4200000000000000000000000000000000000006', '0x82af49447d8a07e3bd95bd0d56f35241523fbab1']);

const FILLED = parseAbi(['event FilledRelay(bytes32 inputToken, bytes32 outputToken, uint256 inputAmount, uint256 outputAmount, uint256 repaymentChainId, uint256 indexed originChainId, uint256 indexed depositId, uint32 fillDeadline, uint32 exclusivityDeadline, bytes32 exclusiveRelayer, bytes32 indexed relayer, bytes32 depositor, bytes32 recipient, bytes32 messageHash, (bytes32 updatedRecipient, bytes32 updatedMessageHash, uint256 updatedOutputAmount, uint8 fillType) relayExecutionInfo)']);
const REFUND = parseAbiItem('event ExecutedRelayerRefundRoot(uint256 amountToReturn, uint256 indexed chainId, uint256[] refundAmounts, uint32 indexed rootBundleId, uint32 indexed leafId, address l2TokenAddress, address[] refundAddresses, bool deferredRefunds, address caller)');
const FEED = parseAbi(['function latestAnswer() view returns (int256)']);
const b32 = (x: string) => `0x${x.slice(26)}`.toLowerCase();

interface Fill { tx: string; chainId: number; block: bigint; relayer: string; origin: number; depositId: bigint; repayChain: number; outToken: string; out: bigint; inToken: string; input: bigint; refunded: bigint; refundTx?: string }

const clients = new Map<number, PublicClient>();
const client = (id: number) => { if (!clients.has(id)) clients.set(id, createPublicClient({ transport: http(CHAINS[id]!.rpc) }) as PublicClient); return clients.get(id)!; };

async function main() {
  const since = Date.now() - DAYS * 86_400_000;
  const rows = readFileSync(LEDGER, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l) as { ts: number; chain: string; txHash: Hex })
    .filter(r => r.ts >= since);
  const fills: Fill[] = [];
  for (const r of rows) {
    const chainId = Number(r.chain.split(':')[1]);
    if (!CHAINS[chainId]) continue;
    const rc = await client(chainId).getTransactionReceipt({ hash: r.txHash });
    for (const l of rc.logs) {
      if (l.address.toLowerCase() !== CHAINS[chainId]!.spoke.toLowerCase()) continue;
      try {
        const a = decodeEventLog({ abi: FILLED, data: l.data, topics: l.topics as [Hex, ...Hex[]] }).args;
        fills.push({ tx: r.txHash, chainId, block: rc.blockNumber, relayer: b32(a.relayer), origin: Number(a.originChainId), depositId: a.depositId,
          repayChain: Number(a.repaymentChainId), outToken: b32(a.outputToken), out: a.outputAmount, inToken: b32(a.inputToken), input: a.inputAmount, refunded: 0n });
      } catch { /* not a fill */ }
    }
  }
  if (!fills.length) { console.log(`[across-refunds] no Across fills in the ledger over ${DAYS}d`); return; }

  // Refund leaves on each repayment chain, from the first fill to first fill + window (or head).
  for (const [repay, fs] of groupBy(fills, f => f.repayChain)) {
    const cfg = CHAINS[repay];
    if (!cfg) { console.log(`  repayment chain ${repay} not supported: ${fs.length} fills left unmatched`); continue; }
    const c = client(repay), head = await c.getBlockNumber();
    // Fill blocks are on the fill chain; convert times to repayment-chain blocks with that chain's measured block
    // time (Base runs 0.2 s blocks, so a hardcoded guess silently skips refunds).
    const headTs = Number((await c.getBlock({ blockNumber: head })).timestamp);
    const probe = head - 100_000n;
    const blockSec = (headTs - Number((await c.getBlock({ blockNumber: probe })).timestamp)) / 100_000;
    const tsOf = async (f: Fill) => Number((await client(f.chainId).getBlock({ blockNumber: f.block })).timestamp);
    const blockAt = (ts: number) => head - BigInt(Math.max(0, Math.floor((headTs - ts) / blockSec)));
    const first = fs.reduce((a, f) => (f.block < a.block ? f : a)), last = fs.reduce((a, f) => (f.block > a.block ? f : a));
    const from = first.chainId === repay ? first.block : blockAt(await tsOf(first)) - 1_000n;
    const to = blockAt(Math.min(headTs, (await tsOf(last)) + WINDOW_H * 3600));
    const relayers = new Set(fs.map(f => f.relayer));
    const pending = [...fs].sort((a, b) => Number(a.block - b.block));
    for (let b = from; b <= to; b += cfg.chunk) {
      const logs = await c.getLogs({ address: cfg.spoke, event: REFUND, fromBlock: b, toBlock: b + cfg.chunk - 1n > to ? to : b + cfg.chunk - 1n });
      for (const l of logs) {
        const a = l.args;
        a.refundAddresses!.forEach((addr, i) => {
          if (!relayers.has(addr.toLowerCase())) return;
          let amount = a.refundAmounts![i]!;
          const token = a.l2TokenAddress!.toLowerCase();
          // Allocate to the oldest same-asset fills of this relayer (refund token is the repayment chain's asset).
          for (const f of pending) {
            if (amount <= 0n || f.relayer !== addr.toLowerCase() || !sameAsset(f.inToken, token) || f.refunded >= f.input) continue;
            const take = amount < f.input - f.refunded ? amount : f.input - f.refunded;
            f.refunded += take; f.refundTx = l.transactionHash; amount -= take;
          }
          if (amount > 0n) console.log(`  unallocated refund ${amount} of ${token} in ${l.transactionHash} (fills outside the --days window?)`);
        });
      }
    }
    console.log(`[across-refunds] repayment chain ${repay}: scanned blocks ${from}-${to}`);
  }

  const ethUsd = Number(await client(8453).readContract({ address: CHAINS[8453]!.ethUsdFeed, abi: FEED, functionName: 'latestAnswer' })) / 1e8;
  const usd = (token: string, raw: bigint) => STABLE.has(token) ? Number(raw) / 1e6 : WETH.has(token) ? (Number(raw) / 1e18) * ethUsd : NaN;
  let net = 0;
  console.log(`  ${'fill tx'.padEnd(12)} ${'deposit'.padEnd(16)} ${'paid out'.padStart(12)} ${'deposit in'.padStart(12)} ${'refunded'.padStart(12)} ${'net'.padStart(10)}  flag`);
  for (const f of fills) {
    const paid = usd(f.outToken, f.out), input = usd(f.outToken, f.input), back = usd(f.outToken, f.refunded);
    const n = back - paid; net += n;
    const flag = f.input <= f.out ? 'LOSS BY DESIGN: input <= output' : f.refunded === 0n ? 'refund not seen yet' : '';
    console.log(`  ${f.tx.slice(0, 12)} ${`${f.origin}#${f.depositId}`.padEnd(16)} ${('$' + paid.toFixed(4)).padStart(12)} ${('$' + input.toFixed(4)).padStart(12)} ${('$' + back.toFixed(4)).padStart(12)} ${('$' + n.toFixed(4)).padStart(10)}  ${flag}`);
  }
  console.log(`[across-refunds] ${fills.length} fills, net before gas $${net.toFixed(4)} (ETH $${ethUsd.toFixed(2)}); gas is in the ledger rows' gasCostWei`);
}

const sameAsset = (a: string, b: string) => a === b || (STABLE.has(a) && STABLE.has(b)) || (WETH.has(a) && WETH.has(b));
function groupBy<T, K>(xs: T[], k: (x: T) => K) { const m = new Map<K, T[]>(); for (const x of xs) m.set(k(x), [...(m.get(k(x)) ?? []), x]); return m; }

main().catch(e => { console.error('[across-refunds]', (e as Error).message); process.exit(1); });
