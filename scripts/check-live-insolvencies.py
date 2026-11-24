import json

with open('scripts/logs/borrower-registry.json') as f:
    borrowers = json.load(f)

# Mainstream collateral tokens
mainstream = [b for b in borrowers if b.get('collateralSymbol') in ['wstETH', 'WETH', 'cbBTC', 'WBTC', 'ARB', 'LINK', 'tbtc'] and b.get('lastDebtUsd', 0) > 100]
mainstream_sorted = sorted(mainstream, key=lambda x: x.get('lastUpdatedHf', 999))

print(f"Total Mainstream Borrowers (> $100 Debt): {len(mainstream)}")
print("=" * 80)
print("MAINSTREAM ON-CHAIN BORROWERS CLOSEST TO LIQUIDATION:")
print("=" * 80)

for idx, b in enumerate(mainstream_sorted[:10]):
    hf = b.get('lastUpdatedHf', 999)
    debt = b.get('lastDebtUsd', 0)
    col = b.get('lastCollateralUsd', 0)
    chain = b.get('chainName', '').upper()
    user = b.get('userAddress', '')
    col_sym = b.get('collateralSymbol', '')
    loan_sym = b.get('loanSymbol', '')
    bounty_5pct = debt * 0.05
    distance_pct = (hf - 1.0) * 100
    
    print(f"[{idx+1}] {chain} | Target: {user} | Pair: {col_sym}/{loan_sym}")
    print(f"    Health Factor: {hf:.5f} ({distance_pct:+.3f}% to liquidation)")
    print(f"    Debt: ${debt:,.2f} | Collateral: ${col:,.2f} | 5% Bounty: ${bounty_5pct:,.2f}")
