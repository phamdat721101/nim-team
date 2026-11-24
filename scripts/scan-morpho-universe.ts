const MORPHO_GRAPHQL_URL = 'https://blue-api.morpho.org/graphql';

const QUERY = `
  query GetLiquidatablePositions {
    marketPositions(
      where: {
        chainId_in: [8453, 42161],
        healthFactor_lte: 1.10,
        healthFactor_gte: 0.90
      }
      first: 100
      orderBy: HealthFactor
      orderDirection: Asc
    ) {
      items {
        user {
          address
        }
        healthFactor
        market {
          marketId
          lltv
          loanAsset {
            symbol
            address
            decimals
          }
          collateralAsset {
            symbol
            address
            decimals
          }
          chain {
            id
            network
          }
        }
        state {
          borrowAssetsUsd
          collateralUsd
        }
      }
    }
  }
`;

async function main() {
  console.log('Querying Morpho Blue Global API for high-debt positions (HF in [0.90, 1.10])...\n');
  try {
    const res = await fetch(MORPHO_GRAPHQL_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: QUERY })
    });
    const json: any = await res.json();
    if (!json.data || !json.data.marketPositions) {
      console.log('Response Error:', JSON.stringify(json, null, 2));
      return;
    }
    const items = json.data.marketPositions.items;
    console.log(`Total Positions Found (HF <= 1.10): ${items.length}\n`);
    
    // Filter by debt >= $1,000 to focus on profitable liquidation size
    const highDebt = items.filter((p: any) => (p.state?.borrowAssetsUsd || 0) >= 1000);
    console.log(`High-Debt Positions (Debt >= $1,000): ${highDebt.length}`);
    
    let totalDebt = 0;
    let totalBounties = 0;
    
    console.log('Top Positions Ranked by Health Factor:');
    console.log('---------------------------------------------------------------------------------------------------------------------');
    console.log('| Chain    | Collateral / Loan   | Borrower           | Debt ($ USD)   | Health Factor | Spread to Liq | Est. Bounty |');
    console.log('---------------------------------------------------------------------------------------------------------------------');
    
    highDebt.forEach((pos: any) => {
      const chain = pos.market.chain.network;
      const pair = `${pos.market.collateralAsset?.symbol || 'Unknown'}/${pos.market.loanAsset.symbol}`;
      const borrower = `${pos.user.address.slice(0, 6)}...${pos.user.address.slice(-4)}`;
      const debt = Number(pos.state?.borrowAssetsUsd || 0);
      const hf = Number(pos.healthFactor);
      const spreadBps = ((hf - 1.0) * 10000).toFixed(1);
      const bounty = debt * 0.045; // ~4.5% liquidation incentive
      
      totalDebt += debt;
      totalBounties += bounty;
      
      console.log(`| ${chain.padEnd(8)} | ${pair.padEnd(19)} | ${borrower.padEnd(18)} | $${debt.toLocaleString('en-US', {maximumFractionDigits: 0}).padStart(12)} | ${hf.toFixed(5).padStart(13)} | ${(spreadBps + ' bps').padStart(13)} | +$${bounty.toLocaleString('en-US', {maximumFractionDigits: 0}).padStart(9)} |`);
    });
    console.log('---------------------------------------------------------------------------------------------------------------------');
    console.log(`Universe Monitored Debt: $${totalDebt.toLocaleString('en-US', {maximumFractionDigits: 2})}`);
    console.log(`Total Addressable Bounties: +$${totalBounties.toLocaleString('en-US', {maximumFractionDigits: 2})} USD`);
  } catch (err: any) {
    console.error('Fetch Error:', err.message);
  }
}

main();
