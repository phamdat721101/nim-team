import { createPublicClient, http, parseAbi, formatUnits, toFunctionSelector } from 'viem';
import { writeFileSync } from 'node:fs';
const E = parseAbi(['function balanceOf(address) view returns (uint256)']);
const chains: any = {
  base: { rpc: 'https://base-rpc.publicnode.com', tokens: { WETH: ['0x4200000000000000000000000000000000000006', 18, 1995], USDC: ['0x833589fcd6edb6e08f4c7c32d4f71b54bda02913', 6, 1], USDbC: ['0xd9aaec86b65d86f6a7b5b1b0c42ffa531710b6ca', 6, 1], cbBTC: ['0xcbb7c0000ab88b473b1f5afd9ef808440eed33bf', 8, 70381] },
    routers: { UniversalRouter_v1_2: '0x3fC91A3afd70395Cd496C647d5a6CC9D4B2b7FAD', UniversalRouter_v2: '0x6fF5693b99212Da76ad316178A184AB56D299b43', SwapRouter02: '0x2626664c2603336E57B271c5C0b26F421741e481', NPM_v3: '0x03a520b32C04BF3bEEf7BEb72E919cf822Ed34f1', AeroRouter: '0xcF77a3Ba9A5CA399B7c97c74d54e5b1Beb874E43' } },
  arbitrum: { rpc: 'https://arb1.arbitrum.io/rpc', tokens: { WETH: ['0x82af49447d8a07e3bd95bd0d56f35241523fbab1', 18, 1995], USDC: ['0xaf88d065e77c8cc2239327c5edb3a432268e5831', 6, 1], USDT: ['0xfd086bc7cd5c481dcc9c85ebe478a1c0b69fcbb9', 6, 1], 'USDC.e': ['0xff970a61a04b1ca14834a43f5de4533ebddb5cc8', 6, 1], WBTC: ['0x2f2a2543b76a4166549f7aab2e75bef0aefc5b0f', 8, 70381] },
    routers: { UniversalRouter_v1_2: '0x5E325eDA8064b456f4781070C0738d849c824258', UniversalRouter_v2: '0xA51afAFe0263b40EdaEf0Df8781eA9aa03E381a3', SwapRouter02: '0x68b3465833fb72A70ecDF485E0e4C7bD8665Fc45', NPM_v3: '0xC36442b4a4522E871399CD717aBDD847Ab11FE88' } },
  robinhood: { rpc: 'https://rpc.mainnet.chain.robinhood.com', tokens: { WETH: ['0x0bd7d308f8e1639fab988df18a8011f41eacad73', 18, 1995], USDG: ['0x5fc5360d0400a0fd4f2af552add042d716f1d168', 6, 1] },
    routers: { retailRouter_0xbb61: '0xbb61b21f00000000000000000000000000000000' } } };
const SWEEPS = ['sweepToken(address,uint256,address)', 'sweepToken(address,uint256)', 'refundETH()', 'unwrapWETH9(uint256,address)', 'execute(bytes,bytes[],uint256)', 'execute(bytes,bytes[])', 'skim(address)'].map(s => [s, toFunctionSelector(s).slice(2)]);
const out: any = {};
for (const [n, c] of Object.entries<any>(chains)) { const cl = createPublicClient({ transport: http(c.rpc, { retryCount: 3 }) }); out[n] = {};
  for (const [rn, ra] of Object.entries<any>(c.routers)) {
    const code = await cl.getCode({ address: ra }).catch(() => undefined); if (!code || code === '0x') { out[n][rn] = 'NO_CODE'; console.log(n, rn, 'NO CODE'); continue; }
    const pub = SWEEPS.filter(([, s]) => code.includes('63' + s)).map(([n]) => n);
    let usd = 0; const bal: any = {};
    const eth = await cl.getBalance({ address: ra }); bal.ETH = +formatUnits(eth, 18); usd += bal.ETH * 1995;
    for (const [s, [t, d, p]] of Object.entries<any>(c.tokens)) { const b = await cl.readContract({ address: t, abi: E, functionName: 'balanceOf', args: [ra] }).catch(() => 0n); bal[s] = +formatUnits(b, d); usd += bal[s] * p; }
    out[n][rn] = { address: ra, publicSweepSelectors: pub, balances: bal, usd: +usd.toFixed(2) }; console.log(n, rn, ra, 'sweep-like:', pub.join('|') || 'none', '| $', usd.toFixed(2), JSON.stringify(bal)); } }
writeFileSync('routers.json', JSON.stringify(out, null, 1));
