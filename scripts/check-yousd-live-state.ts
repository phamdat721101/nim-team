import { createPublicClient, http, parseAbi, formatUnits } from 'viem';
import { base } from 'viem/chains';

const client = createPublicClient({
  chain: base,
  transport: http('https://base-rpc.publicnode.com', { retryCount: 3, retryDelay: 500 })
});

const MORPHO = '0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb';
const ID = '0x1a3e69d0109bb1be42b80e11034bb6ee98fc466721f26845dc83b2aa8d979137';
const YO = '0x0000000f2eB9f69274678c76222B35eEc7588a65';
const USDC = '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913';
const ORACLE = '0x77f59C5C09e7ABEF6991B456170930324FE36222';
const IRM = '0x46415998764C29aB2a25CbeA6254146D50D22687';

const mAbi = parseAbi([
  'function position(bytes32,address) view returns (uint256 supplyShares, uint128 borrowShares, uint128 collateral)',
  'function market(bytes32) view returns (uint128 totalSupplyAssets, uint128 totalSupplyShares, uint128 totalBorrowAssets, uint128 totalBorrowShares, uint128 lastUpdate, uint128 fee)',
  'function idToMarketParams(bytes32) view returns (address loanToken, address collateralToken, address oracle, address irm, uint256 lltv)'
]);

const irmAbi = parseAbi([
  'struct MP { address loanToken; address collateralToken; address oracle; address irm; uint256 lltv; }',
  'struct M { uint128 totalSupplyAssets; uint128 totalSupplyShares; uint128 totalBorrowAssets; uint128 totalBorrowShares; uint128 lastUpdate; uint128 fee; }',
  'function borrowRateView(MP marketParams, M market) view returns (uint256)'
]);

const vAbi = parseAbi([
  'function convertToAssets(uint256) view returns (uint256)',
  'function balanceOf(address) view returns (uint256)',
  'function maxRedeem(address) view returns (uint256)'
]);

const oAbi = parseAbi(['function price() view returns (uint256)']);

const CANDIDATES = [
  '0xE5bd850e0FBcD32389C41dEFB7B28ce68F3BFf95',
  '0x99917bCf84Bc3D846Dcb976e3f5cCc1d7329e28c',
  '0xB5BbbD06ee592b74cD02Fe5e9B2530f19B96bd66',
  '0x5C2A8098c392FDe0fA736e598cED595A9d6eb0b8',
  '0xe7BE437CF1A842A9bB8fa1e6F1Bc980D91CE583e',
  '0xad307ac17F9B922e193A9549f4E4C7ad31984769',
  '0xd7007Ce687E466aDa695Bf7C97A9a7Ac1784270C',
  '0x94E7CAB5658A38Fb61E39E92747eaba851f51C59',
  '0x88f301A50D4dc21a98B6b6fb4dbcAbdd82797379',
  '0x5ce668b67cEE9c7D58A753EaEFC2d495e1fb61b1'
];

async function main() {
  const blk = await client.getBlock();
  const now = blk.timestamp;
  console.log(`Current Base Block: ${blk.number} | Timestamp: ${now}`);

  const [marketParams, marketState, oraclePriceRaw, vaultCta, usdcInVault] = await Promise.all([
    client.readContract({ address: MORPHO, abi: mAbi, functionName: 'idToMarketParams', args: [ID] }),
    client.readContract({ address: MORPHO, abi: mAbi, functionName: 'market', args: [ID] }),
    client.readContract({ address: ORACLE, abi: oAbi, functionName: 'price' }),
    client.readContract({ address: YO, abi: vAbi, functionName: 'convertToAssets', args: [1_000_000n] }),
    client.readContract({ address: USDC, abi: vAbi, functionName: 'balanceOf', args: [YO] })
  ]);

  const oraclePrice = Number(oraclePriceRaw) / 1e36;
  const vaultPrice = Number(vaultCta) / 1e6;
  const liquidUsdcBuffer = Number(usdcInVault) / 1e6;
  console.log(`Oracle Price: ${oraclePrice.toFixed(6)} | Vault convertToAssets: ${vaultPrice.toFixed(6)} | Liquid USDC Buffer: $${liquidUsdcBuffer.toLocaleString()}`);

  const borrowRate = await client.readContract({
    address: marketParams[3],
    abi: irmAbi,
    functionName: 'borrowRateView',
    args: [
      { loanToken: marketParams[0], collateralToken: marketParams[1], oracle: marketParams[2], irm: marketParams[3], lltv: marketParams[4] },
      { totalSupplyAssets: marketState[0], totalSupplyShares: marketState[1], totalBorrowAssets: marketState[2], totalBorrowShares: marketState[3], lastUpdate: marketState[4], fee: marketState[5] }
    ]
  });

  const rps = Number(borrowRate) / 1e18;
  const apr = rps * 31536000;
  const elapsedSec = Number(now - marketState[4]);
  const accrualFactor = Math.exp(rps * elapsedSec);

  console.log(`Borrow APR: ${(apr * 100).toFixed(2)}% | Elapsed Since Last Update: ${elapsedSec}s | Accrual Multiplier: ${accrualFactor.toFixed(8)}`);
  console.log(`Total Market Debt: $${(Number(marketState[2]) / 1e6).toLocaleString()} | Utilization: ${((Number(marketState[2]) / Number(marketState[0])) * 100).toFixed(1)}%\n`);

  console.log('Position Check:');
  for (const user of CANDIDATES) {
    const pos = await client.readContract({
      address: MORPHO,
      abi: mAbi,
      functionName: 'position',
      args: [ID, user as `0x${string}`]
    });

    const borrowShares = pos[1];
    const collateral = pos[2];

    if (borrowShares === 0n && collateral === 0n) {
      console.log(`User: ${user} -> COMPLETELY CLOSED / LIQUIDATED (0 shares, 0 collateral)`);
      continue;
    }

    const debtStored = Number(borrowShares) * Number(marketState[2]) / Number(marketState[3]) / 1e6;
    const debtAccrued = debtStored * accrualFactor;
    const collTokens = Number(collateral) / 1e6;
    const collValue = collTokens * oraclePrice;
    const hfStored = (collValue * 0.915) / debtStored;
    const hfAccrued = (collValue * 0.915) / debtAccrued;
    const secondsToInsolvent = Math.log(hfAccrued) / rps;

    console.log(`User: ${user}`);
    console.log(`  Debt: $${debtAccrued.toFixed(2)} | Collateral: ${collTokens.toFixed(2)} yoUSD ($${collValue.toFixed(2)})`);
    console.log(`  HF Stored: ${hfStored.toFixed(6)} | HF Accrued: ${hfAccrued.toFixed(6)} | Insolvent: ${hfAccrued < 1.0}`);
    if (hfAccrued >= 1.0) {
      console.log(`  Est. Time to Insolvent: ${(secondsToInsolvent / 3600).toFixed(2)}h (${(secondsToInsolvent / 86400).toFixed(2)} days)`);
    }
  }
}

main().catch(console.error);
