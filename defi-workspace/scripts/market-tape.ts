// npm run ws:tape -- [--hours 1] [--chains ethereum,base,arbitrum] [--min-usd 1] [--max-flash 300] [--budget-sec 360] [--every <min>] [--no-trace] [--dry-run]
//
// Market Profit Tape: bounded, read-only scan of who made money on-chain (solvers, intent fillers, flashloan hunters).
// Seeds on flash-loan / UniswapX-fill / liquidation logs, decodes receipts into explained TapeRecords (mcp-server/src/strategy/tape.ts),
// and writes state/market-tape.jsonl (append, dedup), state/market-tape-health.jsonl and state/market-tape-latest.json
// (the dashboard reads the latter via scripts/live-dashboard-server.ts → /api/market-tape).
// Never loads a key, never sends. --every repeats while the machine is awake; it does not keep the host awake.
// Runbook: sync_prompt/sync_flashloan.md
import { appendFileSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createPublicClient, erc20Abi, http, parseAbi, type Chain, type PublicClient } from 'viem';
import { arbitrum, base, mainnet } from 'viem/chains';
import { WS_ROOT } from '../mcp-server/src/config/runtime.ts';
import { SEED_TOPICS, TOPICS } from '../mcp-server/src/strategy/winners.ts';
import {
  aggregateTape, buildRecord, extractFlowFacts, nativeFlowsFromTrace, shouldStore, validateRecord, TAPE_SEED_ADDRESSES,
  type HealthRow, type LaneState, type TapeChain, type TapeRecord, type TapeTxInput, type TokenBook,
} from '../mcp-server/src/strategy/tape.ts';

// ---------- args ----------
const argv = process.argv.slice(2);
const arg = (k: string, d: string) => { const i = argv.indexOf(`--${k}`); return i >= 0 && argv[i + 1] ? argv[i + 1]! : d; };
const HOURS = Number(arg('hours', '1'));
const CHAINS = arg('chains', 'ethereum,base,arbitrum').split(',').map(s => s.trim()) as TapeChain[];
const MIN_USD = Number(arg('min-usd', '1'));
const MAX_FLASH = Number(arg('max-flash', '300'));
const BUDGET_MS = Number(arg('budget-sec', '360')) * 1000;
const EVERY_MIN = Number(arg('every', '0'));
const DRY = argv.includes('--dry-run');
const TRACE = !argv.includes('--no-trace');
if (!(HOURS > 0) || (HOURS > 6 && !argv.includes('--allow-wide'))) {
  console.error('--hours must be in (0, 6]; wider windows need owner approval and --allow-wide (bounded-RPC rule).');
  process.exit(2);
}
for (const c of CHAINS) if (!TAPE_SEED_ADDRESSES[c]) { console.error(`unknown chain ${c}`); process.exit(2); }

// ---------- chain config (read-only RPC; env overrides match config/runtime.config.yaml) ----------
const STATE = process.env.DW_TAPE_STATE_DIR || join(WS_ROOT, 'state');
const FILES = { tape: join(STATE, 'market-tape.jsonl'), health: join(STATE, 'market-tape-health.jsonl'), latest: join(STATE, 'market-tape-latest.json'), lanes: join(STATE, 'live-dashboard-state.json') };
const RPC: Record<TapeChain, string> = {
  ethereum: process.env.ETH_RPC_URL || 'https://ethereum-rpc.publicnode.com',
  base: process.env.BASE_RPC_URL || 'https://base-rpc.publicnode.com', // never mainnet.base.org for getLogs (429)
  arbitrum: process.env.ARB_RPC_URL || 'https://arb1.arbitrum.io/rpc',
};
/** callTracer endpoints (public RPCs above refuse debug_*). Used only for records about to be stored, to see native ETH legs. */
const TRACE_RPC: Record<TapeChain, string> = {
  ethereum: process.env.TAPE_TRACE_RPC_ETHEREUM || 'https://eth.drpc.org',
  base: process.env.TAPE_TRACE_RPC_BASE || 'https://base.drpc.org',
  arbitrum: process.env.TAPE_TRACE_RPC_ARBITRUM || 'https://arbitrum.drpc.org',
};
const VIEM: Record<TapeChain, Chain> = { ethereum: mainnet, base, arbitrum };
const LOG_CHUNK: Record<TapeChain, bigint> = { ethereum: 1_000n, base: 2_000n, arbitrum: 5_000n };
const client = (c: TapeChain) => createPublicClient({ chain: VIEM[c], transport: http(RPC[c], { retryCount: 0, timeout: 20_000 }) }) as PublicClient;

