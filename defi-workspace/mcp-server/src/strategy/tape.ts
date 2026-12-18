/**
 * Market Profit Tape: pure decisions that turn one mined transaction into an explorer-linked, explained TapeRecord.
 * Bounded I/O (logs, receipts, prices) lives in scripts/market-tape.ts; nothing here touches an RPC, a key or a file.
 *
 * PRD: research/all-defi-protocol/2026-12-09-market-profit-tape-dashboard/02-prd-market-profit-tape-dashboard.md
 * Honesty rules: every number and address in an explanation comes from FlowFacts (validateExplanation enforces it);
 * venues without a known address or a registry swap signature are "unlabeled" and make the record provisional.
 */
import { createHash } from 'node:crypto';
import { keccak256, toBytes } from 'viem';
import { FLASH, SWAPS, TOPICS, type TxLog } from './winners.ts';
import { findVenuesByTopic } from '../adapters/venueRegistry.ts';

export type TapeChain = 'ethereum' | 'base' | 'arbitrum';
export type Role = 'solver' | 'intent-filler' | 'flashloan-hunter';
export type Strategy =
  | 'rfq-inventory-fill' | 'dutch-intent-fill' | 'hit-trade-first-fill' | 'keeper-batch-fill'
  | 'liquidation' | 'redemption-arb' | 'cyclic-dex-arb' | 'dex-arb-unknown-venue' | 'flash-other';
export type CapitalModel = 'pure-flash' | 'hybrid' | 'inventory';
export type Confidence = 'high' | 'medium' | 'low';

export const CHAIN_ID: Record<TapeChain, number> = { ethereum: 1, base: 8453, arbitrum: 42161 };
export const EXPLORER: Record<TapeChain, string> = {
  ethereum: 'https://etherscan.io', base: 'https://basescan.org', arbitrum: 'https://arbiscan.io',
};
export const ZERO = '0x0000000000000000000000000000000000000000';
/** Net within this band (USD) is a break-even fill: kept on the tape to show hit-trade-first solver economics. */
export const BREAK_EVEN_USD = 0.05;

const topic = (sig: string) => keccak256(toBytes(sig)).toLowerCase();
export const TAPE_TOPICS = {
  erc6909Transfer: topic('Transfer(address,address,address,uint256,uint256)'), // Uniswap v4 PoolManager claims
  wethDeposit: topic('Deposit(address,uint256)'),
  wethWithdrawal: topic('Withdrawal(address,uint256)'),
  // Owner-only position exits (a liquidation emits Liquidate/LogLiquidate instead): Morpho Blue and a Fluid vault.
  morphoWithdrawCollateral: topic('WithdrawCollateral(bytes32,address,address,address,uint256)'),
  fluidVaultOperate: topic('LogOperate(address,uint256,int256,int256,address)'),
} as const;

const signed = (w: bigint) => (w >> 255n ? w - (1n << 256n) : w);
/**
 * Evidence that the trader exited its OWN lending position in this tx (2026-12-14: $17.8k of Fluid vault NFT #20230
 * closes by 0xa26a5589 and a $4.9k Morpho PT-reUSD unwind were counted as arbitrage). Both events can only be emitted
 * for the position owner, so the released collateral is the trader's equity, not a market gap.
 */
export function selfPositionOf(logs: TxLog[], side: ReadonlySet<string>): string[] {
  const out: string[] = [];
  for (const l of logs) {
    const t = t0Of(l);
    if (t === TAPE_TOPICS.morphoWithdrawCollateral) {
      const onBehalf = addrOfTopic(l.topics[2]), receiver = addrOfTopic(l.topics[3]);
      if (side.has(onBehalf) || side.has(receiver)) out.push(`Morpho WithdrawCollateral market ${(l.topics[1] ?? '').slice(0, 10)} to ${receiver.slice(0, 10)}`);
    } else if (t === TAPE_TOPICS.fluidVaultOperate) {
      const user = `0x${(l.data.slice(2, 66)).slice(-40)}`.toLowerCase();
      if (side.has(user) && signed(word(l.data, 2)) < 0n) out.push(`Fluid vault ${lc(l.address).slice(0, 10)} NFT #${word(l.data, 1)} withdrew collateral`);
    }
  }
  return out;
}

/** Contracts we can name with certainty. Anything else is labelled from its swap event signature or left unlabeled. */
export const KNOWN_ADDRESSES: Record<string, string> = {
  '0xbbbbbbbbbb9cc5e90e3b3af64bdaf62c37eeffcb': 'Morpho Blue',
  '0x6c247b1f6182318877311737bac0844baa518f5e': 'Morpho Blue',
  '0xba12222222228d8ba445958a75a0704d566bf2c8': 'Balancer V2 Vault',
  '0xba1333333333a1ba1108e8412f11850a5c319ba9': 'Balancer V3 Vault',
  '0x87870bca3f3fd6335c3f4ce8392d69350b4fa4e2': 'Aave v3 Pool',
  '0xa238dd80c259a72e81d7e4664a9801593f98d1c5': 'Aave v3 Pool',
  '0x794a61358d6845594f94dc1db02a252b5b4814ad': 'Aave v3 Pool',
  '0x000000000004444c5dc75cb358380d2e3de08a90': 'Uniswap v4 PoolManager',
  '0x498581ff718922c3f8e6a244956af099b2652b2b': 'Uniswap v4 PoolManager',
  '0x360e68faccca8ca495c1b759fd9eee466db9fb32': 'Uniswap v4 PoolManager',
  '0x6000da47483062a0d734ba3dc7576ce6a0b645c4': 'UniswapX Reactor',
  '0x00000011f84b9aa48e5f8aa8b9897600006289be': 'UniswapX Reactor',
  '0x000000008a8330b5d1f43a62bf4c673a49f27ba0': 'UniswapX Reactor',
  '0xb274d5f4b833b61b340b654d600a864fb604a87c': 'UniswapX Reactor',
  // Fluid Liquidity settles both Fluid DEX swaps and Fluid vault operate/close; never a pool label (see selfPositionOf).
  '0x52aa899454998be5b000ad077a46bbe360f4e497': 'Fluid Liquidity',
  '0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2': 'WETH contract',
  '0x4200000000000000000000000000000000000006': 'WETH contract',
  '0x82af49447d8a07e3bd95bd0d56f35241523fbab1': 'WETH contract',
  // Base posted-price venues (2026-12-12 PropAMM miss; executor venue ids 2/3)
  '0x5520385bfcf07ec87c4c53a7d8d65595dff69fa4': 'WOOFi WooPPV2',
  '0x5d2806b9af9e9f740b55eda02a8484af5805803a': 'Manta PropAMM router',
  '0x25a4d8202b33e19219188bb53a2df3a6f71a358e': 'Manta PropAMM vault (WETH/USDC)',
  '0x7130a552999c7e2cae6b38f9336e90c457abd47d': '0x Settler (taker)',
};

