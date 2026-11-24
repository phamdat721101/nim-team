import json,re,datetime as dt,collections
g=json.load(open('gt.json'))
# engine-down intervals from log gaps >60s
gaps=[];prev=None
for line in open('win.log',errors='ignore'):
    m=re.match(r'^\[(\S+?)Z\]',line)
    if not m: continue
    d=dt.datetime.fromisoformat(m.group(1)).replace(tzinfo=dt.timezone.utc)
    if prev and (d-prev).total_seconds()>60: gaps.append((prev,d))
    prev=d
def down(ts):
    d=dt.datetime.fromtimestamp(ts,dt.timezone.utc)
    return any(a<=d<=b for a,b in gaps)
hour=collections.defaultdict(lambda:[0,0.0,0.0]); mk=collections.defaultdict(lambda:[0,0.0]); liqr=collections.defaultdict(lambda:[0,0.0]); awake=asleep=0.0; big=[]
for x in g['morpho']:
    m=x['market'];d=x['data']
    rep=int(d['repaidAssets'])/10**m['loanAsset']['decimals']*((m['loanAsset'].get('price') or {}).get('usd') or 0)
    sez=int(d['seizedAssets'])/10**m['collateralAsset']['decimals']*((m['collateralAsset'].get('price') or {}).get('usd') or 0)
    gr=sez-rep; h=dt.datetime.fromtimestamp(x['timestamp'],dt.timezone.utc).strftime('%m-%d %H'); dn=down(x['timestamp'])
    hour[h][0]+=1;hour[h][1]+=rep;hour[h][2]+=gr
    k=f"{x['chain']['id']} {m['collateralAsset']['symbol']}/{m['loanAsset']['symbol']}"; mk[k][0]+=1; mk[k][1]+=gr
    liqr[d['liquidator'][:10]][0]+=1; liqr[d['liquidator'][:10]][1]+=gr
    if dn: asleep+=gr
    else: awake+=gr
    if gr>50: big.append((dt.datetime.fromtimestamp(x['timestamp'],dt.timezone.utc).strftime('%H:%M:%S'),k,round(rep),round(gr,2),'DOWN' if dn else 'UP',x['user']['address'][:10],d['liquidator'][:10],x['txHash'][:12]))
print('hour  n  repay  gross');[print(h,*[round(v,1) if isinstance(v,float) else v for v in hour[h]]) for h in sorted(hour)]
print('markets');[print(k,v[0],round(v[1],2)) for k,v in sorted(mk.items(),key=lambda kv:-kv[1][1])]
print('liquidators');[print(k,v[0],round(v[1],2)) for k,v in sorted(liqr.items(),key=lambda kv:-kv[1][1])[:8]]
print('gross while engine UP',round(awake,2),'DOWN',round(asleep,2))
print('big');[print(b) for b in sorted(big)]
for c in ('arb','base'): print(c,'aave liqs',len(g[c]))
