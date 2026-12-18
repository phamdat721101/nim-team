/**
 * Winner mining: which on-chain transactions actually netted money, and what kind they were. Pure decisions only;
 * desk-manager does the bounded I/O (log scan for flash-loan / intent-fill / liquidation events, then receipts).
 *
 * Evidence rule (mcp-arb-universe-zero-cycle-proof-and-uncrowded-lending-rollovers-20261127): rank opportunity types by
 * what competitors were paid after their gas, not by quoted spreads. A type with no executor is reported, never built.
 */
import { keccak256, toBytes } from 'viem';

export type WinnerKind = 'intent-fill' | 'liquidation' | 'dex-arb' | 'dex-arb-unknown-venue' | 'flash-other';
export interface TxLog { address: string; topics: string[]; data: string }
export interface MinedTx { hash: string; from: string; to: string | null; selector: string; gasCostWei: bigint; logs: TxLog[] }
export interface WinnerPricing { stables: string[]; weth: string; ethUsd: number }
export interface Classified {
  hash: string; kind: WinnerKind; to: string; selector: string; from: string;
  /** Net USD to the sender and its contract (priced transfers minus gas); null when the profit token is unpriced. */
  netUsd: number | null; gasUsd: number; grossUsd: number | null; unpricedTokens: string[];
  /** Contracts that emitted non-token, non-flash events: the venues the transaction traded on. */
  venues: string[];
}
export interface WinnerGroup {
  kind: WinnerKind; to: string; selector: string;
  txs: number; senders: number; winners: number; netUsd: number; medianNetUsd: number; gasUsd: number; unpriced: number;
  sample: string[];
  /** Most frequent venue contracts across the group's transactions (up to 4). */
  venues: string[];
}

const topic = (sig: string) => keccak256(toBytes(sig));
export const TOPICS = {
  transfer: topic('Transfer(address,address,uint256)'),
  uniswapxFill: topic('Fill(bytes32,address,address,uint256)'),
  morphoLiquidate: topic('Liquidate(bytes32,address,address,uint256,uint256,uint256,uint256,uint256)'),
  aaveLiquidation: topic('LiquidationCall(address,address,address,uint256,uint256,address,bool)'),
  morphoFlash: topic('FlashLoan(address,address,uint256)'),
  balancerFlash: topic('FlashLoan(address,address,uint256,uint256)'),
  aaveFlash: topic('FlashLoan(address,address,address,uint256,uint8,uint256,uint16)'),
} as const;
export const SWAPS = new Set([
  topic('Swap(address,address,int256,int256,uint160,uint128,int24)'), // uniswap v3, aerodrome slipstream
  topic('Swap(address,address,int256,int256,uint160,uint128,int24,uint128,uint128)'), // pancake v3 (protocol-fee fields)
  topic('Swap(address,uint256,uint256,uint256,uint256,address)'), // uniswap v2 forks
  topic('Swap(address,address,uint256,uint256,uint256,uint256)'), // aerodrome / velodrome v2
  topic('Swap(bytes32,address,int128,int128,uint160,uint128,int24,uint24)'), // uniswap v4
  topic('Swap(address,address,address,uint256,uint256,uint256,uint256)'), // balancer v3
  topic('TokenExchange(address,int128,uint256,int128,uint256)'), // curve v1 / stableswap
  topic('TokenExchange(address,uint256,uint256,uint256,uint256)'), // curve ng / tricrypto
]);
/** Event topics that mark a transaction worth mining: flash loans, intent fills, liquidations. */
export const SEED_TOPICS = [TOPICS.morphoFlash, TOPICS.balancerFlash, TOPICS.aaveFlash, TOPICS.uniswapxFill, TOPICS.morphoLiquidate, TOPICS.aaveLiquidation];

/** Emitters of the seed events. Free RPCs refuse address-less eth_getLogs, and these are the venues our executors use. */
export const SEED_ADDRESSES: Record<'base' | 'arbitrum', string[]> = {
  base: [
    '0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb', // Morpho Blue
    '0xBA12222222228d8Ba445958a75a0704d566BF2C8', // Balancer V2 vault
    '0xbA1333333333a1BA1108E8412f11850A5C319bA9', // Balancer V3 vault (Frontier / new vaults)
    '0xA238Dd80C259a72e81d7e4664a9801593F98d1c5', // Aave v3 pool
    '0x000000008a8330b5d1f43a62bf4c673a49f27ba0', // UniswapX V2 Dutch reactor
  ],
  arbitrum: [
    '0x6c247b1F6182318877311737BaC0844bAa518F5e', // Morpho Blue
    '0xBA12222222228d8Ba445958a75a0704d566BF2C8', // Balancer V2 vault
    '0xbA1333333333a1BA1108E8412f11850A5C319bA9', // Balancer V3 vault
    '0x794a61358D6845594F94dc1DB02A252b5b4814aD', // Aave v3 pool
    '0xb274d5f4b833b61b340b654d600a864fb604a87c', // UniswapX V2 Dutch reactor
  ],
};

const addrOfTopic =(t: string | undefined) => (t ? `0x${t.slice(-40)}`.toLowerCase() : '');

export const FLASH = new Set<string>([TOPICS.morphoFlash, TOPICS.balancerFlash, TOPICS.aaveFlash]);
/** ERC-20 bookkeeping events that say nothing about the venue: Transfer, Approval, WETH Deposit/Withdrawal. */
const TOKEN_EVENTS = new Set<string>([TOPICS.transfer, topic('Approval(address,address,uint256)'), topic('Deposit(address,uint256)'), topic('Withdrawal(address,uint256)')]);

