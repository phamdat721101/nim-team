import { initRobinhoodOperatorContext } from './lib/live-config.js';
import { formatUnits, parseAbi } from 'viem';
import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function checkStockTriggers() {
  const rhCtx = await initRobinhoodOperatorContext();
  const regPath = path.resolve(__dirname, 'logs/borrower-registry.json');
  const items = JSON.parse(fs.readFileSync(regPath, 'utf8'));

  const validSyms = ['NVDA', 'TSLA', 'SPY', 'COIN', 'GOOGL', 'AAPL'];
  const candidates = items.filter((item: any) => 
    (item.chainId === 4663 || item.chainId === 49986) && validSyms.includes(item.collateralSymbol)
  );

  console.log(`Found ${candidates.length} stock candidates on Robinhood Chain.`);

  const MORPHO = '0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb' as `0x${string}`;
  const ABI = parseAbi([
    'function market(bytes32) view returns (uint128 totalSupplyAssets, uint128 totalSupplyShares, uint128 totalBorrowAssets, uint128 totalBorrowShares, uint128 lastUpdate, uint128 fee)',
    'function position(bytes32, address) view returns (uint256 supplyShares, uint128 borrowShares, uint128 collateral)'
  ]);

  const uniqueMarkets = Array.from(new Set(candidates.map((c: any) => c.marketId))) as `0x${string}`[];
  const marketStates = new Map<string, { assets: bigint; shares: bigint }>();

  for (const mId of uniqueMarkets) {
    try {
      const m = await rhCtx.publicClient.readContract({
        address: MORPHO,
        abi: ABI,
        functionName: 'market',
        args: [mId]
      });
      marketStates.set(mId, { assets: m[2], shares: m[3] });
    } catch (e: any) {
      console.log('Error reading market:', mId, e.message);
    }
  }

  const liveStockTargets: any[] = [];
  for (const b of candidates.slice(0, 30)) {
    try {
      const pos = await rhCtx.publicClient.readContract({
        address: MORPHO,
        abi: ABI,
        functionName: 'position',
        args: [b.marketId, b.userAddress]
      });
      const borrowShares = BigInt(pos[1]);
      const collateral = BigInt(pos[2]);
      const m = marketStates.get(b.marketId);

      if (borrowShares > 0n && collateral > 0n && m && m.shares > 0n) {
        const debtAssets = (borrowShares * m.assets) / m.shares;
        const debt = Number(formatUnits(debtAssets, 6));
        const lltvFloat = Number(b.lltv || 0) / 1e18;
        const colTokens = Number(formatUnits(collateral, 18));
        const triggerPriceUsd = colTokens > 0 && lltvFloat > 0 ? debt / (colTokens * lltvFloat) : 0;
        liveStockTargets.push({
          user: b.userAddress,
          symbol: b.collateralSymbol,
          debt,
          colTokens,
          triggerPriceUsd
        });
      }
    } catch {}
  }

  console.log(`\nSample of Stock Targets Trigger Prices:`);
  for (const t of liveStockTargets.slice(0, 10)) {
    console.log(`- ${t.symbol} Position (${t.user.slice(0, 10)}...): Debt: $${t.debt.toFixed(2)} | Collateral: ${t.colTokens.toFixed(4)} ${t.symbol} | Trigger Price: $${t.triggerPriceUsd.toFixed(2)}`);
  }
}

checkStockTriggers().catch(console.error);
