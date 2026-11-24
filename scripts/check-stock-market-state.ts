import { createPublicClient, http, formatUnits, parseAbi, type Address } from 'viem';
import { robinhood } from 'viem/chains';
import fs from 'fs';
import path from 'path';

const client = createPublicClient({ chain: robinhood, transport: http('https://rpc.mainnet.chain.robinhood.com') });

const MORPHO_BLUE_ROBINHOOD = '0x9D53d5E3bd5E8d4Cbfa6DB1ca238AEA02E651010' as const;

const STOCK_METAS: Record<string, { symbol: string; proxy: Address; morphoOracle: Address; marketId: `0x${string}`; lltv: bigint }> = {
  NVDA: {
    symbol: 'NVDA',
    proxy: '0x379EC4f7C378F34a1B47E4F3cbeBCbAC3E8E9F15',
    morphoOracle: '0xC5b8A6C5fDF14f9744dB1C8595f49E42Ce23031a',
    marketId: '0x66306c087add8907752320b309934abcc354d21626de8115c79df49d9c214edc',
    lltv: 625000000000000000n
  },
  TSLA: {
    symbol: 'TSLA',
    proxy: '0x4A1166a659A55625345e9515b32adECea5547C38',
    morphoOracle: '0xCa76875634e0b9759AA6610dC3092e92fcefE46E',
    marketId: '0xb41b34c5989420ad080e79363a9cfe3e23bec7459fcd2d88029250da370288df',
    lltv: 625000000000000000n
  },
  SPY: {
    symbol: 'SPY',
    proxy: '0xa68CA83408bE3f78d1c58a82081c619e9d21486d',
    morphoOracle: '0xe8dAb19184f72b5a5a9d51A6C50A1b04b0669ce7',
    marketId: '0x50bc39b5722fb5634c436d74c6787f3c125b879e7b73cf9e9ecc01bbb57b8e55',
    lltv: 625000000000000000n
  },
  COIN: {
    symbol: 'COIN',
    proxy: '0xA3a468A452940B7D6b69991207B508c609a98Ef2',
    morphoOracle: '0x05dd0593082aEA1f5fBbE560D0a6a4D52451e980',
    marketId: '0x508b47fb12dbb8747644d4436aae65489b5f2819936adefc8a591323f64a5b01',
    lltv: 625000000000000000n
  },
  GOOGL: {
    symbol: 'GOOGL',
    proxy: '0xA04EE5c4c8827F17e82f93bE9e19DeA221A749a8',
    morphoOracle: '0x75e5f0E2Fa72E6633371868EC62Ddeaf534914D0',
    marketId: '0x7408b08b03e05ffd2d21c797489a0e77a28e4bb36acb4e827c69e805d06272b4',
    lltv: 770000000000000000n
  },
  AAPL: {
    symbol: 'AAPL',
    proxy: '0x6B22A786bAa607d76728168703a39Ea9C99f2cD0',
    morphoOracle: '0xD625d488D552775D2867194C618B945E5dDfE097',
    marketId: '0xdeb4782d012d5fd3b24962538c2f6559049d70bda4dabd2e4212dacb96c28d45',
    lltv: 625000000000000000n
  }
};

const regPath = path.resolve(process.cwd(), 'logs/borrower-registry.json');
const allBorrowers = JSON.parse(fs.readFileSync(regPath, 'utf8'));

