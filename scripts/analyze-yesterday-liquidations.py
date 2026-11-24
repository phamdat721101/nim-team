import json
import datetime as dt

with open('/tmp/morpho_yesterday_liqs.json') as f:
    items = json.load(f)

with open('scripts/logs/borrower-registry.json') as f:
    reg = json.load(f)
reg_users = set(b.get('userAddress', '').lower() for b in reg if b.get('userAddress'))

base_items = [it for it in items if it['market']['morphoBlue']['chain']['id'] == 8453]
arb_items = [it for it in items if it['market']['morphoBlue']['chain']['id'] == 42161]

print(f"=== BASE LIQUIDATIONS (Chain 8453): {len(base_items)} ===")

markets_count = {}
borrowers_in_reg = 0
borrowers_not_in_reg = 0
total_repaid_usd = 0.0

classified = {
    'dust_sub_1_usd': [],
    'small_sub_20_usd': [],
    'medium_20_to_500_usd': [],
    'large_above_500_usd': [],
}

market_volume = {}

for it in base_items:
    m = it['market']
    col_sym = (m.get('collateralAsset') or {}).get('symbol', 'UNKNOWN')
    loan_sym = (m.get('loanAsset') or {}).get('symbol', 'UNKNOWN')
    pair = f"{col_sym}/{loan_sym}"
    markets_count[pair] = markets_count.get(pair, 0) + 1
    
    u = it['user']['address'].lower()
    in_reg = u in reg_users
    if in_reg:
        borrowers_in_reg += 1
    else:
        borrowers_not_in_reg += 1
        
    data = it.get('data') or {}
    loan_dec = (m.get('loanAsset') or {}).get('decimals', 18)
    loan_price = (m.get('loanAsset') or {}).get('price', {}).get('usd', 1.0) or 1.0
    repaid_raw = int(data.get('repaidAssets', 0))
    repaid_usd = (repaid_raw / (10 ** loan_dec)) * float(loan_price)
    
    total_repaid_usd += repaid_usd
    market_volume[pair] = market_volume.get(pair, 0.0) + repaid_usd
    
    ts = it['timestamp']
    ts_str = dt.datetime.fromtimestamp(ts, dt.timezone.utc).strftime('%Y-%m-%d %H:%M:%S UTC')
    
    rec = {
        'txHash': it['txHash'],
        'time': ts_str,
        'pair': pair,
        'user': u,
        'in_reg': in_reg,
        'liquidator': data.get('liquidator'),
        'repaid_usd': repaid_usd,
        'lltv': int(m.get('lltv', 0)) / 1e18
    }
    
    if repaid_usd < 1.0:
        classified['dust_sub_1_usd'].append(rec)
    elif repaid_usd < 20.0:
        classified['small_sub_20_usd'].append(rec)
    elif repaid_usd <= 500.0:
        classified['medium_20_to_500_usd'].append(rec)
    else:
        classified['large_above_500_usd'].append(rec)

print(f"Total Repaid Volume on Base: ${total_repaid_usd:,.2f}")
print(f"Borrowers in Our Registry: {borrowers_in_reg} / {len(base_items)} ({borrowers_in_reg/len(base_items)*100:.1f}%)")
print(f"Borrowers NOT in Registry: {borrowers_not_in_reg} / {len(base_items)}")
print("\nMarkets Breakdown:")
for k, v in sorted(markets_count.items(), key=lambda x: x[1], reverse=True):
    vol = market_volume.get(k, 0.0)
    print(f"  - {k}: {v} liquidations | Total Volume: ${vol:,.2f}")

print("\nSize Classification:")
print(f"  - Dust (< $1): {len(classified['dust_sub_1_usd'])}")
print(f"  - Small ($1 - $20): {len(classified['small_sub_20_usd'])}")
print(f"  - Medium ($20 - $500): {len(classified['medium_20_to_500_usd'])}")
print(f"  - Large (> $500): {len(classified['large_above_500_usd'])}")

print("\nTop 15 Largest Liquidations on Base Yesterday/Today:")
all_sorted = sorted(base_items, key=lambda x: int((x.get('data') or {}).get('repaidAssets', 0)) / (10**((x['market'].get('loanAsset') or {}).get('decimals', 18))) * float(((x['market'].get('loanAsset') or {}).get('price', {}).get('usd', 1.0) or 1.0)), reverse=True)

for it in all_sorted[:15]:
    m = it['market']
    col_sym = (m.get('collateralAsset') or {}).get('symbol', 'UNKNOWN')
    loan_sym = (m.get('loanAsset') or {}).get('symbol', 'UNKNOWN')
    data = it.get('data') or {}
    loan_dec = (m.get('loanAsset') or {}).get('decimals', 18)
    loan_price = (m.get('loanAsset') or {}).get('price', {}).get('usd', 1.0) or 1.0
    repaid_usd = (int(data.get('repaidAssets', 0)) / (10 ** loan_dec)) * float(loan_price)
    ts = dt.datetime.fromtimestamp(it['timestamp'], dt.timezone.utc).strftime('%Y-%m-%d %H:%M:%S UTC')
    u = it['user']['address']
    liq = data.get('liquidator')
    tx = it['txHash']
    in_reg = u.lower() in reg_users
    print(f"  Tx: {tx} | {ts} | {col_sym}/{loan_sym} | Repaid: ${repaid_usd:,.2f} | Borrower: {u} (InReg: {in_reg}) | Liq: {liq}")

print(f"\n=== ARBITRUM LIQUIDATIONS (Chain 42161): {len(arb_items)} ===")
for it in arb_items:
    m = it['market']
    col_sym = (m.get('collateralAsset') or {}).get('symbol', 'UNKNOWN')
    loan_sym = (m.get('loanAsset') or {}).get('symbol', 'UNKNOWN')
    data = it.get('data') or {}
    loan_dec = (m.get('loanAsset') or {}).get('decimals', 18)
    loan_price = (m.get('loanAsset') or {}).get('price', {}).get('usd', 1.0) or 1.0
    repaid_usd = (int(data.get('repaidAssets', 0)) / (10 ** loan_dec)) * float(loan_price)
    ts = dt.datetime.fromtimestamp(it['timestamp'], dt.timezone.utc).strftime('%Y-%m-%d %H:%M:%S UTC')
    u = it['user']['address']
    liq = data.get('liquidator')
    tx = it['txHash']
    in_reg = u.lower() in reg_users
    print(f"  Tx: {tx} | {ts} | {col_sym}/{loan_sym} | Repaid: ${repaid_usd:,.2f} | Borrower: {u} (InReg: {in_reg}) | Liq: {liq}")
