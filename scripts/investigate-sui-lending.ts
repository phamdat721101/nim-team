const RPC_URL = 'https://fullnode.mainnet.sui.io:443';

const PROTOCOLS = {
  SCALLOP: {
    packageId: '0xefe8b36d5b2e43728cc323298626b83177803521d195cfb11e15b910e892fddf',
    marketObject: '0xa757975255146dc9686aa823b783871c3f8081fa2906a81509673f52337b1311',
    description: 'Scallop Protocol (Money Market, 0% Flashloans, >$150M Liquidity)'
  },
  NAVI: {
    packageId: '0x8344602a39e70775d7149a405903b9b008d51b32943e8bb5ea0c86ffb00e5720',
    storageObject: '0xbb4e2f4b6205c2e2a2db47aeb4f830796ec7c005f88537ee775986639bc442fe',
    description: 'NAVI Protocol (Largest Sui Money Market, >$400M TVL, 5-8% Liq Bonus)'
  },
  SUILEND: {
    packageId: '0xf95b06141ed4a174f239417323bde35b057907b18cbd6182ecf95dd60d5607b8',
    lendingMarket: '0x84030d25f53bcf8565a6e26e2e2858b444fb5f4625b04d1b82759e61c778ab58',
    description: 'Suilend (Save/Solend on Sui, >$200M TVL, Flash Borrow Support)'
  },
  DEEPBOOK_V3: {
    packageId: '0x337f4f4f6567fcd778d5454f27c16c70e2f274cc6377ea6249ddf491482ef497',
    suiUsdcPool: '0xe05dafb5133bcffb8d59f4e12465dc0e9faeaa05e3e342a08fe135800e3e4407',
    description: 'DeepBook v3 (Native CLOB by Mysten Labs, 0% Hot-Potato Flashloans)'
  },
  CETUS_CLMM: {
    packageId: '0x1eabed72c53feb3805120a081dc15963c204dc8d091542592abaf7a35689b2fb',
    globalConfig: '0xdaa4629e476e3a9d1fd31543d9d8fa829790b8b3992047968e288de9d0ff958e',
    description: 'Cetus CLMM (Leading Concentrated Liquidity DEX, Flash Swap Support)'
  },
  AFTERMATH: {
    packageId: '0xefe8b36d5b2e43728cc323298626b83177803521d195cfb11e15b910e892fddf', // router
    description: 'Aftermath Finance (Smart Order Router, afSUI LST, Multi-Asset AMM)'
  }
};

async function suiRpc(method: string, params: any[]) {
  const res = await fetch(RPC_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: 1,
      method,
      params
    })
  });
  return await res.json();
}

async function main() {
  console.log('Investigating Sui Lending & Flash Protocols on Mainnet via JSON-RPC...\n');

  for (const [name, proto] of Object.entries(PROTOCOLS)) {
    try {
      const resp = await suiRpc('sui_getObject', [
        proto.packageId,
        { showType: true, showOwner: true }
      ]);
      const status = resp.result?.data ? 'ACTIVE ON MAINNET' : 'NOT FOUND';
      console.log(`[${name.padEnd(12)}] Status: ${status}`);
      console.log(`  - Package:     ${proto.packageId}`);
      console.log(`  - Description: ${proto.description}\n`);
    } catch (e: any) {
      console.log(`[${name.padEnd(12)}] Error: ${e.message}`);
    }
  }
}

main().catch(console.error);
