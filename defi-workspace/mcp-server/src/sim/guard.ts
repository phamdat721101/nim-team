import { appendFileSync, existsSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { basename, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import type { Hex } from 'viem';
import { loadRegistry } from '../config/registry.ts';
import { host, paths, WS_ROOT } from '../config/runtime.ts';
import { reconcile } from '../control-plane/reconcile.ts';
import { StateStore } from '../state/stores.ts';
import type { Caip2, EpisodicTrace, LedgerEntry, ReasonCode, Verdict } from '../types.ts';
import { hashOf, newTraceId, sha256 } from '../util.ts';
import { simulateRawTx, type SimResult } from './evmSim.ts';
import { resolveMode, type ModeInfo } from './mode.ts';

const FLAG = Symbol.for('defi-workspace.sim-guard');
const SCRIPTS_DIR = host.scriptsDir;
const EXTRA_XRPL = host.extraXrplPaths;
const FEEDS: Record<number, string> = { 8453: '0x71041dddad3595F9CEd3DcCFBe3D1F4b0a16Bb70', 42161: '0x639Fe6ab55C921f74e7fac1ee960C0B6293ba612' };

type G = typeof globalThis & { [FLAG]?: GuardState };
interface GuardState { info: ModeInfo; process: string; simulated: Map<string, SimResult>; counts: { evm: number; xrpl: number; sui: number; limitless: number } }

const store = () => new StateStore(join(WS_ROOT, 'state'));
const say = (m: string) => console.log(`\x1b[36m[SIM-GUARD]\x1b[0m ${m}`);

function writeTrace(st: GuardState, chain: Caip2, ref: string, ok: boolean, reason: ReasonCode, verdict: Verdict, metrics: Record<string, string | number>, netMicro = 0): void {
  const t: EpisodicTrace = {
    v: 1, traceId: newTraceId(), ts: Date.now(), chain, lane: 'process', level: st.info.policy?.user.autonomy ?? 'LEVEL_1_DRAFT',
    candidate: { orderId: ref, rawRefHash: sha256(ref) },
    stages: [
      { stage: 4, ok, reason: ok ? 'OK' : reason, ms: 0, metrics: { process: st.process, ...metrics } },
      { stage: 5, ok: verdict !== 'REJECTED_POLICY_VIOLATION', reason, ms: 0, metrics: { verdict, mode: st.info.mode } },
    ],
    decision: { verdict, reason, policyHash: st.info.policyHash ?? '', paramsHash: '', expectedNetMicroUsd: netMicro, notionalMicroUsd: 0,
      costs: { dexMicroUsd: 0, flashMicroUsd: 0, jitMicroUsd: 0, gasMicroUsd: Number(metrics.gasMicroUsd ?? 0), proofMicroUsd: 0 }, simDeltas: [] },
  };
  try { store().appendTrace(t); } catch (e) { say(`trace write failed: ${(e as Error).message}`); }
}

// ---------------- EVM (viem / any fetch-based JSON-RPC client) ----------------
let nativeCache: Record<number, { at: number; micro: number }> = {};
async function nativeUsd(f: typeof fetch, url: string, chainId: number): Promise<number | undefined> {
  const feed = FEEDS[chainId];
  if (!feed) return undefined;
  const c = nativeCache[chainId];
  if (c && Date.now() - c.at < 60_000) return c.micro;
  const res = await f(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'eth_call', params: [{ to: feed, data: '0xfeaf968c' }, 'latest'] }) });
  const hex = ((await res.json()) as { result?: string }).result;
  if (!hex || hex.length < 130) return undefined;
  const micro = Number(BigInt(`0x${hex.slice(66, 130)}`) / 100n);
  nativeCache = { ...nativeCache, [chainId]: { at: Date.now(), micro } };
  return micro;
}

