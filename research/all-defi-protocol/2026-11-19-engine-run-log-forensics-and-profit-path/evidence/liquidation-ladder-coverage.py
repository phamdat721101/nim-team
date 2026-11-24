import json,subprocess
from collections import defaultdict
reg=json.load(open('/Users/phamdat/biz-team/bd-team/scripts/logs/borrower-registry.json'))
rk={(str(x['chainId']),x['marketId'].lower(),x['userAddress'].lower()) for x in reg}
it=[]
for sk in range(0,10001,1000):
  q='{marketPositions(first:1000,skip:%d,orderBy:HealthFactor,orderDirection:Asc,where:{chainId_in:[8453,42161],healthFactor_lte:1.111,healthFactor_gte:1.0,borrowShares_gte:"1"}){items{healthFactor user{address} market{marketId morphoBlue{chain{id}} listed collateralAsset{symbol} loanAsset{symbol}} state{borrowAssetsUsd}}}}'%sk
  d=json.loads(subprocess.run(['curl','-s','-m','40','https://blue-api.morpho.org/graphql','-H','content-type: application/json','--data',json.dumps({'query':q})],capture_output=True,text=True).stdout)
  b=d['data']['marketPositions']['items']; it+=b
  if len(b)<1000: break
print('raw',len(it),'maxHF',max(x['healthFactor'] for x in it))
it=[x for x in it if x['market']['listed'] and (x['state']['borrowAssetsUsd'] or 0)>=50]
def key(x): return (str(x['market']['morphoBlue']['chain']['id']),x['market']['marketId'].lower(),x['user']['address'].lower())
def ev(x):
  c=x['market']['collateralAsset']['symbol'].upper(); l=x['market']['loanAsset']['symbol'].upper()
  return 'USD' in l and ('BTC' in c or 'ETH' in c)
g=defaultdict(lambda:[0,0.0,0,0])
for x in it:
  k=(x['market']['morphoBlue']['chain']['id'],x['market']['collateralAsset']['symbol']+'/'+x['market']['loanAsset']['symbol'])
  g[k][0]+=1; g[k][1]+=x['state']['borrowAssetsUsd']; g[k][2]+=key(x) in rk; g[k][3]=ev(x)
T=sum(v[1] for v in g.values()); E_=sum(v[1] for v in g.values() if v[3]); R=sum(v[1] for k,v in g.items())
print('listed HF1.0-1.111: n=%d debt$%.1fM | engine-evaluable debt $%.1fM'%(sum(v[0] for v in g.values()),T/1e6,E_/1e6))
for k,v in sorted(g.items(),key=lambda z:-z[1][1])[:14]: print(k,'n=%d debt$%.2fM inReg=%d evaluated=%s'%(v[0],v[1]/1e6,v[2],v[3]))
print('--- debt-weighted coverage, evaluable markets')
for mk in ['cbBTC/USDC','WETH/USDC']:
  for lim in (1.0101,1.0309,1.0526,1.111):
    xs=[x for x in it if x['market']['collateralAsset']['symbol']+'/'+x['market']['loanAsset']['symbol']==mk and x['market']['morphoBlue']['chain']['id']==8453 and x['healthFactor']<=lim]
    a=sum(x['state']['borrowAssetsUsd'] for x in xs); r=[x for x in xs if key(x) in rk]; b=sum(x['state']['borrowAssetsUsd'] for x in r)
    big=sum(x['state']['borrowAssetsUsd'] for x in xs if x['state']['borrowAssetsUsd']>5e6)
    print(mk,'<=%.1f%% drop'%((1-1/lim)*100),'n=%d debt$%.2fM | inReg n=%d debt$%.2fM | >$5M-cap debt $%.2fM'%(len(xs),a/1e6,len(r),b/1e6,big/1e6))
