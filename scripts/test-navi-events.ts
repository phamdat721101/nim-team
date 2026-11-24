async function suiRpc(method: string, params: any[]) {
  const res = await fetch('https://fullnode.mainnet.sui.io:443', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params })
  });
  return await res.json();
}

async function main() {
  console.log('Querying NAVI Protocol Borrow Events on Sui Mainnet via JSON-RPC...');

  try {
    const packages = [
      '0x512f28261c1a293f49416d8885b8d5d32bde6dd68a99a0be36fe42b248e6833a',
      '0x8344602a39e70775d7149a405903b9b008d51b32943e8bb5ea0c86ffb00e5720'
    ];
    for (const pkg of packages) {
      for (const mod of ['lending', 'incentive_v2', 'incentive_v3', 'storage']) {
        const resp = await suiRpc('suix_queryEvents', [
          { MoveModule: { package: pkg, module: mod } },
          null,
          5,
          true
        ]);
        const events = resp.result?.data || [];
        if (events.length > 0) {
          console.log(`[FOUND ${events.length} EVENTS] in ${pkg.slice(0, 8)}...::${mod}:`);
          for (const e of events) {
            console.log(`  - Type: ${e.type} | Sender: ${e.sender}`);
          }
        }
      }
    }
  } catch (err: any) {
    console.error('Error querying lending module events:', err.message);
  }
}

main().catch(console.error);