/** Allowlisted price anchors per chain, by address (never by symbol: fake "USDC" tokens exist). */
const WETH: Record<TapeChain, string> = { ethereum: '0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2', base: '0x4200000000000000000000000000000000000006', arbitrum: '0x82af49447d8a07e3bd95bd0d56f35241523fbab1' };
const STABLES: Record<TapeChain, Record<string, [string, number]>> = {
  ethereum: {
    '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48': ['USDC', 6], '0xdac17f958d2ee523a2206206994597c13d831ec7': ['USDT', 6],
    '0x6b175474e89094c44da98b954eedeac495271d0f': ['DAI', 18], '0x4c9edd5852cd905f086c759e8383e09bff1e68b3': ['USDe', 18],
    '0x40d16fc0246ad3160ccc09b8d0d3a2cd28ae6c2f': ['GHO', 18], '0x8292bb45bf1ee4d140127049757c2e0ff06317ed': ['RLUSD', 18],
    '0xdc035d45d973e3ec169d2276ddab16f1e407384f': ['USDS', 18], '0x6c3ea9036406852006290770bedfcaba0e23a0e8': ['PYUSD', 6],
  },
  base: { '0x833589fcd6edb6e08f4c7c32d4f71b54bda02913': ['USDC', 6], '0xd9aaec86b65d86f6a7b5b1b0c42ffa531710b6ca': ['USDbC', 6] },
  arbitrum: { '0xaf88d065e77c8cc2239327c5edb3a432268e5831': ['USDC', 6], '0xff970a61a04b1ca14834a43f5de4533ebddb5cc8': ['USDC.e', 6], '0xfd086bc7cd5c481dcc9c85ebe478a1c0b69fcbb9': ['USDT0', 6] },
};
const BTC: Record<TapeChain, Record<string, string>> = {
  ethereum: { '0x2260fac5e5542a773aa44fbcfedf7c193bc2c599': 'WBTC', '0xcbb7c0000ab88b473b1f5afd9ef808440eed33bf': 'cbBTC' },
  base: { '0xcbb7c0000ab88b473b1f5afd9ef808440eed33bf': 'cbBTC' },
  arbitrum: { '0x2f2a2543b76a4166549f7aab2e75bef0aefc5b0f': 'WBTC' },
};
/** ETH-denominated LSTs: priced as ETH x the mainnet contract's own rate read this run. */
const LST_RATE = {
  wstETH: { addr: '0x7f39c581f595b53c5cb19bd0b3f8da6c935e2ca0', fn: 'stEthPerToken' },
  weETH: { addr: '0xcd5fe23c85820f7b72d0926fc9b05b43e359b7ee', fn: 'getRate' },
  cbETH: { addr: '0xbe9895146f7af43049ca1c1ae358b0541ea49704', fn: 'exchangeRate' },
  rETH: { addr: '0xae78736cd615f374d3085123a210448e74fc6393', fn: 'getExchangeRate' },
} as const;
const LSTS: Record<TapeChain, Record<string, keyof typeof LST_RATE>> = {
  ethereum: { '0x7f39c581f595b53c5cb19bd0b3f8da6c935e2ca0': 'wstETH', '0xcd5fe23c85820f7b72d0926fc9b05b43e359b7ee': 'weETH', '0xbe9895146f7af43049ca1c1ae358b0541ea49704': 'cbETH', '0xae78736cd615f374d3085123a210448e74fc6393': 'rETH' },
  base: { '0xc1cba3fcea344f92d9239c08c0568f6f2f0ee452': 'wstETH', '0x04c0599ae5a44757c0af6f9ec3b93da8976c150a': 'weETH', '0x2ae3f1ec7f1f5012cfeab0185bfc7aa3cf0dec22': 'cbETH' },
  arbitrum: { '0x5979d7b546e38e414f7e9822514be443a4800529': 'wstETH', '0x35751007a407ca6feffe80b3cb397736d2cf4dbe': 'weETH' },
};
const FEED_ABI = parseAbi(['function latestRoundData() view returns (uint80, int256, uint256, uint256, uint80)']);
const RATE_ABI = parseAbi(['function stEthPerToken() view returns (uint256)', 'function getRate() view returns (uint256)', 'function exchangeRate() view returns (uint256)', 'function getExchangeRate() view returns (uint256)']);
const VAULT_ABI = parseAbi(['function asset() view returns (address)', 'function convertToAssets(uint256) view returns (uint256)']);

