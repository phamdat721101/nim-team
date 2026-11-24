// Read-only yoUSD/USDC (Morpho Base, LLTV 0.915) check: oracle drift, vault redeemability, big-position HF history.
import { createPublicClient, http, parseAbi } from '../../../../../scripts/node_modules/viem/_esm/index.js';
const c = createPublicClient({ transport: http('https://base-rpc.publicnode.com', { retryCount: 3, retryDelay: 600 }) });
const MORPHO = '0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb', ID = '0x1a3e69d0109bb1be42b80e11034bb6ee98fc466721f26845dc83b2aa8d979137';
const ORACLE = '0x77f59C5C09e7ABEF6991B456170930324FE36222', YO = '0x0000000f2eB9f69274678c76222B35eEc7588a65', BIG = '0x5C2A8098c392FDe0fA736e598cED595A9d6eb0b8';
const mAbi = parseAbi(['function position(bytes32,address) view returns (uint256 supplyShares, uint128 borrowShares, uint128 collateral)',
  'function market(bytes32) view returns (uint128 totalSupplyAssets, uint128 totalSupplyShares, uint128 totalBorrowAssets, uint128 totalBorrowShares, uint128 lastUpdate, uint128 fee)',
  'function idToMarketParams(bytes32) view returns (address loanToken, address collateralToken, address oracle, address irm, uint256 lltv)']);
const oAbi = parseAbi(['function price() view returns (uint256)', 'function BASE_VAULT() view returns (address)', 'function BASE_VAULT_CONVERSION_SAMPLE() view returns (uint256)', 'function BASE_FEED_1() view returns (address)', 'function QUOTE_FEED_1() view returns (address)']);
const vAbi = parseAbi(['function asset() view returns (address)', 'function convertToAssets(uint256) view returns (uint256)', 'function totalAssets() view returns (uint256)', 'function totalSupply() view returns (uint256)',
  'function maxRedeem(address) view returns (uint256)', 'function previewRedeem(uint256) view returns (uint256)', 'function redeem(uint256,address,address) returns (uint256)', 'function balanceOf(address) view returns (uint256)']);
const rd = (address: any, abi: any, functionName: string, args: any[] = [], blockNumber?: bigint) => c.readContract({ address, abi, functionName, args, blockNumber } as any).catch((e: any) => 'ERR ' + (e.shortMessage ?? '').slice(0, 80));
const mp: any = await rd(MORPHO, mAbi, 'idToMarketParams', [ID]); console.log('marketParams', mp);
for (const f of ['BASE_VAULT', 'BASE_VAULT_CONVERSION_SAMPLE', 'BASE_FEED_1', 'QUOTE_FEED_1']) console.log('oracle.' + f, await rd(ORACLE, oAbi, f));
console.log('yoUSD asset', await rd(YO, vAbi, 'asset'), 'totalAssets', await rd(YO, vAbi, 'totalAssets'), 'totalSupply', await rd(YO, vAbi, 'totalSupply'));
console.log('yoUSD held by Morpho', await rd(YO, vAbi, 'balanceOf', [MORPHO]), 'maxRedeem(Morpho)', await rd(YO, vAbi, 'maxRedeem', [MORPHO]));
for (const sh of [1_000n, 10_000n, 100_000n, 250_000n]) { const s = sh * 1_000_000n;
  let sim: any; try { sim = (await c.simulateContract({ address: YO, abi: vAbi, functionName: 'redeem', args: [s, MORPHO, MORPHO], account: MORPHO })).result; } catch (e: any) { sim = 'REVERT ' + (e.shortMessage ?? '').slice(0, 120); }
  console.log(`redeem ${sh} yoUSD as Morpho: previewRedeem=${await rd(YO, vAbi, 'previewRedeem', [s])} simulate=${sim}`); }
const head = await c.getBlockNumber(); const H = 1800n; // Base 2 s blocks
for (const [lbl, dh] of [['now', 0n], ['-6h', 6n], ['-24h', 24n], ['-72h', 72n], ['-7d', 168n]] as [string, bigint][]) { const b = head - dh * H;
  const [px, cta, pos, mk]: any = await Promise.all([rd(ORACLE, oAbi, 'price', [], b), rd(YO, vAbi, 'convertToAssets', [1_000_000n], b), rd(MORPHO, mAbi, 'position', [ID, BIG], b), rd(MORPHO, mAbi, 'market', [ID], b)]);
  let hf = 'n/a'; if (typeof pos !== 'string' && typeof mk !== 'string' && pos[1] > 0n) { const debt = Number(pos[1]) * Number(mk[2]) / Number(mk[3]) / 1e6; const coll = Number(pos[2]) / 1e6 * Number(px) / 1e36; hf = `${(coll * 0.915 / debt).toFixed(5)} debt=${debt.toFixed(0)} coll=${(Number(pos[2]) / 1e6).toFixed(0)}yoUSD`; }
  console.log(lbl.padEnd(5), 'block', b, 'oracle', typeof px === 'string' ? px : (Number(px) / 1e36).toFixed(6), 'vaultRate', typeof cta === 'string' ? cta : (Number(cta) / 1e6).toFixed(6), 'bigHF', hf); }
