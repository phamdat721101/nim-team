import { parseAbi, parseAbiItem } from 'viem';
import { writeFileSync } from 'fs';
import { client, logs, errors, j } from './lib.mts';
const A = parseAbi(['function baseToken() view returns (address)','function getReserves() view returns (int256)','function targetReserves() view returns (uint256)','function numAssets() view returns (uint8)',
 'function getAssetInfo(uint8) view returns ((uint8 offset,address asset,address priceFeed,uint64 scale,uint64 borrowCollateralFactor,uint64 liquidateCollateralFactor,uint64 liquidationFactor,uint128 supplyCap))',
 'function getCollateralReserves(address) view returns (uint256)','function quoteCollateral(address,uint256) view returns (uint256)','function getPrice(address) view returns (uint256)','function baseTokenPriceFeed() view returns (address)','function storeFrontPriceFactor() view returns (uint256)','function symbol() view returns (string)','function decimals() view returns (uint8)']);
const EVS = [parseAbiItem('event AbsorbCollateral(address indexed absorber, address indexed borrower, address indexed asset, uint256 collateralAbsorbed, uint256 usdValue)'), parseAbiItem('event AbsorbDebt(address indexed absorber, address indexed borrower, uint256 basePaidOut, uint256 usdValue)'), parseAbiItem('event BuyCollateral(address indexed buyer, address indexed asset, uint256 baseAmount, uint256 collateralAmount)')];
const comets = { base: { cUSDCv3: '0xb125E6687d4313864e53df431d5425969c15Eb2F', cUSDbCv3: '0x9c4ec768c28520B50860ea7a15bd7213a9fF58bf', cWETHv3: '0x46e6b214b524310239732D51387075E0e70970bf' },
                 arb: { cUSDCv3: '0x9c4ec768c28520B50860ea7a15bd7213a9fF58bf', cUSDCev3: '0xA5EDBDD9646f8dFF606d7448e414884C7d905dCA', cUSDTv3: '0xd98Be00b5D27fc98112BdE293e487f8D4cA57d07', cWETHv3: '0x6f7D514bbD4aFf3BcD1140B7344b32f063dEe486' } } as const;
const span = { base: 1800n, arb: 14400n };
const out: any = {};
for (const k of ['base','arb'] as const) {
  const c = client(k); const head = await c.getBlockNumber(); out[k] = { head, from: head - span[k], markets: {} };
  for (const [name, addr] of Object.entries(comets[k])) {
    const m: any = {};
    try {
      const r = (fn: any, args: any[] = []) => c.readContract({ address: addr as any, abi: A, functionName: fn, args } as any) as Promise<any>;
      const base = await r('baseToken'); const bdec = await c.readContract({ address: base, abi: A, functionName: 'decimals' });
      const bpf = await r('baseTokenPriceFeed'); const bpx = Number(await r('getPrice', [bpf])) / 1e8;
      m.baseToken = base; m.basePxUsd = bpx;
      m.reserves = Number(await r('getReserves')) / 10 ** bdec; m.targetReserves = Number(await r('targetReserves')) / 10 ** bdec;
      m.buyCollateralOpen = m.reserves < m.targetReserves;
      m.storeFront = Number(await r('storeFrontPriceFactor')) / 1e18;
      const n = await r('numAssets'); m.assets = [];
      for (let i = 0; i < n; i++) {
        const ai = await r('getAssetInfo', [i]); const sym = await c.readContract({ address: ai.asset, abi: A, functionName: 'symbol' });
        const res = await r('getCollateralReserves', [ai.asset]); const px = Number(await r('getPrice', [ai.priceFeed])) / 1e8;
        const resUnits = Number(res) / Number(ai.scale);
        const a: any = { sym, asset: ai.asset, liqFactor: Number(ai.liquidationFactor) / 1e18, reservesUnits: resUnits, reservesUsd: resUnits * px, oraclePx: px };
        const baseAmt = BigInt(Math.round(1000 / bpx * 10 ** bdec));
        try { const q = await r('quoteCollateral', [ai.asset, baseAmt]); a.quoteCollPer1000usd = Number(q) / Number(ai.scale); a.discountVsOracle = (a.quoteCollPer1000usd * px) / 1000 - 1; } catch (e: any) { a.quoteErr = String(e.shortMessage).slice(0, 80); }
        m.assets.push(a);
      }
      const ev: any[] = [];
      for (const E of EVS) ev.push(...(await logs(c, { address: addr, event: E }, head - span[k], head, k === 'arb' ? 15000n : 2000n)).map(l => ({ ev: E.name, block: l.blockNumber, tx: l.transactionHash, args: l.args })));
      m.events = ev; m.eventCount = ev.length;
    } catch (e: any) { m.err = String(e.shortMessage || e.message).slice(0, 160); }
    out[k].markets[name] = m;
    console.log(k, name, 'reserves', m.reserves?.toFixed?.(0), 'target', m.targetReserves?.toFixed?.(0), 'open', m.buyCollateralOpen, 'events', m.eventCount, m.err ?? '', (m.assets ?? []).filter((a: any) => a.reservesUsd > 1).map((a: any) => `${a.sym}:$${a.reservesUsd.toFixed(0)}@${(a.discountVsOracle * 100).toFixed(2)}%`).join(' '));
  }
}
out.transportErrors = errors;
writeFileSync('comet.json', j(out));
