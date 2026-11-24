import json
import collections

# Load borrower registry
reg_file = 'scripts/logs/borrower-registry.json'
registry = json.load(open(reg_file, 'r'))
rows = registry if isinstance(registry, list) else registry.get('borrowers', registry)
if isinstance(rows, dict):
    rows = list(rows.values())

print(f"Loaded {len(rows)} borrowers from registry.")

# Build lookup sets
reg_users = {r.get('userAddress', '').lower(): r for r in rows}
reg_chain_users = {(r.get('chainId'), r.get('userAddress', '').lower()): r for r in rows}

# Liquidated borrowers today from our previous query:
today_liqs = [
    # Base
    {"chain": 8453, "user": "0xd7007Ce687E466aDa695Bf7C97A9a7Ac1784270C", "time": "00:06:18 UTC", "pair": "yoUSD/USDC", "repaid": 9.88, "tx": "0x637de9d6a5d945177d6d053f447b65e35f2803c5025e2fb5f5bbe8acfc0cfe63"},
    {"chain": 8453, "user": "0x94E7CAB5658A38Fb61E39E92747eaba851f51C59", "time": "02:53:37 UTC", "pair": "yoUSD/USDC", "repaid": 6.32, "tx": "0x02f49133349f7e2e945e92da127bd4f69cac41e9a05636be178d4125a79326ca"},
    {"chain": 8453, "user": "0xC116728Ff09a8257c34706d60D17726E6b24B408", "time": "05:24:10 UTC", "pair": "yoUSD/USDC", "repaid": 0.07, "tx": "0x86d83e83f7b17f613d1552ff2147e075c0e3bf0713f7209ff8146e783cb4da79"},
    {"chain": 8453, "user": "0xFA27c57Dd87c455b2610599875b730e9cEA4c3B6", "time": "06:20:39 UTC", "pair": "cbXRP/USDC", "repaid": 224.73, "tx": "0xf973bd69542856a82972ad65b0a72eadde7e565bf4c9f7bf344264b02794a68c"},
    {"chain": 8453, "user": "0x1c8D5Cf2649EfF5cf936DF5Ace7da9Cc53Faa609", "time": "06:37:11 UTC", "pair": "cbXRP/USDC", "repaid": 249.95, "tx": "0x8ac57630ec6e212da7b9bad5a07414a99e900b1d69cb3df5e1d12bb840f609e9"},
    # Robinhood
    {"chain": 4663, "user": "0x0EEf3dE94CE083e5A0cD2B614647CA028580aA6c", "time": "06:48-12:32 UTC (12 txs)", "pair": "wsNET/USDG & sbUSDG", "repaid": 7.69, "tx": "multiple"}
]

print("\n=== MATCHING TODAY'S LIQUIDATIONS AGAINST REGISTRY ===")
for liq in today_liqs:
    u = liq['user'].lower()
    ch = liq['chain']
    in_reg = (ch, u) in reg_chain_users
    rec = reg_chain_users.get((ch, u))
    print(f"\n[{liq['time']}] Chain {ch} | {liq['pair']} | Repaid: ${liq['repaid']:.2f}")
    print(f"  Borrower: {liq['user']}")
    print(f"  In Registry? {'✅ YES' if in_reg else '❌ NO'}")
    if in_reg:
        print(f"    Registry Debt: ${rec.get('lastDebtUsd', 'unknown')} | HF: {rec.get('lastUpdatedHf', 'unknown')} | Market: {rec.get('marketId')}")
