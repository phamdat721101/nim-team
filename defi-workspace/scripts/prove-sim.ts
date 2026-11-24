// npm run ws:prove-sim
// Proves the sim guard on real public endpoints with throwaway keys (no funds, nothing broadcast):
//  1. viem  sendTransaction on Base  -> simulated, synthetic receipt returned, tx NOT on chain
//  2. ethers sendTransaction on Base -> simulated via the ethers _send hook, receipt via tx.wait()
//  3. xrpl.js submitAndWait (scripts' copy) on XRPL testnet -> replaced by `simulate`, ledger unchanged
import '../mcp-server/src/sim/install.ts';
import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createPublicClient, createWalletClient, encodeFunctionData, http, parseAbi } from 'viem';
import { generatePrivateKey, privateKeyToAccount } from 'viem/accounts';
import { base } from 'viem/chains';
import { host } from '../mcp-server/src/config/runtime.ts';

const BASE_RPC = 'https://base-rpc.publicnode.com';
const USDC = '0x833589fcd6edb6e08f4c7c32d4f71b54bda02913';
const data = encodeFunctionData({ abi: parseAbi(['function transfer(address,uint256) returns (bool)']), functionName: 'transfer', args: ['0x000000000000000000000000000000000000dEaD', 0n] });
// Independent on-chain check in a SEPARATE process (curl), so nothing patched in this process can answer it.
import { execFileSync } from 'node:child_process';
const raw = async (method: string, params: unknown[]) => {
  const out = execFileSync('curl', ['-s', '-m', '15', '-X', 'POST', 'https://mainnet.base.org', '-H', 'content-type: application/json', '-d', JSON.stringify({ jsonrpc: '2.0', id: 1, method, params })], { encoding: 'utf8' });
  return (JSON.parse(out) as { result: unknown }).result;
};
let failed = 0;
const check = (name: string, ok: boolean, detail: string) => { console.log(`${ok ? 'PASS' : 'FAIL'} ${name} — ${detail}`); if (!ok) failed++; };

// 1. viem
{
  const account = privateKeyToAccount(generatePrivateKey());
  const w = createWalletClient({ account, chain: base, transport: http(BASE_RPC) });
  const pub = createPublicClient({ chain: base, transport: http(BASE_RPC) });
  const hash = await w.sendTransaction({ to: USDC, data, gas: 120_000n });
  const rc = await pub.waitForTransactionReceipt({ hash, timeout: 20_000 });
  const onchain = await raw('eth_getTransactionByHash', [hash]);
  check('viem send simulated', (rc as { simulated?: boolean }).simulated === true && rc.status === 'success' && onchain === null,
    `hash ${hash.slice(0, 12)}… receipt.status=${rc.status} gasUsed=${rc.gasUsed} on-chain=${onchain === null ? 'absent' : 'PRESENT'}`);
}

// 2. ethers (the host scripts' copy — the one the guard hooks). Skipped when there is no host scripts folder.
const ETHERS = join(host.scriptsDir, 'node_modules', 'ethers', 'lib.esm', 'index.js');
if (!existsSync(ETHERS)) console.log('SKIP  ethers proof (no host scripts folder with ethers)');
else {
  const { ethers } = await import(pathToFileURL(ETHERS).href);
  const provider = new ethers.JsonRpcProvider(BASE_RPC, 8453, { staticNetwork: true });
  const wallet = new ethers.Wallet(ethers.Wallet.createRandom().privateKey, provider);
  const tx = await wallet.sendTransaction({ to: USDC, data, gasLimit: 120_000n, maxFeePerGas: 10_000_000n, maxPriorityFeePerGas: 1_000n, nonce: 0, chainId: 8453 });
  const rc = await tx.wait(1, 20_000);
  const onchain = await raw('eth_getTransactionByHash', [tx.hash]);
  check('ethers send simulated', rc?.status === 1 && onchain === null, `hash ${tx.hash.slice(0, 12)}… receipt.status=${rc?.status} on-chain=${onchain === null ? 'absent' : 'PRESENT'}`);
}

// 3. XRPL (first guarded xrpl.js copy: extraXrplPaths, then the host scripts' copy). Skipped when none exists.
const XRPL = [...host.extraXrplPaths, join(host.scriptsDir, 'node_modules', 'xrpl')].find((p) => existsSync(join(p, 'package.json')));
if (!XRPL) console.log('SKIP  xrpl proof (no guarded xrpl.js copy)');
else {
  const xrpl = createRequire(import.meta.url)(XRPL);
  const c = new xrpl.Client('wss://s.altnet.rippletest.net:51233');
  await c.connect();
  const { wallet: a } = await c.fundWallet();
  const b = xrpl.Wallet.generate();
  const before = (await c.request({ command: 'account_info', account: a.classicAddress, ledger_index: 'validated' })).result.account_data.Balance;
  const res = await c.submitAndWait({ TransactionType: 'Payment', Account: a.classicAddress, Destination: b.classicAddress, Amount: '20000000' }, { wallet: a });
  await new Promise((r) => setTimeout(r, 5000));
  const after = (await c.request({ command: 'account_info', account: a.classicAddress, ledger_index: 'validated' })).result.account_data.Balance;
  await c.disconnect();
  check('xrpl submitAndWait simulated', res.result.simulated === true && before === after,
    `result=${res.result.meta?.TransactionResult} balance before=${before} after=${after}`);
}

console.log(failed ? `\n${failed} check(s) FAILED` : '\nALL SIM-GUARD PROOFS PASSED — traces in defi-workspace/state/traces, sim P&L in state/sim-ledger.jsonl');
process.exitCode = failed ? 1 : 0;
