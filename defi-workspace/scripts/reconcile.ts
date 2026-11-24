// npm run ws:reconcile -- <chain caip2> <txHash> [holder ...]
// Receipt -> LedgerEntry -> state/ledger.jsonl (INV-03). Idempotent per txHash.
import { createPublicClient, http } from 'viem';
import { reconcileTx } from '../mcp-server/src/control-plane/reconcileTx.ts';
import { parsePolicy } from '../mcp-server/src/config/loadPolicy.ts';
import { loadRuntime, paths } from '../mcp-server/src/config/runtime.ts';
import { StateStore } from '../mcp-server/src/state/stores.ts';
import type { Caip2 } from '../mcp-server/src/types.ts';
import { readFileSync } from 'node:fs';

const [chain, tx, ...extra] = process.argv.slice(2) as [Caip2, `0x${string}`, ...string[]];
if (!chain || !tx) { console.error('usage: ws:reconcile -- <eip155:chainId> <txHash> [holder ...]'); process.exit(2); }

const rt = loadRuntime(); const store = new StateStore(rt.stateDir);
if (store.ledgerHas(tx)) { console.log('already reconciled'); process.exit(0); }
const policy = parsePolicy(readFileSync(paths.policy, 'utf8'));
const client = createPublicClient({ transport: http(rt.rpc[chain]) });
const entry = await reconcileTx(client, chain, tx, [...(policy.accounts.evm ? [policy.accounts.evm.delegatedEoa] : []), ...extra]);
store.appendLedger(entry);
console.log(JSON.stringify(entry, null, 2));
