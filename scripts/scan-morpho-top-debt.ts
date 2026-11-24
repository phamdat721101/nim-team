const MORPHO_GRAPHQL_URL = 'https://blue-api.morpho.org/graphql';

const QUERY = `
  query GetTopDebtAtRisk {
    marketPositions(
      where: {
        chainId_in: [8453, 42161],
        healthFactor_lte: 1.08,
        healthFactor_gte: 0.99
      }
      first: 50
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
          loanAsset { symbol decimals }
          collateralAsset { symbol decimals }
        }
        state {
          borrowAssetsUsd
          borrowShares
          collateralUsd
        }
      }
    }
  }
`;

async function main() {
  console.log('Querying Morpho Blue Global API for Top Debt At Risk (HF in [0.99, 1.08], ordered by BorrowShares DESC)...\n');
  const res = await fetch(MORPHO_GRAPHQL_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: QUERY })
  });
  const json: any = await res.json();
  const items = json.data?.marketPositions?.items || [];
  
  console.log(`Found ${items.length} top debt positions in risk zone:\n`);
  console.log('------------------------------------------------------------------------------------------------------------------------');
  console.log('| Chain    | Collateral / Loan     | Borrower           | Debt ($ USD)     | Health Factor | Margin to Liq | Bounty ($)  |');
  console.log('------------------------------------------------------------------------------------------------------------------------');
  
  let totalDebt = 0;
  let totalBounties = 0;
  
  items.filter((p: any) => (p.state?.borrowAssetsUsd || 0) >= 500).forEach((pos: any) => {
    const chain = pos.market.chain.network;
    const pair = `${(pos.market.collateralAsset?.symbol || 'Unknown').slice(0, 10)}/${pos.market.loanAsset.symbol.slice(0, 8)}`;
    const borrower = `${pos.user.address.slice(0, 6)}...${pos.user.address.slice(-4)}`;
    const debt = Number(pos.state?.borrowAssetsUsd || 0);
    const hf = Number(pos.healthFactor);
    const marginBps = ((hf - 1.0) * 10000).toFixed(1);
    const bounty = debt * 0.045;
    
    totalDebt += debt;
    totalBounties += bounty;
    
    console.log(`| ${chain.padEnd(8)} | ${pair.padEnd(21)} | ${borrower.padEnd(18)} | $${debt.toLocaleString('en-US', {maximumFractionDigits: 0}).padStart(14)} | ${hf.toFixed(5).padStart(13)} | ${(marginBps + ' bps').padStart(13)} | +$${bounty.toLocaleString('en-US', {maximumFractionDigits: 0}).padStart(9)} |`);
  });
  console.log('------------------------------------------------------------------------------------------------------------------------');
  console.log(`Total Monitored High-Debt: $${totalDebt.toLocaleString('en-US', {maximumFractionDigits: 2})}`);
  console.log(`Total Addressable Bounties: +$${totalBounties.toLocaleString('en-US', {maximumFractionDigits: 2})} USD`);
}

main();
