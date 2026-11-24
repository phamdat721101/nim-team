import urllib.request
import json
import datetime as dt

ts_start = int(dt.datetime(2026, 11, 17, 0, 0, 0, tzinfo=dt.timezone.utc).timestamp())
ts_end = int(dt.datetime(2026, 11, 18, 0, 0, 0, tzinfo=dt.timezone.utc).timestamp())

query = """{
  marketTransactions(
    first: 1000
    orderBy: Timestamp
    orderDirection: Asc
    where: {
      type_in: [Liquidation]
      timestamp_gte: %d
    }
  ) {
    items {
      txHash
      timestamp
      user { address }
      market {
        marketId
        lltv
        morphoBlue { chain { id } }
        collateralAsset { symbol decimals price { usd } }
        loanAsset { symbol decimals price { usd } }
      }
      data {
        ... on MarketTransactionLiquidationData {
          liquidator
          repaidAssets
          seizedAssets
          badDebtAssets
        }
      }
    }
  }
}""" % ts_start

req = urllib.request.Request(
    'https://blue-api.morpho.org/graphql',
    data=json.dumps({'query': query}).encode('utf-8'),
    headers={'Content-Type': 'application/json', 'User-Agent': 'Mozilla/5.0'}
)

with urllib.request.urlopen(req) as resp:
    data = json.loads(resp.read().decode('utf-8'))
    all_items = data.get('data', {}).get('marketTransactions', {}).get('items', [])

# Filter strictly to yesterday (2026-11-17 00:00:00 to 23:59:59 UTC)
yesterday_items = [i for i in all_items if ts_start <= i['timestamp'] < ts_end]

print(f"=== TOTAL LIQUIDATIONS IN 24H NOV 17: {len(yesterday_items)} ===")
by_chain = {}
for i in yesterday_items:
    ch = i['market']['morphoBlue']['chain']['id']
    by_chain[ch] = by_chain.get(ch, 0) + 1
print(f"Breakdown by Chain ID: {by_chain}\n")

base_liqs = [i for i in yesterday_items if i['market']['morphoBlue']['chain']['id'] == 8453]
rh_liqs = [i for i in yesterday_items if i['market']['morphoBlue']['chain']['id'] == 4663]

print(f"--- BASE (8453) LIQUIDATIONS: {len(base_liqs)} ---")
for l in base_liqs:
    t = dt.datetime.fromtimestamp(l['timestamp'], dt.timezone.utc).strftime('%H:%M:%S UTC')
    col = l['market']['collateralAsset']['symbol']
    loan = l['market']['loanAsset']['symbol']
    u = l['user']['address']
    liq = l['data']['liquidator']
    loan_dec = l['market']['loanAsset']['decimals']
    repaid_raw = int(l['data']['repaidAssets'])
    repaid_usd = repaid_raw / (10 ** loan_dec)
    print(f"[{t}] {col}/{loan} | Borrower: {u[:10]}... | Repaid: ${repaid_usd:.2f} | Liq: {liq[:10]}... | Tx: {l['txHash']}")

print(f"\n--- ROBINHOOD (4663) LIQUIDATIONS: {len(rh_liqs)} ---")
for l in rh_liqs:
    t = dt.datetime.fromtimestamp(l['timestamp'], dt.timezone.utc).strftime('%H:%M:%S UTC')
    col = l['market']['collateralAsset']['symbol']
    loan = l['market']['loanAsset']['symbol']
    u = l['user']['address']
    liq = l['data']['liquidator']
    loan_dec = l['market']['loanAsset']['decimals']
    repaid_raw = int(l['data']['repaidAssets'])
    repaid_usd = repaid_raw / (10 ** loan_dec)
    print(f"[{t}] {col}/{loan} | Borrower: {u[:10]}... | Repaid: ${repaid_usd:.2f} | Liq: {liq[:10]}... | Tx: {l['txHash']}")
