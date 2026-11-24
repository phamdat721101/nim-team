import { createPublicClient, http, formatUnits, parseUnits } from 'viem';
import { base, arbitrum } from 'viem/chains';

const MORPHO_BLUE_BASE = '0xBBBBBbbBBb9cC5e90e3b3Af64bdAF667645840d8';
const MORPHO_BLUE_ROBINHOOD = '0x9D53d5E3bd5E8d4Cbfa6DB1ca238AEA02E651010';
const MORPHO_BLUE_ARBITRUM = '0xbbbbbbbbbb9cc5e90e3b3af64bdaf667645840d8';

const robinhoodChain = {
  id: 4663,
  name: 'Robinhood Chain',
  network: 'robinhood',
  nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
  rpcUrls: {
    default: { http: ['https://rpc.robinhood.com'] },
    public: { http: ['https://rpc.robinhood.com'] }
  }
};

const baseClient = createPublicClient({ chain: base, transport: http('https://mainnet.base.org') });
const rhClient = createPublicClient({ chain: robinhoodChain as any, transport: http('https://rpc.robinhood.com') });
const arbClient = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });

const MORPHO_READ_ABI = [
  {
    name: 'position',
    type: 'function',
    inputs: [{ name: 'id', type: 'bytes32' }, { name: 'user', type: 'address' }],
    outputs: [
      { name: 'supplyShares', type: 'uint256' },
      { name: 'borrowShares', type: 'uint128' },
      { name: 'collateral', type: 'uint128' }
    ],
    stateMutability: 'view'
  },
  {
    name: 'market',
    type: 'function',
    inputs: [{ name: 'id', type: 'bytes32' }],
    outputs: [
      { name: 'totalSupplyAssets', type: 'uint128' },
      { name: 'totalSupplyShares', type: 'uint128' },
      { name: 'totalBorrowAssets', type: 'uint128' },
      { name: 'totalBorrowShares', type: 'uint128' },
      { name: 'lastUpdate', type: 'uint128' },
      { name: 'fee', type: 'uint128' }
    ],
    stateMutability: 'view'
  }
] as const;

const ORACLE_ABI = [
  {
    name: 'price',
    type: 'function',
    inputs: [],
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view'
  }
] as const;

function computeExactMorphoHealth(
  collateral: bigint,
  borrowShares: bigint,
  oraclePrice: bigint,
  lltv: bigint,
  totalBorrowAssets: bigint,
  totalBorrowShares: bigint
) {
  if (borrowShares === 0n) return { exactHf: 999.0, isLiquidatable: false, debtAssets: 0n };
  const debtAssets = totalBorrowShares > 0n
    ? (borrowShares * totalBorrowAssets + totalBorrowShares - 1n) / totalBorrowShares
    : borrowShares;
  if (debtAssets === 0n) return { exactHf: 999.0, isLiquidatable: false, debtAssets: 0n };

  const maxBorrow = (collateral * oraclePrice) / (10n ** 36n);
  const liquidationThresholdDebt = (maxBorrow * lltv) / (10n ** 18n);

  const exactHf = Number(liquidationThresholdDebt * 1000000n / debtAssets) / 1000000;
  return { exactHf, isLiquidatable: exactHf < 1.0, debtAssets };
}

async function main() {
  console.log('=== LIVE GAME BOARD SNAPSHOT ===');

  // 1. Robinhood ORBIT/SPCX
  try {
    const orbitMarketId = '0xfa3d9da7a5b3a4e92be9740529d9fdc5344d3ce43ab0ce2c5b3c5a6ba8d7c2a7'; // check target
    // Let's inspect borrowers on RH
  } catch (e) {}

  // 2. Base yoUSD/USDC (8 borrowers)
  const yoUsdMarketId = '0xa83da012ad9fb8b09f7a77e6f30f5ec598f416a2b89adbb9f8b4eb158021d1bf'; // from previous session
  // Let's read market state
  const yoState = await baseClient.readContract({
    address: MORPHO_BLUE_BASE,
    abi: MORPHO_READ_ABI,
    functionName: 'market',
    args: ['0x207a9b1585cb2dfa4e0fe98cf70ca98a876798e27c1bf207ff0b38cf4e7235a8' as `0x${string}`] // Let's check yoUSD market id
  }).catch(() => null);

  // Let's check the fast-multicall-evm-sentinel memory / borrower list!
}

main().catch(console.error);
