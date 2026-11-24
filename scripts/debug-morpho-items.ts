const MORPHO_GRAPHQL_URL = 'https://blue-api.morpho.org/graphql';

const QUERY = `
  query GetLiquidatablePositions {
    marketPositions(
      where: {
        chainId_in: [8453, 42161],
        healthFactor_lte: 1.10,
        healthFactor_gte: 0.90
      }
      first: 10
      orderBy: HealthFactor
      orderDirection: Asc
    ) {
      items {
        user { address }
        healthFactor
        market {
          marketId
          chain { network }
          loanAsset { symbol decimals }
          collateralAsset { symbol decimals }
        }
        state {
          borrowAssets
          borrowAssetsUsd
          borrowShares
          collateral
          collateralUsd
        }
      }
    }
  }
`;

async function main() {
  const res = await fetch(MORPHO_GRAPHQL_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: QUERY })
  });
  const json: any = await res.json();
  console.log(JSON.stringify(json.data.marketPositions.items, null, 2));
}

main();