let registryCache: ReturnType<typeof loadRegistry> | undefined;
async function handleSend(st: GuardState, orig: typeof fetch, url: string, raw: Hex): Promise<{ result?: string; error?: { code: number; message: string } }> {
  const sim = await simulateRawTx(orig, url, raw);
  const chain = `eip155:${sim.chainId}` as Caip2;
  const allowed = (st.info.policy?.allowedTargets[chain] ?? []).map((a) => a.toLowerCase());
  const targetOk = sim.to !== null && allowed.includes(sim.to.toLowerCase());
  const registry = (registryCache ??= loadRegistry(paths.registries));
  const native = await nativeUsd(orig, url, sim.chainId).catch(() => undefined);
  let entry: LedgerEntry | undefined;
  if (native !== undefined) {
    entry = reconcile({ chain, registry, nativeUsdMicro: native, holders: [sim.from, ...(sim.to ? [sim.to] : [])], traceId: sim.txHash,
      receipt: { transactionHash: sim.txHash, blockNumber: sim.blockNumber, status: sim.status, gasUsed: sim.gasUsed, effectiveGasPrice: sim.effectiveGasPrice, l1Fee: sim.l1Fee, logs: sim.logs },
      priceMicroUsd: (id) => { const e = registry.get(id); if (e?.usdPegMicroUsd !== undefined) return { price: e.usdPegMicroUsd, source: 'peg' }; if (e && (e.symbol === 'WETH' || e.kind === 'native')) return { price: native, source: 'chainlink' }; return undefined; } });
    try { mkdirSync(join(WS_ROOT, 'state'), { recursive: true }); appendFileSync(join(WS_ROOT, 'state', 'sim-ledger.jsonl'), JSON.stringify({ ...entry, simulated: true, process: st.process }) + '\n'); } catch { /* best effort */ }
  }
  const metrics = { to: sim.to ?? 'create', selector: sim.selector, gasUsed: Number(sim.gasUsed), allowlisted: targetOk ? 1 : 0, txHash: sim.txHash,
    simulatedNetMicroUsd: entry?.realizedNetMicroUsd ?? 'unpriced', priceSource: entry?.priceSource ?? 'unpriced', error: sim.error?.slice(0, 120) ?? '' };

  if (st.info.mode === 'LIVE_GATED') {
    const gate = liveSendGate(targetOk, sim.status === 'success');
    writeTrace(st, chain, sim.txHash, sim.status === 'success', gate.reason, gate.verdict, metrics, gate.forward ? entry?.realizedNetMicroUsd : 0);
    if (!gate.forward) {
      say(`BLOCKED live send from ${st.process} to ${sim.to}: ${gate.reason}`);
      return { error: { code: -32003, message: `defi-workspace: ${gate.message}` } };
    }
    return {}; // caller forwards to the real RPC
  }
  st.simulated.set(sim.txHash.toLowerCase(), sim);
  st.counts.evm++;
  writeTrace(st, chain, sim.txHash, sim.status === 'success', sim.status === 'success' ? 'OK' : 'SIM_REVERT', 'SHADOW_ONLY', metrics, entry?.realizedNetMicroUsd);
  say(`${st.process} ${chain} send ${sim.selector}→${sim.to?.slice(0, 10)} SIMULATED status=${sim.status} gas=${sim.gasUsed} net=${entry ? `$${(entry.realizedNetMicroUsd / 1e6).toFixed(4)} (${entry.priceSource})` : 'unpriced'}${sim.error ? ` err=${sim.error.slice(0, 80)}` : ''}`);
  return { result: sim.txHash };
}

/**
 * LIVE_GATED decision for one raw send (W7). A send is forwarded only when its target is allowlisted AND
 * its simulation against live state succeeds; a reverting send would only burn gas. Escape hatch for
 * deliberate race sends: DW_LIVE_ALLOW_SIM_REVERT=1.
 */
export function liveSendGate(targetOk: boolean, simOk: boolean, env: NodeJS.ProcessEnv = process.env):
  { forward: boolean; reason: ReasonCode; verdict: Verdict; message: string } {
  if (!targetOk) return { forward: false, reason: 'TARGET_NOT_ALLOWED', verdict: 'REJECTED_POLICY_VIOLATION', message: 'target not in USER_POLICY allowed_targets' };
  if (!simOk && env.DW_LIVE_ALLOW_SIM_REVERT !== '1') return { forward: false, reason: 'SIM_REVERT', verdict: 'REJECTED_UNPROFITABLE', message: 'simulation reverted; send not broadcast' };
  return { forward: true, reason: simOk ? 'OK' : 'SIM_REVERT', verdict: 'AUTO_EXECUTE', message: 'forwarded' };
}

