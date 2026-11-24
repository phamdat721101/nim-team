import json
import urllib.request
import datetime as dt

ts_start = int(dt.datetime(2026, 11, 17, 0, 0, 0, tzinfo=dt.timezone.utc).timestamp())
print(f"Querying Morpho GraphQL for liquidations since 2026-11-17 00:00:00 UTC (ts: {ts_start})")

query = """{
  marketTransactions(
    first: 1000
    orderBy: Timestamp
    orderDirection: Desc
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

try:
    with urllib.request.urlopen(req) as resp:
        data = json.loads(resp.read().decode('utf-8'))
        items = data.get('data', {}).get('marketTransactions', {}).get('items', [])
        print(f"Total Morpho Blue Liquidations across ALL chains today (Nov 17): {len(items)}")
        by_chain = {}
        for item in items:
            t = dt.datetime.fromtimestamp(item['timestamp'], dt.timezone.utc).strftime('%H:%M:%S UTC')
            ch = item['market']['morphoBlue']['chain']['id']
            by_chain[ch] = by_chain.get(ch, 0) + 1
            col = item['market']['collateralAsset']['symbol']
            loan = item['market']['loanAsset']['symbol']
            u = item['user']['address']
            liq = item['data']['liquidator']
            dec = item['market']['loanAsset']['decimals']
            p = item['market']['loanAsset']['price']['usd'] or 1.0
            val = (int(item['data']['repaidAssets']) / 10**dec) * p
            print(f"  [{t}] Chain {ch} | {col}/{loan} | Borrower: {u} | Liquidator: {liq} | Repaid: ${val:.2f} USD | Tx: {item['txHash']}")
        print("Breakdown by Chain ID:", by_chain)
except Exception as e:
    print('Error:', e)
