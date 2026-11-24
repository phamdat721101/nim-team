const MORPHO_GRAPHQL_URL = 'https://blue-api.morpho.org/graphql';

const QUERY = `
  query {
    marketPositions(first: 5, where: { chainId_in: [8453] }) {
      items {
        user { address }
        market {
          id
          lltv
          loanAsset { symbol address decimals }
          collateralAsset { symbol address decimals }
        }
        healthFactor
        borrowShares
        collateral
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
  const json = await res.json();
  console.log(JSON.stringify(json, null, 2));
}

main();
