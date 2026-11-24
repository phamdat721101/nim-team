import json

with open('scripts/logs/borrower-registry.json', 'r') as f:
    data = json.load(f)

print(f"Total entries: {len(data)}")

rh = [x for x in data if x.get('chainId') == 4663]
arb = [x for x in data if x.get('chainId') == 42161]
base = [x for x in data if x.get('chainId') == 8453]

print(f"Base (8453): {len(base)} | Robinhood (4663): {len(rh)} | Arbitrum (42161): {len(arb)}")

print("\n=== ROBINHOOD MARKETS ===")
rh_markets = {}
for x in rh:
    pair = f"{x.get('collateralSymbol')}/{x.get('loanSymbol')}"
    rh_markets[pair] = rh_markets.get(pair, 0) + 1
for m, c in sorted(rh_markets.items(), key=lambda item: -item[1]):
    print(f"  {m:25}: {c} borrowers")

print("\nTop 15 Robinhood by Debt:")
for x in sorted(rh, key=lambda item: float(item.get('lastDebtUsd') or 0), reverse=True)[:15]:
    u = str(x.get('userAddress'))[:10]
    d = float(x.get('lastDebtUsd') or 0)
    hf = float(x.get('lastUpdatedHf') or 99)
    pair = f"{x.get('collateralSymbol')}/{x.get('loanSymbol')}"
    print(f"  {pair:20} | User: {u}... | Debt: ${d:>12,.2f} | HF: {hf:.5f}")

print("\nClosest 15 Robinhood to Liquidation (HF < 1.15):")
rh_close = [x for x in rh if float(x.get('lastUpdatedHf') or 99) <= 1.15 and float(x.get('lastDebtUsd') or 0) > 10]
rh_close.sort(key=lambda item: float(item.get('lastUpdatedHf') or 99))
for x in rh_close[:15]:
    u = str(x.get('userAddress'))[:10]
    d = float(x.get('lastDebtUsd') or 0)
    hf = float(x.get('lastUpdatedHf') or 99)
    pair = f"{x.get('collateralSymbol')}/{x.get('loanSymbol')}"
    print(f"  {pair:20} | User: {u}... | Debt: ${d:>12,.2f} | HF: {hf:.5f}")

print("\n=== ARBITRUM MARKETS ===")
arb_markets = {}
for x in arb:
    pair = f"{x.get('collateralSymbol')}/{x.get('loanSymbol')}"
    arb_markets[pair] = arb_markets.get(pair, 0) + 1
for m, c in sorted(arb_markets.items(), key=lambda item: -item[1]):
    print(f"  {m:25}: {c} borrowers")

print("\nTop 15 Arbitrum by Debt:")
for x in sorted(arb, key=lambda item: float(item.get('lastDebtUsd') or 0), reverse=True)[:15]:
    u = str(x.get('userAddress'))[:10]
    d = float(x.get('lastDebtUsd') or 0)
    hf = float(x.get('lastUpdatedHf') or 99)
    pair = f"{x.get('collateralSymbol')}/{x.get('loanSymbol')}"
    print(f"  {pair:20} | User: {u}... | Debt: ${d:>12,.2f} | HF: {hf:.5f}")

print("\nClosest 15 Arbitrum to Liquidation (HF < 1.15):")
arb_close = [x for x in arb if float(x.get('lastUpdatedHf') or 99) <= 1.15 and float(x.get('lastDebtUsd') or 0) > 10]
arb_close.sort(key=lambda item: float(item.get('lastUpdatedHf') or 99))
for x in arb_close[:15]:
    u = str(x.get('userAddress'))[:10]
    d = float(x.get('lastDebtUsd') or 0)
    hf = float(x.get('lastUpdatedHf') or 99)
    pair = f"{x.get('collateralSymbol')}/{x.get('loanSymbol')}"
    print(f"  {pair:20} | User: {u}... | Debt: ${d:>12,.2f} | HF: {hf:.5f}")