// ---------- I/O helpers: retries are counted, never swallowed ----------
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));
async function retry<T>(fn: () => Promise<T>, onFail: (e: unknown) => void, tries = 3): Promise<T | undefined> {
  for (let i = 0; i < tries; i++) {
    try { return await fn(); } catch (e) { if (i === tries - 1) { onFail(e); return undefined; } await sleep(1000 * 2 ** i); }
  }
  return undefined;
}
const msg = (e: unknown) => String((e as Error)?.message ?? e).split('\n')[0]!.slice(0, 90);
function writeAtomic(file: string, data: string) { const tmp = `${file}.tmp`; writeFileSync(tmp, data); renameSync(tmp, file); }
function readJsonl<T>(file: string): T[] {
  if (!existsSync(file)) return [];
  return readFileSync(file, 'utf8').split('\n').filter(Boolean).flatMap(l => { try { return [JSON.parse(l) as T]; } catch { return []; } });
}

let traceLane: Promise<unknown> = Promise.resolve();
/** One trace at a time across all chains: the free trace tiers share a per-IP limit. */
function traceTx(c: TapeChain, hash: string): Promise<Parameters<typeof nativeFlowsFromTrace>[0]> {
  const run = traceLane.then(() => sleep(400)).then(() => traceOnce(c, hash));
  traceLane = run.catch(() => undefined);
  return run;
}
async function traceOnce(c: TapeChain, hash: string): Promise<Parameters<typeof nativeFlowsFromTrace>[0]> {
  const res = await fetch(TRACE_RPC[c], { method: 'POST', headers: { 'content-type': 'application/json' }, signal: AbortSignal.timeout(30_000),
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'debug_traceTransaction', params: [hash, { tracer: 'callTracer' }] }) });
  const j = (await res.json()) as { result?: Parameters<typeof nativeFlowsFromTrace>[0]; error?: { message: string } };
  if (!j.result) throw new Error(j.error?.message ?? `HTTP ${res.status}`);
  return j.result;
}

async function readAnchors(eth: PublicClient) {
  const feed = async (addr: `0x${string}`) => Number((await eth.readContract({ address: addr, abi: FEED_ABI, functionName: 'latestRoundData' }))[1]) / 1e8;
  const ethUsd = await feed('0x5f4eC3Df9cbd43714FE2740f5E3616155c5b8419');
  const btcUsd = await feed('0xF4030086522a5bEEa4988F8cA5B36dbC97BeE88c');
  const lstRate: Partial<Record<keyof typeof LST_RATE, number>> = {};
  for (const [k, v] of Object.entries(LST_RATE) as [keyof typeof LST_RATE, (typeof LST_RATE)[keyof typeof LST_RATE]][]) {
    try { lstRate[k] = Number(await eth.readContract({ address: v.addr as `0x${string}`, abi: RATE_ABI, functionName: v.fn })) / 1e18; } catch { /* reported as unpriced below */ }
  }
  return { ethUsd, btcUsd, lstRate };
}
type Anchors = Awaited<ReturnType<typeof readAnchors>>;

