const GRAPHQL_URL = 'https://sui-mainnet.mystenlabs.com/graphql';

const QUERY = `
  query {
    chainIdentifier
    checkpoint {
      sequenceNumber
      timestamp
    }
    object(address: "0x96859191011298474c3e9944d52237083ce2b5a7065797036543fb8be9ed0c81") {
      asMovePackage {
        modules(first: 5) {
          nodes {
            name
          }
        }
      }
    }
  }
`;

async function main() {
  const res = await fetch(GRAPHQL_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: QUERY })
  });
  const json = await res.json();
  console.log(JSON.stringify(json, null, 2));
}

main().catch(console.error);
