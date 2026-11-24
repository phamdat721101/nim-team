import { parseAbi, decodeEventLog, parseAbiItem } from 'viem';
import { writeFileSync } from 'fs';
import { client, j } from './lib.mts';
const c = client('arb');
const H = '0x3cba7e2606717f9d532586252bea29c35045ad7ac3283f25900525921a9d9190';
const A = parseAbi(['function getAssetPrice(address) view returns (uint256)','function getSourceOfAsset(address) view returns (address)','function aggregator() view returns (address)','function latestRoundData() view returns (uint80,int256,uint256,uint256,uint80)','function description() view returns (string)']);
const ORACLE = '0xb56c2F0B653B2e0b10C9b928C8580Ac5Df02C7C7';
const WBTC = '0x2f2a2543B76A4166549F7aaB2e75Bef0aefC5B0f', USDC = '0xaf88d065e77c8cC2239327C5EDb3A432268e5831', WETH = '0x82aF49447D8a07e3bd95BD0d56f35241523fBab1';
const tx = await c.getTransaction({ hash: H }); const r = await c.getTransactionReceipt({ hash: H });
const blk = await c.getBlock({ blockNumber: r.blockNumber, includeTransactions: true });
const out: any = { tx: H, block: r.blockNumber, txIndex: r.transactionIndex, status: r.status, from: r.from, to: r.to, gasUsed: r.gasUsed, effGasPrice: r.effectiveGasPrice, gasUsedForL1: (r as any).gasUsedForL1, blockTs: blk.timestamp, blockTxCount: blk.transactions.length };
out.feeEth = Number(r.gasUsed * r.effectiveGasPrice) / 1e18;
const px = async (a: any, bn: bigint) => { try { return Number(await c.readContract({ address: ORACLE, abi: A, functionName: 'getAssetPrice', args: [a], blockNumber: bn })) / 1e8; } catch (e: any) { return 'ERR ' + String(e.shortMessage).slice(0, 80); } };
out.prices = {};
for (const bn of [r.blockNumber - 1n, r.blockNumber]) out.prices[bn.toString()] = { WBTC: await px(WBTC, bn), USDC: await px(USDC, bn), WETH: await px(WETH, bn) };
const EV = parseAbiItem('event LiquidationCall(address indexed collateralAsset, address indexed debtAsset, address indexed user, uint256 debtToCover, uint256 liquidatedCollateralAmount, address liquidator, bool receiveAToken)');
const lc = r.logs.map(l => { try { return decodeEventLog({ abi: [EV], data: l.data, topics: l.topics }); } catch { return null; } }).find(Boolean) as any;
out.liq = lc.args;
const p = out.prices[r.blockNumber.toString()];
if (typeof p.WBTC === 'number') {
  out.debt_usd_at_block = Number(lc.args.debtToCover) / 1e6 * p.USDC;
  out.coll_usd_at_block = Number(lc.args.liquidatedCollateralAmount) / 1e8 * p.WBTC;
  out.bonus_usd_at_block = out.coll_usd_at_block - out.debt_usd_at_block;
  out.fee_usd_at_block = out.feeEth * p.WETH;
}
// oracle source chain for WBTC + any oracle-ish events in this block before liquidation
const src = await c.readContract({ address: ORACLE, abi: A, functionName: 'getSourceOfAsset', args: [WBTC] });
out.wbtcSource = src;
try { out.wbtcSourceDesc = await c.readContract({ address: src, abi: A, functionName: 'description' }); } catch {}
// all logs in block window [B-20, B] with Chainlink NewTransmission topic / AnswerUpdated
const NT = '0xc797025feeeaf2cd924c99e9205acb8ec04d5cad21c41ce637a38fb6dee6016a';
const AU = '0x0559884fd3a460db3073b7fc896cc77986f16e378210ded43186175bf646fc5f';
const ol = await c.getLogs({ fromBlock: r.blockNumber - 240n, toBlock: r.blockNumber, } as any).catch(e => 'ERR ' + e.shortMessage);
out.feedEventsNear = Array.isArray(ol) ? ol.filter((l: any) => l.topics[0] === AU || l.topics[0] === NT).map((l: any) => ({ addr: l.address, block: l.blockNumber, txIndex: l.transactionIndex, topic: l.topics[0] === AU ? 'AnswerUpdated' : 'NewTransmission', answer: l.topics[0] === AU ? BigInt(l.topics[1]).toString() : undefined, tx: l.transactionHash })) : ol;
out.blockTxs = (blk.transactions as any[]).map(t => ({ i: t.transactionIndex, from: t.from, to: t.to, hash: t.hash.slice(0, 14) }));
writeFileSync('verify_3cba.json', j(out));
console.log(j({ ...out, blockTxs: out.blockTxs.length, feedEventsNear: Array.isArray(out.feedEventsNear) ? out.feedEventsNear.slice(-15) : out.feedEventsNear }));