/** Event emitters that seed the tape, per chain (flash lenders, UniswapX reactors, liquidation pools). */
export const TAPE_SEED_ADDRESSES: Record<TapeChain, string[]> = {
  ethereum: [
    '0xbbbbbbbbbb9cc5e90e3b3af64bdaf62c37eeffcb', '0xba12222222228d8ba445958a75a0704d566bf2c8',
    '0xba1333333333a1ba1108e8412f11850a5c319ba9', '0x87870bca3f3fd6335c3f4ce8392d69350b4fa4e2',
    '0x6000da47483062a0d734ba3dc7576ce6a0b645c4', '0x00000011f84b9aa48e5f8aa8b9897600006289be',
  ],
  base: [
    '0xbbbbbbbbbb9cc5e90e3b3af64bdaf62c37eeffcb', '0xba12222222228d8ba445958a75a0704d566bf2c8',
    '0xba1333333333a1ba1108e8412f11850a5c319ba9', '0xa238dd80c259a72e81d7e4664a9801593f98d1c5',
    '0x000000008a8330b5d1f43a62bf4c673a49f27ba0',
  ],
  arbitrum: [
    '0x6c247b1f6182318877311737bac0844baa518f5e', '0xba12222222228d8ba445958a75a0704d566bf2c8',
    '0xba1333333333a1ba1108e8412f11850a5c319ba9', '0x794a61358d6845594f94dc1db02a252b5b4814ad',
    '0xb274d5f4b833b61b340b654d600a864fb604a87c',
  ],
};

export interface TokenInfo { symbol: string; decimals: number; usd?: number; priceSource?: string }
/** Token metadata + USD price per token address (lowercase); key 'native' is the chain's gas token. */
export type TokenBook = Record<string, TokenInfo>;

export interface TapeTxInput {
  chain: TapeChain; hash: string; from: string; to: string | null; selector: string; valueWei: bigint;
  blockNumber: number; txIndex: number; timestamp: number; gasCostWei: bigint; logs: TxLog[];
  /** Native ETH moved by internal calls between the side and others (from a call trace). Absent = not traced: logs never
   *  show native legs, so a log-only net can be overstated (2026-12-09: a "$182" arb paid 0.1287 ETH natively, real net ~$0.01). */
  nativeFlows?: NativeFlow[];
}
export interface NativeFlow { counterparty: string; dir: 'in' | 'out'; wei: bigint }
export interface FlashFact { lender: string; lenderAddress: string; token: string; symbol: string; amount: number; fee: number }
export interface Flow { counterparty: string; label: string; confidence: Confidence; dir: 'in' | 'out'; token: string; symbol: string; amount: number }
export interface Residual { token: string; symbol: string; amount: number; usd: number | null; priceSource: string | null }
export interface FlowFacts {
  chain: TapeChain; hash: string; from: string; to: string; selector: string; valueWei: string; side: string[];
  flash: FlashFact[]; flows: Flow[]; residuals: Residual[]; swapEvents: number;
  venues: { address: string; label: string; confidence: Confidence }[];
  intentFill?: { reactor: string; filler: string; swapper: string };
  liquidation: boolean;
  batch?: { settlement: string; makers: number; token: string; symbol: string; total: number };
  redemption?: { token: string; symbol: string; redeemer: string };
  /** selfPositionOf(): the trader exited its own lending position in this tx. */
  selfPosition?: string[];
  claimSinks: { address: string; token: string; symbol: string; amount: number }[];
  gasUsd: number; grossUsd: number | null; netUsd: number | null; pricingConfidence: 'full' | 'partial' | 'unpriced';
  nativeChecked: boolean;
}

interface TraceCall { type?: string; from: string; to?: string; value?: string; error?: string; calls?: TraceCall[] }
/** Native ETH value moved between `side` and everyone else in a callTracer trace (reverted subtrees and delegate/static calls skipped). */
export function nativeFlowsFromTrace(trace: TraceCall, side: string[]): NativeFlow[] {
  const s = new Set(side.map(lc));
  const out = new Map<string, NativeFlow>();
  const walk = (c: TraceCall) => {
    if (c.error) return;
    const v = c.value ? BigInt(c.value) : 0n;
    const t = (c.type ?? 'CALL').toUpperCase();
    if (v > 0n && t !== 'DELEGATECALL' && t !== 'STATICCALL' && c.to) {
      const f = lc(c.from), to = lc(c.to);
      if (s.has(f) !== s.has(to)) {
        const dir = s.has(f) ? 'out' : 'in', cp = s.has(f) ? to : f, k = `${cp}|${dir}`;
        const prev = out.get(k);
        out.set(k, { counterparty: cp, dir, wei: (prev?.wei ?? 0n) + v });
      }
    }
    for (const x of c.calls ?? []) walk(x);
  };
  walk(trace);
  return [...out.values()];
}

const lc = (s: string) => s.toLowerCase();
const addrOfTopic = (t: string | undefined) => (t ? `0x${t.slice(-40)}`.toLowerCase() : '');
const word = (data: string, i: number) => {
  const w = data.slice(2 + 64 * i, 2 + 64 * (i + 1));
  return w.length === 64 ? BigInt(`0x${w}`) : 0n;
};
const units = (raw: bigint, dec: number) => Number(raw) / 10 ** dec;
const t0Of = (l: TxLog) => lc(l.topics[0] ?? '');

/** Label a counterparty: known address (high), registry swap signature it emitted (medium), else unlabeled (low). */
export function labelOf(address: string, logs: TxLog[]): { label: string; confidence: Confidence } {
  const a = lc(address);
  if (KNOWN_ADDRESSES[a]) return { label: KNOWN_ADDRESSES[a]!, confidence: 'high' };
  for (const l of logs) {
    if (lc(l.address) !== a || !SWAPS.has(t0Of(l) as `0x${string}`)) continue;
    const ids = findVenuesByTopic(t0Of(l)).map(v => v.id);
    return { label: ids.length ? `${ids[0]} pool` : 'AMM pool', confidence: 'medium' };
  }
  return { label: 'unlabeled', confidence: 'low' };
}

function tokenOf(book: TokenBook, token: string): TokenInfo {
  return book[token] ?? { symbol: token === 'native' ? 'ETH' : token.slice(0, 10), decimals: 18 };
}

