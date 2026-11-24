import { createPublicClient, http, getAddress, formatUnits } from 'viem';
import { arbitrum } from 'viem/chains';

const client = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });

const AAVE_DATA_PROVIDER = '0x69FA688f1Dc47d4B5d8029D5a35FB7a548310654' as const;
const providerAbi = [
  {
    type: 'function',
    name: 'getAllReservesTokens',
    inputs: [],
    outputs: [
      {
        components: [
          { name: 'symbol', type: 'string' },
          { name: 'tokenAddress', type: 'address' }
        ],
        name: '',
        type: 'tuple[]'
      }
    ],
    stateMutability: 'view'
  },
  {
    type: 'function',
    name: 'getUserReserveData',
    inputs: [
      { name: 'asset', type: 'address' },
      { name: 'user', type: 'address' }
    ],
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
  }
] as const;

const TARGET_USERS = [
  '0x9F74dDC00bE5435D234842040bA1a6F63ae82442',
  '0x270d1C8C0f13fF925f710dFf38BF806BDbb4e6B2',
  '0xC358F7803a0a28afe56B5BBCE157664Fe5e1624d',
  '0x946F479C66635Fb155dCDD57c85bdCA9c01C4aC7',
  '0x541980dd1DB4123185d6B632e9D6A09F77c1e4FA',
  '0xD2a10433ace3BCE3C36921dE3caFf4e47A412762',
  '0xe33f2050adB6F8f9967F2EeCEF43BeE49eca4679',
  '0x4F7D90622626e58Fdc58588148a2e7064f48A58b',
  '0x2012395E71A4Af2e621D522b175f6C29232398Db'
] as const;

async function run() {
  const reserves = await client.readContract({
    address: AAVE_DATA_PROVIDER,
    abi: providerAbi,
    functionName: 'getAllReservesTokens'
  });

  for (const u of TARGET_USERS) {
    const col: string[] = [];
    const deb: string[] = [];
    for (const r of reserves) {
      const data: any = await client.readContract({
        address: AAVE_DATA_PROVIDER,
        abi: providerAbi,
        functionName: 'getUserReserveData',
        args: [r.tokenAddress, getAddress(u)]
      });
      if (data[0] > 0n) col.push(`${r.symbol} (${r.tokenAddress})`);
      if (data[2] > 0n || data[1] > 0n) deb.push(`${r.symbol} (${r.tokenAddress})`);
    }
    console.log(`\nBorrower: ${u}`);
    console.log(`  Collateral: ${col.join(', ')}`);
    console.log(`  Debt:       ${deb.join(', ')}`);
  }
}
run().catch(console.error);
