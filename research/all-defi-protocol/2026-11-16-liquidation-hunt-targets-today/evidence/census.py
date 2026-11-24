import json,subprocess,collections,datetime as dt,sys
def gql(q):
  r=subprocess.run(['curl','-s','https://blue-api.morpho.org/graphql','-H','content-type: application/json','-d',json.dumps({'query':q})],capture_output=True,text=True)
  j=json.loads(r.stdout)
  if 'errors' in j: print(j['errors'][:2]); sys.exit(1)
  return j['data']
CH='[8453,42161,4663]'
# 1) live risky positions
pos=[];skip=0
while True:
  d=gql('''{ marketPositions(first:1000, skip:%d, orderBy:HealthFactor, orderDirection:Asc,
   where:{chainId_in:%s, borrowShares_gte:"1", healthFactor_lte:1.10}) { items { healthFactor user{address}
   state{borrowAssetsUsd collateralUsd}
   market{ marketId listed lltv morphoBlue{chain{id}} collateralAsset{symbol address} loanAsset{symbol} } } } }'''%(skip,CH))['marketPositions']['items']
  pos+=d
  if len(d)<990: break
  skip+=1000
json.dump(pos,open('pos.json','w'))
# 2) 7d liquidations
TS=int((dt.datetime.now(dt.timezone.utc)-dt.timedelta(days=7)).timestamp())
liq=[];seen=set();skip=0
while True:
  d=gql('''{ marketTransactions(first:1000, skip:%d, orderBy:Timestamp, orderDirection:Desc, where:{type_in:[Liquidation], chainId_in:%s, timestamp_gte:%d}) {
   items { txHash timestamp user{address} market{ marketId listed lltv morphoBlue{chain{id}} collateralAsset{symbol address} loanAsset{symbol decimals price{usd}} }
   data { ... on MarketTransactionLiquidationData { liquidator repaidAssets } } } } }'''%(skip,CH,TS))['marketTransactions']['items']
  new=[i for i in d if (i['txHash'],i['user']['address']) not in seen]
  if not new: break
  for i in new: seen.add((i['txHash'],i['user']['address'])); liq.append(i)
  skip+=1000
json.dump(liq,open('liq7d.json','w'))
print('positions HF<=1.10:',len(pos),' liquidations 7d:',len(liq))
