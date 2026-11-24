import json,subprocess,sys,datetime as d
since=int(d.datetime(2026,11,17,12,tzinfo=d.timezone.utc).timestamp())
q='''{ marketTransactions(first:1000, orderBy:Timestamp, orderDirection:Desc,
 where:{type_in:[Liquidation], chainId_in:[8453,42161,4663], timestamp_gte:%d}) {
 items { txHash timestamp chain{id} user{address}
  market{ marketId listed lltv collateralAsset{symbol decimals price{usd}} loanAsset{symbol decimals price{usd}} }
  data { ... on MarketTransactionLiquidationData { liquidator repaidAssets seizedAssets badDebtAssets } } } } }'''%since
r=subprocess.run(['curl','-s','https://api.morpho.org/graphql','-H','content-type: application/json','-d',json.dumps({'query':q})],capture_output=True,text=True).stdout
j=json.loads(r)
if 'errors' in j: print(j['errors']); sys.exit()
it=j['data']['marketTransactions']['items']
json.dump(it,open(sys.argv[1],'w'))
for x in sorted(it,key=lambda x:x['timestamp']):
  m=x['market'];D=x['data']
  rep=int(D['repaidAssets'])/10**m['loanAsset']['decimals']*((m['loanAsset']['price'] or {}).get('usd') or 0)
  sz=int(D['seizedAssets'])/10**m['collateralAsset']['decimals']*((m['collateralAsset']['price'] or {}).get('usd') or 0)
  print(d.datetime.utcfromtimestamp(x['timestamp']).strftime('%m-%d %H:%M'),x['chain']['id'],f"{m['collateralAsset']['symbol']}/{m['loanAsset']['symbol']}",'L' if m['listed'] else 'U',f"rep=${rep:,.2f} seize=${sz:,.2f} gross=${sz-rep:,.2f}",x['user']['address'][:10],D['liquidator'][:10],x['txHash'][:12])
