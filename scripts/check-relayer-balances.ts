import { createPublicClient, http, parseAbi, formatUnits } from 'viem';
import { base, arbitrum } from 'viem/chains';

const ERC20 = parseAbi(['function balanceOf(address) view returns (uint256)']);
const baseClient = createPublicClient({ chain: base, transport: http('https://base-rpc.publicnode.com') });
const arbClient = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });

const USDC_BASE = '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913' as const;
const USDC_ARB = '0xaf88d065e77c8cC2239327C5EDb3A432268e5831' as const;
const WETH_BASE = '0x4200000000000000000000000000000000000006' as const;
const WETH_ARB = '0x82aF49447D8a07e3bd95BD0d56f35241523fBab1' as const;

async function check() {
  const relayers = [
    '0xfd03abcadaf3f930fa4e37eb2f6ea3a44a41b7f0', // Top contract
    '0x998d7c178a1f9607b47ea3a8e22426451b3ce707', // Top contract 2
    '0x000000000004598d17aad017bf0734a364c5588b', // Top contract 3
    '0x394311a6aaa0d8e3411d8b62de4578d41322d1bd', // Top EOA 1
    '0x07ae8551be970cb1cca11dd7a11f47ae82e70e67', // Top EOA 2
    '0xcad97616f91872c02ba3553db315db4015cbe850'  // EOA driving fd03ab
  ];

  console.log('================================================================================');
  console.log('   ACROSS RELAYER WORKING CAPITAL INVENTORY BALANCES                            ');
  console.log('================================================================================\n');

  for (const r of relayers) {
    const [bUsdc, aUsdc, bWeth, aWeth, bEth, aEth] = await Promise.all([
      baseClient.readContract({ address: USDC_BASE, abi: ERC20, functionName: 'balanceOf', args: [r as any] }).catch(() => 0n),
      arbClient.readContract({ address: USDC_ARB, abi: ERC20, functionName: 'balanceOf', args: [r as any] }).catch(() => 0n),
      baseClient.readContract({ address: WETH_BASE, abi: ERC20, functionName: 'balanceOf', args: [r as any] }).catch(() => 0n),
      arbClient.readContract({ address: WETH_ARB, abi: ERC20, functionName: 'balanceOf', args: [r as any] }).catch(() => 0n),
      baseClient.getBalance({ address: r as any }).catch(() => 0n),
      arbClient.getBalance({ address: r as any }).catch(() => 0n)
    ]);

    console.log(`Relayer: ${r}`);
    console.log(`  Base: USDC = $${Number(formatUnits(bUsdc, 6)).toLocaleString()} | WETH = ${formatUnits(bWeth, 18)} | ETH = ${formatUnits(bEth, 18)}`);
    console.log(`  Arb:  USDC = $${Number(formatUnits(aUsdc, 6)).toLocaleString()} | WETH = ${formatUnits(aWeth, 18)} | ETH = ${formatUnits(aEth, 18)}`);
  }
}

check().catch(console.error);
