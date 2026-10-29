const urls = ['https://rpc.mainnet.chain.robinhood.com','https://robinhood.rpc.blxrbdn.com','https://robinhood-rpc.publicnode.com','https://robinhood.api.pocket.network','https://lb.routeme.sh/rpc/evm/4663','https://rpc.nodeflare.app/robinhood/public','https://rpc.degenprotocol.io/robinhood','https://rpc-robinhood.blockmachine.io','https://rpc.ordofi.network','https://rpc-robinhood.globalstake.io','https://robinhood-mainnet.gateway.tatum.io','https://robinhood.daybreak-rpc.network','https://4663.rpc.thirdweb.com','https://robinhood.drpc.org','https://robinhood-mainnet-rpc.blockreq.com/v1/rpc/public','https://api.blockvectra.com/v1/robinhood_mainnet/public'];
const PM = '0x8366a39cc670b4001a1121b8f6a443a643e40951', INIT = '0xdd466e674ea557f56295e2d0218a125ea4b4f0f6f3307b95f85e6110838d6438';
const hex = n => '0x' + n.toString(16);
async function rpc(url, method, params) {
  const t = Date.now();
  try {
    const r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }), signal: AbortSignal.timeout(10000) });
    const j = await r.json().catch(() => ({ error: { message: `HTTP ${r.status}` } }));
    return { ms: Date.now() - t, ok: !j.error, v: j.result, err: j.error ? String(j.error.message).slice(0, 70) : null };
  } catch (e) { return { ms: Date.now() - t, ok: false, err: String(e.name || e).slice(0, 40) }; }
}
const rows = await Promise.all(urls.map(async url => {
  const id = await rpc(url, 'eth_chainId', []);
  if (!id.ok) return { url, chainId: null, err: id.err };
  const bn = await rpc(url, 'eth_blockNumber', []); const head = bn.ok ? BigInt(bn.v) : null;
  const old = head ? await rpc(url, 'eth_getCode', [PM, hex(head - 5_000_000n)]) : { ok: false };
  const deep = head ? await rpc(url, 'eth_getCode', [PM, hex(head / 2n)]) : { ok: false };
  const logs1m = head ? await rpc(url, 'eth_getLogs', [{ address: PM, topics: [INIT, '0x' + '0'.repeat(64)], fromBlock: hex(head - 1_000_000n), toBlock: hex(head) }]) : { ok: false };
  return { url, chainId: parseInt(id.v, 16), head: head && String(head), latencyMs: bn.ms,
    state5Mback: old.ok ? 'yes' : (old.err ?? 'no'), stateHalfChain: deep.ok ? 'yes' : (deep.err ?? 'no'), logs1M: logs1m.ok ? 'yes' : (logs1m.err ?? 'no') };
}));
console.log(JSON.stringify(rows, null, 1));
