import { parseAbi } from 'viem';
import { client, j } from './lib.mts';
const c = client('arb');
const B = 523732951n;
const L = await c.getLogs({ fromBlock: B, toBlock: B } as any);
const byTx: any = {};
for (const l of L) (byTx[l.transactionIndex] ??= { tx: l.transactionHash, logs: [] }).logs.push({ a: l.address, t0: l.topics[0]?.slice(0, 10), n: l.topics.length });
for (const [i, v] of Object.entries(byTx)) console.log(i, (v as any).tx.slice(0, 14), (v as any).logs.slice(0, 6).map((x: any) => x.a.slice(0, 10) + ':' + x.t0).join(' '), (v as any).logs.length);
const A = parseAbi(['function aggregator() view returns (address)','function latestRoundData() view returns (uint80,int256,uint256,uint256,uint80)','function description() view returns (string)','function BASE_TO_USD_AGGREGATOR() view returns (address)','function ASSET_TO_USD_AGGREGATOR() view returns (address)','function latestAnswer() view returns (int256)']);
const src = '0xDe4Af8b4747192Ea29339D0FeB36d9830d399134';
for (const f of ['aggregator','ASSET_TO_USD_AGGREGATOR','BASE_TO_USD_AGGREGATOR'] as const) { try { console.log(f, await c.readContract({ address: src, abi: A, functionName: f })); } catch (e: any) { console.log(f, 'n/a'); } }
for (const bn of [B - 1n, B]) console.log(bn, await c.readContract({ address: src, abi: A, functionName: 'latestRoundData', blockNumber: bn }));
const code = await c.getCode({ address: src }); console.log('src code bytes', (code!.length - 2) / 2);
