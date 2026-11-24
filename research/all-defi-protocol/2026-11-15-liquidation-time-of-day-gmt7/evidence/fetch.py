import json,subprocess,sys,time
chain=int(sys.argv[1]); out=sys.argv[2]
seen=set(); rows=[]; ts=0; pages=0
while True:
  q='{ marketTransactions(first:1000, orderBy:Timestamp, orderDirection:Asc, where:{type_in:[Liquidation], chainId_in:[%d], timestamp_gte:%d}) { items { txHash timestamp user{address} market{ marketId listed collateralAsset{symbol decimals priceUsd:price{usd}} loanAsset{symbol decimals price{usd}} } data { ... on MarketTransactionLiquidationData { liquidator repaidAssets seizedAssets badDebtAssets } } } } }'%(chain,ts)
  r=subprocess.run(['curl','-s','-m','90','https://blue-api.morpho.org/graphql','-H','content-type: application/json','-d',json.dumps({'query':q})],capture_output=True,text=True).stdout
  d=json.loads(r)
  if 'errors' in d: print('ERR',d['errors'][0]['message'][:300]); break
  it=d['data']['marketTransactions']['items']; pages+=1; new=0
  for x in it:
    k=(x['txHash'],x['user']['address'],x['market']['marketId'])
    if k in seen: continue
    seen.add(k); rows.append(x); new+=1
  if len(it)<900 or new==0: break
  ts=it[-1]['timestamp']
json.dump(rows,open(out,'w')); print(chain,'rows',len(rows),'pages',pages)
