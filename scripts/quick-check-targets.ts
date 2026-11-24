import { createPublicClient, http, parseAbi, formatUnits, getAddress } from 'viem';

const baseClient = createPublicClient({ transport: http('https://mainnet.base.org') });
const MORPHO_BLUE = '0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb';

const MORPHO_ABI = parseAbi([
  'function position(bytes32 id, address user) view returns (uint256 supplyShares, uint128 borrowShares, uint128 collateral)',
  'function market(bytes32 id) view returns (uint128 totalSupplyAssets, uint128 totalSupplyShares, uint128 totalBorrowAssets, uint128 totalBorrowShares, uint128 lastUpdate, uint128 fee)'
]);
const ORACLE_ABI = parseAbi(['function price() view returns (uint256)']);

async function main() {
  const yoUsdMarket = '0x99249de21568297b4ec94b9cae432c63efcce32d20739c366fffa18260bf1525' as `0x${string}`;
  const yoUsdUser = getAddress('0x108b85347B0901A8A2dE169c9ff4c2954a7f05E2');
  const yoUsdOracle = getAddress('0xd5d691ee85261d7eb65e8b7c536eb3a48eef9ca1');

  const [pos, mkt, prc] = await Promise.all([
    baseClient.readContract({ address: MORPHO_BLUE, abi: MORPHO_ABI, functionName: 'position', args: [yoUsdMarket, yoUsdUser] }),
    baseClient.readContract({ address: MORPHO_BLUE, abi: MORPHO_ABI, functionName: 'market', args: [yoUsdMarket] }),
    baseClient.readContract({ address: yoUsdOracle, abi: ORACLE_ABI, functionName: 'price' })
  ]);

  const borrowShares = BigInt(pos[1]);
  const collateral = BigInt(pos[2]);
  const totalBorrowAssets = BigInt(mkt[2]);
  const totalBorrowShares = BigInt(mkt[3]);

  const debtAssets = (borrowShares * totalBorrowAssets) / totalBorrowShares;
  const maxBorrow = ((collateral * prc) / (10n ** 36n) * 915000000000000000n) / (10n ** 18n);
  const hf = Number(maxBorrow) / Number(debtAssets);
  const marginBps = (hf - 1.0) * 10000;

  console.log(`Base yoUSD/USDC Borrower 0x108b...`);
  console.log(`Debt: $${formatUnits(debtAssets, 6)} USDC | Collateral: ${formatUnits(collateral, 18)} yoUSD`);
  console.log(`Health Factor: ${hf.toFixed(6)} | Margin to Insolvency: ${marginBps.toFixed(2)} bps`);
}

main().catch(console.error);
