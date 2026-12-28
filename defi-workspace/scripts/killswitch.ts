// npm run ws:kill -- [--reason "..."] [--evm] [--xrpl]
// "Stop all automation": writes the HALT flag the daemon obeys within one tick, then optionally
// revokes on-chain delegations and, on XRPL, cancels the offers the delegate left open. On-chain revocation needs the master signer (INV-04), supplied via
// env only at kill time: EVM_MASTER_PK (or a hardware-wallet flow), XRPL_MASTER_SEED.
import { privateKeyToAccount } from 'viem/accounts';
import { base, arbitrum } from 'viem/chains';
import { Wallet } from 'xrpl';
import { parsePolicy } from '../mcp-server/src/config/loadPolicy.ts';
import { loadRuntime, paths } from '../mcp-server/src/config/runtime.ts';
import { cancelDelegateOffers, revokeEvmDelegation, revokeXrplDelegation, writeHalt } from '../mcp-server/src/chains/killswitch.ts';
import { readFileSync } from 'node:fs';

const args = process.argv.slice(2);
const reason = args.includes('--reason') ? args[args.indexOf('--reason') + 1] ?? 'owner' : 'owner kill';
const t0 = Date.now();
const rt = loadRuntime();
writeHalt(rt.stateDir, reason);
console.log(`[kill] HALT written (${Date.now() - t0} ms) — daemon stops at next tick`);

const policy = parsePolicy(readFileSync(paths.policy, 'utf8'));
if (args.includes('--evm')) {
  const pk = process.env.EVM_MASTER_PK as `0x${string}` | undefined;
  if (!pk) { console.error('[kill] --evm needs EVM_MASTER_PK in env for this one command (or revoke from your wallet)'); process.exitCode = 2; }
  else {
    const acct = privateKeyToAccount(pk);
    for (const [caip, chain] of [['eip155:8453', base], ['eip155:42161', arbitrum]] as const) {
      if (!policy.accounts.evm?.chains.includes(caip)) continue;
      const r = await revokeEvmDelegation(rt.rpc[caip]!, chain, acct);
      console.log(`[kill] ${caip} 7702 -> address(0) tx ${r.txHash} code after: ${r.codeAfter ?? '0x'} (${Date.now() - t0} ms)`);
    }
  }
}
if (args.includes('--xrpl')) {
  const seed = process.env.XRPL_MASTER_SEED;
  if (!seed || !policy.accounts.xrpl) { console.error('[kill] --xrpl needs XRPL_MASTER_SEED and accounts.xrpl'); process.exitCode = 2; }
  else {
    const master = Wallet.fromSeed(seed);
    const delegate = policy.accounts.xrpl.delegate;
    const wss = rt.rpc['xrpl:0']!;
    const r = await revokeXrplDelegation(wss, master, delegate);
    console.log(`[kill] XRPL DelegateSet Permissions:[] ${r.hash} ${r.result} (${Date.now() - t0} ms)`);
    if (r.result !== 'tesSUCCESS') { console.error('[kill] XRPL delegate NOT revoked'); process.exitCode = 1; }
    const o = await cancelDelegateOffers(wss, master, delegate);
    console.log(`[kill] XRPL offers by the delegate: ${o.cancel.length - o.remaining.length} of ${o.cancel.length} cancelled; ${o.keep.length} placed by others kept (${Date.now() - t0} ms)`);
    if (o.remaining.length) { console.error(`[kill] STILL OPEN, cancel by hand (OfferSequence): ${o.remaining.join(', ')}`); process.exitCode = 1; }
    if (o.unknown.length) { console.error(`[kill] creator not found, review by hand (OfferSequence): ${o.unknown.join(', ')}`); process.exitCode = 1; }
    if (Object.keys(o.leftovers).length) { console.error(`[kill] not handled, review by hand: ${JSON.stringify(o.leftovers)}`); process.exitCode = 1; }
  }
}