type RpcReq = { id: unknown; method: string; params?: unknown[] };
const INTERCEPT = ['eth_sendRawTransaction', 'eth_sendTransaction', 'eth_getTransactionReceipt', 'eth_getTransactionByHash'];
let origFetch: typeof fetch;

/** Shared JSON-RPC router used by every client hook (fetch/viem and ethers). */
async function routeRpc(st: GuardState, url: string, reqs: RpcReq[], forward: (r: RpcReq) => Promise<unknown>): Promise<unknown[]> {
  const out: unknown[] = [];
  for (const r of reqs) {
    const reply = (res: Record<string, unknown>) => out.push({ jsonrpc: '2.0', id: r.id, ...res });
    try {
      if (r.method === 'eth_sendRawTransaction') {
        const h = await handleSend(st, origFetch, url, r.params![0] as Hex);
        if (h.result || h.error) { reply(h.result ? { result: h.result } : { error: h.error }); continue; }
      } else if (r.method === 'eth_sendTransaction' && st.info.mode === 'SIMULATE') {
        reply({ error: { code: -32003, message: 'defi-workspace SIMULATE: node-signed eth_sendTransaction blocked' } }); continue;
      } else if (r.method === 'eth_getTransactionReceipt' || r.method === 'eth_getTransactionByHash') {
        const sim = st.simulated.get(String(r.params?.[0]).toLowerCase());
        if (sim) {
          reply({ result: r.method === 'eth_getTransactionReceipt' ? sim.receipt
            : { hash: sim.txHash, from: sim.from, to: sim.to, blockNumber: sim.receipt.blockNumber, blockHash: sim.receipt.blockHash, transactionIndex: '0x0',
                input: '0x', value: '0x0', nonce: '0x0', gas: '0x0', gasPrice: '0x0', maxFeePerGas: '0x0', maxPriorityFeePerGas: '0x0', chainId: `0x${sim.chainId.toString(16)}`,
                type: '0x2', r: '0x1', s: '0x1', yParity: '0x0', v: '0x0', accessList: [], simulated: true } });
          continue;
        }
      }
      out.push(await forward(r));
    } catch (e) {
      reply({ error: { code: -32000, message: `defi-workspace sim-guard: ${(e as Error).message.slice(0, 200)}` } });
    }
  }
  return out;
}

function installFetch(st: GuardState): void {
  const orig = (origFetch = globalThis.fetch.bind(globalThis));
  globalThis.fetch = async (input: Parameters<typeof fetch>[0], init?: Parameters<typeof fetch>[1]) => {
    const body = init?.body;
    if (typeof body !== 'string' || !body.includes('"jsonrpc"') || !INTERCEPT.some((m) => body.includes(m))) return orig(input, init);
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
    let parsed: unknown;
    try { parsed = JSON.parse(body); } catch { return orig(input, init); }
    const batch = Array.isArray(parsed);
    const out = await routeRpc(st, url, (batch ? parsed : [parsed]) as RpcReq[], async (r) => (await orig(input, { ...init, body: JSON.stringify(r) })).json());
    return new Response(JSON.stringify(batch ? out : out[0]), { status: 200, headers: { 'content-type': 'application/json' } });
  };
}

// ---------------- ethers v6 (JsonRpcProvider uses node http, not fetch) ----------------
async function patchEthers(st: GuardState): Promise<void> {
  const file = join(SCRIPTS_DIR, 'node_modules', 'ethers', 'lib.esm', 'index.js');
  if (!existsSync(file)) return;
  const mod = await import(pathToFileURL(file).href) as { JsonRpcProvider?: { prototype: Record<string, any> } }; // eslint-disable-line @typescript-eslint/no-explicit-any
  const proto = mod.JsonRpcProvider?.prototype;
  if (!proto || proto.__dwPatched) return;
  const orig = proto._send as (this: unknown, p: unknown) => Promise<unknown[]>;
  proto._send = async function (this: { _getConnection(): { url: string } }, payload: RpcReq | RpcReq[]) {
    const reqs = Array.isArray(payload) ? payload : [payload];
    if (!reqs.some((r) => INTERCEPT.includes(r.method))) return orig.call(this, payload);
    const url = this._getConnection().url;
    return routeRpc(st, url, reqs, async (r) => (await orig.call(this, r))[0]);
  };
  proto.__dwPatched = true;
}

