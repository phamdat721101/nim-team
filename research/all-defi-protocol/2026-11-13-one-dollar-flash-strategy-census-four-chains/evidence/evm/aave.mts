import { parseAbiItem, parseAbi } from 'viem';
import { writeFileSync } from 'fs';
import { client, logs, errors, j } from './lib.mts';
const EV = parseAbiItem('event LiquidationCall(address indexed collateralAsset, address indexed debtAsset, address indexed user, uint256 debtToCover, uint256 liquidatedCollateralAmount, address liquidator, bool receiveAToken)');
const PA = parseAbi(['function ADDRESSES_PROVIDER() view returns (address)','function getPriceOracle() view returns (address)','function getAssetPrice(address) view returns (uint256)','function decimals() view returns (uint8)','function symbol() view returns (string)']);
const cfg = { base: { pool: '0xA238Dd80C259a72e81d7e4664a9801593F98d1c5', span: 1800n }, arb: { pool: '0x794a61358D6845594F94dc1DB02A252b5b4814aD', span: 14400n } } as const;
const res: any = {};
for (const k of ['base','arb'] as const) {
  const c = client(k); const t0 = Date.now();
  const head = await c.getBlockNumber(); const from = head - cfg[k].span;
  const ap = await c.readContract({ address: cfg[k].pool, abi: PA, functionName: 'ADDRESSES_PROVIDER' });
  const oracle = await c.readContract({ address: ap, abi: PA, functionName: 'getPriceOracle' });
  const L = await logs(c, { address: cfg[k].pool, event: EV }, from, head, k === 'arb' ? 15000n : 2000n);
  const meta: Record<string, any> = {};
  const m = async (a: string) => meta[a] ??= { dec: await c.readContract({ address: a as any, abi: PA, functionName: 'decimals' }), sym: await c.readContract({ address: a as any, abi: PA, functionName: 'symbol' }), px: Number(await c.readContract({ address: oracle, abi: PA, functionName: 'getAssetPrice', args: [a as any] })) / 1e8 };
  const rows: any[] = [];
  for (const l of L) {
    const a = l.args; const cm = await m(a.collateralAsset); const dm = await m(a.debtAsset);
    const debt = Number(a.debtToCover) / 10 ** dm.dec * dm.px;
    const coll = Number(a.liquidatedCollateralAmount) / 10 ** cm.dec * cm.px;
    const r = await c.getTransactionReceipt({ hash: l.transactionHash });
    const gasEth = Number(r.gasUsed * r.effectiveGasPrice + ((r as any).l1Fee ?? 0n)) / 1e18;
    rows.push({ block: l.blockNumber, txIndex: l.transactionIndex, tx: l.transactionHash, pair: `${cm.sym}/${dm.sym}`, user: a.user, liquidator: a.liquidator, txFrom: r.from, txTo: r.to, debt_usd: debt, coll_usd: coll, bonus_usd: coll - debt, gasUsed: r.gasUsed, gasEth });
  }
  res[k] = { head, from, oracle, priceSource: 'Aave oracle getAssetPrice at head (current, not historical)', count: rows.length, rows, ms: Date.now() - t0 };
  console.log(k, 'head', head, 'n', rows.length, 'ms', Date.now() - t0);
}
res.transportErrors = errors;
writeFileSync('aave.json', j(res));
