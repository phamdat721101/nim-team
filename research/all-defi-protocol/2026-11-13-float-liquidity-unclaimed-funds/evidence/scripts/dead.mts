import { createPublicClient, http, parseAbi, formatUnits, toFunctionSelector } from 'viem';
const E = parseAbi(['function balanceOf(address) view returns (uint256)']);
const sets: any = {
  base: ['https://base-rpc.publicnode.com', { USDC: ['0x833589fcd6edb6e08f4c7c32d4f71b54bda02913', 6, 1], WETH: ['0x4200000000000000000000000000000000000006', 18, 1995], cbBTC: ['0xcbb7c0000ab88b473b1f5afd9ef808440eed33bf', 8, 70381] }],
  arbitrum: ['https://arb1.arbitrum.io/rpc', { USDC: ['0xaf88d065e77c8cc2239327c5edb3a432268e5831', 6, 1], USDT: ['0xfd086bc7cd5c481dcc9c85ebe478a1c0b69fcbb9', 6, 1], WETH: ['0x82af49447d8a07e3bd95bd0d56f35241523fbab1', 18, 1995], ARB: ['0x912ce59144191c1204e64559fe8253a0e49e6548', 18, 0.3] }],
  robinhood: ['https://rpc.mainnet.chain.robinhood.com', { USDG: ['0x5fc5360d0400a0fd4f2af552add042d716f1d168', 6, 1], WETH: ['0x0bd7d308f8e1639fab988df18a8011f41eacad73', 18, 1995] }],
};
const rescue = ['rescueERC20(address,address,uint256)', 'rescueTokens(address,address,uint256)', 'recoverERC20(address,uint256)', 'withdrawToken(address,address,uint256)'].map(s => [s, toFunctionSelector(s).slice(2)]);
for (const [n, [rpc, toks]] of Object.entries<any>(sets)) {
  const c = createPublicClient({ transport: http(rpc) });
  const syms = Object.entries<any>(toks);
  for (const [s, [a]] of syms) {
    const code = (await c.getCode({ address: a })) ?? '0x';
    const parts: string[] = []; let usd = 0;
    for (const [s2, [a2, d2, p2]] of syms) {
      const b = await c.readContract({ address: a2, abi: E, functionName: 'balanceOf', args: [a] }).catch(() => 0n);
      usd += Number(formatUnits(b, d2)) * p2;
      if (b > 0n) parts.push(s2 + '=' + formatUnits(b, d2));
    }
    const eth = Number(formatUnits(await c.getBalance({ address: a }), 18)); usd += eth * 1995;
    const rs = rescue.filter(([, x]) => code.includes('63' + x)).map(([y]) => y).join(',') || 'none visible';
    console.log(n, 'held by ' + s + ' contract:', parts.join(' ') || '-', eth ? 'ETH=' + eth : '', '~$' + usd.toFixed(0), '| rescue fn visible:', rs);
  }
}
