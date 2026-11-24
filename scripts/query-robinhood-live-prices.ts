import { createPublicClient, http, parseAbi, formatUnits } from 'viem';
import { ROBINHOOD_CONFIG, ROBINHOOD_TOKENS } from './lib/robinhood-scanner.js';

const client = createPublicClient({
  transport: http(ROBINHOOD_CONFIG.rpcUrl)
});

const ERC20_ABI = parseAbi([
  'function balanceOf(address) view returns (uint256)',
  'function decimals() view returns (uint8)',
  'function symbol() view returns (string)'
]);

async function main() {
  const block = await client.getBlockNumber();
  console.log(`Robinhood Chain (ID: 4663) | Block #${block}`);

  // USDG in Morpho Blue
  const usdgInMorpho = await client.readContract({
    address: ROBINHOOD_CONFIG.usdg,
    abi: ERC20_ABI,
    functionName: 'balanceOf',
    args: [ROBINHOOD_CONFIG.morphoBlue]
  });
  const flashFacility = Number(formatUnits(usdgInMorpho, 6)); // USDG has 6 decimals or 18? Let's check decimals
  const usdgDecimals = await client.readContract({
    address: ROBINHOOD_CONFIG.usdg,
    abi: ERC20_ABI,
    functionName: 'decimals'
  });
  const flashUsd = Number(formatUnits(usdgInMorpho, usdgDecimals));
  console.log(`USDG Decimals: ${usdgDecimals} | Flash Facility Available: $${flashUsd.toLocaleString()} USDG (0% Fee)\n`);

  // Check PoolManager balances
  const poolManager = ROBINHOOD_CONFIG.v4PoolManager;
  const usdgInPoolManager = await client.readContract({
    address: ROBINHOOD_CONFIG.usdg,
    abi: ERC20_ABI,
    functionName: 'balanceOf',
    args: [poolManager]
  });
  console.log(`PoolManager USDG Total Balance: $${Number(formatUnits(usdgInPoolManager, usdgDecimals)).toLocaleString()} USDG\n`);

  console.log('Token Reserves in PoolManager:');
  console.log('--------------------------------------------------------------------------------------');
  console.log('| Token   | Decimals | Address                                    | Reserve in PM    |');
  console.log('--------------------------------------------------------------------------------------');
  for (const [sym, addr] of Object.entries(ROBINHOOD_TOKENS)) {
    if (sym === 'USDG') continue;
    try {
      const [bal, dec] = await Promise.all([
        client.readContract({ address: addr, abi: ERC20_ABI, functionName: 'balanceOf', args: [poolManager] }),
        client.readContract({ address: addr, abi: ERC20_ABI, functionName: 'decimals' })
      ]);
      const tokenBal = Number(formatUnits(bal, dec));
      console.log(`| ${sym.padEnd(7)} | ${dec.toString().padStart(8)} | ${addr.padEnd(42)} | ${tokenBal.toLocaleString('en-US', {maximumFractionDigits: 2}).padStart(16)} |`);
    } catch (e: any) {
      console.log(`| ${sym.padEnd(7)} | Error: ${e.message}`);
    }
  }
  console.log('--------------------------------------------------------------------------------------');
}

main().catch(console.error);