// ---------------- XRPL (xrpl.js Client) ----------------
function patchXrpl(st: GuardState): void {
  const req = createRequire(join(SCRIPTS_DIR, 'package.json'));
  const candidates = [...EXTRA_XRPL, join(SCRIPTS_DIR, 'node_modules', 'xrpl')].filter((p) => existsSync(join(p, 'package.json')));
  for (const p of candidates) {
    const xrpl = req(p) as { Client: { prototype: Record<string, unknown> } };
    const proto = xrpl.Client.prototype as Record<string, (...a: any[]) => Promise<any>> /* eslint-disable-line @typescript-eslint/no-explicit-any */ & { __dwPatched?: boolean };
    if (proto.__dwPatched) continue;
    const lib = xrpl as unknown as { decode(b: string): Record<string, unknown> };
    const simulate = async function (this: { autofill(t: unknown): Promise<Record<string, unknown>>; request(r: unknown): Promise<{ result: Record<string, unknown> }> }, tx: unknown, opts?: { wallet?: { sign(t: unknown): { tx_blob: string; hash: string } } }) {
      // `simulate` only accepts UNSIGNED transactions: decode a signed blob and strip the signature.
      let txJson: Record<string, unknown>;
      let wouldBeHash: string | undefined;
      if (typeof tx === 'string') { txJson = lib.decode(tx); delete txJson.TxnSignature; delete txJson.Signers; }
      else {
        txJson = await this.autofill(tx);
        if (opts?.wallet) wouldBeHash = opts.wallet.sign(txJson).hash;
      }
      const res = await this.request({ command: 'simulate', tx_json: txJson });
      const r = res.result as { engine_result?: string; meta?: { TransactionResult?: string }; hash?: string; tx_json?: { hash?: string } };
      const result = r.meta?.TransactionResult ?? r.engine_result ?? 'unknown';
      st.counts.xrpl++;
      writeTrace(st, 'xrpl:0', String(wouldBeHash ?? r.hash ?? hashOf(txJson)), result === 'tesSUCCESS', result === 'tesSUCCESS' ? 'OK' : 'XRPL_SIM_NOT_TESSUCCESS', 'SHADOW_ONLY',
        { engineResult: result, txType: String(txJson.TransactionType ?? '') });
      say(`${st.process} XRPL ${String(txJson.TransactionType)} submit SIMULATED → ${result}`);
      return { ...r, hash: wouldBeHash ?? r.hash, result };
    };
    const origSubmit = proto.submit!; const origSubmitAndWait = proto.submitAndWait!;
    proto.submit = async function (this: never, tx: unknown, opts?: never) {
      if (st.info.mode === 'LIVE_GATED') return origSubmit.call(this, tx, opts);
      const r = await simulate.call(this, tx, opts) as Record<string, unknown>;
      return { result: { engine_result: r.result, engine_result_message: 'defi-workspace SIMULATE', tx_json: r.tx_json, simulated: true } };
    };
    proto.submitAndWait = async function (this: never, tx: unknown, opts?: never) {
      if (st.info.mode === 'LIVE_GATED') return origSubmitAndWait.call(this, tx, opts);
      const r = await simulate.call(this, tx, opts) as Record<string, unknown>;
      return { result: { hash: r.hash ?? 'SIMULATED', validated: true, meta: r.meta ?? { TransactionResult: r.result }, tx_json: r.tx_json, simulated: true } };
    };
    proto.__dwPatched = true;
  }
}

