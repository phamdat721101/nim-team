import json,urllib.request,collections,sys,time
RPC='https://arb1.arbitrum.io/rpc'; H={'Content-Type':'application/json','User-Agent':'curl/8.0'}
def post(body):
    for k in range(6):
        try: return json.load(urllib.request.urlopen(urllib.request.Request(RPC,json.dumps(body).encode(),H),timeout=90))
        except urllib.error.HTTPError as e:
            if e.code!=429: raise
            time.sleep(1.5*(k+1))
    raise RuntimeError('rate-limited')
def rpc(m,p): return post({'jsonrpc':'2.0','id':1,'method':m,'params':p})
ETH=float(sys.argv[1]); BTC=float(sys.argv[2]); span=int(sys.argv[3])
P={'0x82af49447d8a07e3bd95bd0d56f35241523fbab1':(ETH,18),'0xaf88d065e77c8cc2239327c5edb3a432268e5831':(1,6),'0xfd086bc7cd5c481dcc9c85ebe478a1c0b69fcbb9':(1,6),'0xff970a61a04b1ca14834a43f5de4533ebddb5cc8':(1,6),'0xda10009cbd5d07dd0cecc66161fc93d7c9000da1':(1,18),'0x2f2a2543b76a4166549f7aab2e75bef0aefc5b0f':(BTC,8),'0xcbb7c0000ab88b473b1f5afd9ef808440eed33bf':(BTC,8),'0x912ce59144191c1204e64559fe8253a0e49e6548':(0.1132,18),'0x5979d7b546e38e414f7e9822514be443a4800529':(ETH*1.2296,18),'0x35751007a407ca6feffe80b3cb397736d2cf4dbe':(ETH*1.07,18),'0xec70dcb4a1efa46b8f2d97c310c9c4790ba5ffa8':(ETH*1.13,18)}
V3='0xc42079f94a6350d7e6235f29174924f928cc2ac818eb64fed8004e115fbcca67';PCS='0x19b47279256b2a23a1665c810c8d55a1758940ee09377d4f8d26497a3577dc83';V2='0xd78ad95fa46c994b6551d0da85fc275fe613ce37657fb8d5e3d130840159d822'
head=int(rpc('eth_blockNumber',[])['result'],16); logs=[]; t=time.time()
for s in range(head-span,head,2000):
    r=rpc('eth_getLogs',[{'fromBlock':hex(s),'toBlock':hex(min(s+1999,head)),'topics':[[V3,PCS,V2]]}])
    if 'error' in r: print('ERR',r['error']); sys.exit(1)
    logs+=r['result']
pools=sorted({l['address'].lower() for l in logs})
print('blocks',span,'swaps',len(logs),'pools',len(pools),'fetch s',round(time.time()-t,1),file=sys.stderr)
# multi-swap txs only -> fewer token lookups
bytx=collections.defaultdict(list)
for l in logs: bytx[l['transactionHash']].append(l)
multi={h:v for h,v in bytx.items() if len({l['address'] for l in v})>=2}
need=sorted({l['address'].lower() for v in multi.values() for l in v})
tok={}
for i in range(0,len(need),10):
    chunk=need[i:i+10]; body=[]
    for j,a in enumerate(chunk):
        body.append({'jsonrpc':'2.0','id':2*j,'method':'eth_call','params':[{'to':a,'data':'0x0dfe1681'},'latest']})
        body.append({'jsonrpc':'2.0','id':2*j+1,'method':'eth_call','params':[{'to':a,'data':'0xd21220a7'},'latest']})
    res={x['id']:x.get('result') for x in post(body)}
    for j,a in enumerate(chunk):
        r0,r1=res.get(2*j),res.get(2*j+1)
        if r0 and r1 and len(r0)>=66: tok[a]=('0x'+r0[-40:],'0x'+r1[-40:])
def s256(h): v=int(h,16); return v-(1<<256) if v>=1<<255 else v
arbs=[]
for h,v in multi.items():
    net=collections.Counter(); ok=True
    for l in v:
        a=l['address'].lower()
        if a not in tok: ok=False;break
        w=[l['data'][2:][i:i+64] for i in range(0,len(l['data'])-2,64)]
        if l['topics'][0]==V2: d0=int(w[0],16)-int(w[2],16); d1=int(w[1],16)-int(w[3],16)
        else: d0=s256(w[0]); d1=s256(w[1])
        net[tok[a][0]]-=d0; net[tok[a][1]]-=d1
    if not ok: continue
    nz={k:x for k,x in net.items() if x!=0}
    if not nz or any(x<0 for x in nz.values()): continue   # strict closed loop: nothing paid in net
    usd=sum(x/10**P[k][1]*P[k][0] for k,x in nz.items() if k in P)
    if usd<=0: continue
    arbs.append({'tx':h,'gross':usd,'nswaps':len(v),'block':int(v[0]['blockNumber'],16),'tokens':list(nz)})
# gas for top arbs
arbs.sort(key=lambda a:-a['gross'])
top=arbs[:120]
for i in range(0,len(top),10):
    body=[{'jsonrpc':'2.0','id':j,'method':'eth_getTransactionReceipt','params':[a['tx']]} for j,a in enumerate(top[i:i+10])]
    for x in post(body):
        r=x.get('result'); a=top[i+x['id']]
        if r: a['gas']=int(r['gasUsed'],16)*int(r['effectiveGasPrice'],16)/1e18*ETH; a['to']=r['to']; a['idx']=int(r['transactionIndex'],16)
json.dump(arbs,open('gt_all.json','w'))
g=sum(a['gross'] for a in arbs); gas=sum(a.get('gas',0) for a in top)
print('multi-pool txs',len(multi),'closed-loop arbs',len(arbs),'gross $%.2f'%g,'| top%d gross $%.2f gas $%.2f net $%.2f'%(len(top),sum(a['gross'] for a in top),gas,sum(a['gross'] for a in top)-gas))
bots=collections.Counter(); bnet=collections.Counter()
for a in top: bots[a.get('to')]+=1; bnet[a.get('to')]+=a['gross']-a.get('gas',0)
print('distinct bot contracts',len(bots)); [print(' ',k,c,'net $%.2f'%bnet[k]) for k,c in bots.most_common(8)]
for a in arbs[:10]: print(' $%.2f gross gas $%.3f'%(a['gross'],a.get('gas',0)),a['tx'][:14],'swaps',a['nswaps'],'idx',a.get('idx'))
sz=[a['gross'] for a in arbs]; print('size buckets', {k:sum(1 for x in sz if lo<=x<hi) for k,(lo,hi) in {'<0.05':(0,.05),'0.05-0.5':(.05,.5),'0.5-5':(.5,5),'>5':(5,1e9)}.items()})
