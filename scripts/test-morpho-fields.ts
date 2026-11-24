const MORPHO_GRAPHQL_URL = 'https://blue-api.morpho.org/graphql';

const INTROSPECTION = `
  query {
    __type(name: "MarketPosition") {
      name
      fields {
        name
        type {
          name
          kind
          ofType { name kind }
        }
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
  console.log('MarketPosition fields:', json.data?.__type?.fields?.map((f: any) => f.name));
}

main();
