import { createPublicClient, http, keccak256, toHex } from 'viem';
const t0 = keccak256(toHex('PreLiquidate(bytes32,address,address,uint256,uint256,uint256)'));
for (const [n, url, span] of [['robinhood', 'https://rpc.mainnet.chain.robinhood.com', 29_000n], ['base', 'https://base-rpc.publicnode.com', 1_800n], ['arbitrum', 'https://arb1.arbitrum.io/rpc', 14_000n]] as const) {
  const c = createPublicClient({ transport: http(url, { retryCount: 4 }) }); const head = await c.getBlockNumber();
  try { const logs: any[] = await c.request({ method: 'eth_getLogs', params: [{ fromBlock: toHex(head - span), toBlock: toHex(head), topics: [t0] }] }) as any[];
    const emitters = new Set(logs.map(l => l.address)); const liqs = new Set(logs.map(l => l.topics[2]));
    console.log(n, 'blocks', span.toString(), 'PreLiquidate events', logs.length, 'contracts', emitters.size, 'liquidators', liqs.size, logs.slice(0, 2).map(l => l.transactionHash).join(' '));
  } catch (e: any) { console.log(n, 'ERROR', String(e.shortMessage ?? e).slice(0, 120)); } }
