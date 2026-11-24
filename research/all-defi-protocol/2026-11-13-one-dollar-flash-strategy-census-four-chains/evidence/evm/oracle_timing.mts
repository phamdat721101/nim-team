import { parseAbi } from 'viem';
import { writeFileSync } from 'fs';
import { client, j } from './lib.mts';
const c = client('arb');
const ORACLE = '0xb56c2F0B653B2e0b10C9b928C8580Ac5Df02C7C7';
const A = parseAbi(['function getSourceOfAsset(address) view returns (address)','function aggregator() view returns (address)']);
const AU = '0x0559884fd3a460db3073b7fc896cc77986f16e378210ded43186175bf646fc5f', SR = '0x8d530b9ddc4b318d28fdd4c3a21fcfecece54c1a72a824f262985b99afef009b';
const cases = [{ tx: '0x9f3b4decefea6093ad53085d31f776d4df85d4fb7761190a1c87145d4147c0d9', block: 523738255n, idx: 1, asset: '0x82aF49447D8a07e3bd95BD0d56f35241523fBab1', sym: 'WETH' },
               { tx: '0x3cba7e2606717f9d532586252bea29c35045ad7ac3283f25900525921a9d9190', block: 523732951n, idx: 1, asset: '0x2f2a2543B76A4166549F7aaB2e75Bef0aefC5B0f', sym: 'WBTC' },
               { tx: '0x0615fe3747551c972eb550f9746308b82606a6820f8492ccfabd1509c394c18d', block: 523732549n, idx: 6, asset: '0xba5DdD1f9d7F570dc94a51479a000E3BCE967196', sym: 'AAVE' }];
const out: any[] = [];
for (const k of cases) {
  const src = await c.readContract({ address: ORACLE, abi: A, functionName: 'getSourceOfAsset', args: [k.asset as any] });
  let agg: any = null; try { agg = await c.readContract({ address: src, abi: A, functionName: 'aggregator' }); } catch {}
  const L = agg ? await c.getLogs({ address: agg, fromBlock: k.block - 2400n, toBlock: k.block } as any) : [];
  const upd = (L as any[]).filter(l => l.topics[0] === AU || l.topics[0] === SR).map(l => ({ ev: l.topics[0] === AU ? 'AnswerUpdated' : 'SecondaryRoundIdUpdated', block: l.blockNumber, idx: l.transactionIndex, tx: l.transactionHash }));
  const last = upd.filter(u => u.block < k.block || (u.block === k.block && u.idx <= k.idx)).slice(-3);
  const b1 = await c.getBlock({ blockNumber: k.block }); const lastTs = last.length ? (await c.getBlock({ blockNumber: last[last.length - 1].block })).timestamp : null;
  out.push({ ...k, source: src, aggregator: agg, lastUpdatesBeforeLiq: last, blocksAfterLastUpdate: last.length ? k.block - last[last.length - 1].block : null, secondsAfterLastUpdate: lastTs ? b1.timestamp - lastTs : null });
}
writeFileSync('oracle_timing.json', j(out)); console.log(j(out));
