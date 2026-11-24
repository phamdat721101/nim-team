import { createPublicClient, http, formatUnits } from 'viem';
import { base, arbitrum } from 'viem/chains';

async function main() {
  const query = `{
    marketPositions(
      first: 100,
      where: {
        chainId_in: [8453, 42161],
        healthFactor_gte: 0.9990,
        healthFactor_lte: 1.0200,
        borrowShares_gte: "1000000"
      },
      orderBy: HealthFactor,
      orderDirection: Asc
    ) {
      items {
        healthFactor
        user { address }
        market {
          lltv
          oracle { address }
          irmAddress
          collateralAsset { symbol address decimals }
          loanAsset { symbol address decimals }
          morphoBlue { chain { id } }
        }
        state {
          borrowAssetsUsd
          collateralUsd
        }
      }
    }
  }`;

  const res = await fetch('https://blue-api.morpho.org/graphql', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query })
  });

  const json = await res.json();
  if (json.errors) {
    console.error('GraphQL Errors:', JSON.stringify(json.errors, null, 2));
  }
  const allItems = json.data?.marketPositions?.items || [];
  const items = allItems.filter((it: any) => Number(it.state?.borrowAssetsUsd || 0) >= 1000);
  console.log(`Received ${allItems.length} total items, ${items.length} substantial (debt >= $1,000 USD)`);

  console.log('================================================================================');
  console.log('       LIVE TOP 10 NEAR-THRESHOLD MORPHO BLUE BORROWERS (BASE & ARB)           ');
  console.log('================================================================================');

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const chainId = item.market.morphoBlue.chain.id;
    const chainName = chainId === 8453 ? 'Base (8453)' : 'Arbitrum (42161)';
    const debtUsd = Number(item.state?.borrowAssetsUsd || 0);
    const collatUsd = Number(item.state?.collateralUsd || 0);
    const hf = Number(item.healthFactor);
    const bufferBps = (hf - 1.0) * 10000;
    const lltv = Number(item.market.lltv) / 1e18;
    const lif = Math.min(1.15, 1 / (0.3 * lltv + 0.7));
    const bonusPct = (lif - 1.0) * 100;
    const bountyUsd = debtUsd * (lif - 1.0);

    console.log(`\n#${i + 1} Borrower: ${item.user.address}`);
    console.log(`   Chain:      ${chainName}`);
    console.log(`   Pair:       ${item.market.collateralAsset.symbol} / ${item.market.loanAsset.symbol}`);
    console.log(`   Health:     ${hf.toFixed(6)} (${bufferBps.toFixed(2)} bps buffer)`);
    console.log(`   Debt:       $${debtUsd.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD`);
    console.log(`   Collateral: $${collatUsd.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD`);
    console.log(`   LLTV:       ${(lltv * 100).toFixed(1)}% | Bonus: ${bonusPct.toFixed(2)}% | Bounty: +$${bountyUsd.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD`);
    console.log(`   Collat Addr:${item.market.collateralAsset.address}`);
    console.log(`   Loan Addr:  ${item.market.loanAsset.address}`);
    console.log(`   Oracle:     ${item.market.oracle.address}`);
  }
}

main().catch(console.error);
