import { initRobinhoodOperatorContext } from './lib/live-config.js';
import { borrowerRegistry } from './lib/shadow-ledger.js';
import { parseAbi, formatUnits } from 'viem';

const MORPHO = '0x9D53d5E3bd5E8d4Cbfa6DB1ca238AEA02E651010';
const MORPHO_READ_ABI = parseAbi([
  'function market(bytes32 id) external view returns (uint128 totalSupplyAssets, uint128 totalSupplyShares, uint128 totalBorrowAssets, uint128 totalBorrowShares, uint128 lastUpdate, uint128 fee)',
  'function position(bytes32 id, address user) external view returns (uint256 supplyShares, uint128 borrowShares, uint128 collateral)'
]);

async function analyze() {
  const ctx = await initRobinhoodOperatorContext();
  const all = borrowerRegistry.getAll();
  const validSyms = ['NVDA', 'TSLA', 'SPY', 'COIN', 'GOOGL', 'AAPL'];
  const rh = all.filter(b => (b.chainId === 4663 || b.chainId === 49986) && validSyms.includes(b.collateralSymbol));

  console.log(`Filtered RH stock candidates: ${rh.length}`);
  const uniqueMarkets = Array.from(new Set(rh.map(b => b.marketId)));
  const marketStates = new Map<string, { assets: bigint; shares: bigint }>();

  await Promise.all(uniqueMarkets.map(async mId => {
    try {
      const m = await ctx.publicClient.readContract({
        address: MORPHO,
        abi: MORPHO_READ_ABI,
        functionName: 'market',
        args: [mId as any]
      });
      marketStates.set(mId, { assets: BigInt(m[2]), shares: BigInt(m[3]) });
    } catch {}
  }));

  const stockTargets: Array<{ symbol: string; user: string; debt: number; colTokens: number; trigger: number }> = [];

  const chunkSize = 25;
  for (let i = 0; i < rh.length; i += chunkSize) {
    const chunk = rh.slice(i, i + chunkSize);
    await Promise.all(chunk.map(async b => {
      try {
        const pos = await ctx.publicClient.readContract({
          address: MORPHO,
          abi: MORPHO_READ_ABI,
          functionName: 'position',
          args: [b.marketId as any, b.userAddress as any]
        });
        const borrowShares = BigInt(pos[1]);
        const collateral = BigInt(pos[2]);
        const m = marketStates.get(b.marketId);
        if (borrowShares > 0n && collateral > 0n && m && m.shares > 0n) {
          const debtAssets = (borrowShares * m.assets) / m.shares;
          const debt = Number(formatUnits(debtAssets, 6));
          const lltvFloat = Number(b.lltv) / 1e18;
          const colTokens = Number(formatUnits(collateral, 18));
          if (debt >= 10.0 && colTokens > 0 && lltvFloat > 0) {
            const trigger = debt / (colTokens * lltvFloat);
            stockTargets.push({
              symbol: b.collateralSymbol,
              user: b.userAddress,
              debt,
              colTokens,
              trigger
            });
          }
        }
      } catch {}
    }));
  }

  console.log(`\nActive Stock Targets with Debt >= $10.00: ${stockTargets.length}`);
  stockTargets.sort((a, b) => b.debt - a.debt);

  for (const t of stockTargets) {
    console.log(
      `${t.symbol.padEnd(6)} | Target: ${t.user.slice(0, 10)}... | Debt: $${t.debt.toFixed(2).padStart(9)} | Collateral: ${t.colTokens.toFixed(4).padStart(8)} | Invariant Trigger: $${t.trigger.toFixed(2)}`
    );
  }
}
analyze();
