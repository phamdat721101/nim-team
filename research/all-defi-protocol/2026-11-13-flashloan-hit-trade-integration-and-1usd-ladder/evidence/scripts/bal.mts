import { createPublicClient, http, parseAbi, formatUnits } from 'viem';
const A = parseAbi(['function balanceOf(address) view returns (uint256)']);
const OP = '0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a';
const chains: any = {
  robinhood: { rpc: 'https://rpc.mainnet.chain.robinhood.com', tokens: { USDG: ['0x5fc5360d0400a0fd4f2af552add042d716f1d168', 6], WETH: ['0x0bd7d308f8e1639fab988df18a8011f41eacad73', 18] },
    holders: { operator: OP, portable: '0xba1bb00447cd75b941b14aecd09e37f9ab461e38', multiVenue: '0xa27873424e74037d93dcf05d3a40556d07c2cfa8', nativeV4: '0xc3e836ff1b18dd11048ac5ada9d43a5f5c16b73e' } },
  base: { rpc: 'https://mainnet.base.org', tokens: { USDC: ['0x833589fcd6edb6e08f4c7c32d4f71b54bda02913', 6], WETH: ['0x4200000000000000000000000000000000000006', 18] },
    holders: { operator: OP, portable: '0x0cd3a077aec94f51d32e8d55120cf90d5db7841c', nativeV4: '0xfeba729feb4b090f56b8ec8f9ca7f8478eb58157' } },
  arbitrum: { rpc: 'https://arb1.arbitrum.io/rpc', tokens: { USDC: ['0xaf88d065e77c8cc2239327c5edb3a432268e5831', 6], WETH: ['0x82af49447d8a07e3bd95bd0d56f35241523fbab1', 18], USDT: ['0xfd086bc7cd5c481dcc9c85ebe478a1c0b69fcbb9', 6] }, holders: { operator: OP } } };
for (const [n, c] of Object.entries<any>(chains)) { const cl = createPublicClient({ transport: http(c.rpc) });
  for (const [h, a] of Object.entries<any>(c.holders)) { const parts: string[] = [];
    for (const [s, [t, d]] of Object.entries<any>(c.tokens)) { const b = await cl.readContract({ address: t, abi: A, functionName: 'balanceOf', args: [a] }).catch(() => null); parts.push(`${s}=${b === null ? 'err' : formatUnits(b, d)}`); }
    console.log(n, h, parts.join(' ')); } }