function coreBook(c: TapeChain, a: Anchors): TokenBook {
  const book: TokenBook = { native: { symbol: 'ETH', decimals: 18, usd: a.ethUsd, priceSource: 'chainlink:ETH/USD' } };
  book[WETH[c]] = { symbol: 'WETH', decimals: 18, usd: a.ethUsd, priceSource: 'chainlink:ETH/USD' };
  for (const [addr, [symbol, decimals]] of Object.entries(STABLES[c])) book[addr] = { symbol, decimals, usd: 1, priceSource: 'peg:1' };
  for (const [addr, symbol] of Object.entries(BTC[c])) book[addr] = { symbol, decimals: 8, usd: a.btcUsd, priceSource: 'chainlink:BTC/USD' };
  for (const [addr, k] of Object.entries(LSTS[c])) {
    const r = a.lstRate[k];
    book[addr] = r ? { symbol: k, decimals: 18, usd: a.ethUsd * r, priceSource: `chainlink:ETH/USD x ${k}.rate(mainnet)` } : { symbol: k, decimals: 18 };
  }
  return book;
}

/** Symbol/decimals for unseen tokens (multicall), then an ERC-4626 probe for residual tokens still unpriced. */
async function enrichBook(cl: PublicClient, book: TokenBook, tokens: string[], vaultProbe: string[], note: (s: string) => void) {
  const fresh = [...new Set(tokens)].filter(t => t !== 'native' && !book[t]);
  for (let i = 0; i < fresh.length; i += 150) {
    const part = fresh.slice(i, i + 150);
    const res = await retry(() => cl.multicall({ allowFailure: true, contracts: part.flatMap(t => [
      { address: t as `0x${string}`, abi: erc20Abi, functionName: 'symbol' }, { address: t as `0x${string}`, abi: erc20Abi, functionName: 'decimals' }]) }),
    e => note(`token metadata: ${msg(e)}`));
    part.forEach((t, j) => {
      const s = res?.[2 * j], d = res?.[2 * j + 1];
      book[t] = { symbol: s?.status === 'success' ? String(s.result).slice(0, 16) : t.slice(0, 10), decimals: d?.status === 'success' ? Number(d.result) : 18 };
    });
  }
  for (const t of [...new Set(vaultProbe)].filter(x => book[x] && book[x]!.usd === undefined)) {
    try {
      const asset = (await cl.readContract({ address: t as `0x${string}`, abi: VAULT_ABI, functionName: 'asset' })).toLowerCase();
      const under = book[asset];
      if (under?.usd === undefined) continue;
      const one = 10n ** BigInt(book[t]!.decimals);
      const assets = await cl.readContract({ address: t as `0x${string}`, abi: VAULT_ABI, functionName: 'convertToAssets', args: [one] });
      book[t] = { ...book[t]!, usd: (Number(assets) / 10 ** under.decimals) * under.usd, priceSource: `erc4626:${under.symbol}x${(Number(assets) / 10 ** under.decimals).toFixed(4)}` };
    } catch { /* not a vault: stays unpriced or implied-in-tx */ }
  }
}

