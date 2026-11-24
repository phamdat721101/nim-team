import { initRobinhoodOperatorContext } from './lib/live-config.js';
import { formatUnits, parseAbi } from 'viem';

const MORPHO_BLUE_ROBINHOOD = '0x9D53d5E3bd5E8d4Cbfa6DB1ca238AEA02E651010';
const marketId = '0x0309c02dabf0be02682af1a2bde9a457f4df0f0b6bc889cde3f948e5315e4114';
const oracleAddr = '0xe694c531F65c4BaBc88A52d7178476e095e51574';
const user1 = '0x39F434F2bEAbA6Df1f200350813C19F5D6d0BeBC';
const user2 = '0x2385233abb910357e2b97A16D40e0443e53d0769';

const MORPHO_READ_ABI = parseAbi([
  'function position(bytes32 id, address user) view returns (uint256 supplyShares, uint128 borrowShares, uint128 collateral)',
  'function market(bytes32 id) view returns (uint128 totalSupplyAssets, uint128 totalSupplyShares, uint128 totalBorrowAssets, uint128 totalBorrowShares, uint128 lastUpdate, uint128 fee)'
]);

const ORACLE_ABI = parseAbi(['function price() view returns (uint256)']);

async function check() {
  const ctx = await initRobinhoodOperatorContext();

  const [oraclePrice, mState, pos1, pos2] = await Promise.all([
    ctx.publicClient.readContract({ address: oracleAddr as `0x${string}`, abi: ORACLE_ABI, functionName: 'price' }),
    ctx.publicClient.readContract({ address: MORPHO_BLUE_ROBINHOOD, abi: MORPHO_READ_ABI, functionName: 'market', args: [marketId] }),
    ctx.publicClient.readContract({ address: MORPHO_BLUE_ROBINHOOD, abi: MORPHO_READ_ABI, functionName: 'position', args: [marketId, user1] }),
    ctx.publicClient.readContract({ address: MORPHO_BLUE_ROBINHOOD, abi: MORPHO_READ_ABI, functionName: 'position', args: [marketId, user2] })
  ]);

  console.log('Oracle price:', oraclePrice.toString());
  console.log('Market State:', {
    totalBorrowAssets: mState[2].toString(),
    totalBorrowShares: mState[3].toString(),
    lastUpdate: new Date(Number(mState[4]) * 1000).toISOString()
  });

  function evalUser(name: string, pos: readonly [bigint, bigint, bigint]) {
    const borrowShares = pos[1];
    const collateral = pos[2];
    const debtAssets = (borrowShares * mState[2] + mState[3] - 1n) / mState[3];
    const lltv = 915000000000000000n; // 91.5%
    const maxBorrow = (collateral * oraclePrice) / (10n ** 36n);
    const liqThresh = (maxBorrow * lltv) / (10n ** 18n);
    const hf = Number(liqThresh * 1000000n / debtAssets) / 1000000;
    const bufferBps = (hf - 1.0) * 10000;
    console.log(`\n${name}:`);
    console.log(`  Debt: $${(Number(debtAssets)/1e6).toLocaleString()} USDG`);
    console.log(`  Collateral: ${(Number(collateral)/1e18).toLocaleString()} spUSDG`);
    console.log(`  Exact HF: ${hf.toFixed(6)} (${bufferBps.toFixed(2)} bps)`);
    console.log(`  Liquidation Bonus (12.7%): +$${(Number(debtAssets)/1e6 * 0.127).toLocaleString()} USD`);
  }

  evalUser('Whale #1 (0x39F4...)', pos1);
  evalUser('Whale #2 (0x2385...)', pos2);
}

check().catch(console.error);
