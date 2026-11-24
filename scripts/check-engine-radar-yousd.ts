import { borrowerRegistry } from './lib/shadow-ledger.js';
import { createPublicClient, http, parseAbi, formatUnits } from 'viem';
import { base } from 'viem/chains';

const client = createPublicClient({ chain: base, transport: http('https://base-rpc.publicnode.com') });

async function main() {
  const allBorrowers = borrowerRegistry.getAll();
  const baseBorrowers = allBorrowers.filter(b => b.chainId === 8453);
  console.log(`Total Base Borrowers in Registry: ${baseBorrowers.length}`);

  const yoUsdBorrowers = baseBorrowers.filter(b => b.collateralSymbol?.toUpperCase() === 'YOUSD');
  console.log(`yoUSD Borrowers in Registry: ${yoUsdBorrowers.length}`);

  // Test convertToAssets
  const cta = await client.readContract({
    address: '0x0000000f2eB9f69274678c76222B35eEc7588a65',
    abi: parseAbi(['function convertToAssets(uint256) view returns (uint256)']),
    functionName: 'convertToAssets',
    args: [1_000_000n]
  });
  const vaultPrice = Number(cta) / 1e6;
  console.log(`Live yoUSD Price (convertToAssets): $${vaultPrice.toFixed(6)}`);

  console.log('\nTop 5 Armed yoUSD Targets:');
  for (const b of yoUsdBorrowers.slice(0, 5)) {
    const lltvFloat = Number(BigInt(b.lltv)) / 1e18;
    const debtUsd = b.lastDebtUsd;
    const colTokens = b.lastCollateralUsd / vaultPrice;
    const triggerPrice = debtUsd / (colTokens * lltvFloat);
    const hf = (colTokens * vaultPrice * lltvFloat) / debtUsd;
    console.log(`User: ${b.userAddress.slice(0, 10)}... | Debt: $${debtUsd.toFixed(2)} | Trigger: $${triggerPrice.toFixed(4)} | Live: $${vaultPrice.toFixed(4)} | HF: ${hf.toFixed(6)}`);
  }
}

main().catch(console.error);
