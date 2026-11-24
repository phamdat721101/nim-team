import { formatUnits } from 'viem';

const MORPHO_GRAPHQL_URL = 'https://blue-api.morpho.org/graphql';

interface MarketPositionItem {
  user: { address: string };
  healthFactor: number;
  market: {
    marketId: string;
    lltv: string;
    chain: { network: string; id: number };
    loanAsset: { symbol: string; decimals: number; price?: { usd: number } };
    collateralAsset?: { symbol: string; decimals: number; price?: { usd: number } };
  };
  state?: {
    borrowAssetsUsd: number;
    borrowShares: string;
    collateralUsd: number;
    collateralAssets: string;
  };
}

async function fetchMorphoPositions(chainId: number, maxHf = 1.15, minDebtUsd = 50): Promise<MarketPositionItem[]> {
  const query = `
    query GetPositions($chainId: Int!, $maxHf: Float!) {
      marketPositions(
        where: {
          chainId_in: [$chainId],
          healthFactor_lte: $maxHf,
          healthFactor_gte: 0.90
        }
        first: 100
        orderBy: BorrowShares
        orderDirection: Desc
      ) {
        items {
          user { address }
          healthFactor
          market {
            marketId
            lltv
            chain { network id }
            loanAsset { symbol decimals price { usd } }
            collateralAsset { symbol decimals price { usd } }
          }
          state {
            borrowAssetsUsd
            borrowShares
            collateralUsd
            collateralAssets
          }
        }
      }
    }
  `;

  try {
    const res = await fetch(MORPHO_GRAPHQL_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query,
        variables: { chainId, maxHf }
      })
    });
    const json: any = await res.json();
    const items: MarketPositionItem[] = json.data?.marketPositions?.items || [];
    return items.filter(p => (p.state?.borrowAssetsUsd || 0) >= minDebtUsd);
  } catch (err) {
    console.error(`Failed to fetch Morpho for chain ${chainId}:`, err);
    return [];
  }
}

