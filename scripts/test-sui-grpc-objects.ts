import { SuiGrpcClient } from '@mysten/sui/grpc';

const client = new SuiGrpcClient({
  baseUrl: 'https://fullnode.mainnet.sui.io:443',
  network: 'mainnet'
});

async function main() {
  console.log('Querying Sui via gRPC...');
  const res = await client.getObject({
    objectId: '0x96859191011298474c3e9944d52237083ce2b5a7065797036543fb8be9ed0c81'
  });
  console.log('Object details:', JSON.stringify(res, null, 2));
}

main().catch(console.error);
