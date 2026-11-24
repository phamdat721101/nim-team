import json,subprocess,collections,datetime as dt
def gql(q):
  r=subprocess.run(['curl','-s','https://blue-api.morpho.org/graphql','-H','content-type: application/json','-d',json.dumps({'query':q})],capture_output=True,text=True)
  j=json.loads(r.stdout)
  if 'errors' in j: raise SystemExit(j['errors'][:2])
  return j['data']
F='''items { healthFactor user{address} state{borrowAssetsUsd collateralUsd}
 market{ marketId listed lltv oracle{address} morphoBlue{chain{id}} collateralAsset{symbol address price{usd}} loanAsset{symbol} state{liquidityAssetsUsd} } }'''
base=[m['marketId'] for m in json.load(open('base-stock-markets.json'))]
pos=[]
for where in ['{chainId_in:[4663], borrowShares_gte:"1", healthFactor_lte:1.50}','{marketUniqueKey_in:%s, borrowShares_gte:"1"}'%json.dumps(base)]:
  skip=0
  while True:
    d=gql('{ marketPositions(first:1000, skip:%d, orderBy:HealthFactor, orderDirection:Asc, where:%s){ %s } }'%(skip,where,F))['marketPositions']['items']
    pos+=d
    if len(d)<990: break
    skip+=1000
json.dump(pos,open('stock-pos.json','w'))
TS=int((dt.datetime.now(dt.timezone.utc)-dt.timedelta(days=30)).timestamp())
liq=[];seen=set();skip=0
while True:
  d=gql('''{ marketTransactions(first:1000, skip:%d, orderBy:Timestamp, orderDirection:Desc, where:{type_in:[Liquidation], chainId_in:[4663], timestamp_gte:%d}) { items { txHash timestamp user{address}
   market{ marketId listed lltv collateralAsset{symbol} loanAsset{symbol decimals price{usd}} } data { ... on MarketTransactionLiquidationData { liquidator repaidAssets } } } } }'''%(skip,TS))['marketTransactions']['items']
  new=[i for i in d if (i['txHash'],i['user']['address']) not in seen]
  if not new: break
  for i in new: seen.add((i['txHash'],i['user']['address'])); liq.append(i)
  skip+=1000
json.dump(liq,open('rh-liq30d.json','w'))
print('positions',len(pos),'rh liq 30d',len(liq))