/** Decode flash loans, side flows, residuals (incl. Uniswap v4 claim mints) and structural markers from one tx. */
export function extractFlowFacts(tx: TapeTxInput, book: TokenBook, weth: string): FlowFacts {
  const logs = tx.logs;
  const side = new Set([lc(tx.from), ...(tx.to ? [lc(tx.to)] : [])]);
  const flash: FlashFact[] = [];
  for (const l of logs) {
    const t = t0Of(l);
    if (!FLASH.has(t)) continue;
    let receiver = '', token = '', amount = 0n, fee = 0n;
    if (t === TOPICS.morphoFlash) { receiver = addrOfTopic(l.topics[1]); token = addrOfTopic(l.topics[2]); amount = word(l.data, 0); }
    else if (t === TOPICS.balancerFlash) { receiver = addrOfTopic(l.topics[1]); token = addrOfTopic(l.topics[2]); amount = word(l.data, 0); fee = word(l.data, 1); }
    else { receiver = addrOfTopic(l.topics[1]); token = addrOfTopic(l.topics[2]); amount = word(l.data, 1); fee = word(l.data, 3); } // aave v3
    side.add(receiver);
    const ti = tokenOf(book, token);
    flash.push({ lender: KNOWN_ADDRESSES[lc(l.address)] ?? 'flash lender', lenderAddress: lc(l.address), token, symbol: ti.symbol, amount: units(amount, ti.decimals), fee: units(fee, ti.decimals) });
  }

  const delta = new Map<string, bigint>();
  const add = (tok: string, d: bigint) => delta.set(tok, (delta.get(tok) ?? 0n) + d);
  const flowMap = new Map<string, { counterparty: string; dir: 'in' | 'out'; token: string; raw: bigint }>();
  const sendersTo = new Map<string, Set<string>>(); // `${to}|${token}` -> distinct non-side senders
  const sentBySide = new Set<string>(); // `${to}|${token}`
  const burnedBy = new Set<string>(); // `${from}|${token}`
  const claimSinks: FlowFacts['claimSinks'] = [];
  let swapEvents = 0, liquidation = false;
  let intentFill: FlowFacts['intentFill'];

  for (const l of logs) {
    const t = t0Of(l), tok = lc(l.address);
    if (SWAPS.has(t as `0x${string}`)) swapEvents++;
    if (t === TOPICS.morphoLiquidate || t === TOPICS.aaveLiquidation) liquidation = true;
    if (t === TOPICS.uniswapxFill && !intentFill) intentFill = { reactor: tok, filler: addrOfTopic(l.topics[2]), swapper: addrOfTopic(l.topics[3]) };
    if (t === TOPICS.transfer && l.topics.length === 3) {
      const from = addrOfTopic(l.topics[1]), to = addrOfTopic(l.topics[2]), amt = word(l.data, 0);
      const fIn = side.has(from), tIn = side.has(to);
      if (tIn && !fIn) add(tok, amt);
      if (fIn && !tIn) add(tok, -amt);
      if (fIn !== tIn) {
        const cp = fIn ? to : from;
        if (cp !== ZERO) {
          const k = `${cp}|${fIn ? 'out' : 'in'}|${tok}`;
          const f = flowMap.get(k) ?? { counterparty: cp, dir: fIn ? 'out' : 'in', token: tok, raw: 0n };
          f.raw += amt; flowMap.set(k, f);
        }
      }
      if (fIn && !tIn) sentBySide.add(`${to}|${tok}`);
      if (!fIn && from !== ZERO) {
        const k = `${to}|${tok}`;
        if (!sendersTo.has(k)) sendersTo.set(k, new Set());
        sendersTo.get(k)!.add(from);
      }
      if (to === ZERO) burnedBy.add(`${from}|${tok}`);
    } else if (t === TAPE_TOPICS.wethWithdrawal && tok === lc(weth) && side.has(addrOfTopic(l.topics[1]))) {
      add(tok, -word(l.data, 0)); // unwrapped ETH may pay a builder; native moves are unseen, so count it as spent
    } else if (t === TAPE_TOPICS.wethDeposit && tok === lc(weth) && side.has(addrOfTopic(l.topics[1]))) {
      add(tok, word(l.data, 0));
    } else if (t === TAPE_TOPICS.erc6909Transfer && l.topics.length === 4) {
      const from = addrOfTopic(l.topics[1]), to = addrOfTopic(l.topics[2]);
      const id = BigInt(l.topics[3]!);
      const ctok = id === 0n ? 'native' : `0x${id.toString(16).padStart(40, '0')}`;
      const caller = `0x${l.data.slice(26, 66)}`.toLowerCase(), amt = word(l.data, 1);
      if (from === ZERO && (side.has(caller) || side.has(to))) {
        add(ctok, amt);
        if (!side.has(to)) claimSinks.push({ address: to, token: ctok, symbol: tokenOf(book, ctok).symbol, amount: units(amt, tokenOf(book, ctok).decimals) });
      } else if (to === ZERO && (side.has(caller) || side.has(from))) add(ctok, -amt);
    }
  }
  if (tx.nativeFlows) {
    for (const n of tx.nativeFlows) {
      add('native', n.dir === 'in' ? n.wei : -n.wei);
      const k = `${n.counterparty}|${n.dir}|native`;
      const f = flowMap.get(k) ?? { counterparty: n.counterparty, dir: n.dir, token: 'native', raw: 0n };
      f.raw += n.wei; flowMap.set(k, f);
    }
  } else if (tx.valueWei > 0n) add('native', -tx.valueWei); // untraced: assume the attached value was spent

  const flows: Flow[] = [...flowMap.values()].map(f => {
    const ti = tokenOf(book, f.token);
    return { counterparty: f.counterparty, ...labelOf(f.counterparty, logs), dir: f.dir, token: f.token, symbol: ti.symbol, amount: units(f.raw, ti.decimals) };
  });

  // Keeper batch fill: >= 5 distinct outside makers (log-silent senders, i.e. not pools or routers) paying one token into
  // one settlement contract that then pays the side.
  const emitters = new Set(logs.map(l => lc(l.address)));
  let batch: FlowFacts['batch'];
  for (const [k, all] of sendersTo) {
    const [settlement, token] = k.split('|') as [string, string];
    const senders = [...all].filter(s => !emitters.has(s));
    if (side.has(settlement) || senders.length < 5 || !flows.some(f => f.counterparty === settlement && f.dir === 'in')) continue;
    const total = logs.filter(l => t0Of(l) === TOPICS.transfer && l.topics.length === 3 && lc(l.address) === token && addrOfTopic(l.topics[2]) === settlement && !side.has(addrOfTopic(l.topics[1])))
      .reduce((a, l) => a + word(l.data, 0), 0n);
    const ti = tokenOf(book, token);
    if (!batch || senders.length > batch.makers) batch = { settlement, makers: senders.length, token, symbol: ti.symbol, total: units(total, ti.decimals) };
  }
  // Redemption: the side hands non-WETH token R to a contract X that burns it in the same transaction.
  let redemption: FlowFacts['redemption'];
  for (const k of sentBySide) {
    const [x, token] = k.split('|') as [string, string];
    if (x !== ZERO && token !== lc(weth) && !side.has(x) && burnedBy.has(`${x}|${token}`)) { redemption = { token, symbol: tokenOf(book, token).symbol, redeemer: x }; break; }
  }

  const residuals = priceResiduals(delta, flows, book);
  const ethUsd = book.native?.usd ?? 0;
  const gasUsd = (Number(tx.gasCostWei) / 1e18) * ethUsd;
  const unpriced = residuals.some(r => r.usd === null);
  const grossUsd = unpriced ? null : residuals.reduce((a, r) => a + (r.usd ?? 0), 0);
  const venueSet = new Map<string, { address: string; label: string; confidence: Confidence }>();
  for (const f of flows) venueSet.set(f.counterparty, { address: f.counterparty, label: f.label, confidence: f.confidence });
  const selfPosition = selfPositionOf(logs, side);
  return {
    chain: tx.chain, hash: lc(tx.hash), from: lc(tx.from), to: lc(tx.to ?? 'create'), selector: tx.selector.slice(0, 10).toLowerCase(),
    valueWei: tx.valueWei.toString(), side: [...side], flash, flows, residuals, swapEvents,
    venues: [...venueSet.values()], ...(intentFill ? { intentFill } : {}), liquidation,
    ...(batch ? { batch } : {}), ...(redemption ? { redemption } : {}), ...(selfPosition.length ? { selfPosition } : {}), claimSinks,
    gasUsd, grossUsd, netUsd: grossUsd === null ? null : grossUsd - gasUsd,
    pricingConfidence: unpriced ? 'unpriced' : residuals.some(r => r.priceSource?.startsWith('implied')) ? 'partial' : 'full',
    nativeChecked: Array.isArray(tx.nativeFlows),
  };
}

