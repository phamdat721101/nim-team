import json,subprocess,calendar,time,collections
T0=calendar.timegm((2026,11,20,15,35,0))
items=[];skip=0
while True:
  q='{marketTransactions(first:1000,skip:%d,orderBy:Timestamp,orderDirection:Desc,where:{type_in:[Liquidation],chainId_in:[8453,42161,4663,480,1],timestamp_gte:%d}){items{txHash timestamp blockNumber chain{id} user{address} market{marketId collateralAsset{symbol decimals price{usd}} loanAsset{symbol decimals price{usd}}} data{... on MarketTransactionLiquidationData{repaidAssets seizedAssets liquidator badDebtAssets}}}}}'%(skip,T0)
  o=subprocess.run(['curl','-s','-m','60','https://blue-api.morpho.org/graphql','-H','content-type: application/json','--data',json.dumps({'query':q})],capture_output=True,text=True).stdout
  j=json.loads(o)
  if 'errors' in j: print(j['errors'][:1]); break
  it=j['data']['marketTransactions']['items']; items+=it
  if len(it)<1000: break
  skip+=1000
json.dump(items,open('morpho.json','w'))
print('n',len(items))
agg=collections.defaultdict(lambda:[0,0.0,0.0]); liq=collections.Counter(); rows=[]
for x in items:
  m=x['market'];d=x['data']
  rep=int(d['repaidAssets'])/10**m['loanAsset']['decimals']*((m['loanAsset'].get('price') or {}).get('usd') or 0)
  sez=int(d['seizedAssets'])/10**m['collateralAsset']['decimals']*((m['collateralAsset'].get('price') or {}).get('usd') or 0)
  g=sez-rep
  if g>0.5*rep+50 or g<-0.5*rep-50: g=0
  h=time.strftime('%m-%d %HZ',time.gmtime(x['timestamp']))
  k=(x['chain']['id'],h); agg[k][0]+=1; agg[k][1]+=rep; agg[k][2]+=g
  liq[(x['chain']['id'],d['liquidator'])]+= g
  rows.append((round(g,2),x['chain']['id'],time.strftime('%m-%dT%H:%M:%SZ',time.gmtime(x['timestamp'])),m['collateralAsset']['symbol']+'/'+m['loanAsset']['symbol'],round(rep),x['txHash'],d['liquidator'],x['blockNumber']))
for k in sorted(agg): print(k, agg[k][0],'repay$%.0f gross$%.0f'%(agg[k][1],agg[k][2]))
print('TOTAL n',len(items),'gross$%.0f'%sum(v[2] for v in agg.values()))
print('top liquidators');[print(k,'$%.0f'%v) for k,v in liq.most_common(8)]
rows.sort(reverse=True); json.dump(rows,open('rows.json','w'))
for r in rows[:12]: print(r)
