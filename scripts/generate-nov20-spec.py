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

by_chain = {}
by_pair = {}
base_volume = 0.0
parsed_items = []

for item in items:
    ch = item['market']['morphoBlue']['chain']['id']
    by_chain[str(ch)] = by_chain.get(str(ch), 0) + 1
    col_sym = item['market']['collateralAsset']['symbol']
    loan_sym = item['market']['loanAsset']['symbol']
    pair = f"{col_sym}/{loan_sym}"
    by_pair[pair] = by_pair.get(pair, 0) + 1

    col_dec = item['market']['collateralAsset']['decimals'] or 18
    loan_dec = item['market']['loanAsset']['decimals'] or 6
    col_price = item['market']['collateralAsset']['price']['usd'] if item['market']['collateralAsset']['price'] else 0.0
    loan_price = item['market']['loanAsset']['price']['usd'] if item['market']['loanAsset']['price'] else 1.0

    repaid_usd = (int(item['data']['repaidAssets']) / (10**loan_dec)) * (loan_price or 1.0)
    seized_usd = (int(item['data']['seizedAssets']) / (10**col_dec)) * (col_price or 0.0)
    bonus_usd = max(0.0, seized_usd - repaid_usd)

    if ch == 8453:
        base_volume += repaid_usd

    parsed_items.append({
        "txHash": item['txHash'],
        "timestampUtc": dt.datetime.fromtimestamp(item['timestamp'], dt.timezone.utc).strftime('%Y-%m-%d %H:%M:%S UTC'),
        "chainId": ch,
        "market": pair,
        "repaidDebtUsd": round(repaid_usd, 2),
        "seizedCollateralUsd": round(seized_usd, 2),
        "estimatedBonusUsd": round(bonus_usd, 2),
        "borrower": item['user']['address'],
        "liquidator": item['data']['liquidator']
    })

# Sort by repaid debt
parsed_items.sort(key=lambda x: x['repaidDebtUsd'], reverse=True)

spec = {
    "specVersion": "1.0.0",
    "name": "yesterday-missed-trades-spec-20261120",
    "generatedAt": dt.datetime.now(dt.timezone.utc).isoformat(),
    "intent": "Forensic Audit Of Yesterday (2026-11-20) Missed Trades Across Morpho Blue, Aave v3, Robinhood & Relayer Ecosystem",
    "auditDate": "2026-11-20",
    "summary": {
        "totalOnChainMorphoLiquidations": len(items),
        "byChain": by_chain,
        "baseTotalRepaidDebtUsd": round(base_volume, 2),
        "cascadePeakWindow": "15:00 UTC - 15:30 UTC (596 liquidations, $318.8k gross value)",
        "svrExclusivityRatio": "98.5% of Morpho gross value ($314.2k) captured by Chainlink SVR Atlas auction (0x583dcfef) at block tx index 2",
        "publicReachablePool": "≈ $7.3k gross ($2.7k on Arbitrum Aave, $4.6k on Base push-feed markets)",
        "aaveArbitrumLiquidations": "36 liquidations, $53.6k debt covered, winner 0x8ad1ae9d at 0.04 gwei priority",
        "aaveBaseLiquidations": "35 liquidations, $103.7k debt covered"
    },
    "rootCausesWhyEngineMissed": [
        {
            "category": "INFRASTRUCTURE_SLEEP",
            "description": "Mac host entered clamshell/maintenance sleep repeatedly throughout the night and day because caffeinate assertions were disabled (PreventSystemSleep=0), freezing the Node daemon."
        },
        {
            "category": "OPERATIONAL_RESTART_DURING_PEAK",
            "description": "Engine was redeployed at 15:21:07 UTC at the exact peak of the crash cascade ($280.6k already landed), truncating the engine log and missing the largest liquidity shock of the week."
        },
        {
            "category": "SVR_ATLAS_BUNDLE_EXCLUSIVITY",
            "description": "Base Morpho cbBTC, WETH, cbDOGE liquidations are bundled atomically at tx index 2 with Chainlink SVR updates via Atlas contract 0x583dcfef at 15 gwei, unfrontrunnable from public mempool."
        },
        {
            "category": "REGISTRY_COVERAGE_GAP",
            "description": "Arbitrum Aave registry contained only 722 borrowers; 31 out of 36 liquidation victims were absent from the index."
        },
        {
            "category": "GENERIC_PRICE_TRIGGER_FALSE_POSITIVES",
            "description": "Trigger radar computed triggers from generic Chainlink prices rather than protocol on-chain getAssetPrice/getUserAccountData. Probed 60-90s early, got 'position is healthy' revert, then backed off during the exact block when oracle updated."
        },
        {
            "category": "ZOMBIE_REGISTRY_POLLUTION",
            "description": "197 out of 779 Aave targets had $0.00 on-chain debt (closed/repaid), perpetually throwing 0x930bb771 HealthFactorNotBelowThreshold and consuming simulation capacity."
        },
        {
            "category": "FROZEN_RESERVE_COLLATERAL_MISMATCH",
            "description": "Target 0xfb702e95 (HF 0.9817, $1,854 debt) was mapped to USDC/WETH instead of real LUSD/wstETH. LUSD is frozen on Arbitrum Aave with <$20 DEX liquidity, trapping it as unliquidatable."
        },
        {
            "category": "LANE_6_UNISWAPX_ZERO_ROUTER",
            "description": "UniswapX filler service passed swapRouter=0x0 and swapData=0x, ensuring all fill callbacks reverted during flashloan debt repayment."
        }
    ],
    "topMissedLiquidations": parsed_items[:15],
    "upgradesToHitInstantProfitNow": [
        {
            "id": "U1_PURGE_DEAD_BORROWERS",
            "action": "Purge all 197 borrowers with debt < $1.0 from borrowerRegistry on startup to eliminate 0x930bb771 simulation loops."
        },
        {
            "id": "U2_ONCHAIN_HF_DRIVEN_TRIGGER",
            "action": "Replace generic price trigger with chunked on-chain getUserAccountData multicall for top 50 near-frontier borrowers (HF < 1.05)."
        },
        {
            "id": "U3_BLACKLIST_FROZEN_LUSD",
            "action": "Add LUSD (0x93b346b6BC2548dA6A1E7d98E9a421B42541425b) to ZOMBIE_DENYLIST to eliminate 0x979b5ce8 transfer reverts."
        },
        {
            "id": "U4_EXPAND_ARB_AAVE_INDEX",
            "action": "Ingest complete historical Arbitrum Aave v3 borrower set (expand from 722 to ~2,500 active borrowers) from Borrow/Supply events."
        },
        {
            "id": "U5_BASE_PUSH_FEED_BACKRUNNING",
            "action": "Target push-feed Morpho markets (cbETH, AERO, cbZEC) and non-SVR Aave reserves with 2-5 gwei priority gas backruns immediately upon oracle update."
        },
        {
            "id": "U6_HOST_PERSISTENCE",
            "action": "Ensure host sleep prevention is active or migrate to continuous VPS daemon to eliminate multi-hour sleep paralysis."
        }
    ]
}

with open('.nim/yesterday-missed-trades-spec-20261120.json', 'w') as f:
    json.dump(spec, f, indent=2)

print("Generated .nim/yesterday-missed-trades-spec-20261120.json successfully.")
