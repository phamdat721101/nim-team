import json,subprocess,sys,collections,datetime as dt
TS=int(dt.datetime(2026,11,15,tzinfo=dt.timezone.utc).timestamp())
Q='''{ marketTransactions(first:1000, skip:%d, orderBy:Timestamp, orderDirection:Desc,
 where:{type_in:[Liquidation], chainId_in:[8453,42161,4663], timestamp_gte:%d}) {
 items { txHash timestamp user{address} market{ marketId lltv morphoBlue{chain{id}} collateralAsset{symbol decimals price{usd}} loanAsset{symbol decimals price{usd}} }
 data { ... on MarketTransactionLiquidationData { liquidator repaidAssets seizedAssets badDebtAssets } } } } }'''
items=[];seen=set();skip=0
while True:
  r=subprocess.run(['curl','-s','https://blue-api.morpho.org/graphql','-H','content-type: application/json','-d',json.dumps({'query':Q%(skip,TS)})],capture_output=True,text=True)
  j=json.loads(r.stdout)
  if 'errors' in j: print(j['errors']);sys.exit(1)
  new=[i for i in j['data']['marketTransactions']['items'] if i['txHash']+i['user']['address'] not in seen]
  if not new: break
  for i in new: seen.add(i['txHash']+i['user']['address']); items.append(i)
  skip+=1000
json.dump(items,open('liqs.json','w'))
reg=json.load(open('/Users/phamdat/biz-team/bd-team/scripts/logs/borrower-registry.json'))
rows=reg if isinstance(reg,list) else reg.get('borrowers',reg)
rows=list(rows.values()) if isinstance(rows,dict) else rows
regk={(r.get('chainId'),r.get('userAddress','').lower(),(r.get('marketId') or '').lower()):r for r in rows}
regu={(r.get('chainId'),r.get('userAddress','').lower()) for r in rows}
log=open('/Users/phamdat/biz-team/bd-team/scripts/logs/fast-multi-sentinel.log').read().lower()
out=[]
for i in items:
  ch=i['market']['morphoBlue']['chain']['id']; u=i['user']['address'].lower(); m=i['market']['marketId'].lower()
  la=i['market']['loanAsset']; rep=int(i['data']['repaidAssets'])/10**la['decimals']*(la['price']['usd'] or 0)
  t=dt.datetime.fromtimestamp(i['timestamp'],dt.timezone.utc)
  out.append(dict(t=t.strftime('%m-%d %H:%M'),ch=ch,pair=i['market']['collateralAsset']['symbol']+'/'+la['symbol'],rep=round(rep,2),
    inReg=(ch,u,m) in regk, userInReg=(ch,u) in regu, inLog=u in log, liq=i['data']['liquidator'][:10],
    regHf=(regk.get((ch,u,m)) or {}).get('lastUpdatedHf')))
print('total',len(out),'by chain',collections.Counter(o['ch'] for o in out))
print('repaid USD by chain',{c:round(sum(o['rep'] for o in out if o['ch']==c)) for c in (8453,42161,4663)})
print('inReg (user+market)',sum(o['inReg'] for o in out),'userInReg',sum(o['userInReg'] for o in out),'seen in log',sum(o['inLog'] for o in out))
print('liquidators',collections.Counter(o['liq'] for o in out).most_common(6))
print('repaid>=50 events:')
for o in sorted(out,key=lambda o:o['t']):
  if o['rep']>=50: print(o)
