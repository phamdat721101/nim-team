import { createPublicClient, http, parseAbiItem } from 'viem';
const c = createPublicClient({ transport: http('https://rpc.mainnet.chain.robinhood.com', { retryCount: 5, retryDelay: 600 }) });
const tx = await c.getTransaction({ hash: (await c.getLogs({ address: '0x8366a39cc670b4001a1121b8f6a443a643e40951', fromBlock: 112670911n, toBlock: 112670911n })).find(l => true)!.transactionHash! });
// find the arb tx in block 911 by its 'to' prefix
const blk = await c.getBlock({ blockNumber: 112670911n, includeTransactions: true });
const arb = (blk.transactions as any[]).find(t => t.to?.toLowerCase().startsWith('0x8b738c62'));
console.log('arb contract', arb.to, 'eoa', arb.from, 'gasUsed?');
const r = await c.getTransactionReceipt({ hash: arb.hash }); console.log('status', r.status, 'gasUsed', r.gasUsed, 'effGasPrice', r.effectiveGasPrice, 'feeETH', Number(r.gasUsed * r.effectiveGasPrice) / 1e18, 'logs', r.logs.length);
const head = await c.getBlockNumber();
const sw = await c.getLogs({ address: '0x8366a39cc670b4001a1121b8f6a443a643e40951', event: parseAbiItem('event Swap(bytes32 indexed id, address indexed sender, int128 amount0, int128 amount1, uint160 sqrtPriceX96, uint128 liquidity, int24 tick, uint24 fee)'), args: { sender: arb.to }, fromBlock: head - 35_700n, toBlock: head });
const txs = new Set(sw.map(l => l.transactionHash)); const pools = new Set(sw.map(l => l.args.id));
console.log('competitor v4 swaps last 1h', sw.length, 'txs', txs.size, 'distinct pools', pools.size);
const code = await c.getCode({ address: arb.to }); console.log('contract bytes', (code!.length - 2) / 2);
