// Probe L2 instant-mint contracts (Renzo xRenzoDeposit, Kelp deposit pool, ether.fi L2 sync pool, Origin superOETHb vault)
import { clients, safe, j, type Chain } from './lib.mts';
import { parseAbi } from 'viem';
import { writeFileSync } from 'fs';
const abi = parseAbi([
  'function getMintRate() view returns (uint256,uint256)', 'function bridgeFeeShare() view returns (uint256)', 'function depositToken() view returns (address)', 'function xezETH() view returns (address)', 'function paused() view returns (bool)',
  'function getRate() view returns (uint256)', 'function feeBps() view returns (uint256)', 'function wrsETH() view returns (address)', 'function rsETHOracle() view returns (address)', 'function viewSwapRsETHAmountAndFee(uint256) view returns (uint256,uint256)', 'function viewSwapRsETHAmountAndFee(uint256,string) view returns (uint256,uint256)',
  'function getL2ExchangeRateProvider() view returns (address)', 'function getTokenOut() view returns (address)', 'function getDstEid() view returns (uint32)',
  'function getRateParameters(address) view returns (address,uint64,uint32,uint32)', 'function getConversionAmount(address,uint256) view returns (uint256)',
  'function oUSD() view returns (address)', 'function weth() view returns (address)', 'function withdrawalClaimDelay() view returns (uint256)', 'function redeemFeeBps() view returns (uint256)', 'function capitalPaused() view returns (bool)', 'function rebasePaused() view returns (bool)',
]);
const T: [Chain, string, string, string[]][] = [
  ['base', 'xRenzoDeposit', '0xf25484650484DE3d554fB0b7125e7696efA4ab99', ['getMintRate', 'bridgeFeeShare', 'depositToken', 'xezETH', 'paused']],
  ['arb', 'xRenzoDeposit', '0xf25484650484DE3d554fB0b7125e7696efA4ab99', ['getMintRate', 'bridgeFeeShare', 'depositToken', 'xezETH', 'paused']],
  ['base', 'KelpPool', '0x291088312150482826b3A37d5A69a4c54DAa9118', ['getRate', 'feeBps', 'wrsETH', 'rsETHOracle', 'paused']],
  ['arb', 'KelpPool', '0x376A7564AF88242D6B8598A5cfdD2E9759711B61', ['getRate', 'feeBps', 'wrsETH', 'rsETHOracle', 'paused']],
  ['base', 'EtherFiL2SyncPool?', '0xc38e046dFDAdf15f7F56853674242888301208a5', ['getL2ExchangeRateProvider', 'getTokenOut', 'getDstEid', 'paused']],
  ['arb', 'EtherFiL2SyncPool?', '0xc38e046dFDAdf15f7F56853674242888301208a5', ['getL2ExchangeRateProvider', 'getTokenOut', 'getDstEid', 'paused']],
  ['base', 'OETHbVault', '0x98a0CbeF61bD2D21435f433bE4CD42B56B38CC93', ['oUSD', 'weth', 'withdrawalClaimDelay', 'redeemFeeBps', 'capitalPaused']],
];
const out: any[] = [];
for (const [ch, label, a, fns] of T) {
  const c = clients[ch]; const code = await c.getCode({ address: a as any });
  const r: any = { chain: ch, label, address: a, codeBytes: code ? (code.length - 2) / 2 : 0 };
  for (const f of fns) r[f] = await safe(c.readContract({ address: a as any, abi, functionName: f as any }));
  if (label === 'KelpPool') { r.view1eth = await safe(c.readContract({ address: a as any, abi, functionName: 'viewSwapRsETHAmountAndFee', args: [10n ** 18n] })); }
  if (label.startsWith('EtherFi') && typeof r.getL2ExchangeRateProvider === 'string' && !r.getL2ExchangeRateProvider.startsWith('ERR')) {
    const p = r.getL2ExchangeRateProvider; const eth = '0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE';
    r.rateParams = await safe(c.readContract({ address: p, abi, functionName: 'getRateParameters', args: [eth] }));
    r.conv1eth = await safe(c.readContract({ address: p, abi, functionName: 'getConversionAmount', args: [eth, 10n ** 18n] }));
  }
  out.push(r); console.log(j(r));
}
writeFileSync('probe.json', j(out));