/** Price each residual from the book; an unpriced token takes the rate it traded at against a priced token in this tx. */
export function priceResiduals(delta: Map<string, bigint>, flows: Flow[], book: TokenBook): Residual[] {
  const out: Residual[] = [];
  for (const [token, raw] of delta) {
    if (raw === 0n) continue;
    const ti = tokenOf(book, token);
    const amount = units(raw, ti.decimals);
    let usd: number | null = ti.usd !== undefined ? amount * ti.usd : null;
    let priceSource: string | null = ti.usd !== undefined ? (ti.priceSource ?? 'book') : null;
    if (usd === null) {
      // Price from what each counterparty exchanged net, not from any single gross leg: a pool that takes 700M DAI in
      // and pays it back out (net zero) did not sell 0.013 BPT for 700M DAI. Only a clean swap sets a rate: this
      // token one way and exactly one priced token the other way; anything else leaves the residual unpriced.
      let best: { px: number; cp: string; size: number } | undefined;
      for (const cp of new Set(flows.filter(x => x.token === token).map(x => x.counterparty))) {
        const net = new Map<string, { net: number; gross: number }>();
        for (const g of flows.filter(x => x.counterparty === cp)) {
          const n = net.get(g.token) ?? { net: 0, gross: 0 };
          n.net += g.dir === 'in' ? g.amount : -g.amount;
          n.gross += g.amount;
          net.set(g.token, n);
        }
        const moved = (n: { net: number; gross: number } | undefined) => (n && Math.abs(n.net) > n.gross * 1e-9 ? n.net : 0);
        const mine = moved(net.get(token));
        if (mine === 0) continue;
        const opp = [...net].filter(([t, n]) => t !== token && book[t]?.usd !== undefined && Math.sign(moved(n)) === -Math.sign(mine));
        if (opp.length !== 1) continue;
        const px = (Math.abs(opp[0]![1].net) * book[opp[0]![0]]!.usd!) / Math.abs(mine);
        if (!best || Math.abs(mine) > best.size) best = { px, cp, size: Math.abs(mine) };
      }
      if (best) { usd = amount * best.px; priceSource = `implied:${best.cp.slice(0, 10)}`; }
    }
    out.push({ token, symbol: ti.symbol, amount, usd, priceSource });
  }
  return out;
}

/** Role and strategy, first match wins (PRD § 4). */
export function classifyTape(f: FlowFacts): { role: Role; strategy: Strategy } {
  const nearZero = f.netUsd === null || Math.abs(f.netUsd) < BREAK_EVEN_USD;
  if (f.intentFill) {
    if (!f.flash.length && f.swapEvents === 0) return { role: 'solver', strategy: 'rfq-inventory-fill' };
    return { role: 'intent-filler', strategy: nearZero ? 'hit-trade-first-fill' : 'dutch-intent-fill' };
  }
  if (f.batch) return { role: 'intent-filler', strategy: 'keeper-batch-fill' };
  if (f.liquidation) return { role: 'flashloan-hunter', strategy: 'liquidation' };
  if (f.flash.length && f.redemption) return { role: 'flashloan-hunter', strategy: 'redemption-arb' };
  if (f.swapEvents >= 2 || (f.flash.length && f.venues.length >= 2)) {
    const profit = new Set(f.residuals.filter(r => r.amount > 0).map(r => r.token));
    const lowVenue = f.flows.some(x => profit.has(x.token) && x.confidence === 'low' && !f.side.includes(x.counterparty));
    return { role: 'flashloan-hunter', strategy: lowVenue ? 'dex-arb-unknown-venue' : 'cyclic-dex-arb' };
  }
  return { role: 'flashloan-hunter', strategy: 'flash-other' };
}

/**
 * Is this row's net a zero-capital opportunity someone else could have taken? Tape netUsd is the USD value of the
 * trader's balance changes, which also counts withdrawn equity and spent inventory (2026-12-12: $13,472 self-close,
 * $1,757 of inventory rebalances, a $100,644.84 implied-price row). Pure function of stored fields, so old rows work.
 */
