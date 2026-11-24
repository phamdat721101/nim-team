import { SuiGrpcClient } from '@mysten/sui/grpc';

const client = new SuiGrpcClient({
  baseUrl: 'https://fullnode.mainnet.sui.io:443',
  network: 'mainnet'
});

const PROTOCOLS = [
  { name: 'DEEPBOOK_V3_PACKAGE', id: '0x337f4f4f6567fcd778d5454f27c16c70e2f274cc6377ea6249ddf491482ef497' },
  { name: 'DEEPBOOK_SUI_USDC_POOL', id: '0xe05dafb5133bcffb8d59f4e12465dc0e9faeaa05e3e342a08fe135800e3e4407' },
  { name: 'PROFIT_GUARD_PACKAGE', id: '0x96859191011298474c3e9944d52237083ce2b5a7065797036543fb8be9ed0c81' },
  { name: 'SCALLOP_PROTOCOL_PKG', id: '0xefe8b36d5b2e43728cc323298626b83177803521d195cfb11e15b910e892fddf' },
  { name: 'CETUS_CLMM_PKG', id: '0x1eabed72c53feb3805120a081dc15963c204dc8d091542592abaf7a35689b2fb' }
];

async function main() {
  console.log('Verifying Sui Protocol Registry via native gRPC:\n');
  for (const p of PROTOCOLS) {
    try {
      const res = await client.getObject({ objectId: p.id });
      if (res.object) {
        console.log(`[${p.name.padEnd(24)}] Active! Type: ${res.object.type || 'Object'} | Digest: ${res.object.digest?.slice(0, 12)}...`);
      } else {
        console.log(`[${p.name.padEnd(24)}] Not found`);
      }
    } catch (e: any) {
      console.log(`[${p.name.padEnd(24)}] Error: ${e.message}`);
    }
  }
}

main().catch(console.error);
