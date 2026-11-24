import { createPublicClient, http, formatUnits } from 'viem';
import { robinhood } from 'viem/chains';
import fs from 'fs';
import path from 'path';

const client = createPublicClient({
  chain: robinhood,
  transport: http('https://rpc.mainnet.chain.robinhood.com', { batch: { multicall: true, batchSize: 100 } })
});

const MORPHO = '0x9D53d5E3bd5E8d4Cbfa6DB1ca238AEA02E651010';
const regPath = path.resolve(process.cwd(), 'logs/borrower-registry.json');
const items = JSON.parse(fs.readFileSync(regPath, 'utf8'));

async function scan() {
  const stockBorrowers = items.filter((x: any) => (x.chainId === 4663 || x.chainId === 49986));
  console.log('Total RH Borrowers in registry:', stockBorrowers.length);

  // 1. Collect unique markets and oracles
  const uniqueMarkets = Array.from(new Set(stockBorrowers.map((b: any) => b.marketId)));
  const uniqueOracles = Array.from(new Set(stockBorrowers.map((b: any) => b.oracleAddress)));

  console.log(`Unique Markets: ${uniqueMarkets.length} | Unique Oracles: ${uniqueOracles.length}`);

  const marketCalls = uniqueMarkets.map(m => ({
    address: MORPHO as `0x${string}`,
    abi: [{ name: 'market', type: 'function', stateMutability: 'view', inputs: [{ type: 'bytes32' }], outputs: [{ type: 'uint128' }, { type: 'uint128' }, { type: 'uint128' }, { type: 'uint128' }, { type: 'uint32' }, { type: 'uint32' }] }],
    functionName: 'market',
    args: [m]
  }));

  const oracleCalls = uniqueOracles.map(o => ({
    address: o as `0x${string}`,
    abi: [{ name: 'price', type: 'function', stateMutability: 'view', inputs: [], outputs: [{ type: 'uint256' }] }],
    functionName: 'price'
  }));

  const [marketRes, oracleRes] = await Promise.all([
    client.multicall({ contracts: marketCalls as any, allowFailure: true }),
    client.multicall({ contracts: oracleCalls as any, allowFailure: true })
  ]);

  const marketMap: Record<string, any> = {};
  uniqueMarkets.forEach((m, i) => {
    if (marketRes[i].status === 'success') marketMap[m] = marketRes[i].result;
  });

  const oracleMap: Record<string, bigint> = {};
  uniqueOracles.forEach((o, i) => {
    if (oracleRes[i].status === 'success') oracleMap[o] = oracleRes[i].result;
  });

  // Filter borrowers whose market actually has active borrows
  const activeBorrowerCandidates = stockBorrowers.filter((b: any) => {
    const m = marketMap[b.marketId];
    return m && BigInt(m[3]) > 0n && oracleMap[b.oracleAddress] !== undefined;
  });

  console.log(`Borrowers in markets with non-zero borrows: ${activeBorrowerCandidates.length}`);

  // Query positions in chunks of 100
  const results: any[] = [];
  const chunkSize = 100;
  for (let i = 0; i < activeBorrowerCandidates.length; i += chunkSize) {
    const chunk = activeBorrowerCandidates.slice(i, i + chunkSize);
    const posCalls = chunk.map((b: any) => ({
      address: MORPHO as `0x${string}`,
      abi: [{ name: 'position', type: 'function', stateMutability: 'view', inputs: [{ type: 'bytes32' }, { type: 'address' }], outputs: [{ type: 'uint256' }, { type: 'uint128' }, { type: 'uint128' }] }],
      functionName: 'position',
      args: [b.marketId, b.userAddress]
    }));

    const posRes = await client.multicall({ contracts: posCalls as any, allowFailure: true });

    chunk.forEach((b: any, idx: number) => {
      if (posRes[idx].status === 'success') {
        const pos = posRes[idx].result;
        const borrowShares = BigInt(pos[1]);
        if (borrowShares > 0n) {
          const mkt = marketMap[b.marketId];
          const price = oracleMap[b.oracleAddress];
          const borrowAssets = (borrowShares * BigInt(mkt[2])) / BigInt(mkt[3]);
          const lltv = BigInt(b.lltv);
          const maxBorrow = (BigInt(pos[2]) * price * lltv) / (10n**36n * 10n**18n);
          const hf = Number(maxBorrow) / Number(borrowAssets);

          results.push({
            user: b.userAddress,
            symbol: b.collateralSymbol,
            debtUsd: Number(formatUnits(borrowAssets, 6)),
            hf,
            collateral: formatUnits(pos[2], 18)
          });
        }
      }
    });
  }

  results.sort((a, b) => a.hf - b.hf);
  console.log('\n--- ACTIVE ROBINHOOD STOCK BORROWERS RANKED BY HEALTH FACTOR ---');
  console.log(`Total Active Borrowers with >0 Debt: ${results.length}`);
  for (const r of results.slice(0, 25)) {
    console.log(`[${r.symbol}] ${r.user} | Debt: $${r.debtUsd.toFixed(2)} | HF: ${r.hf.toFixed(6)} | Collat: ${Number(r.collateral).toFixed(4)}`);
  }
}

scan().catch(console.error);
