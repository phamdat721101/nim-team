import { createPublicClient, http, getAddress } from 'viem';
import { arbitrum } from 'viem/chains';

const client = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });
const AAVE_DATA_PROVIDER = '0x69FA688f1Dc47d4B5d8029D5a35FB7a548310654' as const;

async function run() {
  const user = getAddress('0x9F74dDC00bE5435D234842040bA1a6F63ae82442');
  const reserves = await client.readContract({
    address: AAVE_DATA_PROVIDER,
    abi: [{
      type: 'function',
      name: 'getAllReservesTokens',
      inputs: [],
      outputs: [{ components: [{ name: 'symbol', type: 'string' }, { name: 'tokenAddress', type: 'address' }], name: '', type: 'tuple[]' }],
      stateMutability: 'view'
    }],
    functionName: 'getAllReservesTokens'
  });

  console.log('Testing user 0x9F74...');
  for (const r of reserves) {
    const data: any = await client.readContract({
      address: AAVE_DATA_PROVIDER,
      abi: [{
        type: 'function',
        name: 'getUserReserveData',
        inputs: [{ name: 'asset', type: 'address' }, { name: 'user', type: 'address' }],
        outputs: [
          { name: 'currentATokenBalance', type: 'uint256' },
          { name: 'currentStableDebt', type: 'uint256' },
          { name: 'currentVariableDebt', type: 'uint256' },
          { name: 'principalStableDebt', type: 'uint256' },
          { name: 'scaledVariableDebt', type: 'uint256' },
          { name: 'stableBorrowRate', type: 'uint256' },
          { name: 'liquidityRate', type: 'uint256' },
          { name: 'usageAsCollateralEnabled', type: 'bool' }
        ],
        stateMutability: 'view'
      }],
      functionName: 'getUserReserveData',
      args: [r.tokenAddress, user]
    });
    if (data[0] > 0n || data[1] > 0n || data[2] > 0n) {
      console.log(`Reserve: ${r.symbol} (${r.tokenAddress})`);
      console.log(`  aTokenBal: ${data[0].toString()}`);
      console.log(`  varDebt:   ${data[2].toString()}`);
    }
  }
}
run().catch(console.error);
