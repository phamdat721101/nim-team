import json,time,urllib.request,statistics,collections
now=int(time.time()); since=now-7*86400
q='{ marketTransactions(first: 1000, orderBy: Timestamp, orderDirection: Desc, where: { type_in: [Liquidation], chainId_in: [42161], timestamp_gte: %d }) { pageInfo { countTotal } items { timestamp txHash data { ... on MarketTransactionLiquidationData { liquidator repaidAssets seizedAssets badDebtAssets } } market { lltv collateralAsset { symbol decimals price { usd } } loanAsset { symbol decimals price { usd } } } } } }'%since
req=urllib.request.Request('https://blue-api.morpho.org/graphql',data=json.dumps({'query':q}).encode(),headers={'content-type':'application/json','user-agent':'research-client'})
d=json.load(urllib.request.urlopen(req,timeout=50))
mt=d['data']['marketTransactions']; items=mt['items']
rows=[]
for it in items:
    m=it['market']; x=it['data']
    ca=m['collateralAsset']; la=m['loanAsset']
    try:
        seized=int(x['seizedAssets'])/10**ca['decimals']*(ca['price']['usd'] or 0)
        rep=int(x['repaidAssets'])/10**la['decimals']*(la['price']['usd'] or 0)
    except Exception: continue
    rows.append(dict(ts=it['timestamp'],tx=it['txHash'],liq=x['liquidator'],pair=f"{ca['symbol']}/{la['symbol']}",repaid_usd=rep,seized_usd=seized,bonus_usd=seized-rep,bad=int(x['badDebtAssets'] or 0)))
b=[r['bonus_usd'] for r in rows]
liqs=collections.Counter(r['liq'] for r in rows)
out=dict(window_from=since,window_to=now,countTotal=mt['pageInfo']['countTotal'],fetched=len(rows),
 gross_bonus_usd=sum(b),median_bonus=statistics.median(b) if b else None,max_bonus=max(b) if b else None,
 repaid_total=sum(r['repaid_usd'] for r in rows),distinct_liquidators=len(liqs),top5=liqs.most_common(5),
 top5_share=sum(c for _,c in liqs.most_common(5))/len(rows) if rows else None,
 pairs=collections.Counter(r['pair'] for r in rows).most_common(8),
 by_day=sorted(collections.Counter(time.strftime('%m-%d',time.gmtime(r['ts'])) for r in rows).items()),
 samples=rows[:5],note='bonus = seized*usd - repaid*usd at CURRENT API price (not historical)')
json.dump(dict(summary=out,rows=rows),open('morpho_arb.json','w'),indent=1)
print(json.dumps(out,indent=1)[:3000])