export type OpportunityVerdict = 'counted' | 'unpriced' | 'inventory-funded' | 'position-withdrawal' | 'unverified';
export interface Opportunity { verdict: OpportunityVerdict; counted: boolean; usd: number | null; reason: string }
const NATIVE_SYMBOLS = new Set(['ETH', 'WETH']);
const FLASH_ARB = new Set<Strategy>(['cyclic-dex-arb', 'dex-arb-unknown-venue', 'flash-other']);
const LENDING_LABELS = new Set(['Morpho Blue', 'Aave v3 Pool']);
export function opportunityOf(r: Pick<TapeRecord, 'role' | 'strategy' | 'flash' | 'flows' | 'pnl'> & Pick<Partial<TapeRecord>, 'selfPosition'>): Opportunity {
  const no = (verdict: OpportunityVerdict, reason: string): Opportunity => ({ verdict, counted: false, usd: null, reason });
  if (r.selfPosition?.length)
    return no('position-withdrawal', 'trader exited its own position: ' + r.selfPosition.join('; ') + '. The gain is its released equity; not arbitrage');
  const res = r.pnl.residuals;
  const gain = res.reduce((a, x) => a + Math.max(x.usd ?? 0, 0), 0);
  // A gain valued at a price implied by this tx's own trade is not a market price; a dust implied leg is harmless.
  const implied = res.filter(x => x.priceSource?.startsWith('implied') && (x.usd ?? 0) > 0);
  if (r.pnl.netUsd === null || res.some(x => x.usd === null) || implied.reduce((a, x) => a + x.usd!, 0) > 0.1 * gain)
    return no('unpriced', `pricing ${r.pnl.pricingConfidence}: ${res.filter(x => x.usd === null || x.priceSource?.startsWith('implied')).map(x => x.symbol).join(', ') || 'net'} not market-priced`);
  // A builder tip is paid in ETH/WETH; any other token going negative was the trader's own inventory.
  const spent = res.filter(x => (x.usd ?? 0) < -1 && !NATIVE_SYMBOLS.has(x.symbol));
  const nativeSpent = -res.filter(x => NATIVE_SYMBOLS.has(x.symbol)).reduce((a, x) => a + Math.min(x.usd ?? 0, 0), 0);
  if (r.strategy === 'rfq-inventory-fill') return no('inventory-funded', 'RFQ fill paid from the solver\'s own inventory (no flash, no AMM leg)');
  if (spent.length || nativeSpent > gain) {
    const parts = spent.map(x => fmt(x.amount) + ' ' + x.symbol);
    if (nativeSpent > gain) parts.push('$' + nativeSpent.toFixed(2) + ' ETH/WETH');
    return no('inventory-funded', 'spent own inventory: ' + parts.join(', '));
  }
  if (r.role === 'flashloan-hunter' && FLASH_ARB.has(r.strategy)) {
    // Net flow per counterparty and token (pools and the WETH unwrap excluded: they always swap or wrap).
    // - A lender (this tx's flash lender or a known lending market) paying out more than it lent released the
    //   trader's own collateral: Morpho Repay + WithdrawCollateral on the caller's position (0x6ac9ddac, 0x686660d8).
    // - An unlabeled contract paying out with nothing swapped back is either a vault/position withdrawal (0x3c45c20e:
    //   Deposited/Withdrawn proxy; 0xe49e2340: Fluid operate self-close) or a router running the cycle itself. Flows
    //   cannot tell them apart, so it is not counted until the call is decoded.
    const lenders = new Set(r.flash.map(f => f.lenderAddress));
    const netBy = new Map<string, { label: string; net: Map<string, number> }>();
    for (const x of r.flows) {
      if (x.label === 'WETH contract' || /pool|PoolManager/i.test(x.label)) continue;
      const e = netBy.get(x.counterparty) ?? { label: x.label, net: new Map<string, number>() };
      e.net.set(x.token, (e.net.get(x.token) ?? 0) + (x.dir === 'in' ? x.amount : -x.amount));
      netBy.set(x.counterparty, e);
    }
    const px = (token: string) => { const p = res.find(z => z.token === token); return p?.usd && p.amount ? p.usd / p.amount : 0; };
    const sym = (token: string) => r.flows.find(x => x.token === token)!.symbol;
    const released: string[] = [], unknown: string[] = [];
    for (const [cp, e] of netBy) {
      const lender = lenders.has(cp) || LENDING_LABELS.has(e.label);
      const paidOther = [...e.net.values()].some(v => v < -1e-9);
      for (const [token, v] of e.net) {
        if (v <= 1e-9) continue;
        const what = fmt(v) + ' ' + sym(token) + ' net from ' + cp.slice(0, 10);
        if (lender) released.push(what + ' (' + e.label + ')');
        // Sized like the gain (0.5-3x): a withdrawal or a router paying out the profit. Far larger is a pool chained
        // pool-to-pool in a real cycle (the trader never pays that pool directly).
        else if (!paidOther && gain > 0 && v * px(token) >= 0.5 * gain && v * px(token) <= 3 * gain) unknown.push(what);
      }
    }
    if (released.length)
      return no('position-withdrawal', 'lender released collateral: ' + released.join(', ') + '. The trader closed or drew down its own loan; not arbitrage');
    if (unknown.length)
      return no('unverified', 'profit paid by an unlabeled contract with nothing swapped back (' + unknown.join(', ') + '): a vault/position withdrawal or a router-run cycle; decode the call before counting');
  }
  return { verdict: 'counted', counted: true, usd: r.pnl.netUsd, reason: 'zero-capital, fully priced' };
}

export function capitalModelOf(f: FlowFacts): CapitalModel {
  if (!f.flash.length) return 'inventory';
  return BigInt(f.valueWei) > 1n ? 'hybrid' : 'pure-flash';
}

// ---------- explanations: deterministic templates + grounding validator ----------

/** Display a token amount; the validator accepts exactly these strings. */
export function fmt(x: number): string {
  const a = Math.abs(x);
  const d = a >= 1000 ? 2 : a >= 1 ? 4 : a >= 0.01 ? 6 : 8;
  return String(Number(x.toFixed(d)));
}
const usd = (x: number) => x.toFixed(2);
const short = (a: string) => a.slice(0, 10);
const pct = (x: number) => x.toFixed(1);

function gasShare(f: FlowFacts): number | null {
  return f.grossUsd && f.grossUsd > 0 ? (f.gasUsd / f.grossUsd) * 100 : null;
}
function residualText(f: FlowFacts): string {
  const parts = f.residuals.map(r => `${r.amount >= 0 ? '+' : ''}${fmt(r.amount)} ${r.symbol}`);
  return parts.length ? parts.join(', ') : 'nothing';
}
function tail(f: FlowFacts): string {
  const share = gasShare(f);
  if (f.netUsd === null) return ` Gas cost $${usd(f.gasUsd)}; net USD is unknown because a kept token has no price.`;
  return ` Gas cost $${usd(f.gasUsd)}${share !== null ? ` (${pct(share)}% of gross $${usd(f.grossUsd!)})` : ''}, net $${usd(f.netUsd)}.`;
}
function flashText(f: FlowFacts): string {
  return f.flash.map(x => `Borrowed ${fmt(x.amount)} ${x.symbol} from ${x.lender} (fee ${fmt(x.fee)})`).join('; ');
}
const venueRef = (address: string, label: string) => (label === 'unlabeled' ? `unlabeled contract ${short(address)}` : `${label} ${short(address)}`);

/** Price paid per unit at one counterparty: amount given / amount received. */
function rateAt(f: FlowFacts, cp: string, give: string): { gave: Flow; got: Flow; rate: number } | undefined {
  const gave = f.flows.find(x => x.counterparty === cp && x.dir === 'out' && x.token === give);
  const got = f.flows.find(x => x.counterparty === cp && x.dir === 'in' && x.token !== give);
  return gave && got && gave.amount > 0 ? { gave, got, rate: got.amount / gave.amount } : undefined;
}

