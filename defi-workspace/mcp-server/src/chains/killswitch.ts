import { existsSync, mkdirSync, rmSync, writeFileSync, readFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { createWalletClient, createPublicClient, http, type Account, type Chain, type Hex } from 'viem';
import { Client as XrplClient, Wallet as XrplWallet, type DelegateSet, type OfferCancel } from 'xrpl';

const ZERO = '0x0000000000000000000000000000000000000000' as const;

/** Halt flag: the daemon checks it every tick and refuses to evaluate/execute while present. */
export const haltFile = (stateDir: string) => `${stateDir}/HALT`;
export function writeHalt(stateDir: string, reason: string, now = new Date()): void {
  mkdirSync(stateDir, { recursive: true });
  writeFileSync(haltFile(stateDir), JSON.stringify({ at: now.toISOString(), reason }) + '\n');
}
export function readHalt(stateDir: string): { at: string; reason: string } | undefined {
  return existsSync(haltFile(stateDir)) ? JSON.parse(readFileSync(haltFile(stateDir), 'utf8')) : undefined;
}
export function clearHalt(stateDir: string): void { if (existsSync(haltFile(stateDir))) rmSync(haltFile(stateDir)); }

/**
 * SEC-04 EVM: type-4 tx re-delegating the EOA to address(0), which clears the 0xef0100 designator.
 * Must be signed by the EOA itself (operator/hardware wallet — INV-04). Self-sponsored, so the
 * authorization nonce is the tx nonce + 1 (viem handles this with executor: 'self').
 */
export async function revokeEvmDelegation(rpcUrl: string, chain: Chain, eoa: Account): Promise<{ txHash: Hex; codeAfter: Hex | undefined }> {
  const wallet = createWalletClient({ account: eoa, chain, transport: http(rpcUrl) });
  const pub = createPublicClient({ chain, transport: http(rpcUrl) });
  const authorization = await wallet.signAuthorization({ account: eoa, contractAddress: ZERO, executor: 'self' });
  const txHash = await wallet.sendTransaction({ account: eoa, chain, to: eoa.address, data: '0x', authorizationList: [authorization] });
  await pub.waitForTransactionReceipt({ hash: txHash });
  const codeAfter = await pub.getCode({ address: eoa.address });
  return { txHash, codeAfter };
}

/** SEC-04 XRPL: DelegateSet with an empty permission list from the master account (XLS-75). */
export async function revokeXrplDelegation(wss: string, master: XrplWallet, delegate: string): Promise<{ hash: string; result: string }> {
  const client = new XrplClient(wss);
  await client.connect();
  try {
    const tx: DelegateSet = { TransactionType: 'DelegateSet', Account: master.classicAddress, Authorize: delegate, Permissions: [] };
    const prepared = await client.autofill(tx);
    const res = await client.submitAndWait(master.sign(prepared).tx_blob);
    const meta = res.result.meta;
    const result = typeof meta === 'object' && meta && 'TransactionResult' in meta ? String(meta.TransactionResult) : 'unknown';
    return { hash: String(res.result.hash), result };
  } finally { await client.disconnect(); }
}

export interface OfferCreation { type: string; account: string; seq: number; delegate?: string }
export interface OfferSplit { cancel: number[]; keep: number[]; unknown: number[] }

/**
 * Who placed each open offer? An Offer entry does not record its delegate, but its Sequence is the sequence (or ticket)
 * of the OfferCreate that made it. `unknown` = creating transaction not found, so never cancelled silently. Pure.
 */
export function splitOffersByCreator(offerSeqs: number[], txs: OfferCreation[], owner: string, delegate: string): OfferSplit {
  const creator = new Map(txs.filter((t) => t.type === 'OfferCreate' && t.account === owner).map((t) => [t.seq, t.delegate]));
  const out: OfferSplit = { cancel: [], keep: [], unknown: [] };
  for (const seq of offerSeqs) (!creator.has(seq) ? out.unknown : creator.get(seq) === delegate ? out.cancel : out.keep).push(seq);
  return out;
}

const MAX_HISTORY_PAGES = 50; // 200 transactions each
const CANCEL_CHUNK = 5; // stay under the 10 queued transactions per account

/**
 * Revoking a delegate leaves its open offers live, and they can still be filled. Cancel the ones it placed (OfferCancel
 * from the master account), after the revocation is validated so it cannot place more. Offers by the owner or another
 * delegate are kept. `leftovers` counts escrows, channels and checks this does not handle; the owner must review them.
 */
export async function cancelDelegateOffers(wss: string, master: XrplWallet, delegate: string): Promise<OfferSplit & { remaining: number[]; leftovers: Record<string, number> }> {
  const client = new XrplClient(wss);
  const owner = master.classicAddress;
  const openObjects = async () => {
    const objs: { LedgerEntryType: string; Account?: string; Sequence?: number }[] = [];
    let marker: unknown;
    do {
      const { result } = await client.request({ command: 'account_objects', account: owner, ledger_index: 'validated', limit: 400, ...(marker ? { marker } : {}) });
      objs.push(...(result.account_objects as typeof objs));
      marker = result.marker;
    } while (marker);
    const mine = objs.filter((o) => o.Account === owner);
    const leftovers: Record<string, number> = {};
    for (const o of mine) if (['Escrow', 'PayChannel', 'Check'].includes(o.LedgerEntryType)) leftovers[o.LedgerEntryType] = (leftovers[o.LedgerEntryType] ?? 0) + 1;
    return { seqs: mine.filter((o) => o.LedgerEntryType === 'Offer').map((o) => Number(o.Sequence)), leftovers };
  };
  await client.connect();
  try {
    const { seqs, leftovers } = await openObjects();
    const txs: OfferCreation[] = [];
    let split = splitOffersByCreator(seqs, txs, owner, delegate);
    let marker: unknown;
    for (let page = 0; split.unknown.length && page < MAX_HISTORY_PAGES; page++) {
      const { result } = await client.request({ command: 'account_tx', account: owner, limit: 200, ...(marker ? { marker } : {}) });
      for (const row of result.transactions as unknown as { tx_json?: Record<string, unknown>; tx?: Record<string, unknown> }[]) {
        const t = row.tx_json ?? row.tx;
        if (t) txs.push({ type: String(t.TransactionType), account: String(t.Account), seq: Number(t.TicketSequence ?? t.Sequence), ...(t.Delegate ? { delegate: String(t.Delegate) } : {}) });
      }
      split = splitOffersByCreator(seqs, txs, owner, delegate);
      marker = result.marker;
      if (!marker) break;
    }
    for (let i = 0; i < split.cancel.length; i += CANCEL_CHUNK) {
      const chunk = split.cancel.slice(i, i + CANCEL_CHUNK);
      const base: OfferCancel = await client.autofill<OfferCancel>({ TransactionType: 'OfferCancel', Account: owner, OfferSequence: chunk[0]! });
      // A failed or expired cancel is not swallowed: the offer shows up in `remaining` below.
      await Promise.allSettled(chunk.map((OfferSequence, n) => client.submitAndWait(master.sign({ ...base, OfferSequence, Sequence: base.Sequence! + n }).tx_blob)));
    }
    const after = split.cancel.length ? new Set((await openObjects()).seqs) : new Set<number>();
    return { ...split, remaining: split.cancel.filter((s) => after.has(s)), leftovers };
  } finally { await client.disconnect(); }
}

/** XLS-75 grant used by onboarding (and by the kill-switch proof to have something to revoke). */
export async function grantXrplDelegation(wss: string, master: XrplWallet, delegate: string, txTypes: string[]): Promise<{ hash: string; result: string }> {
  const client = new XrplClient(wss);
  await client.connect();
  try {
    const tx: DelegateSet = { TransactionType: 'DelegateSet', Account: master.classicAddress, Authorize: delegate,
      Permissions: txTypes.map((t) => ({ Permission: { PermissionValue: t } })) } as DelegateSet;
    const prepared = await client.autofill(tx);
    const res = await client.submitAndWait(master.sign(prepared).tx_blob);
    const meta = res.result.meta;
    const result = typeof meta === 'object' && meta && 'TransactionResult' in meta ? String(meta.TransactionResult) : 'unknown';
    return { hash: String(res.result.hash), result };
  } finally { await client.disconnect(); }
}

export const ensureDir = (p: string) => mkdirSync(dirname(p), { recursive: true });
