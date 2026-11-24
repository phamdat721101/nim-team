import { clients, safe, j } from './lib.mts';
import { parseAbi, parseEther, encodeFunctionData, decodeFunctionResult } from 'viem';
import { writeFileSync } from 'fs';
const IMPL = '0x360894a13ba1a3210667c828492db98dca3e2076cc3735a9e41be0b2a7db7f6c';
const out: any = {};
for (const ch of ['base', 'arb'] as const) {
  const c = clients[ch];
  for (const [l, a] of [['xRenzoDeposit', '0xf25484650484DE3d554fB0b7125e7696efA4ab99'], ['KelpPool', ch === 'base' ? '0x291088312150482826b3A37d5A69a4c54DAa9118' : '0x376A7564AF88242D6B8598A5cfdD2E9759711B61'], ['EtherFiSync', '0xc38e046dFDAdf15f7F56853674242888301208a5']]) {
    const s = await safe(c.getStorageAt({ address: a as any, slot: IMPL }));
    const impl = typeof s === 'string' && s.startsWith('0x') && s.length === 66 ? '0x' + s.slice(26) : s;
    const code = typeof impl === 'string' && impl.startsWith('0x') && impl.length === 42 ? await c.getCode({ address: impl as any }) : null;
    out[`${ch}:${l}`] = { impl, implCodeBytes: code ? (code.length - 2) / 2 : 0 };
  }
}
// simulate ether.fi Base sync pool ETH deposit (eth_call w/ balance override; nothing is sent)
const sync = parseAbi(['function deposit(address tokenIn, uint256 amountIn, uint256 minAmountOut) payable returns (uint256)']);
const who = '0x00000000000000000000000000000000000beef1';
for (const amt of ['1', '10', '100']) {
  const v = parseEther(amt);
  const r = await safe(clients.base.call({ account: who, to: '0xc38e046dFDAdf15f7F56853674242888301208a5', value: v, data: encodeFunctionData({ abi: sync, functionName: 'deposit', args: ['0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE', v, 0n] }), stateOverride: [{ address: who, balance: parseEther('1000') }] }));
  out[`base:etherfiDepositSim:${amt}ETH`] = typeof r === 'string' ? r : decodeFunctionResult({ abi: sync, functionName: 'deposit', data: (r as any).data }).toString();
}
// renzo: try deposit simulation selectors
const rz = parseAbi(['function depositETH(uint256 minOut, uint256 deadline) payable returns (uint256)']);
for (const ch of ['base', 'arb'] as const) {
  const r = await safe(clients[ch].call({ account: who, to: '0xf25484650484DE3d554fB0b7125e7696efA4ab99', value: parseEther('1'), data: encodeFunctionData({ abi: rz, functionName: 'depositETH', args: [0n, 2n ** 40n] }), stateOverride: [{ address: who, balance: parseEther('1000') }] }));
  out[`${ch}:renzoDepositETHSim`] = typeof r === 'string' ? r : (r as any).data;
}
console.log(j(out)); writeFileSync('probe2.json', j(out));
