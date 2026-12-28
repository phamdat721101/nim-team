// npm run ws:prove-kill -- evm-local | xrpl-testnet
// M1-T10 proof. evm-local: anvil (prague) at 127.0.0.1:8545 with its default dev keys — delegate an EOA
// to DeFiWorkspaceExecutor7702 via a type-4 tx, then run the real kill path and show the code is cleared.
// xrpl-testnet: faucet-fund a master + delegate, grant XLS-75 DelegateSet, place offers from both, then run the real
// kill path and show the delegate entry and its offers are gone while the master's own offer stays.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createPublicClient, createWalletClient, defineChain, http, type Hex } from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import { Client, Wallet, type OfferCreate } from 'xrpl';
import { host } from '../mcp-server/src/config/runtime.ts';
import { cancelDelegateOffers, grantXrplDelegation, revokeXrplDelegation, revokeEvmDelegation } from '../mcp-server/src/chains/killswitch.ts';

const mode = process.argv[2];
if (mode === 'evm-local') {
  const anvil = defineChain({ id: 31337, name: 'anvil', nativeCurrency: { name: 'ETH', symbol: 'ETH', decimals: 18 }, rpcUrls: { default: { http: ['http://127.0.0.1:8545'] } } });
  const rpc = 'http://127.0.0.1:8545';
  // anvil default dev accounts (public test keys)
  const deployer = privateKeyToAccount('0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80');
  const eoa = privateKeyToAccount('0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d');
  const pub = createPublicClient({ chain: anvil, transport: http(rpc) });
  const w = createWalletClient({ chain: anvil, transport: http(rpc) });
  const art = JSON.parse(readFileSync(join(host.contractsDir, 'out/DeFiWorkspaceExecutor7702.sol/DeFiWorkspaceExecutor7702.json'), 'utf8'));
  const deployHash = await w.deployContract({ account: deployer, abi: art.abi, bytecode: art.bytecode.object as Hex,
    args: ['0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb', '0xBA12222222228d8Ba445958a75a0704d566BF2C8', '0x498581fF718922c3f8e6A244956aF099B2652b2b'] });
  const executor = (await pub.waitForTransactionReceipt({ hash: deployHash })).contractAddress!;
  const auth = await w.signAuthorization({ account: eoa, contractAddress: executor, executor: 'self' });
  const delegHash = await w.sendTransaction({ account: eoa, to: eoa.address, data: '0x', authorizationList: [auth] });
  await pub.waitForTransactionReceipt({ hash: delegHash });
  const codeBefore = await pub.getCode({ address: eoa.address });
  console.log(`executor ${executor}\ndelegate tx ${delegHash}\ncode before kill: ${codeBefore}`);
  const t0 = Date.now();
  const r = await revokeEvmDelegation(rpc, anvil, eoa);
  console.log(`kill tx ${r.txHash}\ncode after kill: ${r.codeAfter ?? '0x'} (${Date.now() - t0} ms)`);
  if (!codeBefore?.startsWith('0xef0100') || (r.codeAfter && r.codeAfter !== '0x')) { console.error('PROOF FAILED'); process.exit(1); }
  console.log('PROOF OK: 7702 delegation cleared');
} else if (mode === 'xrpl-testnet') {
  const wss = 'wss://s.altnet.rippletest.net:51233';
  const c = new Client(wss); await c.connect();
  const [{ wallet: master }, { wallet: delegate }] = await Promise.all([c.fundWallet(), c.fundWallet()]);
  console.log(`master ${master.classicAddress} delegate ${delegate.classicAddress}`);
  const g = await grantXrplDelegation(wss, master, delegate.classicAddress, ['OfferCreate', 'AMMDeposit', 'AMMWithdraw', 'Payment']);
  console.log(`grant DelegateSet ${g.hash} ${g.result}`);
  const offer = async (by: Wallet, drops: string) => {
    const tx: OfferCreate = await c.autofill<OfferCreate>({ TransactionType: 'OfferCreate', Account: master.classicAddress, TakerGets: drops,
      TakerPays: { currency: 'USD', issuer: delegate.classicAddress, value: '1000' }, ...(by === delegate ? { Delegate: delegate.classicAddress } : {}) });
    const res = await c.submitAndWait(by.sign(tx).tx_blob);
    console.log(`offer by ${by === delegate ? 'delegate' : 'master'} ${res.result.hash}`);
    return tx.Sequence!;
  };
  const byDelegate = [await offer(delegate, '1000000'), await offer(delegate, '2000000')];
  const byMaster = await offer(master, '3000000');
  await c.disconnect();
  const t0 = Date.now();
  const r = await revokeXrplDelegation(wss, master, delegate.classicAddress);
  console.log(`revoke DelegateSet Permissions:[] ${r.hash} ${r.result} (${Date.now() - t0} ms)`);
  const o = await cancelDelegateOffers(wss, master, delegate.classicAddress);
  console.log(`offers cancelled ${o.cancel.join(',')} kept ${o.keep.join(',')} unknown ${o.unknown.length} remaining ${o.remaining.length} (${Date.now() - t0} ms)`);
  const c2 = new Client(wss); await c2.connect();
  const objs = await c2.request({ command: 'account_objects', account: master.classicAddress, type: 'delegate' } as never) as { result: { account_objects: unknown[] } };
  const left = await c2.request({ command: 'account_objects', account: master.classicAddress, type: 'offer', ledger_index: 'validated' });
  await c2.disconnect();
  const open = left.result.account_objects.map((x) => (x as { Sequence: number }).Sequence);
  console.log(`offers open after kill: ${open.join(',')} (delegate placed ${byDelegate.join(',')}; master placed ${byMaster})`);
  console.log(`delegate objects after revoke: ${objs.result.account_objects.length}`);
  if (g.result !== 'tesSUCCESS' || r.result !== 'tesSUCCESS' || objs.result.account_objects.length !== 0
    || open.length !== 1 || open[0] !== byMaster) { console.error('PROOF FAILED'); process.exit(1); }
  console.log('PROOF OK: XLS-75 delegation revoked, its offers cancelled, the master offer kept');
} else {
  console.error('usage: ws:prove-kill -- evm-local | xrpl-testnet'); process.exit(2);
}
