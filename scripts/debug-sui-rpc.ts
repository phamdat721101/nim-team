const RPC_URL = 'https://fullnode.mainnet.sui.io:443';

async function main() {
  const res = await fetch(RPC_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: 1,
      method: 'sui_getObject',
      params: [
        '0x96859191011298474c3e9944d52237083ce2b5a7065797036543fb8be9ed0c81',
        { showType: true, showContent: true }
      ]
    })
  });
  const json = await res.json();
  console.log(JSON.stringify(json, null, 2));
}

main().catch(console.error);
