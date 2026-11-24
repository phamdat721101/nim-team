import fs from 'fs';

const items = JSON.parse(fs.readFileSync('logs/borrower-registry.json', 'utf8'));

const rhStocks: Record<string, any> = {};

for (const item of items) {
  const cid = item.chainId;
  const sym = item.collateralSymbol || '';
  if ((cid === 4663 || cid === 49986) && ['NVDA', 'TSLA', 'SPY', 'COIN', 'AAPL', 'GOOGL', 'MSTR'].some(s => sym.toUpperCase().includes(s))) {
    const oracle = item.oracleAddress;
    if (!rhStocks[sym]) {
      rhStocks[sym] = {
        oracle,
        marketId: item.marketId,
        lltv: item.lltv,
        loanToken: item.loanToken,
        collateralToken: item.collateralToken,
        borrowers: []
      };
    }
    rhStocks[sym].borrowers.push({
      user: item.userAddress,
      debt: item.lastDebtUsd,
      hf: item.lastUpdatedHf
    });
  }
}

console.log(`Total stock markets found on Robinhood: ${Object.keys(rhStocks).length}`);
for (const [sym, data] of Object.entries(rhStocks)) {
  console.log(`\n=== Asset: ${sym} ===`);
  console.log(`  Oracle Feed:     ${data.oracle}`);
  console.log(`  Market ID:       ${data.marketId}`);
  console.log(`  Collateral Token:${data.collateralToken}`);
  console.log(`  LLTV:            ${data.lltv}`);
  console.log(`  Borrowers Count: ${data.borrowers.length}`);
  const sorted = data.borrowers.sort((a: any, b: any) => (a.hf || 999) - (b.hf || 999));
  for (const b of sorted.slice(0, 3)) {
    console.log(`    User: ${b.user} | Debt: $${b.debt?.toFixed(2)} | HF: ${b.hf?.toFixed(4)}`);
  }
}
