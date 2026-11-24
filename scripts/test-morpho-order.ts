const MORPHO_GRAPHQL_URL = 'https://blue-api.morpho.org/graphql';

const INTROSPECTION = `
  query {
    __type(name: "MarketPositionOrderBy") {
      name
      enumValues {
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
  console.log('MarketPositionOrderBy enum values:', json.data?.__type?.enumValues?.map((e: any) => e.name));
}

main();