export function renderExplanation(f: FlowFacts, strategy: Strategy): string {
  const text = renderBody(f, strategy);
  return f.nativeChecked ? text : `${text} Native ETH legs were not traced, so the net may be overstated.`;
}
function renderBody(f: FlowFacts, strategy: Strategy): string {
  const lead = f.flash.length ? `${flashText(f)}. ` : '';
  if (strategy === 'cyclic-dex-arb' || strategy === 'dex-arb-unknown-venue') {
    const profit = [...f.residuals].sort((a, b) => (b.usd ?? b.amount) - (a.usd ?? a.amount))[0];
    const flows = profit ? f.flows.filter(x => x.token === profit.token && !f.flash.some(fl => fl.lenderAddress === x.counterparty)) : [];
    const src = flows.filter(x => x.dir === 'in').sort((a, b) => b.amount - a.amount)[0];
    const sink = flows.filter(x => x.dir === 'out').sort((a, b) => b.amount - a.amount)[0];
    const route = src && sink && profit
      ? ` The largest ${profit.symbol} inflow came from ${venueRef(src.counterparty, src.label)} (${fmt(src.amount)}) and the largest outflow went to ${venueRef(sink.counterparty, sink.label)} (${fmt(sink.amount)}).`
      : '';
    const prov = strategy === 'dex-arb-unknown-venue' ? ' At least one venue is unlabeled, so the venue attribution is provisional.' : '';
    return `${lead}Made ${f.swapEvents} swaps across ${f.venues.length} counterparties in one atomic transaction.${route} The profit is the price gap between those venues: kept ${residualText(f)} after repaying.${tail(f)}${prov}`;
  }
  if (strategy === 'redemption-arb' && f.redemption) {
    const sent = f.flows.find(x => x.counterparty === f.redemption!.redeemer && x.dir === 'out' && x.token === f.redemption!.token);
    return `${lead}Sent ${sent ? fmt(sent.amount) + ' ' : ''}${f.redemption.symbol} to ${venueRef(f.redemption.redeemer, labelOrUnlabeled(f, f.redemption.redeemer))}, which burned it (a redemption), then repaid and kept ${residualText(f)}. The mechanism is inferred: the redeemed value exceeded the market cost of the ${f.redemption.symbol} plus fees, so it is provisional.${tail(f)}`;
  }
  if (strategy === 'keeper-batch-fill' && f.batch) {
    const b = f.batch;
    const paid = f.flows.find(x => x.counterparty === b.settlement && x.dir === 'out');
    const fill = paid ? rateAt(f, b.settlement, paid.token) : undefined;
    const hedgeCp = fill ? f.flows.find(x => x.dir === 'in' && x.token === paid!.token && x.counterparty !== b.settlement && !f.flash.some(fl => fl.lenderAddress === x.counterparty)) : undefined;
    const hedge = hedgeCp ? f.flows.find(x => x.counterparty === hedgeCp.counterparty && x.dir === 'out') : undefined;
    const fillTxt = fill ? ` Paid ${fmt(fill.gave.amount)} ${fill.gave.symbol} and received ${fmt(fill.got.amount)} ${fill.got.symbol} (${fmt(fill.rate)} ${fill.got.symbol} per ${fill.gave.symbol}).` : '';
    const hedgeTxt = hedgeCp && hedge && fill
      ? ` Hedged at ${venueRef(hedgeCp.counterparty, hedgeCp.label)}: sold ${fmt(hedge.amount)} ${hedge.symbol} for ${fmt(hedgeCp.amount)} ${hedgeCp.symbol} (${fmt(hedge.amount / hedgeCp.amount)} ${hedge.symbol} per ${hedgeCp.symbol}).`
      : '';
    return `${lead}Filled ${b.makers} maker orders collected by ${venueRef(b.settlement, labelOrUnlabeled(f, b.settlement))} (${fmt(b.total)} ${b.symbol} from makers).${fillTxt}${hedgeTxt} The keeper earned the gap between the makers' price and the pool price: kept ${residualText(f)}.${tail(f)}`;
  }
  if ((strategy === 'dutch-intent-fill' || strategy === 'hit-trade-first-fill' || strategy === 'rfq-inventory-fill') && f.intentFill) {
    const i = f.intentFill;
    const got = f.flows.filter(x => x.counterparty === i.swapper && x.dir === 'in');
    const paid = f.flows.filter(x => x.counterparty === i.swapper && x.dir === 'out');
    const deal = got.length && paid.length
      ? ` Received ${got.map(x => `${fmt(x.amount)} ${x.symbol}`).join(' + ')} from the swapper and paid ${paid.map(x => `${fmt(x.amount)} ${x.symbol}`).join(' + ')}.` : '';
    const sinks = f.claimSinks.map(s => ` Kept ${fmt(s.amount)} ${s.symbol} of surplus as a Uniswap v4 claim credited to ${short(s.address)}.`).join('');
    const why = strategy === 'hit-trade-first-fill'
      ? ' This is a near break-even fill; fillers take these to stay in the order flow.'
      : strategy === 'rfq-inventory-fill' ? ' Filled from inventory with no AMM swap, so the edge is the quote spread.' : ' The edge is the gap between the decayed order price and the route price.';
    return `${lead}Filled a UniswapX order for swapper ${short(i.swapper)} as filler ${short(i.filler)}, routing through ${f.venues.length} counterparties.${deal}${sinks} Net token change: ${residualText(f)}.${tail(f)}${why}`;
  }
  if (strategy === 'liquidation') {
    return `${lead}Liquidated an under-collateralised loan and kept ${residualText(f)} (the liquidation bonus net of the swaps used to repay).${tail(f)}`;
  }
  return `${lead}Touched ${f.venues.length} counterparties and kept ${residualText(f)}; the mechanism is not classified.${tail(f)}`;
}
function labelOrUnlabeled(f: FlowFacts, address: string): string {
  return f.venues.find(v => v.address === address)?.label ?? 'unlabeled';
}

const BANNED = ['sandwich', 'front-run', 'frontrun', 'exploit', 'risk-free', 'guaranteed'];
const PROTOCOL_WORDS = ['uniswap', 'balancer', 'morpho', 'aave', 'curve', 'fluid', 'euler', 'pancake', 'aerodrome', 'camelot', 'cow', '1inch', 'ethena', 'resupply', 'lido'];

/** Every number, address and protocol name in `text` must be backed by FlowFacts; returns the problems found. */
export function validateExplanation(text: string, f: FlowFacts): string[] {
  const problems: string[] = [];
  const addrs = new Set<string>([...f.side, f.from, f.to, ...f.flows.map(x => x.counterparty), ...f.flash.map(x => x.lenderAddress),
    ...f.claimSinks.map(x => x.address), ...(f.batch ? [f.batch.settlement] : []), ...(f.redemption ? [f.redemption.redeemer] : []),
    ...(f.intentFill ? [f.intentFill.swapper, f.intentFill.filler, f.intentFill.reactor] : [])]);
  for (const m of text.match(/0x[0-9a-fA-F]{6,}/g) ?? []) {
    if (![...addrs].some(a => a.startsWith(m.toLowerCase()))) problems.push(`address ${m} not in facts`);
  }
  const labels = [...f.venues.filter(v => v.confidence !== 'low').map(v => v.label), ...f.flash.map(x => x.lender),
    ...(f.claimSinks.length ? ['Uniswap v4'] : []), ...(f.intentFill ? ['UniswapX'] : [])];
  const symbols = [...new Set([...f.residuals, ...f.flows, ...f.flash, ...f.claimSinks].map(x => x.symbol))];
  for (const w of PROTOCOL_WORDS) {
    if (text.toLowerCase().includes(w) && !labels.some(l => l.toLowerCase().includes(w)) && !symbols.some(s => s.toLowerCase().includes(w))) problems.push(`venue name "${w}" not backed by a high/medium label`);
  }
  for (const w of BANNED) if (text.toLowerCase().includes(w)) problems.push(`unsupported claim "${w}"`);

  const allowed = new Set<string>();
  const put = (x: number | null | undefined) => { if (x !== null && x !== undefined && Number.isFinite(x)) { allowed.add(fmt(x)); allowed.add(fmt(Math.abs(x))); allowed.add(usd(Math.abs(x))); allowed.add(pct(Math.abs(x))); } };
  for (const x of f.flash) { put(x.amount); put(x.fee); }
  for (const x of f.flows) put(x.amount);
  for (const x of f.residuals) put(x.amount);
  for (const x of f.claimSinks) put(x.amount);
  for (const n of [f.swapEvents, f.venues.length, f.batch?.makers, f.batch?.total, f.gasUsd, f.grossUsd, f.netUsd, gasShare(f)]) put(n ?? null);
  for (const a of f.flows) for (const b of f.flows) if (a.counterparty === b.counterparty && a.dir !== b.dir && b.amount > 0) put(a.amount / b.amount);
  let scrub = text.replace(/0x[0-9a-fA-F]{6,}/g, ' ');
  for (const s of [...labels, ...symbols].sort((a, b) => b.length - a.length)) scrub = scrub.split(s).join(' ');
  for (const m of scrub.match(/\d[\d,]*(?:\.\d+)?/g) ?? []) {
    const n = m.replace(/,/g, '');
    if (!allowed.has(n) && !allowed.has(String(Number(n)))) problems.push(`number ${m} not derivable from facts`);
  }
  return problems;
}

