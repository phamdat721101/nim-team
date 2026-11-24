import json
import urllib.request
import datetime as dt

ts_start = 1795132800  # 2026-11-20 00:00:00 UTC
ts_end   = 1795219199  # 2026-11-20 23:59:59 UTC

query = """{
  marketTransactions(
    first: 1000
    orderBy: Timestamp
    orderDirection: Asc
    where: {
      type_in: [Liquidation]
      timestamp_gte: %d
      timestamp_lte: %d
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
}""" % (ts_start, ts_end)

req = urllib.request.Request(
    'https://blue-api.morpho.org/graphql',
    data=json.dumps({'query': query}).encode('utf-8'),
    headers={'Content-Type': 'application/json', 'User-Agent': 'Mozilla/5.0'}
)

with urllib.request.urlopen(req) as resp:
    data = json.loads(resp.read().decode('utf-8'))
    items = data.get('data', {}).get('marketTransactions', {}).get('items', [])
    print(f"Total Morpho Liquidations on Nov 20 (24h): {len(items)}")
    
    by_chain = {}
    by_pair = {}
    by_liquidator = {}
    by_hour = {}
    total_repaid_usd = 0.0
    total_seized_usd = 0.0

    for item in items:
        ch = item['market']['morphoBlue']['chain']['id']
        by_chain[ch] = by_chain.get(ch, 0) + 1
        col_sym = item['market']['collateralAsset']['symbol']
        loan_sym = item['market']['loanAsset']['symbol']
        pair = f"{col_sym}/{loan_sym}"
        by_pair[pair] = by_pair.get(pair, 0) + 1
        
        hour_str = dt.datetime.fromtimestamp(item['timestamp'], dt.timezone.utc).strftime('%H:00 UTC')
        by_hour[hour_str] = by_hour.get(hour_str, 0) + 1

        liq = item['data']['liquidator'][:10]
        by_liquidator[liq] = by_liquidator.get(liq, 0) + 1
        
        col_dec = item['market']['collateralAsset']['decimals'] or 18
        loan_dec = item['market']['loanAsset']['decimals'] or 6
        col_price = item['market']['collateralAsset']['price']['usd'] if item['market']['collateralAsset']['price'] else 0.0
        loan_price = item['market']['loanAsset']['price']['usd'] if item['market']['loanAsset']['price'] else 1.0
        
        repaid_usd = (int(item['data']['repaidAssets']) / (10**loan_dec)) * (loan_price or 1.0)
        seized_usd = (int(item['data']['seizedAssets']) / (10**col_dec)) * (col_price or 0.0)
        total_repaid_usd += repaid_usd
        total_seized_usd += seized_usd

    print(f"By Chain: {by_chain}")
    print(f"Total Repaid Debt USD: ${total_repaid_usd:,.2f}")
    print(f"Total Seized Collateral USD: ${total_seized_usd:,.2f}")
    gross_bounty = total_seized_usd - total_repaid_usd
    print(f"Total Gross Bounty: ${gross_bounty:,.2f}")
    print("Hourly Distribution:", sorted(by_hour.items()))
    print("Top 5 Markets:", sorted(by_pair.items(), key=lambda x: x[1], reverse=True)[:5])
    print("Top 5 Liquidators:", sorted(by_liquidator.items(), key=lambda x: x[1], reverse=True)[:5])
