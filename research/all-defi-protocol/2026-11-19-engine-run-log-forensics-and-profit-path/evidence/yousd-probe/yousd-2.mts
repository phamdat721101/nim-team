// Read-only: (1) accrued HF of the $244k yoUSD position now and time-to-HF<1 at the live IRM rate; (2) instant-redeem ceiling of yoUSD.
import { createPublicClient, http, parseAbi } from '../../../../../scripts/node_modules/viem/_esm/index.js';
const c = createPublicClient({ transport: http('https://base-rpc.publicnode.com', { retryCount: 3, retryDelay: 600 }) });
const MORPHO = '0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb', ID = '0x1a3e69d0109bb1be42b80e11034bb6ee98fc466721f26845dc83b2aa8d979137';
const YO = '0x0000000f2eB9f69274678c76222B35eEc7588a65', USDC = '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913', BIG = '0x5C2A8098c392FDe0fA736e598cED595A9d6eb0b8';
const mAbi = parseAbi(['function position(bytes32,address) view returns (uint256, uint128, uint128)',
  'function market(bytes32) view returns (uint128 totalSupplyAssets, uint128 totalSupplyShares, uint128 totalBorrowAssets, uint128 totalBorrowShares, uint128 lastUpdate, uint128 fee)',
  'function idToMarketParams(bytes32) view returns (address, address, address, address, uint256)']);
const irmAbi = parseAbi(['struct MP { address loanToken; address collateralToken; address oracle; address irm; uint256 lltv; }', 'struct M { uint128 totalSupplyAssets; uint128 totalSupplyShares; uint128 totalBorrowAssets; uint128 totalBorrowShares; uint128 lastUpdate; uint128 fee; }',
  'function borrowRateView(MP marketParams, M market) view returns (uint256)']);
const vAbi = parseAbi(['function convertToAssets(uint256) view returns (uint256)', 'function redeem(uint256,address,address) returns (uint256)', 'function balanceOf(address) view returns (uint256)']);
const blk = await c.getBlock(); const now = blk.timestamp;
const mp: any = await c.readContract({ address: MORPHO, abi: mAbi, functionName: 'idToMarketParams', args: [ID] });
const mk: any = await c.readContract({ address: MORPHO, abi: mAbi, functionName: 'market', args: [ID] });
const pos: any = await c.readContract({ address: MORPHO, abi: mAbi, functionName: 'position', args: [ID, BIG] });
const rate = await c.readContract({ address: mp[3], abi: irmAbi, functionName: 'borrowRateView', args: [{ loanToken: mp[0], collateralToken: mp[1], oracle: mp[2], irm: mp[3], lltv: mp[4] },
  { totalSupplyAssets: mk[0], totalSupplyShares: mk[1], totalBorrowAssets: mk[2], totalBorrowShares: mk[3], lastUpdate: mk[4], fee: mk[5] }] }) as bigint;
const rps = Number(rate) / 1e18, apr = rps * 31536000, el = Number(now - mk[4]);
const debtStored = Number(pos[1]) * Number(mk[2]) / Number(mk[3]) / 1e6, debtNow = debtStored * Math.exp(rps * el);
const px = Number(await c.readContract({ address: YO, abi: vAbi, functionName: 'convertToAssets', args: [1_000_000n] })) / 1e6; const coll = Number(pos[2]) / 1e6;
const hfNow = coll * px * 0.915 / debtNow; const hrs = Math.log(hfNow) / rps / 3600;
console.log(JSON.stringify({ block: Number(blk.number), lastUpdateAgoH: +(el / 3600).toFixed(2), borrowAPR: +(apr * 100).toFixed(2), utilization: +(Number(mk[2]) / Number(mk[0]) * 100).toFixed(1),
  debtStored: +debtStored.toFixed(2), debtAccrued: +debtNow.toFixed(2), collYoUSD: +coll.toFixed(2), px, hfAccrued: +hfNow.toFixed(6), hoursToHF1_atCurrentRate: +hrs.toFixed(1) }));
console.log('USDC held by yoUSD vault', Number(await c.readContract({ address: USDC, abi: vAbi, functionName: 'balanceOf', args: [YO] })) / 1e6);
let lo = 10_000, hi = 100_000; const ok = async (n: number) => { try { const r = (await c.simulateContract({ address: YO, abi: vAbi, functionName: 'redeem', args: [BigInt(n) * 1_000_000n, MORPHO, MORPHO], account: MORPHO })).result as bigint; return r > 0n; } catch { return false; } };
for (let i = 0; i < 9; i++) { const m = Math.floor((lo + hi) / 2); if (await ok(m)) lo = m; else hi = m; }
console.log('instant redeem ceiling ≈', lo, 'yoUSD (≈ $' + Math.round(lo * px) + ')');
