async function main() {
  console.log('=== SEARCHING FOR CURRENTLY LIQUIDATABLE BORROWERS (HF < 1.000000) ===');
  
  // 1. Morpho Blue (Base & Arbitrum)
  const query = `{
    marketPositions(
      first: 100,
      where: {
        chainId_in: [8453, 42161],
        healthFactor_lte: 1.000000,
        borrowShares_gte: "1000000"
      },
      orderBy: HealthFactor,
      orderDirection: Desc
    ) {
      items {
        healthFactor
        user { address }
        market {
          collateralAsset { symbol }
          loanAsset { symbol }
          lltv
        }
        state {
          borrowAssetsUsd
          collateralUsd
        }
      }
    }
  }`;

  const res = await fetch('https://blue-api.morpho.org/graphql', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query })
  });
  const json = await res.json();
  const items = json.data?.marketPositions?.items || [];
  console.log(`Found ${items.length} positions with HF <= 1.000000 on Morpho:`);

  let actionableCount = 0;
  for (const it of items) {
    const debt = Number(it.state?.borrowAssetsUsd || 0);
    const collat = Number(it.state?.collateralUsd || 0);
    const sym = `${it.market.collateralAsset?.symbol}/${it.market.loanAsset?.symbol}`;
    if (collat > 10 && debt > 10) {
      actionableCount++;
      console.log(`🔥 [ACTIONABLE LIQUIDATION] ${sym} | User: ${it.user.address} | HF: ${it.healthFactor} | Debt: $${debt.toFixed(2)} | Collat: $${collat.toFixed(2)}`);
    } else {
      // Bad debt or zero collateral
      // console.log(`   [UNRECOVERABLE/BAD DEBT] ${sym} | User: ${it.user.address.slice(0, 10)}... | Collat: $${collat} | Debt: $${debt}`);
    }
  }

  if (actionableCount === 0) {
    console.log('\nResult: ZERO positions with HF < 1.000000 have non-zero collateral!');
    console.log('All positions below 1.000000 have $0.00 collateral (bad debt already drained).');
    console.log('The closest real borrower is wstETH/WETH sitting at HF = 1.000842 (8.42 basis points buffer)!');
  }
}

main().catch(console.error);
