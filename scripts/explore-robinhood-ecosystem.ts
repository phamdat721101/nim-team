import { createPublicClient, http, parseAbi, formatUnits } from 'viem';
import { ROBINHOOD_CONFIG, ROBINHOOD_TOKENS } from './lib/robinhood-scanner.js';
import { initRobinhoodOperatorContext } from './lib/live-config.js';

async function main() {
  console.log('================================================================================');
  console.log('       ROBINHOOD CHAIN ECOSYSTEM & PROFIT EXTRACTION PROTOCOL AUDIT             ');
  console.log('================================================================================\n');

  const rhCtx = await initRobinhoodOperatorContext();
  const client = rhCtx.publicClient;

  const blockNumber = await client.getBlockNumber();
  console.log(`Current Block Number: ${blockNumber}`);

  // 1. Audit Morpho Blue USDG Balance & Status
  const ERC20_ABI = parseAbi([
    'function balanceOf(address) view returns (uint256)',
    'function decimals() view returns (uint8)',
    'function symbol() view returns (string)'
  ]);

  const usdgBal = await client.readContract({
    address: ROBINHOOD_CONFIG.usdg,
    abi: ERC20_ABI,
    functionName: 'balanceOf',
    args: [ROBINHOOD_CONFIG.morphoBlue]
  });
  console.log(`Morpho Blue USDG Flash Reserves: $${(Number(formatUnits(usdgBal, 6))).toLocaleString()} USDG (0% Flash Fee)`);

  // 2. Audit Uniswap v4 Singleton Pools
  console.log('\n--- Uniswap v4 PoolManager Reserves ---');
  for (const [sym, addr] of Object.entries(ROBINHOOD_TOKENS)) {
    try {
      const bal = await client.readContract({
        address: addr,
        abi: ERC20_ABI,
        functionName: 'balanceOf',
        args: [ROBINHOOD_CONFIG.v4PoolManager]
      });
      const dec = await client.readContract({
        address: addr,
        abi: ERC20_ABI,
        functionName: 'decimals'
      });
      console.log(`  - ${sym.padEnd(8)} (${addr}): ${Number(formatUnits(bal, dec)).toLocaleString()}`);
    } catch (e: any) {
      console.log(`  - ${sym.padEnd(8)}: read error ${e.message}`);
    }
  }

  // 3. Inspect recent blocks to identify active protocols
  console.log('\n--- Scanning Recent 10 Blocks for Ecosystem Protocols ---');
  const calledTargets = new Map<string, number>();

  for (let b = blockNumber; b > blockNumber - 10n; b--) {
    try {
      const block = await client.getBlock({ blockNumber: b, includeTransactions: true });
      for (const tx of block.transactions) {
        if (typeof tx !== 'string' && tx.to) {
          const target = tx.to.toLowerCase();
          calledTargets.set(target, (calledTargets.get(target) || 0) + 1);
        }
      }
    } catch {}
  }

  console.log(`Discovered ${calledTargets.size} active contract targets in recent 10 blocks:`);
  for (const [target, count] of calledTargets.entries()) {
    console.log(`  - ${target}: ${count} txs`);
  }
}

main().catch(console.error);
