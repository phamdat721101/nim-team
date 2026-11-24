import json,urllib.request,collections,sys,time
RPC=sys.argv[2] if len(sys.argv)>2 else 'https://arb1.arbitrum.io/rpc'
d=json.load(open(sys.argv[1]))['data']
def rpc(m,p):
    r=urllib.request.Request(RPC,json.dumps({'jsonrpc':'2.0','id':1,'method':m,'params':p}).encode(),{'Content-Type':'application/json','User-Agent':'curl/8.0'})
    return json.load(urllib.request.urlopen(r,timeout=60))
FIX={'0x82af49447d8a07e3bd95bd0d56f35241523fbab1':1657.51,'0x2f2a2543b76a4166549f7aab2e75bef0aefc5b0f':59246.1,'0xaf88d065e77c8cc2239327c5edb3a432268e5831':1,'0xfd086bc7cd5c481dcc9c85ebe478a1c0b69fcbb9':1,'0xff970a61a04b1ca14834a43f5de4533ebddb5cc8':1}
price={a['address'].lower():(FIX.get(a['address'].lower()) or float((a['usd_price'] or {}).get('value') or 0),a['decimals']) for a in d['assets'] if a.get('address')}
pools={}
for p in d['pools']:
    a=p['reference'].get('address')
    if not a: continue
    t=sorted(x.split(':')[-1].lower() for x in p['asset_ids'])
    pools[a.lower()]=(t[0],t[1],p['protocol'],p['family'])
V3='0xc42079f94a6350d7e6235f29174924f928cc2ac818eb64fed8004e115fbcca67'
PCS='0x19b47279256b2a23a1665c810c8d55a1758940ee09377d4f8d26497a3577dc83'
V2='0xd78ad95fa46c994b6551d0da85fc275fe613ce37657fb8d5e3d130840159d822'
head=int(rpc('eth_blockNumber',[])['result'],16); span=int(sys.argv[3]) if len(sys.argv)>3 else 14400
logs=[];t0=time.time();step=3600
for s in range(head-span,head,step):
    r=rpc('eth_getLogs',[{'fromBlock':hex(s),'toBlock':hex(min(s+step-1,head)),'address':list(pools),'topics':[[V3,PCS,V2]]}])
    if 'error' in r: print('ERR',r['error']); sys.exit(1)
    logs+=r['result']
print('blocks',span,'logs',len(logs),'secs',round(time.time()-t0,1),file=sys.stderr)
def s256(h): v=int(h,16); return v-(1<<256) if v>=1<<255 else v
tx=collections.defaultdict(lambda: collections.Counter()); txpools=collections.defaultdict(set); txblk={}
for l in logs:
    a=l['address'].lower(); t0_,t1_=pools[a][:2]; data=l['data'][2:]; w=[data[i:i+64] for i in range(0,len(data),64)]
    if l['topics'][0]==V2:
        d0=int(w[0],16)-int(w[2],16); d1=int(w[1],16)-int(w[3],16)
    else:
        d0=s256(w[0]); d1=s256(w[1])
    h=l['transactionHash']; tx[h][t0_]-=d0; tx[h][t1_]-=d1; txpools[h].add(a); txblk[h]=int(l['blockNumber'],16)
def usd(tok,amt):
    p,dec=price.get(tok,(0,18)); return amt/10**dec*p
arbs=[]
for h,net in tx.items():
    if len(txpools[h])<2: continue
    vals={t:usd(t,v) for t,v in net.items() if v!=0}
    if not vals or min(vals.values())<-0.01: continue
    g=sum(vals.values())
    if g>0: arbs.append((g,h,len(txpools[h]),[ (pools[p][2],) for p in txpools[h]]))
arbs.sort(reverse=True)
json.dump([{'gross':g,'tx':h,'npools':n,'venues':[v[0] for v in vs],'block':txblk[h]} for g,h,n,vs in arbs],open('gt_arbs.json','w'))
print('multi-pool txs',sum(1 for h in tx if len(txpools[h])>=2),'closed-loop profitable',len(arbs),'gross $%.2f'%sum(a[0] for a in arbs))
for g,h,n,vs in arbs[:15]: print('$%.3f'%g,h[:14],n,sorted({v[0] for v in vs}))