// ---------- one chain ----------
async function scanChain(c: TapeChain, anchors: Anchors, lanes: LaneState | undefined, runId: string, deadline: number) {
  const started = Date.now();
  const cl = client(c);
  const notes: string[] = [];
  let rpcErrors = 0;
  const note = (s: string) => { rpcErrors++; if (notes.length < 8) notes.push(s); };
  const head = await retry(() => cl.getBlockNumber(), e => note(`head: ${msg(e)}`));
  if (head === undefined) return { records: [] as TapeRecord[], health: hrow(c, runId, 0n, 0n, 0, 0, 0, 0, 0, rpcErrors, started, notes) };
  // Block time is measured, not assumed: Base runs ~0.2 s flashblocks, Arbitrum ~0.25-0.3 s, Ethereum 12 s.
  const SAMPLE = 1_000n;
  const blocks = await retry(() => Promise.all([cl.getBlock({ blockNumber: head }), cl.getBlock({ blockNumber: head - SAMPLE })]), e => note(`block time: ${msg(e)}`));
  if (!blocks) return { records: [] as TapeRecord[], health: hrow(c, runId, 0n, head, 0, 0, 0, 0, 0, rpcErrors, started, notes) };
  const secPerBlock = Number(blocks[0].timestamp - blocks[1].timestamp) / Number(SAMPLE);
  const span = BigInt(Math.ceil((HOURS * 3600) / secPerBlock));
  const from = head > span ? head - span : 0n;
  notes.push(`block ${secPerBlock.toFixed(3)}s`);

  // 1 seed
  const seeds = new Map<string, { flashOnly: boolean; notional: number }>();
  let seedLogs = 0;
  const book = coreBook(c, anchors);
  for (let a = from; a <= head; a += LOG_CHUNK[c]) {
    const b = a + LOG_CHUNK[c] - 1n < head ? a + LOG_CHUNK[c] - 1n : head;
    const logs = await retry(() => cl.request({ method: 'eth_getLogs', params: [{ address: TAPE_SEED_ADDRESSES[c], fromBlock: `0x${a.toString(16)}`, toBlock: `0x${b.toString(16)}`, topics: [SEED_TOPICS] }] } as never) as Promise<{ transactionHash: string; topics: string[]; data: string }[]>,
      e => note(`getLogs ${a}-${b}: ${msg(e)}`));
    for (const l of logs ?? []) {
      seedLogs++;
      const t0 = l.topics[0]!.toLowerCase();
      const isFlash = t0 === TOPICS.morphoFlash || t0 === TOPICS.balancerFlash || t0 === TOPICS.aaveFlash;
      const tok = `0x${(l.topics[2] ?? '').slice(-40)}`.toLowerCase();
      const raw = isFlash ? BigInt(`0x${l.data.slice(t0 === TOPICS.aaveFlash ? 66 : 2, t0 === TOPICS.aaveFlash ? 130 : 66) || '0'}`) : 0n;
      const notional = book[tok]?.usd ? (Number(raw) / 10 ** book[tok]!.decimals) * book[tok]!.usd! : 0;
      const s = seeds.get(l.transactionHash) ?? { flashOnly: true, notional: 0 };
      seeds.set(l.transactionHash, { flashOnly: s.flashOnly && isFlash, notional: Math.max(s.notional, notional) });
    }
  }
  // 2 pick: every intent / liquidation tx, plus the largest flash txs up to the budget (coverage is reported, not hidden)
  const all = [...seeds.entries()];
  const pick = [...all.filter(([, s]) => !s.flashOnly), ...all.filter(([, s]) => s.flashOnly).sort((x, y) => y[1].notional - x[1].notional).slice(0, MAX_FLASH)].map(([h]) => h);

  // 3 fetch
  const inputs: TapeTxInput[] = [];
  let reverted = 0;
  for (let i = 0; i < pick.length && Date.now() < deadline; i += 8) {
    await Promise.all(pick.slice(i, i + 8).map(async h => {
      const got = await retry(() => Promise.all([cl.getTransactionReceipt({ hash: h as `0x${string}` }), cl.getTransaction({ hash: h as `0x${string}` })]), e => note(`tx ${h.slice(0, 10)}: ${msg(e)}`));
      if (!got) return;
      const [rc, tx] = got;
      if (rc.status !== 'success') { reverted++; return; }
      const l1Fee = (rc as unknown as { l1Fee?: bigint | null }).l1Fee ?? 0n;
      inputs.push({ chain: c, hash: h, from: rc.from, to: rc.to, selector: tx.input.slice(0, 10), valueWei: tx.value, blockNumber: Number(rc.blockNumber), txIndex: rc.transactionIndex,
        timestamp: 0, gasCostWei: rc.gasUsed * rc.effectiveGasPrice + l1Fee, logs: rc.logs.map(l => ({ address: l.address, topics: l.topics as string[], data: l.data })) });
    }));
  }
  if (inputs.length + reverted < pick.length) notes.push(`decode budget reached: ${inputs.length + reverted}/${pick.length}`);

  // 4 price + classify (two passes: metadata for every transferred token, then vault probe for unpriced residuals)
  const tokensSeen = inputs.flatMap(t => t.logs.filter(l => l.topics[0]?.toLowerCase() === TOPICS.transfer && l.topics.length === 3).map(l => l.address.toLowerCase()));
  await enrichBook(cl, book, tokensSeen, [], note);
  const residualTokens = inputs.flatMap(t => extractFlowFacts(t, book, WETH[c]).residuals.filter(r => r.usd === null).map(r => r.token));
  await enrichBook(cl, book, [], residualTokens, note);

  const nowMs = Date.now();
  const window = `${HOURS}h`;
  const draft = inputs.map(t => ({ t, f: extractFlowFacts(t, book, WETH[c]) }))
    .map(x => ({ ...x, r: buildRecord(x.f, { blockNumber: x.t.blockNumber, txIndex: x.t.txIndex, timestamp: 0, runId, window, laneState: lanes, nowMs }) }));
  // Native ETH legs are invisible in logs: trace every would-be-stored record and rebuild it (untraced stays flagged).
  let traced = 0, traceFailed = 0, streak = 0;
  const candidates = draft.filter(x => shouldStore(x.r, MIN_USD));
  for (const x of TRACE ? candidates : []) {
    if (streak >= 3) { notes.push(`trace breaker open after 3 straight failures (set TAPE_TRACE_RPC_${c.toUpperCase()})`); break; }
    const tr = await retry(() => traceTx(c, x.t.hash), e => { traceFailed++; if (notes.length < 8) notes.push(`trace ${x.t.hash.slice(0, 10)}: ${msg(e)}`); }, 3);
    if (!tr) { streak++; continue; }
    streak = 0; traced++;
    x.t.nativeFlows = nativeFlowsFromTrace(tr, x.f.side);
    x.f = extractFlowFacts(x.t, book, WETH[c]);
    x.r = buildRecord(x.f, { blockNumber: x.t.blockNumber, txIndex: x.t.txIndex, timestamp: 0, runId, window, laneState: lanes, nowMs });
  }
  const keep = candidates.filter(x => shouldStore(x.r, MIN_USD));
  const droppedByTrace = candidates.length - keep.length;
  // 5 block times for stored records only
  const ts = new Map<number, number>();
  for (const bn of [...new Set(keep.map(x => x.t.blockNumber))]) {
    const blk = await retry(() => cl.getBlock({ blockNumber: BigInt(bn) }), e => note(`block ${bn}: ${msg(e)}`));
    if (blk) ts.set(bn, Number(blk.timestamp));
  }
  const records = keep.filter(x => ts.has(x.t.blockNumber)).map(x => buildRecord(x.f, { blockNumber: x.t.blockNumber, txIndex: x.t.txIndex, timestamp: ts.get(x.t.blockNumber)!, runId, window, laneState: lanes, nowMs }));
  const coverage = seeds.size ? (100 * (inputs.length + reverted)) / seeds.size : 100;
  if (TRACE) notes.push(`traced ${traced}/${candidates.length}${traced < candidates.length ? ` (${candidates.length - traced} native unchecked)` : ''}${droppedByTrace ? `, ${droppedByTrace} fell below min after native legs` : ''}`);
  return { records, health: hrow(c, runId, from, head, seedLogs, seeds.size, inputs.length, records.length, draft.length - keep.length, rpcErrors, started, notes, coverage) };
}

