// Remaining candidates: Morpho vault shares (18-dec) vs DEX; GHO/USDe/syrupUSDC/USDbC/USDC.e on L2 vs USDC (no instant L2 mint+redeem; context only).
import { clients, para, safe, bps, j, erc4626 } from './lib.mts';
import { writeFileSync } from 'fs';
const USDCb = '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913', USDCa = '0xaf88d065e77c8cC2239327C5EDb3A432268e5831';
const rows: any[] = []; const row = (o: any) => { rows.push(o); console.log(j(o).replace(/\s+/g, ' ').slice(0, 700)); };
for (const [l, v] of [['steakUSDC', '0xbeeF010f9cb27031ad51e3333f9aF9C6B1228183'], ['sparkUSDC', '0x7BfA7C4f149E7415b73bdeDfe609237e29CBF34A'], ['mwUSDC', '0xc1256Ae5FF1cf2719D4937adb3bbCCab2E00A2Ca'], ['gtUSDCp', '0xeE8F4eC5672F09119b96Ab6fB59C27E1b7e44b61']]) {
  const c = clients.base; const amt = 1000_000000n;
  const a = await safe(c.readContract({ address: v as any, abi: erc4626, functionName: 'asset' }));
  const sh = await safe(c.readContract({ address: v as any, abi: erc4626, functionName: 'previewDeposit', args: [amt] }));
  const mr = await safe(c.readContract({ address: v as any, abi: erc4626, functionName: 'totalAssets' }));
  const s: any = typeof sh === 'bigint' ? await para('base', v, 18, USDCb, 6, sh) : { err: 'no shares' };
  const b: any = await para('base', USDCb, 6, v, 18, amt);
  row({ cand: `${l} base Morpho vault`, address: v, assetIsUSDC: String(a).toLowerCase() === USDCb.toLowerCase(), totalAssets: mr, previewDepositShares: sh, dexSellOut: s.amountOut ?? s.err, sellBps: s.amountOut ? bps(Number(s.amountOut), Number(amt)) : null, sellRoute: s.route, dexBuyShares: b.amountOut ?? b.err, buyVsDepositBps: b.amountOut && typeof sh === 'bigint' ? bps(Number(b.amountOut), Number(sh)) : null, buyRoute: b.route });
}
const S: [any, string, string, number, string][] = [
  ['base', 'GHO', '0x6Bb7a212910682DCFdbd5BCBb3e28FB4E8da10Ee', 18, USDCb], ['arb', 'GHO', '0x7dfF72693f6A4149b17e7C6314655f6A9F7c8B33', 18, USDCa],
  ['base', 'USDe', '0x5d3a1Ff2b6BAb83b63cd9AD0787074081a52ef34', 18, USDCb], ['arb', 'USDe', '0x5d3a1Ff2b6BAb83b63cd9AD0787074081a52ef34', 18, USDCa],
  ['base', 'syrupUSDC', '0x660975730059246A68521a3e2FBD4740173100f5', 6, USDCb], ['arb', 'USDC.e', '0xFF970A61A04b1cA14834A43f5dE4533eBDDB5CC8', 6, USDCa],
];
for (const [ch, l, t, d, u] of S) {
  const amtIn = 1000n * 10n ** BigInt(d);
  const s: any = await para(ch, t, d, u, 6, amtIn);
  const b: any = await para(ch, u, 6, t, d, 1000_000000n);
  row({ cand: `${l} ${ch}`, sell1000ForUSDC: s.amountOut ?? s.err, sellRoute: s.route, buy1000USDCOut: b.amountOut ?? b.err, buyRoute: b.route, roundTripBps: s.amountOut && b.amountOut ? bps(Number(s.amountOut) * Number(b.amountOut) / Number(amtIn), 1e6 * 1000) : null });
}
writeFileSync('misc.json', j(rows));
