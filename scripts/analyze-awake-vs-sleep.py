import json
import datetime as dt

with open('scripts/logs/morpho-yesterday-liqs.json') as f:
    items = json.load(f)

base_items = [it for it in items if it['market']['morphoBlue']['chain']['id'] == 8453]

awake_liqs = []
sleep_liqs = []

for it in base_items:
    ts = it['timestamp']
    ts_str = dt.datetime.fromtimestamp(ts, dt.timezone.utc).strftime('%Y-%m-%d %H:%M:%S UTC')
    date_part = ts_str[:10]
    time_part = ts_str[11:19]
    
    # Check if during the sleep windows on 2026-11-19
    is_sleep = False
    if date_part == '2026-11-19':
        if ('19:22:18' <= time_part <= '21:22:24') or ('21:22:51' <= time_part <= '23:01:06'):
            is_sleep = True
            
    if is_sleep:
        sleep_liqs.append((ts_str, it))
    else:
        awake_liqs.append((ts_str, it))

print(f"Total Base Liquidations: {len(base_items)}")
print(f"Liquidations during SLEEP windows: {len(sleep_liqs)}")
print(f"Liquidations during AWAKE windows: {len(awake_liqs)}")

print("\nAwake Window Liquidations:")
for ts_str, it in awake_liqs:
    m = it['market']
    col = (m.get('collateralAsset') or {}).get('symbol')
    loan = (m.get('loanAsset') or {}).get('symbol')
    data = it.get('data') or {}
    loan_dec = (m.get('loanAsset') or {}).get('decimals', 18)
    repaid = int(data.get('repaidAssets', 0)) / (10**loan_dec)
    u = it['user']['address']
    liq = data.get('liquidator')
    print(f"  {ts_str} | {col}/{loan} | Repaid: ${repaid:,.2f} | Borrower: {u} | Liq: {liq} | Tx: {it['txHash']}")
