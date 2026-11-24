import { createPublicClient, http, parseAbi, encodeFunctionData, formatUnits } from 'viem';
const RPC = 'https://rpc.mainnet.chain.robinhood.com';
const c = createPublicClient({ transport: http(RPC) });
const PAIR = '0x59f95461e68e0c77605299791e1449f175165b54', USDG = '0x5fc5360d0400a0fd4f2af552add042d716f1d168', NET = '0xca9c78dd337a67f6e0077f65f5e9218719d30edf';
const MORPHO = '0x9D53d5E3bd5E8d4Cbfa6DB1ca238AEA02E651010'; // large USDG holder, used only as a simulated sender
const DUMMY = '0x000000000000000000000000000000000000dEaD'; const V3 = '0x99e70a5b06215e5d2f3bec773b4f59c008fc1673'; const OTHER = '0x1111111111111111111111111111111111111111';
const P = parseAbi(['function token0() view returns (address)', 'function getReserves() view returns (uint112,uint112,uint32)', 'function swap(uint256,uint256,address,bytes)', 'function factory() view returns (address)']);
const T = parseAbi(['function transfer(address,uint256) returns (bool)', 'function balanceOf(address) view returns (uint256)', 'function decimals() view returns (uint8)', 'function symbol() view returns (string)', 'function totalSupply() view returns (uint256)']);
const [t0, rv, fac, nd, nsym, nts] = await Promise.all([c.readContract({ address: PAIR, abi: P, functionName: 'token0' }), c.readContract({ address: PAIR, abi: P, functionName: 'getReserves' }), c.readContract({ address: PAIR, abi: P, functionName: 'factory' }).catch(() => null), c.readContract({ address: NET, abi: T, functionName: 'decimals' }), c.readContract({ address: NET, abi: T, functionName: 'symbol' }), c.readContract({ address: NET, abi: T, functionName: 'totalSupply' })]);
const netIs0 = t0.toLowerCase() === NET;
const [rNet, rUsd] = netIs0 ? [rv[0], rv[1]] : [rv[1], rv[0]];
console.log('pair factory', fac, '| NET', nsym, 'decimals', nd, 'supply', formatUnits(nts, nd), '| reserves NET', formatUnits(rNet, nd), 'USDG', formatUnits(rUsd, 6), '| price', (Number(rUsd) / 1e6) / (Number(rNet) / 10 ** nd), '| reserve ts', new Date(Number(rv[2]) * 1000).toISOString());
const amtIn = 1900_000000n; const out = (amtIn * 997n * rNet) / (rUsd * 1000n + amtIn * 997n);
const calls = [
  { from: MORPHO, to: USDG, data: encodeFunctionData({ abi: T, functionName: 'transfer', args: [PAIR, amtIn] }) },
  { from: DUMMY, to: PAIR, data: encodeFunctionData({ abi: P, functionName: 'swap', args: netIs0 ? [out, 0n, DUMMY, '0x'] : [0n, out, DUMMY, '0x'] }) },
  { from: DUMMY, to: NET, data: encodeFunctionData({ abi: T, functionName: 'balanceOf', args: [DUMMY] }) },
  { from: DUMMY, to: NET, data: encodeFunctionData({ abi: T, functionName: 'balanceOf', args: [V3] }) },
  { from: DUMMY, to: NET, data: encodeFunctionData({ abi: T, functionName: 'transfer', args: [V3, 5_000000000n] }) },
  { from: DUMMY, to: NET, data: encodeFunctionData({ abi: T, functionName: 'balanceOf', args: [V3] }) },
  { from: DUMMY, to: NET, data: encodeFunctionData({ abi: T, functionName: 'balanceOf', args: [OTHER] }) },
  { from: DUMMY, to: NET, data: encodeFunctionData({ abi: T, functionName: 'transfer', args: [OTHER, 5_000000000n] }) },
  { from: DUMMY, to: NET, data: encodeFunctionData({ abi: T, functionName: 'balanceOf', args: [OTHER] }) },
];
const res: any = await fetch(RPC, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'eth_simulateV1', params: [{ blockStateCalls: [{ calls }], validation: false, traceTransfers: true }, 'latest'] }) }).then(r => r.json());
if (res.error) { console.log('sim error', res.error); process.exit(0); }
const cs = res.result[0].calls;
console.log('expected NET out', formatUnits(out, nd));
cs.forEach((x: any, i: number) => console.log('call', i, 'status', x.status, 'gas', parseInt(x.gasUsed, 16), x.error ? 'ERR ' + JSON.stringify(x.error).slice(0, 160) : '', [2,3,5,6,8].includes(i) && x.returnData && x.returnData!=='0x' ? 'balance ' + formatUnits(BigInt(x.returnData), nd) : ''));
