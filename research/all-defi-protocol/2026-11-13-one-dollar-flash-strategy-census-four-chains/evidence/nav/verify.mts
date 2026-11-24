// Verify candidate addresses on-chain: code, name/symbol/decimals, ERC-4626 asset() + convertToAssets.
import { clients, tokenInfo, erc4626, safe, j, type Chain } from './lib.mts';
import { writeFileSync } from 'fs';
const C: [Chain, string, string][] = [
  ['base','USDC','0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913'],['base','USDS','0x820C137fa70C8691f0e44Dc420a5e53c168921Dc'],['base','sUSDS','0x5875eEE11Cf8398102FdAd704C9E96607675467a'],['base','PSM3','0x1601843c5E9bC251A3272907010AFa41Fa18347E'],
  ['base','wstETH','0xc1CBa3fCea344f92D9239c08C0568f6F2F0ee452'],['base','weETH','0x04C0599Ae5A44757c0af6F9eC3b93da8976c150A'],['base','cbETH','0x2Ae3F1Ec7F1F5012CFEab0185bfc7aa3cf0DEc22'],['base','rETH','0xB6fe221Fe9EeF5aBa221c348bA20A1Bf5e73624c'],['base','ezETH','0x2416092f143378750bb29b79eD961ab195CcEea5'],
  ['base','sUSDe','0x211Cc4DD073734dA055fbF44a2b4667d5E5fE5d2'],['base','USDe','0x5d3a1Ff2b6BAb83b63cd9AD0787074081a52ef34'],['base','USDbC','0xd9aAEc86B65D86f6A7B5B1b0c42FFA531710b6CA'],['base','GHO','0x6Bb7a212910682DCFdbd5BCBb3e28FB4E8da10Ee'],['base','syrupUSDC','0x660975730059246A68521a3e2FBD4740173100f5'],['base','yoUSD','0x0000000f2eB9f69274678c76222B35eEc7588a65'],['base','wsuperOETHb','0x7FcD174E80f264448ebeE8c88a7C4476AAF58Ea6'],
  ['arb','USDC','0xaf88d065e77c8cC2239327C5EDb3A432268e5831'],['arb','USDS','0x6491c05A82219b8D1479057361ff1654749b876b'],['arb','sUSDS','0xdDb46999F8891663a8F2828d25298f70416d7610'],['arb','PSM3','0x2B05F8e1cACC6974fD79A673a341Fe1f58d27266'],
  ['arb','wstETH','0x5979D7b546E38E414F7E9822514be443A4800529'],['arb','weETH','0x35751007a407ca6FEFfE80b3cB397736D2cf4dbe'],['arb','rETH','0xEC70Dcb4A1EFa46b8F2D97C310C9c4790ba5ffA8'],['arb','ezETH','0x2416092f143378750bb29b79eD961ab195CcEea5'],['arb','sUSDe','0x211Cc4DD073734dA055fbF44a2b4667d5E5fE5d2'],['arb','USDe','0x5d3a1Ff2b6BAb83b63cd9AD0787074081a52ef34'],['arb','GHO','0x7dfF72693f6A4149b17e7C6314655f6A9F7c8B33'],['arb','USDC.e','0xFF970A61A04b1cA14834A43f5dE4533eBDDB5CC8'],['arb','syrupUSDC','0x41CA7586cC1311807B4605fBB748a3B8862b42b5'],['arb','fUSDC','0x1A996cb54bb95462040408C06122D45D6Cdb6096'],['base','fUSDC','0xf42f5795D9ac7e9D757dB633D693cD548Cfd9169'],
];
const out: any[] = [];
for (const [ch, label, a] of C) {
  const t = await tokenInfo(ch, a as any);
  const asset = await safe(clients[ch].readContract({ address: a as any, abi: erc4626, functionName: 'asset' }));
  let cta: any = null;
  if (typeof asset === 'string' && !asset.startsWith('ERR') && typeof t.decimals === 'number') cta = String(await safe(clients[ch].readContract({ address: a as any, abi: erc4626, functionName: 'convertToAssets', args: [10n ** BigInt(t.decimals)] })));
  const r = { chain: ch, label, ...t, asset, convertToAssets1: cta };
  out.push(r); console.log(ch, label, t.codeBytes, t.symbol, t.name, t.decimals, 'asset=', asset, 'cta=', cta);
}
writeFileSync('verify.json', j(out));