// ---------------- Sui (gRPC client) ----------------
async function patchSui(st: GuardState): Promise<void> {
  const file = join(SCRIPTS_DIR, 'node_modules', '@mysten', 'sui', 'dist', 'grpc', 'client.mjs');
  if (!existsSync(file)) return;
  const mod = await import(pathToFileURL(file).href) as { SuiGrpcClient?: { prototype: Record<string, unknown> } };
  const proto = mod.SuiGrpcClient?.prototype as (Record<string, (...a: any[]) => Promise<any>> /* eslint-disable-line @typescript-eslint/no-explicit-any */ & { __dwPatched?: boolean }) | undefined;
  if (!proto || proto.__dwPatched) return;
  const orig = proto.signAndExecuteTransaction!;
  proto.signAndExecuteTransaction = async function (this: { simulateTransaction(i: unknown): Promise<Record<string, unknown>> }, input: { transaction: unknown; include?: unknown }) {
    if (st.info.mode === 'LIVE_GATED') return orig.call(this, input);
    const sim = await this.simulateTransaction({ transaction: input.transaction, include: { effects: true } }) as { $kind?: string; Transaction?: { effects?: { status?: { success?: boolean } } } };
    const ok = sim.$kind === 'Transaction' && !!sim.Transaction?.effects?.status?.success;
    st.counts.sui++;
    writeTrace(st, 'sui:mainnet', `sui:${Date.now()}`, ok, ok ? 'OK' : 'SIM_REVERT', 'SHADOW_ONLY', { chain: 'sui:mainnet' });
    say(`${st.process} Sui signAndExecute SIMULATED success=${ok}`);
    return { ...sim, Transaction: { ...(sim.Transaction ?? {}), digest: 'SIMULATED' }, simulated: true };
  };
  proto.__dwPatched = true;
}

// ---------------- Limitless (off-chain CLOB orders) ----------------
async function patchLimitless(st: GuardState): Promise<void> {
  const file = join(SCRIPTS_DIR, 'node_modules', '@limitless-exchange', 'sdk', 'dist', 'index.mjs');
  if (!existsSync(file)) return;
  const mod = await import(pathToFileURL(file).href) as { OrderClient?: { prototype: Record<string, unknown> } };
  const proto = mod.OrderClient?.prototype as (Record<string, (...a: any[]) => Promise<any>> /* eslint-disable-line @typescript-eslint/no-explicit-any */ & { __dwPatched?: boolean }) | undefined;
  if (!proto || proto.__dwPatched) return;
  const orig = proto.createOrder!;
  proto.createOrder = async function (this: never, params: Record<string, unknown>) {
    if (st.info.mode === 'LIVE_GATED') return orig.call(this, params);
    st.counts.limitless++;
    writeTrace(st, 'eip155:8453', `limitless:${String(params.marketSlug)}:${Date.now()}`, true, 'OK', 'SHADOW_ONLY',
      { venue: 'limitless', market: String(params.marketSlug ?? ''), side: String(params.side ?? ''), makerAmount: Number(params.makerAmount ?? 0) });
    say(`${st.process} Limitless createOrder SIMULATED (${String(params.marketSlug)} ${String(params.side)} ${String(params.makerAmount)})`);
    return { id: 'SIMULATED', status: 'SIMULATED', simulated: true, order: { id: 'SIMULATED' } };
  };
  proto.__dwPatched = true;
}

/** Idempotent. Installs every hook for the current process; returns the resolved mode. */
export async function installSimulationGuard(): Promise<ModeInfo> {
  const g = globalThis as G;
  if (g[FLAG]) return g[FLAG]!.info;
  const info = resolveMode();
  const st: GuardState = { info, process: basename(process.argv[1] ?? 'unknown'), simulated: new Map(), counts: { evm: 0, xrpl: 0, sui: 0, limitless: 0 } };
  g[FLAG] = st;
  installFetch(st);
  for (const [name, fn] of [['ethers', () => patchEthers(st)], ['xrpl', () => patchXrpl(st)], ['sui', () => patchSui(st)], ['limitless', () => patchLimitless(st)]] as const) {
    try { await fn(); } catch (e) { say(`${name} hook skipped: ${(e as Error).message.slice(0, 100)}`); }
  }
  say(`mode=${info.mode} (${info.why}) process=${st.process} — ${info.mode === 'SIMULATE' ? 'no transaction or order will leave this machine' : 'gated live sends'}`);
  process.on('exit', () => { const c = st.counts; if (c.evm + c.xrpl + c.sui + c.limitless) say(`simulated: evm=${c.evm} xrpl=${c.xrpl} sui=${c.sui} limitless=${c.limitless}`); });
  return info;
}