async function main() {
  console.log('================================================================================');
  console.log('   DEEP MULTI-CHAIN DEFICENSUS: ALL HUNTABLE POSITIONS (BASE, ARB, RH)          ');
  console.log('   Filter: HF <= 1.15 | Debt >= $50 USD | Blue-API Live Snapshot                ');
  console.log('================================================================================\n');

  const [basePositions, arbPositions, rhPositions] = await Promise.all([
    fetchMorphoPositions(8453, 1.15, 20),
    fetchMorphoPositions(42161, 1.15, 20),
    fetchMorphoPositions(4663, 1.15, 20)
  ]);

  console.log(`Retrieved Positions:`);
  console.log(`- Base Mainnet (8453):     ${basePositions.length} positions`);
  console.log(`- Arbitrum One (42161):    ${arbPositions.length} positions`);
  console.log(`- Robinhood Chain (4663):  ${rhPositions.length} positions\n`);

  // Analyze Base
  console.log('------------------------------------------------------------------------------------------------------------------------');
  console.log('TOP HUNTABLE POSITIONS ON BASE MAINNET (8453):');
  console.log('------------------------------------------------------------------------------------------------------------------------');
  console.log('| Pair                  | Borrower           | Debt ($ USD)     | Health Factor | Buffer (bps) | Drop to Strike | Est. Bonus ($) |');
  console.log('------------------------------------------------------------------------------------------------------------------------');
  
  let baseDebtTotal = 0;
  basePositions.sort((a, b) => (a.healthFactor || 99) - (b.healthFactor || 99));

  for (const pos of basePositions.slice(0, 30)) {
    const colSym = pos.market.collateralAsset?.symbol || 'Unknown';
    const loanSym = pos.market.loanAsset.symbol;
    const pair = `${colSym}/${loanSym}`.slice(0, 21);
    const borrower = `${pos.user.address.slice(0, 6)}...${pos.user.address.slice(-4)}`;
    const debt = pos.state?.borrowAssetsUsd || 0;
    const hf = pos.healthFactor;
    const bufferBps = ((hf - 1.0) * 10000).toFixed(1);
    const dropPct = ((1.0 - 1.0 / hf) * 100).toFixed(2);
    // Lif bonus estimation: 1.0 / lltv - 1.0, capped typically at 4.5% - 12.7%
    const lltvNum = Number(BigInt(pos.market.lltv)) / 1e18;
    const bonusPct = lltvNum > 0 ? Math.min(0.127, (1.0 / lltvNum) - 1.0) : 0.05;
    const estBonus = debt * bonusPct;
    baseDebtTotal += debt;

    console.log(
      `| ${pair.padEnd(21)} | ${borrower.padEnd(18)} | $${debt.toLocaleString('en-US', { maximumFractionDigits: 0 }).padStart(14)} | ${hf.toFixed(5).padStart(13)} | ${(bufferBps + ' bps').padStart(12)} | ${(dropPct + '%').padStart(14)} | +$${estBonus.toLocaleString('en-US', { maximumFractionDigits: 0 }).padStart(12)} |`
    );
  }

  // Analyze Arbitrum
  console.log('\n------------------------------------------------------------------------------------------------------------------------');
  console.log('TOP HUNTABLE POSITIONS ON ARBITRUM ONE (42161):');
  console.log('------------------------------------------------------------------------------------------------------------------------');
  console.log('| Pair                  | Borrower           | Debt ($ USD)     | Health Factor | Buffer (bps) | Drop to Strike | Est. Bonus ($) |');
  console.log('------------------------------------------------------------------------------------------------------------------------');
  
  arbPositions.sort((a, b) => (a.healthFactor || 99) - (b.healthFactor || 99));
  for (const pos of arbPositions.slice(0, 15)) {
    const colSym = pos.market.collateralAsset?.symbol || 'Unknown';
    const loanSym = pos.market.loanAsset.symbol;
    const pair = `${colSym}/${loanSym}`.slice(0, 21);
    const borrower = `${pos.user.address.slice(0, 6)}...${pos.user.address.slice(-4)}`;
    const debt = pos.state?.borrowAssetsUsd || 0;
    const hf = pos.healthFactor;
    const bufferBps = ((hf - 1.0) * 10000).toFixed(1);
    const dropPct = ((1.0 - 1.0 / hf) * 100).toFixed(2);
    const lltvNum = Number(BigInt(pos.market.lltv)) / 1e18;
    const bonusPct = lltvNum > 0 ? Math.min(0.127, (1.0 / lltvNum) - 1.0) : 0.05;
    const estBonus = debt * bonusPct;

    console.log(
      `| ${pair.padEnd(21)} | ${borrower.padEnd(18)} | $${debt.toLocaleString('en-US', { maximumFractionDigits: 0 }).padStart(14)} | ${hf.toFixed(5).padStart(13)} | ${(bufferBps + ' bps').padStart(12)} | ${(dropPct + '%').padStart(14)} | +$${estBonus.toLocaleString('en-US', { maximumFractionDigits: 0 }).padStart(12)} |`
    );
  }

  // Analyze Robinhood
  console.log('\n------------------------------------------------------------------------------------------------------------------------');
  console.log('TOP HUNTABLE POSITIONS ON ROBINHOOD CHAIN (4663):');
  console.log('------------------------------------------------------------------------------------------------------------------------');
  console.log('| Pair                  | Borrower           | Debt ($ USD)     | Health Factor | Buffer (bps) | Drop to Strike | Est. Bonus ($) |');
  console.log('------------------------------------------------------------------------------------------------------------------------');
  
  rhPositions.sort((a, b) => (a.healthFactor || 99) - (b.healthFactor || 99));
  for (const pos of rhPositions.slice(0, 15)) {
    const colSym = pos.market.collateralAsset?.symbol || 'Unknown';
    const loanSym = pos.market.loanAsset.symbol;
    const pair = `${colSym}/${loanSym}`.slice(0, 21);
    const borrower = `${pos.user.address.slice(0, 6)}...${pos.user.address.slice(-4)}`;
    const debt = pos.state?.borrowAssetsUsd || 0;
    const hf = pos.healthFactor;
    const bufferBps = ((hf - 1.0) * 10000).toFixed(1);
    const dropPct = ((1.0 - 1.0 / hf) * 100).toFixed(2);
    const lltvNum = Number(BigInt(pos.market.lltv)) / 1e18;
    const bonusPct = lltvNum > 0 ? Math.min(0.127, (1.0 / lltvNum) - 1.0) : 0.05;
    const estBonus = debt * bonusPct;

    console.log(
      `| ${pair.padEnd(21)} | ${borrower.padEnd(18)} | $${debt.toLocaleString('en-US', { maximumFractionDigits: 0 }).padStart(14)} | ${hf.toFixed(5).padStart(13)} | ${(bufferBps + ' bps').padStart(12)} | ${(dropPct + '%').padStart(14)} | +$${estBonus.toLocaleString('en-US', { maximumFractionDigits: 0 }).padStart(12)} |`
    );
  }

  // Output JSON for downstream artifact generation
  const summary = {
    timestamp: new Date().toISOString(),
    baseCount: basePositions.length,
    arbCount: arbPositions.length,
    rhCount: rhPositions.length,
    topBase: basePositions.slice(0, 20),
    topArb: arbPositions.slice(0, 10),
    topRh: rhPositions.slice(0, 10)
  };

  const fs = await import('fs');
  fs.writeFileSync('scripts/.scan-logs/latest-census.json', JSON.stringify(summary, null, 2));
  console.log('\nSaved full census payload to scripts/.scan-logs/latest-census.json');
}

main().catch(console.error);