// ---------- records ----------

export interface LaneState { timestamp?: string; lanes?: Record<string, { status?: string } | undefined> }
export interface EngineGap { lane: string | null; laneStatus: string; covered: boolean; reason: string }

export const LANE_OF: Record<Strategy, string | null> = {
  'cyclic-dex-arb': 'dexArb', 'dex-arb-unknown-venue': 'dexArb', 'dutch-intent-fill': 'uniswapX', 'hit-trade-first-fill': 'uniswapX',
  'rfq-inventory-fill': 'uniswapX', liquidation: 'evm', 'keeper-batch-fill': null, 'redemption-arb': null, 'flash-other': null,
};

/**
 * Chains each lane can execute on. A lane armed on Base/Arbitrum does not cover the same strategy on Ethereum.
 * Source: scripts/lib/dex-arbitrage-scanner.ts scanBookTargets(chain: 'base' | 'arbitrum');
 * scripts/lib/uniswapx-filler-service.ts (chainId 8453 / 42161 only); unified-alpha-engine evm lane (Base + Arbitrum borrowers).
 */
export const LANE_CHAINS: Record<string, readonly TapeChain[]> = {
  dexArb: ['base', 'arbitrum'], uniswapX: ['base', 'arbitrum'], evm: ['base', 'arbitrum'],
};

/** Which of our lanes would take this strategy, and whether it plausibly could have (read from live-dashboard-state). */
export function engineGapOf(strategy: Strategy, f: FlowFacts, state: LaneState | undefined, nowMs: number): EngineGap {
  const lane = LANE_OF[strategy];
  if (!lane) return { lane: null, laneStatus: 'NONE', covered: false, reason: 'no executor for this strategy (owner report)' };
  const ts = state?.timestamp ? Date.parse(state.timestamp) : NaN;
  const laneStatus = !state ? 'UNKNOWN' : !Number.isFinite(ts) || nowMs - ts > 3_600_000 ? 'STALE' : (state.lanes?.[lane]?.status ?? 'MISSING');
  const live = /ARMED|LIVE|ACTIVE|RUNNING/i.test(laneStatus);
  const unknownVenue = f.venues.find(v => v.confidence === 'low' && !f.side.includes(v.address));
  if (!live) return { lane, laneStatus, covered: false, reason: `lane ${lane} is ${laneStatus}` };
  const gaps: string[] = [];
  if (strategy === 'dex-arb-unknown-venue' && unknownVenue) gaps.push(`venue ${short(unknownVenue.address)} not in registry`);
  if (!(LANE_CHAINS[lane] ?? []).includes(f.chain)) gaps.push(`lane ${lane} does not run on ${f.chain}`);
  if (gaps.length) return { lane, laneStatus, covered: false, reason: gaps.join('; ') };
  return { lane, laneStatus, covered: true, reason: 'lane armed for this strategy class' };
}

export interface TapeRecord {
  schema: 'market-tape/v1'; id: string; chain: TapeChain; chainId: number; txHash: string; blockNumber: number; txIndex: number;
  blockTime: string; blockTimeGmt7: string;
  explorer: { tx: string; from: string; to: string };
  from: string; to: string; selector: string; valueWei: string;
  role: Role; strategy: Strategy; capitalModel: CapitalModel;
  /** Absent on rows written before 2026-12-12: use opportunityOf(r). */
  opportunity?: Opportunity;
  /** Absent before 2026-12-14 or when none: see selfPositionOf(). */
  selfPosition?: string[];
  flash: FlashFact[]; flows: Flow[];
  pnl: { residuals: Residual[]; grossUsd: number | null; gasUsd: number; netUsd: number | null; gasShare: number | null; pricingConfidence: FlowFacts['pricingConfidence']; nativeChecked: boolean };
  claimSinks: FlowFacts['claimSinks'];
  explanation: { text: string; source: 'template'; grounded: boolean; provisional: boolean; problems: string[]; factsHash: string };
  engineGap: EngineGap;
  scan: { runId: string; window: string; scannerVersion: string };
}

export const SCANNER_VERSION = 'tape/1.0.0';
export const gmt7 = (ms: number) => new Date(ms + 7 * 3_600_000).toISOString().replace('Z', '+07:00');

export function buildRecord(f: FlowFacts, m: { blockNumber: number; txIndex: number; timestamp: number; runId: string; window: string; laneState?: LaneState; nowMs: number }): TapeRecord {
  const { role, strategy } = classifyTape(f);
  const text = renderExplanation(f, strategy);
  const problems = validateExplanation(text, f);
  const base = EXPLORER[f.chain];
  const share = gasShare(f);
  return {
    schema: 'market-tape/v1', id: `${CHAIN_ID[f.chain]}:${f.hash}`, chain: f.chain, chainId: CHAIN_ID[f.chain], txHash: f.hash,
    blockNumber: m.blockNumber, txIndex: m.txIndex, blockTime: new Date(m.timestamp * 1000).toISOString(), blockTimeGmt7: gmt7(m.timestamp * 1000),
    explorer: { tx: `${base}/tx/${f.hash}`, from: `${base}/address/${f.from}`, to: `${base}/address/${f.to}` },
    from: f.from, to: f.to, selector: f.selector, valueWei: f.valueWei, role, strategy, capitalModel: capitalModelOf(f),
    flash: f.flash, flows: f.flows,
    pnl: { residuals: f.residuals, grossUsd: f.grossUsd, gasUsd: f.gasUsd, netUsd: f.netUsd, gasShare: share === null ? null : share / 100, pricingConfidence: f.pricingConfidence, nativeChecked: f.nativeChecked },
    claimSinks: f.claimSinks, ...(f.selfPosition ? { selfPosition: f.selfPosition } : {}),
    opportunity: opportunityOf({ role, strategy, flash: f.flash, flows: f.flows, selfPosition: f.selfPosition, pnl: { residuals: f.residuals, grossUsd: f.grossUsd, gasUsd: f.gasUsd, netUsd: f.netUsd, gasShare: null, pricingConfidence: f.pricingConfidence, nativeChecked: f.nativeChecked } }),
    explanation: {
      text, source: 'template', grounded: problems.length === 0, problems,
      provisional: ['redemption-arb', 'keeper-batch-fill', 'dex-arb-unknown-venue'].includes(strategy) || !f.nativeChecked
        || f.venues.some(v => v.confidence === 'low' && !f.side.includes(v.address)),
      factsHash: `sha256:${createHash('sha256').update(JSON.stringify(f)).digest('hex')}`,
    },
    engineGap: engineGapOf(strategy, f, m.laneState, m.nowMs),
    scan: { runId: m.runId, window: m.window, scannerVersion: SCANNER_VERSION },
  };
}

