// Read-only: confirm contract code exists for every address the pattern 6/7 probes use.
import { createPublicClient, http } from '../../../../../scripts/node_modules/viem/_esm/index.js';
const base = createPublicClient({ transport: http('https://base-rpc.publicnode.com') });
const arb = createPublicClient({ transport: http('https://arbitrum-one-rpc.publicnode.com') });
const A: [string, any, string][] = [
 ['base uniV3 QuoterV2', base, '0x3d4e44Eb1374240CE5F1B871ab261CD16335B76a'],
 ['base aero CL QuoterV2', base, '0x254cF9E1E6e233aa1AC962CB9B05b2cfeAaE15b0'],
 ['base uni WETH/USDC 5bp', base, '0xd0b53D9277642d899DF5C87A3966A349A798F224'],
 ['base uni WETH/USDC 30bp', base, '0x6c561B446416E1A00E8E93E221854d6eA4171372'],
 ['base aero CL100 WETH/USDC', base, '0xb2cc224c1c9feE385f8ad6a55b4d94E92359DC59'],
 ['base aero vAMM WETH/USDC', base, '0xcDAC0d6c6C59727a65F871236188350531885C43'],
 ['base Spark PSM3', base, '0x1601843c5E9bC251A3272907010AFa41Fa18347E'],
 ['base USDS', base, '0x820C137fa70C8691f0e44Dc420a5e53c168921Dc'],
 ['base sUSDS', base, '0x5875eEE11Cf8398102FdAd704C9E96607675467a'],
 ['arb Spark PSM3', arb, '0x2B05F8e1cACC6974fD79A673a341Fe1f58d27266'],
 ['arb USDS', arb, '0x6491c05A82219b8D1479057361ff1654749b876b'],
 ['arb sUSDS', arb, '0xdDb46999F8891663a8F2828d25298f70416d7610'],
];
for (const [n, c, a] of A) { try { const code = await c.getCode({ address: a }); console.log(n.padEnd(28), a, ((code?.length ?? 2) / 2 - 1) + ' bytes'); } catch (e: any) { console.log(n, 'ERR', e.shortMessage); } }
console.log('heads', await base.getBlockNumber(), await arb.getBlockNumber());
