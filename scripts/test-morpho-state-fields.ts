const MORPHO_GRAPHQL_URL = 'https://blue-api.morpho.org/graphql';

const INTROSPECTION = `
  query {
    marketPositionState: __type(name: "MarketPositionState") {
      name
      fields {
        name
      }
    }
    market: __type(name: "Market") {
      name
      fields {
        name
      }
    }
    marketPositionFilters: __type(name: "MarketPositionFilters") {
      name
      inputFields {
        name
      }
    }
  }
`;

async function main() {
  const res = await fetch(MORPHO_GRAPHQL_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: INTROSPECTION })
  });
  const json = await res.json();
  console.log('MarketPositionState fields:', json.data?.marketPositionState?.fields?.map((f: any) => f.name));
  console.log('Market fields:', json.data?.market?.fields?.map((f: any) => f.name));
  console.log('MarketPositionFilters inputs:', json.data?.marketPositionFilters?.inputFields?.map((f: any) => f.name));
}

main();