/** Keep winners, every intent fill (break-even and losing fills show solver economics) and every liquidation. */
export function shouldStore(r: TapeRecord, minNetUsd: number): boolean {
  return r.role !== 'flashloan-hunter' || r.strategy === 'liquidation' || (r.pnl.netUsd ?? -Infinity) >= minNetUsd;
}

/** Contract checks the writer enforces before appending (PRD § 5). */
export function validateRecord(r: TapeRecord): string[] {
  const p: string[] = [];
  const host = new URL(EXPLORER[r.chain]).host;
  if (r.id !== `${r.chainId}:${r.txHash}`) p.push('id');
  for (const u of Object.values(r.explorer)) if (new URL(u).host !== host) p.push(`explorer host ${u}`);
  if (!r.explorer.tx.endsWith(r.txHash)) p.push('explorer tx hash');
  if (r.pnl.grossUsd !== null && r.pnl.netUsd !== null && Math.abs(r.pnl.grossUsd - r.pnl.gasUsd - r.pnl.netUsd) > 0.005) p.push('net != gross - gas');
  if (r.pnl.pricingConfidence === 'full' && r.pnl.residuals.some(x => x.usd === null || !x.priceSource || x.priceSource.startsWith('implied'))) p.push('pricingConfidence');
  return p;
}

// ---------- dashboard snapshot ----------

export interface HealthRow { runId: string; at: string; chain: TapeChain; fromBlock: number; toBlock: number; seedLogs: number; seedTxs: number; decoded: number; stored: number; belowMin: number; rpcErrors: number; coveragePct: number; durationMs: number; notes: string[] }

const median = (xs: number[]) => {
  if (!xs.length) return 0;
  const s = [...xs].sort((a, b) => a - b), i = Math.floor(s.length / 2);
  return s.length % 2 ? s[i]! : (s[i - 1]! + s[i]!) / 2;
};

/** 24h aggregate the dashboard renders: KPIs, role tiles, strategy x chain with engine gap, bot board, latest rows. */
export function aggregateTape(records: TapeRecord[], health: HealthRow[], nowMs: number) {
  const day = records.filter(r => nowMs - Date.parse(r.blockTime) <= 86_400_000);
  const hour = day.filter(r => nowMs - Date.parse(r.blockTime) <= 3_600_000);
  const net = (rs: TapeRecord[]) => rs.reduce((a, r) => a + (r.pnl.netUsd ?? 0), 0);
  const oppOf = (r: TapeRecord) => r.opportunity ?? opportunityOf(r);
  const opp = (rs: TapeRecord[]) => rs.reduce((a, r) => a + (oppOf(r).usd ?? 0), 0);
  const excluded: Record<string, number> = {};
  for (const r of day) { const v = oppOf(r).verdict; if (v !== 'counted' && (r.pnl.netUsd ?? 0) > 0) excluded[v] = (excluded[v] ?? 0) + r.pnl.netUsd!; }
  const priced = day.filter(r => r.pnl.netUsd !== null);
  const gross = priced.reduce((a, r) => a + Math.max(r.pnl.grossUsd ?? 0, 0), 0);
  const roles: Role[] = ['solver', 'intent-filler', 'flashloan-hunter'];
  const byRole = Object.fromEntries(roles.map(role => {
    const rs = day.filter(r => r.role === role);
    const strat = new Map<string, number>();
    for (const r of rs) strat.set(r.strategy, (strat.get(r.strategy) ?? 0) + (r.pnl.netUsd ?? 0));
    const hourly = Array.from({ length: 24 }, (_, h) => net(rs.filter(r => Math.floor((nowMs - Date.parse(r.blockTime)) / 3_600_000) === 23 - h)));
    return [role, { netUsd: net(rs), txs: rs.length, topStrategy: [...strat.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null, hourly }];
  }));
  const sg = new Map<string, TapeRecord[]>();
  for (const r of day) sg.set(`${r.strategy}|${r.chain}`, [...(sg.get(`${r.strategy}|${r.chain}`) ?? []), r]);
  const byStrategy = [...sg.entries()].map(([k, rs]) => {
    const [strategy, chain] = k.split('|');
    const last = rs.reduce((a, r) => (r.blockTime > a.blockTime ? r : a));
    return { strategy, chain, role: last.role, netUsd: net(rs), opportunityUsd: opp(rs), txs: rs.length, engineGap: last.engineGap };
  }).sort((a, b) => b.netUsd - a.netUsd);
  const bg = new Map<string, TapeRecord[]>();
  for (const r of day) bg.set(`${r.chain}|${r.to}|${r.selector}`, [...(bg.get(`${r.chain}|${r.to}|${r.selector}`) ?? []), r]);
  const bots = [...bg.values()].map(rs => {
    const nets = rs.filter(r => r.pnl.netUsd !== null).map(r => r.pnl.netUsd!);
    const r0 = rs[0]!;
    return { chain: r0.chain, to: r0.to, selector: r0.selector, explorer: r0.explorer.to, txs: rs.length, wins: nets.filter(n => n > 0).length, netUsd: net(rs), medianNetUsd: median(nets), strategies: [...new Set(rs.map(r => r.strategy))] };
  }).sort((a, b) => b.netUsd - a.netUsd).slice(0, 10);
  const blockWins = new Map<string, number>();
  for (const r of day) if ((r.pnl.netUsd ?? 0) > 0) blockWins.set(`${r.chain}|${r.blockNumber}`, (blockWins.get(`${r.chain}|${r.blockNumber}`) ?? 0) + 1);
  const lastRun = health.length ? health[health.length - 1]!.runId : null;
  return {
    schema: 'market-tape-latest/v1', generatedAt: new Date(nowMs).toISOString(), generatedAtGmt7: gmt7(nowMs),
    kpi: {
      net1hUsd: net(hour), net24hUsd: net(day), opportunity24hUsd: opp(day), excludedNet24hUsd: excluded, txs24h: day.length, winners24h: priced.filter(r => r.pnl.netUsd! > 0).length,
      medianNet24hUsd: median(priced.map(r => r.pnl.netUsd!)), gasShare24h: gross > 0 ? priced.reduce((a, r) => a + r.pnl.gasUsd, 0) / gross : null,
      bots24h: new Set(day.map(r => `${r.chain}|${r.to}`)).size, provisional24h: day.filter(r => r.explanation.provisional).length,
    },
    byRole, byStrategy, bots,
    rows: [...day].sort((a, b) => b.blockTime.localeCompare(a.blockTime) || b.txIndex - a.txIndex).slice(0, 200)
      .map(r => ({ ...r, competition: { sameBlockWinners: blockWins.get(`${r.chain}|${r.blockNumber}`) ?? 0 } })),
    health: health.filter(h => h.runId === lastRun),
  };
}
