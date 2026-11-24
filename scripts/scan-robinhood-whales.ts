import { createPublicClient, http, parseAbiItem, decodeEventLog, formatUnits } from 'viem';
import { ROBINHOOD_CONFIG } from './lib/robinhood-scanner.js';
import { initRobinhoodOperatorContext } from './lib/live-config.js';

const MORPHO_ABI = [
  parseAbiItem('event Borrow(bytes32 indexed id, address caller, address onBehalf, address receiver, uint256 assets, uint256 shares)'),
  parseAbiItem('event SupplyCollateral(bytes32 indexed id, address caller, address onBehalf, uint256 assets)'),
  parseAbiItem('function position(bytes32 id, address user) view returns (uint256 supplyShares, uint128 borrowShares, uint128 collateral)'),
  parseAbiItem('function market(bytes32 id) view returns (uint128 totalSupplyAssets, uint128 totalSupplyShares, uint128 totalBorrowAssets, uint128 totalBorrowShares, uint128 lastUpdate, uint128 fee)')
];

async function main() {
  const rhCtx = await initRobinhoodOperatorContext();
  const client = rhCtx.publicClient;

  const marketId = '0xc845da65a020ddca5f132efa8fea79676d8edfdea504226a4c01e7a9e34cddd6';
  const blockNum = await client.getBlockNumber();

  console.log(`Scanning for USDe/USDG borrowers in Market ${marketId}...`);
  // Scan chunks of 100k blocks
  const borrowers = new Set<`0x${string}`>();

  for (let b = blockNum; b > blockNum - 300000n; b -= 100000n) {
    try {
      const logs = await client.getLogs({
        address: ROBINHOOD_CONFIG.morphoBlue,
        fromBlock: b - 100000n,
        toBlock: b
      });
      for (const log of logs) {
        if (log.topics[1]?.toLowerCase() === marketId.toLowerCase()) {
          try {
            const d = decodeEventLog({ abi: MORPHO_ABI, data: log.data, topics: log.topics });
            if ('onBehalf' in d.args) {
              borrowers.add((d.args as any).onBehalf.toLowerCase());
            }
          } catch (err: any) {
            console.log('Decode error:', err.message);
          }
        }
      }
    } catch (e: any) {
      console.log('Chunk error:', e.message);
    }
  }

  console.log(`Discovered ${borrowers.size} unique user addresses for Market ${marketId}`);

  // Query live market state
  const mState = await client.readContract({
    address: ROBINHOOD_CONFIG.morphoBlue,
    abi: MORPHO_ABI,
    functionName: 'market',
    args: [marketId]
  });

  const totalBorrowAssets = Number(mState[2]);
  const totalBorrowShares = Number(mState[3]);

  // Inspect each borrower
  for (const user of borrowers) {
    try {
      const pos = await client.readContract({
        address: ROBINHOOD_CONFIG.morphoBlue,
        abi: MORPHO_ABI,
        functionName: 'position',
        args: [marketId, user]
      });

      const borrowShares = Number(pos[1]);
      const collateral = Number(formatUnits(pos[2], 18));
      const borrowedUsdg = totalBorrowShares > 0 ? (borrowShares * totalBorrowAssets) / (totalBorrowShares * 1e6) : 0;

      if (borrowedUsdg > 1000) {
        // HF = (collateral * 1.0 * 0.915) / borrowedUsdg
        const hf = (collateral * 0.915) / borrowedUsdg;
        const marginPct = (hf - 1.0) * 100;
        const liquidationBonusUsd = borrowedUsdg * 0.045; // 4.5% LIF on Morpho

        console.log(`\nWhale Borrower: ${user}`);
        console.log(`  Debt:        $${borrowedUsdg.toLocaleString(undefined, { maximumFractionDigits: 2 })} USDG`);
        console.log(`  Collateral:  ${collateral.toLocaleString(undefined, { maximumFractionDigits: 2 })} USDe`);
        console.log(`  HealthFactor:${hf.toFixed(5)} (Margin: ${marginPct.toFixed(2)}%)`);
        console.log(`  Liq Bonus:   +$${liquidationBonusUsd.toLocaleString(undefined, { maximumFractionDigits: 2 })} USD`);
      }
    } catch {}
  }
}

main().catch(console.error);
