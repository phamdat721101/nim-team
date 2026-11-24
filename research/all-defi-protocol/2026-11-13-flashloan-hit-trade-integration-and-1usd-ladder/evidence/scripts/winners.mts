import { createPublicClient, http, parseAbiItem } from 'viem';
const c = createPublicClient({ transport: http('https://rpc.mainnet.chain.robinhood.com', { retryCount: 5, retryDelay: 600 }) });
const ids: Record<string, string> = { '0xe1ae6a4c6ccc9f037389a8d50a4f577bde1a9fe01d85d88ecbbd39955ce53288': '1bp', '0xe5923c8a8be481ec89a2ca784a2bbfa4235de6d88f92260fd66b660c4babf907': '5bp', '0xfe2a80bb5618fd14984b92ca6d45bf5ba67443ddb1435e28b2e48df2fc1526cd': '30bp', '0x8674c1c5544f3c9563565b5d4bd5916701d90b3559b072acf7cef5b4fc5b8dcd': 'dyn' };
const logs = await c.getLogs({ address: '0x8366a39cc670b4001a1121b8f6a443a643e40951', event: parseAbiItem('event Swap(bytes32 indexed id, address indexed sender, int128 amount0, int128 amount1, uint160 sqrtPriceX96, uint128 liquidity, int24 tick, uint24 fee)'), args: { id: Object.keys(ids) as any }, fromBlock: 112670900n, toBlock: 112670965n });
const byTx = new Map<string, any[]>(); for (const l of logs) { (byTx.get(l.transactionHash!) ?? byTx.set(l.transactionHash!, []).get(l.transactionHash!)!).push(l); }
const fromCount: Record<string, number> = {};
for (const [h, ls] of byTx) { const tx = await c.getTransaction({ hash: h as any }); fromCount[tx.from] = (fromCount[tx.from] ?? 0) + 1;
  console.log(ls[0].blockNumber, 'idx', tx.transactionIndex, 'from', tx.from.slice(0, 10), 'to', tx.to?.slice(0, 10), 'sel', tx.input.slice(0, 10), 'pools', ls.map(l => ids[l.args.id!.toLowerCase()] + (BigInt(l.args.amount1!) > 0n ? ':sellSPY' : ':buySPY') + ':$' + Math.round(Math.abs(Number(l.args.amount1)) / 1e6)).join(','), 'prio', tx.maxPriorityFeePerGas?.toString()); }
console.log('senders', fromCount);
const t = []; for (let i = 0; i < 5; i++) { const s = performance.now(); await c.getBlockNumber({ cacheTime: 0 }); t.push(Math.round(performance.now() - s)); } console.log('rpc rtt ms', t);
