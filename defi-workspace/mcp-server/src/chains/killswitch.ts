import { existsSync, mkdirSync, rmSync, writeFileSync, readFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { createWalletClient, createPublicClient, http, type Account, type Chain, type Hex } from 'viem';
import { Client as XrplClient, Wallet as XrplWallet, type DelegateSet } from 'xrpl';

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
