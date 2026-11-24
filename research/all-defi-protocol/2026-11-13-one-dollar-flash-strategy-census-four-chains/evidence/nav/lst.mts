// DEX (ParaSwap best route) vs contract rate for L2 tokens with at least one instant leg.
import { clients, para, safe, bps, j, erc4626 } from './lib.mts';
import { parseAbi, parseEther, encodeFunctionData, decodeFunctionResult } from 'viem';
import { writeFileSync } from 'fs';
const WETHb = '0x4200000000000000000000000000000000000006', WETHa = '0x82aF49447D8a07e3bd95BD0d56f35241523fBab1';
const USDCb = '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913', USDCa = '0xaf88d065e77c8cC2239327C5EDb3A432268e5831';
const out: any = { ts: new Date().toISOString(), rows: [] };
const who = '0x00000000000000000000000000000000000beef1';
const sync = parseAbi(['function deposit(address,uint256,uint256) payable returns (uint256)']);
async function etherfiMint(v: bigint) {
  const r: any = await clients.base.call({ account: who, to: '0xc38e046dFDAdf15f7F56853674242888301208a5', value: v, data: encodeFunctionData({ abi: sync, functionName: 'deposit', args: ['0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE', v, 0n] }), stateOverride: [{ address: who, balance: parseEther('100000') }] });
  return decodeFunctionResult({ abi: sync, functionName: 'deposit', data: r.data }) as bigint;
}
const row = (o: any) => { out.rows.push(o); console.log(j(o).replace(/\s+/g, ' ')); };
// 1) ether.fi Base: mint weETH with ETH (instant) -> sell weETH on DEX -> WETH. Profit iff dexOut > ETH in.
for (const eth of ['1', '10', '50']) {
  const v = parseEther(eth); const minted = await etherfiMint(v);
  const sell: any = await para('base', '0x04C0599Ae5A44757c0af6F9eC3b93da8976c150A', 18, WETHb, 18, minted);
  const buy: any = await para('base', WETHb, 18, '0x04C0599Ae5A44757c0af6F9eC3b93da8976c150A', 18, v);
  row({ cand: 'weETH base (ether.fi L2 sync pool mint)', sizeETH: eth, mintOut_weETH: minted, dexSellMintedForWETH: sell.amountOut ?? sell.err, roundTripBps: sell.amountOut ? bps(Number(sell.amountOut), Number(v)) : null, dexBuyWeETHPerETH: buy.amountOut ?? buy.err, dexBuyVsMintBps: buy.amountOut ? bps(Number(buy.amountOut), Number(minted)) : null, sellRoute: sell.route, buyRoute: buy.route });
}
// 2) Origin superOETHb: Vault.mint(WETH) 1:1 instant; redeem = async queue (withdrawalClaimDelay 600s). Profit iff DEX sells superOETHb > 1 WETH.
for (const eth of ['1', '10']) {
  const v = parseEther(eth);
  const s: any = await para('base', '0xDBFeFD2e8460a6Ee4955A68582F85708BAEA60A3', 18, WETHb, 18, v);
  const b: any = await para('base', WETHb, 18, '0xDBFeFD2e8460a6Ee4955A68582F85708BAEA60A3', 18, v);
  row({ cand: 'superOETHb base (Vault mint 1:1)', sizeETH: eth, dexSellForWETH: s.amountOut ?? s.err, mintSellBps: s.amountOut ? bps(Number(s.amountOut), Number(v)) : null, dexBuyOut: b.amountOut ?? b.err, buyVsParBps: b.amountOut ? bps(Number(b.amountOut), Number(v)) : null, sellRoute: s.route, buyRoute: b.route });
}
// 3) ERC-4626 instant vaults: previewRedeem / previewDeposit vs DEX, both directions.
const V: [any, string, string, string, number][] = [
  ['base', 'yoUSD', '0x0000000f2eB9f69274678c76222B35eEc7588a65', USDCb, 6], ['base', 'fUSDC', '0xf42f5795D9ac7e9D757dB633D693cD548Cfd9169', USDCb, 6], ['arb', 'fUSDC', '0x1A996cb54bb95462040408C06122D45D6Cdb6096', USDCa, 6],
  ['base', 'wsuperOETHb', '0x7FcD174E80f264448ebeE8c88a7C4476AAF58Ea6', '0xDBFeFD2e8460a6Ee4955A68582F85708BAEA60A3', 18],
  ['base', 'steakUSDC', '0xbeeF010f9cb27031ad51e3333f9aF9C6B1228183', USDCb, 6], ['base', 'sparkUSDC', '0x7BfA7C4f149E7415b73bdeDfe609237e29CBF34A', USDCb, 6], ['base', 'mwUSDC', '0xc1256Ae5FF1cf2719D4937adb3bbCCab2E00A2Ca', USDCb, 6],
];
for (const [ch, l, vault, asset, dec] of V) {
  const c = clients[ch];
  const a = await safe(c.readContract({ address: vault, abi: erc4626, functionName: 'asset' }));
  const amt = (dec === 6 ? 1000n : 1n) * 10n ** BigInt(dec);
  const shares = await safe(c.readContract({ address: vault, abi: erc4626, functionName: 'previewDeposit', args: [amt] }));
  const sharesBig = typeof shares === 'bigint' ? shares : 0n;
  const back = await safe(c.readContract({ address: vault, abi: erc4626, functionName: 'previewRedeem', args: [sharesBig] }));
  const maxW = await safe(c.readContract({ address: asset as any, abi: parseAbi(['function balanceOf(address) view returns (uint256)']), functionName: 'balanceOf', args: [vault] }));
  const sell: any = await para(ch, vault, dec, asset, dec, sharesBig); // sell shares on DEX
  const buy: any = await para(ch, asset, dec, vault, dec, amt);        // buy shares on DEX
  row({ cand: `${l} ${ch} (ERC-4626 deposit/redeem)`, assetOk: String(a).toLowerCase() === asset.toLowerCase(), assetIn: amt, previewDepositShares: shares, previewRedeemBack: back, vaultIdleAssetBal: maxW,
    dexSellSharesOut: sell.amountOut ?? sell.err, depositThenDexSellBps: sell.amountOut ? bps(Number(sell.amountOut), Number(amt)) : null, sellRoute: sell.route,
    dexBuySharesOut: buy.amountOut ?? buy.err, dexBuyThenRedeemBps: buy.amountOut && typeof shares === 'bigint' ? bps(Number(buy.amountOut), Number(shares)) : null, buyRoute: buy.route });
}
writeFileSync('lst.json', j(out));