async function main() {
  console.log('='.repeat(80));
  console.log('   ROBINHOOD TOKENIZED EQUITIES & STOCK MARKET CENSUS (10:30 AM EST / 15:30 UTC)');
  console.log('='.repeat(80) + '\n');

  const head = await client.getBlockNumber();
  console.log(`[CHAIN HEAD] Robinhood Block: #${head} | Timestamp: ${new Date().toISOString()}\n`);

  for (const [sym, meta] of Object.entries(STOCK_METAS)) {
    let aggPrice = 0;
    try {
      const res = await client.readContract({
        address: meta.proxy,
        abi: parseAbi(['function latestRoundData() view returns (uint80, int256, uint256, uint256, uint80)']),
        functionName: 'latestRoundData'
      });
      aggPrice = Number(res[1]) / 1e8;
    } catch {}

    let morphoPrice = 0n;
    try {
      morphoPrice = await client.readContract({
        address: meta.morphoOracle,
        abi: parseAbi(['function price() view returns (uint256)']),
        functionName: 'price'
      });
      if (aggPrice === 0) {
        aggPrice = Number(morphoPrice) / 1e24; // approx price if 1e36 scale with 6 vs 18 decimals
      }
    } catch (e: any) {
      console.log(`[WARN] Could not fetch morpho price for ${sym}: ${e.message}`);
    }

    let totalSupplyUsd = 0;
    let totalBorrowUsd = 0;
    let totalBorrowAssets = 0n;
    let totalBorrowShares = 0n;
    try {
      const mkt = await client.readContract({
        address: MORPHO_BLUE_ROBINHOOD,
        abi: parseAbi(['function market(bytes32 id) view returns (uint128 totalSupplyAssets, uint128 totalSupplyShares, uint128 totalBorrowAssets, uint128 totalBorrowShares, uint128 lastUpdate, uint128 fee)']),
        functionName: 'market',
        args: [meta.marketId]
      });
      totalSupplyUsd = Number(formatUnits(mkt[0], 6));
      totalBorrowUsd = Number(formatUnits(mkt[2], 6));
      totalBorrowAssets = mkt[2];
      totalBorrowShares = mkt[3];
    } catch {}

    const marketBorrowers = allBorrowers.filter((b: any) => b.collateralSymbol === meta.symbol && (b.chainId === 4663 || b.chainId === 49986));

    let lowestHf = 999;
    let lowestHfUser = 'None';
    let lowestHfDebt = 0;
    let activeBorrowersWithDebt = 0;
    const borrowerDetails: Array<{ user: string; debt: number; hf: number }> = [];

    for (const b of marketBorrowers) {
      try {
        const pos = await client.readContract({
          address: MORPHO_BLUE_ROBINHOOD,
          abi: parseAbi(['function position(bytes32 id, address user) view returns (uint256 supplyShares, uint128 borrowShares, uint128 collateral)']),
          functionName: 'position',
          args: [meta.marketId, b.userAddress]
        });

        const bShares = pos[1];
        const collateral = pos[2];
        if (bShares > 0n && totalBorrowShares > 0n) {
          activeBorrowersWithDebt++;
          const borrowAssets = (bShares * totalBorrowAssets) / totalBorrowShares;
          const debtNum = Number(formatUnits(borrowAssets, 6));

          // Morpho Blue HF calculation:
          // maxBorrow = (collateral * morphoPrice * lltv) / (10^36 * 10^18)
          // hf = maxBorrow / borrowAssets
          let hf = 999;
          if (morphoPrice > 0n && borrowAssets > 0n) {
            const maxBorrow = (collateral * morphoPrice * meta.lltv) / (10n ** 36n * 10n ** 18n);
            hf = Number(maxBorrow) / Number(borrowAssets);
          }

          borrowerDetails.push({ user: b.userAddress, debt: debtNum, hf });

          if (hf < lowestHf) {
            lowestHf = hf;
            lowestHfUser = b.userAddress;
            lowestHfDebt = debtNum;
          }
        }
      } catch {}
    }

    const lif = meta.lltv === 625000000000000000n ? '12.7%' : (meta.lltv === 770000000000000000n ? '7.5%' : '10.0%');
    const bufferPct = lowestHf < 900 ? ((lowestHf - 1.0) * 100).toFixed(2) + '%' : 'N/A';

    console.log(`[EQUITY: ${meta.symbol.padEnd(5)}] Live Price: $${aggPrice.toFixed(2)} USD | LIF Bounty: ${lif}`);
    console.log(`  - Total Market Supply: $${totalSupplyUsd.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USDG | Total Borrow: $${totalBorrowUsd.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USDG`);
    console.log(`  - Monitored Borrowers: ${marketBorrowers.length} | Active with Debt: ${activeBorrowersWithDebt}`);
    if (lowestHf < 900) {
      console.log(`  - Lowest HF Target:    ${lowestHfUser} | Debt: $${lowestHfDebt.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} | HF: ${lowestHf.toFixed(4)} (Buffer: ${bufferPct})`);
      if (borrowerDetails.length > 1) {
        borrowerDetails.sort((a, b) => a.hf - b.hf);
        console.log(`  - Top Risk Borrowers:`);
        for (const bd of borrowerDetails.slice(0, 3)) {
          console.log(`     * ${bd.user.slice(0, 10)}... | Debt: $${bd.debt.toFixed(2)} | HF: ${bd.hf.toFixed(4)} (Buffer: ${((bd.hf - 1.0) * 100).toFixed(2)}%)`);
        }
      }
    } else {
      console.log(`  - Lowest HF Target:    No active borrows with debt.`);
    }
    console.log('');
  }
}

main().catch(console.error);
