import { createPublicClient, http, parseAbi, formatUnits } from 'viem';
const c = createPublicClient({ transport: http('https://rpc.mainnet.chain.robinhood.com') });
const T: Record<string,`0x${string}`> = { USDG:'0x5fc5360d0400a0fd4f2af552add042d716f1d168', WETH:'0x0bd7d308f8e1639fab988df18a8011f41eacad73',
 HIMS:'0xCceE82fE024c36fA15E1005edE3E9e4787e23D09', SEASON:'0xea0071a8778fA02C12378E88868255E0e0952Be6', UNFOLD:'0x039507Fac85d47a4129A260bD3cd1b08a5b0A6EA',
 HEXROBO:'0x8B6F4c322836A6439587f0A92FF3F9d05B5fADcD', Neura:'0xdACF8053cf20ef7716e3B946fda23Cc7ff957Fa1' };
const A = parseAbi(['function name() view returns (string)','function symbol() view returns (string)','function decimals() view returns (uint8)','function totalSupply() view returns (uint256)','function balanceOf(address) view returns (uint256)','function owner() view returns (address)','function paused() view returns (bool)']);
const PM = '0x8366a39cc670b4001a1121b8f6a443a643e40951', MORPHO='0x9D53d5E3bd5E8d4Cbfa6DB1ca238AEA02E651010';
const block = await c.getBlockNumber(); console.log('block', block);
for (const [k,a] of Object.entries(T)) {
  const r = async (fn:any, args:any[]=[]) => c.readContract({address:a,abi:A,functionName:fn,args,blockNumber:block}).catch(()=>'—');
  const [name,sym,dec,ts,pm,mo,own,pa,code] = await Promise.all([r('name'),r('symbol'),r('decimals'),r('totalSupply'),r('balanceOf',[PM]),r('balanceOf',[MORPHO]),r('owner'),r('paused'),c.getCode({address:a,blockNumber:block})]);
  const d = typeof dec==='number'?dec:18; const f=(x:any)=>typeof x==='bigint'?Number(formatUnits(x,d)).toFixed(2):x;
  // EIP-1967 impl slot
  const impl = await c.getStorageAt({address:a, slot:'0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc', blockNumber:block}).catch(()=>null);
  console.log(JSON.stringify({k,name,sym,dec,totalSupply:f(ts),inPoolManager:f(pm),inMorpho:f(mo),owner:own,paused:pa,codeBytes:(code?.length??2)/2-1,proxyImpl: impl && BigInt(impl)!==0n ? '0x'+impl.slice(-40):null}));
}