const t0Of = (l: TxLog) => l.topics[0]?.toLowerCase() ?? '';
/** Contracts that emitted anything other than token bookkeeping or a flash-loan event. */
export const venuesOf = (logs: TxLog[]) =>
  [...new Set(logs.filter(l => !FLASH.has(t0Of(l)) && !TOKEN_EVENTS.has(t0Of(l))).map(l => l.address.toLowerCase()))];

export function kindOf(logs: TxLog[]): WinnerKind {
  const t0 = logs.map(t0Of);
  if (t0.includes(TOPICS.uniswapxFill)) return 'intent-fill';
  if (t0.includes(TOPICS.morphoLiquidate) || t0.includes(TOPICS.aaveLiquidation)) return 'liquidation';
  if (t0.filter(t => SWAPS.has(t as `0x${string}`)).length >= 2) return 'dex-arb';
  // Flash loan routed through >= 2 contracts emitting non-token events: an arb on venues we cannot name yet.
  if (t0.some(t => FLASH.has(t)) && venuesOf(logs).length >= 2) return 'dex-arb-unknown-venue';
  return 'flash-other';
}

function topVenues(rs: Classified[]): string[] {
  const n = new Map<string, number>();
  for (const r of rs) for (const v of r.venues) n.set(v, (n.get(v) ?? 0) + 1);
  return [...n.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([v]) => v);
}

/** USD per raw unit for stables (6 decimals) and WETH; undefined for anything else. */
function unitUsd(token: string, p: WinnerPricing): number | undefined {
  const t = token.toLowerCase();
  if (p.stables.some(s => s.toLowerCase() === t)) return 1e-6;
  if (t === p.weth.toLowerCase()) return p.ethUsd / 1e18;
  return undefined;
}

/**
 * Classify one transaction and value what its sender side kept: every ERC-20 Transfer into {from, to} minus every
 * Transfer out of it, priced where possible, minus gas. Profit forwarded to a third address is not seen (undercount).
 */
export function classify(tx: MinedTx, p: WinnerPricing): Classified {
  const side = new Set([tx.from.toLowerCase(), ...(tx.to ? [tx.to.toLowerCase()] : [])]);
  const delta = new Map<string, bigint>();
  for (const l of tx.logs) {
    if (l.topics[0]?.toLowerCase() !== TOPICS.transfer || l.topics.length !== 3) continue; // ERC-721 has 4 topics
    const from = addrOfTopic(l.topics[1]), to = addrOfTopic(l.topics[2]);
    const amt = l.data && l.data !== '0x' ? BigInt(l.data.slice(0, 66)) : 0n;
    const tok = l.address.toLowerCase();
    if (side.has(to) && !side.has(from)) delta.set(tok, (delta.get(tok) ?? 0n) + amt);
    if (side.has(from) && !side.has(to)) delta.set(tok, (delta.get(tok) ?? 0n) - amt);
  }
  let gross = 0;
  const unpriced: string[] = [];
  for (const [tok, d] of delta) {
    if (d === 0n) continue;
    const u = unitUsd(tok, p);
    if (u === undefined) unpriced.push(tok); else gross += Number(d) * u;
  }
  const gasUsd = (Number(tx.gasCostWei) * p.ethUsd) / 1e18;
  const grossUsd = unpriced.length ? null : gross;
  return {
    hash: tx.hash, kind: kindOf(tx.logs), to: (tx.to ?? 'create').toLowerCase(), selector: tx.selector.slice(0, 10).toLowerCase(),
    from: tx.from.toLowerCase(), grossUsd, gasUsd, netUsd: grossUsd === null ? null : grossUsd - gasUsd, unpricedTokens: unpriced,
    venues: venuesOf(tx.logs),
  };
}

const median = (xs: number[]) => {
  if (!xs.length) return 0;
  const s = [...xs].sort((a, b) => a - b), m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
};

/** Group by (kind, target contract, function); rank by total net after gas. */
export function groupWinners(rows: Classified[]): WinnerGroup[] {
  const g = new Map<string, Classified[]>();
  for (const r of rows) {
    const k = `${r.kind}|${r.to}|${r.selector}`;
    g.set(k, [...(g.get(k) ?? []), r]);
  }
  return [...g.entries()].map(([k, rs]) => {
    const [kind, to, selector] = k.split('|') as [WinnerKind, string, string];
    const priced = rs.filter(r => r.netUsd !== null).map(r => r.netUsd!);
    return {
      kind, to, selector, txs: rs.length, senders: new Set(rs.map(r => r.from)).size,
      winners: priced.filter(n => n > 0).length, netUsd: priced.reduce((a, n) => a + n, 0), medianNetUsd: median(priced),
      gasUsd: rs.reduce((a, r) => a + r.gasUsd, 0), unpriced: rs.length - priced.length,
      sample: rs.filter(r => (r.netUsd ?? 0) > 0).sort((a, b) => (b.netUsd ?? 0) - (a.netUsd ?? 0)).slice(0, 3).map(r => r.hash),
      venues: topVenues(rs),
    };
  }).sort((a, b) => b.netUsd - a.netUsd);
}

/** Lanes the engine can execute today; anything else is an owner report, not a build. */
export const EXECUTABLE: Record<WinnerKind, string | null> = {
  'dex-arb': 'dex lane (book routes)',
  'dex-arb-unknown-venue': null, // a venue the scanner cannot price yet: owner report naming the venue contracts

  'intent-fill': 'uniswapx lane (UniswapXFlashFiller V2)',
  liquidation: 'liquidation lane (Morpho / Aave)',
  'flash-other': null,
};
