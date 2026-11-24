import { createPublicClient, http, formatUnits } from 'viem';
import { robinhood } from 'viem/chains';
import fs from 'fs';
import path from 'path';

const client = createPublicClient({ chain: robinhood, transport: http('https://rpc.mainnet.chain.robinhood.com') });
const MORPHO = '0x9D53d5E3bd5E8d4Cbfa6DB1ca238AEA02E651010';
const regPath = path.resolve(process.cwd(), 'logs/borrower-registry.json');
const items = JSON.parse(fs.readFileSync(regPath, 'utf8'));

async function scan() {
  const stockBorrowers = items.filter((x: any) => (x.chainId === 4663 || x.chainId === 49986));
  console.log('Total RH Borrowers in registry:', stockBorrowers.length);

  const results: any[] = [];
  const marketCache: Record<string, any> = {};
  const oracleCache: Record<string, bigint> = {};

  for (const b of stockBorrowers) {
    try {
      if (!marketCache[b.marketId]) {
        marketCache[b.marketId] = await client.readContract({
          address: MORPHO,
          abi: [{ name: 'market', type: 'function', stateMutability: 'view', inputs: [{ type: 'bytes32' }], outputs: [{ type: 'uint128' }, { type: 'uint128' }, { type: 'uint128' }, { type: 'uint128' }, { type: 'uint32' }, { type: 'uint32' }] }],
          functionName: 'market',
          args: [b.marketId]
        });
      }
      const mkt = marketCache[b.marketId];
      if (mkt[3] === 0n) continue; // No borrows in market

      if (!oracleCache[b.oracleAddress]) {
        oracleCache[b.oracleAddress] = await client.readContract({
          address: b.oracleAddress,
          abi: [{ name: 'price', type: 'function', stateMutability: 'view', inputs: [], outputs: [{ type: 'uint256' }] }],
          functionName: 'price'
        });
      }
      const price = oracleCache[b.oracleAddress];

      const pos = await client.readContract({
        address: MORPHO,
        abi: [{ name: 'position', type: 'function', stateMutability: 'view', inputs: [{ type: 'bytes32' }, { type: 'address' }], outputs: [{ type: 'uint256' }, { type: 'uint128' }, { type: 'uint128' }] }],
        functionName: 'position',
        args: [b.marketId, b.userAddress]
      });

      const borrowShares = pos[1];
      if (borrowShares === 0n) continue;

      const borrowAssets = (BigInt(borrowShares) * BigInt(mkt[2])) / BigInt(mkt[3]);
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
    } catch (e: any) {}
  }

  results.sort((a, b) => a.hf - b.hf);
  console.log('\n--- ACTIVE ROBINHOOD STOCK BORROWERS RANKED BY HEALTH FACTOR ---');
  for (const r of results.slice(0, 25)) {
    console.log(`[${r.symbol}] ${r.user} | Debt: $${r.debtUsd.toFixed(2)} | HF: ${r.hf.toFixed(6)} | Collat: ${Number(r.collateral).toFixed(4)}`);
  }
}

scan().catch(console.error);