function hrow(chain: TapeChain, runId: string, from: bigint, to: bigint, seedLogs: number, seedTxs: number, decoded: number, stored: number, belowMin: number, rpcErrors: number, started: number, notes: string[], coveragePct = 0): HealthRow {
  return { runId, at: new Date().toISOString(), chain, fromBlock: Number(from), toBlock: Number(to), seedLogs, seedTxs, decoded, stored, belowMin, rpcErrors, coveragePct: Math.round(coveragePct * 10) / 10, durationMs: Date.now() - started, notes };
}

// ---------- run ----------
async function runOnce() {
  const t0 = Date.now();
  const runId = `tape-${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`;
  mkdirSync(STATE, { recursive: true });
  const anchors = await retry(() => readAnchors(client('ethereum')), e => console.error(`price anchors failed: ${msg(e)}`));
  if (!anchors) { console.error('No Chainlink ETH/BTC price: refusing to value profit with constants. Retry later.'); return 1; }
  const lanes = existsSync(FILES.lanes) ? (JSON.parse(readFileSync(FILES.lanes, 'utf8')) as LaneState) : undefined;
  const deadline = t0 + BUDGET_MS;
  const results = await Promise.all(CHAINS.map(c => scanChain(c, anchors, lanes, runId, deadline)));

  const known = new Set(readJsonl<{ id: string }>(FILES.tape).map(r => r.id));
  const fresh: TapeRecord[] = [];
  for (const r of results.flatMap(x => x.records)) {
    const bad = validateRecord(r);
    if (bad.length) { console.error(`skip ${r.id}: ${bad.join(', ')}`); continue; }
    if (!known.has(r.id)) { fresh.push(r); known.add(r.id); }
  }
  if (!DRY) {
    if (fresh.length) appendFileSync(FILES.tape, fresh.map(r => JSON.stringify(r)).join('\n') + '\n');
    appendFileSync(FILES.health, results.map(x => JSON.stringify(x.health)).join('\n') + '\n');
    const latest = aggregateTape(readJsonl<TapeRecord>(FILES.tape), readJsonl<HealthRow>(FILES.health), Date.now());
    writeAtomic(FILES.latest, JSON.stringify(latest));
  }

  console.log(`${runId} | ${HOURS}h | ETH $${anchors.ethUsd.toFixed(2)} BTC $${anchors.btcUsd.toFixed(0)} | ${((Date.now() - t0) / 1000).toFixed(0)}s${DRY ? ' | DRY RUN (nothing written)' : ''}`);
  for (const { health: h } of results) {
    const warn = h.rpcErrors > 0 || h.coveragePct < 50 ? '  ⚠' : '';
    console.log(`  ${h.chain.padEnd(8)} blocks ${h.fromBlock}-${h.toBlock} | seed logs ${h.seedLogs} txs ${h.seedTxs} | decoded ${h.decoded} (${h.coveragePct}%) | stored ${h.stored} below-min ${h.belowMin} | rpcErrors ${h.rpcErrors}${warn}${h.notes.length ? ` | ${h.notes.join('; ')}` : ''}`);
  }
  const top = results.flatMap(x => x.records).sort((a, b) => (b.pnl.netUsd ?? -1e9) - (a.pnl.netUsd ?? -1e9)).slice(0, 8);
  for (const r of top) console.log(`  ${(r.pnl.netUsd === null ? 'unpriced' : `$${r.pnl.netUsd.toFixed(2)}`).padStart(10)} ${r.chain.padEnd(8)} ${r.role.padEnd(16)} ${r.strategy.padEnd(22)} ${r.explorer.tx}${r.explanation.provisional ? ' (provisional)' : ''}`);
  console.log(`  new records ${fresh.length} → ${DRY ? '(dry run)' : FILES.tape}`);
  return results.some(x => x.health.rpcErrors > 0) ? 3 : 0;
}

let code = await runOnce();
while (EVERY_MIN > 0) {
  await sleep(EVERY_MIN * 60_000);
  code = await runOnce();
}
process.exit(code);
