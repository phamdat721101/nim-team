import { createPublicClient, http, parseAbi } from 'viem';
import { base } from 'viem/chains';
import * as fs from 'node:fs';

const client = createPublicClient({
  chain: base,
  transport: http('https://base-rpc.publicnode.com', { retryCount: 3, retryDelay: 500 })
});

const MORPHO = '0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb';
const ID = '0x1a3e69d0109bb1be42b80e11034bb6ee98fc466721f26845dc83b2aa8d979137';
const ORACLE = '0x77f59C5C09e7ABEF6991B456170930324FE36222';
const IRM = '0x46415998764C29aB2a25CbeA6254146D50D22687';

const mAbi = parseAbi([
  'function position(bytes32,address) view returns (uint256, uint128, uint128)',
  'function market(bytes32) view returns (uint128 totalSupplyAssets, uint128 totalSupplyShares, uint128 totalBorrowAssets, uint128 totalBorrowShares, uint128 lastUpdate, uint128 fee)',
  'function idToMarketParams(bytes32) view returns (address, address, address, address, uint256)'
]);

const irmAbi = parseAbi([
  'struct MP { address loanToken; address collateralToken; address oracle; address irm; uint256 lltv; }',
  'struct M { uint128 totalSupplyAssets; uint128 totalSupplyShares; uint128 totalBorrowAssets; uint128 totalBorrowShares; uint128 lastUpdate; uint128 fee; }',
  'function borrowRateView(MP marketParams, M market) view returns (uint256)'
]);

const oAbi = parseAbi(['function price() view returns (uint256)']);

async function main() {
  const regRaw = fs.readFileSync('logs/borrower-registry.json', 'utf8');
  const allBorrowers = JSON.parse(regRaw);
  const yousdBorrowers = allBorrowers.filter((b: any) => 
    b.marketId?.toLowerCase() === ID.toLowerCase() || 
    b.collateralSymbol?.toLowerCase() === 'yousd'
  );

  console.log(`Auditing all ${yousdBorrowers.length} yoUSD borrowers on Base...`);

  const blk = await client.getBlock();
  const now = blk.timestamp;

  const [mp, mk, pRaw] = await Promise.all([
    client.readContract({ address: MORPHO, abi: mAbi, functionName: 'idToMarketParams', args: [ID] }),
    client.readContract({ address: MORPHO, abi: mAbi, functionName: 'market', args: [ID] }),
    client.readContract({ address: ORACLE, abi: oAbi, functionName: 'price' })
  ]);

  const oraclePrice = Number(pRaw) / 1e36;
  const borrowRate = await client.readContract({
    address: mp[3],
    abi: irmAbi,
    functionName: 'borrowRateView',
    args: [
      { loanToken: mp[0], collateralToken: mp[1], oracle: mp[2], irm: mp[3], lltv: mp[4] },
      { totalSupplyAssets: mk[0], totalSupplyShares: mk[1], totalBorrowAssets: mk[2], totalBorrowShares: mk[3], lastUpdate: mk[4], fee: mk[5] }
    ]
  });

  const rps = Number(borrowRate) / 1e18;
  const elapsedSec = Number(now - mk[4]);
  const accrualFactor = Math.exp(rps * elapsedSec);

  const results = [];

  for (const b of yousdBorrowers) {
    const user = b.userAddress;
    const pos = await client.readContract({
      address: MORPHO,
      abi: mAbi,
      functionName: 'position',
      args: [ID, user]
    });

    const borrowShares = pos[1];
    const collateral = pos[2];
    if (borrowShares === 0n) continue;

    const debtStored = Number(borrowShares) * Number(mk[2]) / Number(mk[3]) / 1e6;
    const debtAccrued = debtStored * accrualFactor;
    const collTokens = Number(collateral) / 1e6;
    const collValue = collTokens * oraclePrice;
    const hfAccrued = (collValue * 0.915) / debtAccrued;
    const hoursToInsolvent = hfAccrued >= 1.0 ? Math.log(hfAccrued) / rps / 3600 : 0;

    results.push({
      user,
      debtAccrued,
      collTokens,
      collValue,
      hfAccrued,
      hoursToInsolvent,
      isInsolvent: hfAccrued < 1.0
    });
  }

  results.sort((a, b) => a.hfAccrued - b.hfAccrued);

  console.log(`\nActive yoUSD Borrowers with Debt > 0: ${results.length}`);
  for (const r of results) {
    console.log(`User: ${r.user} | Debt: $${r.debtAccrued.toFixed(2)} | Collateral: ${r.collTokens.toFixed(2)} yoUSD | HF: ${r.hfAccrued.toFixed(6)} | Hours to HF<1: ${r.hoursToInsolvent.toFixed(2)}h | Insolvent: ${r.isInsolvent}`);
  }
}

main().catch(console.error);
