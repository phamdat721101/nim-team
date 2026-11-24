import { initRobinhoodOperatorContext } from './lib/live-config.js';
import { parseAbi, getAddress } from 'viem';

async function main() {
  const ctx = await initRobinhoodOperatorContext();
  const MORPHO_READ_ABI = parseAbi([
    'function position(bytes32 id, address user) view returns (uint256 supplyShares, uint128 borrowShares, uint128 collateral)',
    'function market(bytes32 id) view returns (uint128 totalSupplyAssets, uint128 totalSupplyShares, uint128 totalBorrowAssets, uint128 totalBorrowShares, uint128 lastUpdate, uint128 fee)'
  ]);
  const ORACLE_READ_ABI = parseAbi(['function price() view returns (uint256)']);
  
  // Market wsNET/USDG
  const marketId = '0xaa586d26a6fe62d9c0f0948fede6e2130500ac7a655587447e2d4a37e6330589';
  const borrower = getAddress('0x8ddB67c83b0213A7015B09c177626A96D93E7F34');
  const oracle = getAddress('0xCDE9599059f8Ae6D6B9F33A0aF7877827ec75F16');
  
  const [pos, mState, oraclePrice] = await Promise.all([
    ctx.publicClient.readContract({
      address: '0x9D53d5E3bd5E8d4Cbfa6DB1ca238AEA02E651010',
      abi: MORPHO_READ_ABI,
      functionName: 'position',
      args: [marketId, borrower]
    }),
    ctx.publicClient.readContract({
      address: '0x9D53d5E3bd5E8d4Cbfa6DB1ca238AEA02E651010',
      abi: MORPHO_READ_ABI,
      functionName: 'market',
      args: [marketId]
    }),
    ctx.publicClient.readContract({
      address: oracle,
      abi: ORACLE_READ_ABI,
      functionName: 'price'
    })
  ]);
  
  console.log('Position:', pos);
  console.log('Market State:', mState);
  console.log('Oracle Price:', oraclePrice.toString());
  
  const borrowShares = pos[1];
  const collateral = pos[2];
  const lltv = 625000000000000000n; // 0.625
  const ORACLE_SCALE = 10n ** 36n;
  const WAD = 10n ** 18n;
  
  if (borrowShares > 0n && mState[3] > 0n) {
    const debtAssets = (borrowShares * mState[2] + mState[3] - 1n) / mState[3];
    const collateralValue = (collateral * oraclePrice) / ORACLE_SCALE;
    const maxBorrow = (collateralValue * lltv) / WAD;
    const hf = Number(maxBorrow * 1000000n / debtAssets) / 1000000;
    console.log('Debt Assets:', debtAssets.toString());
    console.log('Max Borrow:', maxBorrow.toString());
    console.log('Exact On-Chain HF:', hf);
    console.log('Liquidatable now?:', debtAssets > maxBorrow);
  } else {
    console.log('Borrow shares is 0! Loan has been liquidated or repaid!');
  }
}
main().catch(console.error);
