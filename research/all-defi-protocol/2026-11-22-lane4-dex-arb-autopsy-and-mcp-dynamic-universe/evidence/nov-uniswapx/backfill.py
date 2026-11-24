import json,urllib.request,sys,time,os,collections,datetime as dt
FILL='0x78ad7ec0e9f89e74012afa58738b6b661c024cb0fd185ee2f616c0a28924bd66'
TR='0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef'
WD='0x7fcf532c15f0a6db0bd6d0e038bea71d30d808c7d98cb3bf7268a95bf5081b65'
CH={'base':dict(u='https://base-rpc.publicnode.com',re='0x000000008a8330b5d1f43a62bf4c673a49f27ba0',step=10000,
          weth='0x4200000000000000000000000000000000000006',stab={'0x833589fcd6edb6e08f4c7c32d4f71b54bda02913':6,'0xfde4c96c8593536e31f229ea8f37b2ada2699bb2':6,'0x50c5725949a6f0c72e6c4a641f24049a917db0cb':18}),
    'arb':dict(u='https://arb1.arbitrum.io/rpc',re='0xb274d5f4b833b61b340b654d600a864fb604a87c',step=50000,
          weth='0x82af49447d8a07e3bd95bd0d56f35241523fbab1',stab={'0xaf88d065e77c8cc2239327c5edb3a432268e5831':6,'0xfd086bc7cd5c481dcc9c85ebe478a1c0b69fcbb9':6,'0xff970a61a04b1ca14834a43f5de4533ebddb5cc8':6})}
def post(u,payload,tries=9):
    for k in range(tries):
        try:
            r=urllib.request.Request(u,json.dumps(payload).encode(),{'Content-Type':'application/json','User-Agent':'curl/8'})
            return json.load(urllib.request.urlopen(r,timeout=60))
        except Exception as e:
            print('retry',k,str(e)[:80],file=sys.stderr,flush=True)
            if k==tries-1: raise
            time.sleep(min(90,3*2**k))
def rpc(u,m,p):
    for k in range(6):
        j=post(u,{"jsonrpc":"2.0","id":1,"method":m,"params":p})
        if 'error' in j:
            if k==5: raise Exception(j['error'])
            time.sleep(2*(k+1)); continue
        return j['result']
BS=int(os.environ.get('BS','40'))
def batch(u,calls,size=None):
    size=min(size or BS,BS)
    if size<=1:
        import concurrent.futures as cf
        with cf.ThreadPoolExecutor(6) as ex: return list(ex.map(lambda mp: rpc(u,mp[0],mp[1]), calls))
    out=[]
    for i in range(0,len(calls),size):
        chunk=calls[i:i+size]
        for k in range(6):
            try:
                j=post(u,[{"jsonrpc":"2.0","id":n,"method":m,"params":p} for n,(m,p) in enumerate(chunk)])
                if isinstance(j,dict) or any('error' in x for x in j): raise Exception(str(j)[:200])
                j=sorted(j,key=lambda x:x['id']); out+=[x['result'] for x in j]; break
            except Exception as e:
                if k==5:  # fall back to single calls
                    out+=[rpc(u,m,p) for m,p in chunk]
                else: time.sleep(2*(k+1))
    return out
def blk_ts(u,b): return int(rpc(u,'eth_getBlockByNumber',[hex(b),False])['timestamp'],16)
def block_at(u,ts,lo,hi):
    while lo<hi:
        m=(lo+hi)//2
        if blk_ts(u,m)<ts: lo=m+1
        else: hi=m
    return lo
def decode(inp,fb):
    w=[inp[10:][i:i+64] for i in range(0,len(inp)-10,64)]; c=[]
    for i in range(len(w)-2):
        try: v=int(w[i],16)
        except: continue
        if fb-5000<v<=fb+500 and w[i+1][:24]=='0'*24 and len(w[i+2])==64 and int(w[i+2],16)<=10000: c.append((v,'0x'+w[i+1][24:],int(w[i+2],16)))
    return c
chain=sys.argv[1]; C=CH[chain]; u=C['u']; os.makedirs(chain,exist_ok=True)
start=dt.datetime(2026,11,1,tzinfo=dt.timezone.utc); end=dt.datetime.now(dt.timezone.utc)
head=int(rpc(u,'eth_blockNumber',[]),16)
LO=max(1,head-int(((end-start).days+3)*86400*(5 if chain=='base' else 4)))
d=start
while d<end:
    fn=f'{chain}/{d:%Y-%m-%d}.json'; d2=min(d+dt.timedelta(days=1),end)
    if os.path.exists(fn) and d2<end-dt.timedelta(hours=1): d=d2; continue
    b0=block_at(u,int(d.timestamp()),LO,head); b1=block_at(u,int(d2.timestamp()),b0,head)-1 if d2<end else head
    print('stage blocks',chain,f'{d:%m-%d}',b0,b1,time.strftime('%X'),file=sys.stderr,flush=True)
    logs=[]; b=b0
    while b<=b1:
        e=min(b+C['step']-1,b1); logs+=rpc(u,'eth_getLogs',[{"address":C['re'],"fromBlock":hex(b),"toBlock":hex(e),"topics":[FILL]}]); b=e+1
    print('stage logs',len(logs),time.strftime('%X'),file=sys.stderr,flush=True)
    hashes=sorted({l['transactionHash'] for l in logs})
    txs=dict(zip(hashes,batch(u,[('eth_getTransactionByHash',[h]) for h in hashes])))
    rows=[]
    for l in logs:
        t=txs[l['transactionHash']]; fb=int(l['blockNumber'],16); filler='0x'+l['topics'][2][-40:]; swapper='0x'+l['topics'][3][-40:]
        c=decode(t['input'],fb)
        if not c: cls,ds,ex,ob='UNDECODED',None,None,None
        else:
            ds,ex,ob=c[0]
            cls='OPEN' if int(ex,16)==0 else 'EXCLUSIVE' if ex==filler else ('POST-EXCL' if fb>=ds else 'OVERRIDE')
        rows.append(dict(tx=l['transactionHash'],blk=fb,filler=filler,swapper=swapper,eoa=t['from'].lower(),to=(t['to'] or '').lower(),cls=cls,ds=ds,excl=ex,obps=ob,idx=int(t['transactionIndex'],16)))
    reach=[r for r in rows if r['cls'] in ('OPEN','POST-EXCL','OVERRIDE')]
    rcs=dict(zip([r['tx'] for r in reach],batch(u,[('eth_getTransactionReceipt',[r['tx']]) for r in reach],20)))
    for r in reach:
        rc=rcs[r['tx']]; me={r['filler'],r['eoa']}; net=collections.defaultdict(int); vol=0
        for x in rc['logs']:
            if not x['topics']: continue
            if x['topics'][0]==TR and len(x['topics'])==3:
                a=x['address'].lower(); f='0x'+x['topics'][1][-40:]; to='0x'+x['topics'][2][-40:]; v=int(x['data'],16) if x['data']!='0x' else 0
                if to in me: net[a]+=v
                if f in me: net[a]-=v
                if r['swapper'] in (f,to):
                    if a in C['stab']: vol=max(vol,v/10**C['stab'][a])
                    elif a==C['weth']: vol=max(vol,-(v/1e18))  # negative marks ETH units
        r['net']={a:v for a,v in net.items() if v}; r['vol']=vol
        r['gasEth']=(int(rc['gasUsed'],16)*int(rc['effectiveGasPrice'],16)+int(rc.get('l1Fee','0x0'),16))/1e18
        r['status']=int(rc['status'],16)
    # daily ETH price from swapper USDC<->WETH settlements is hard; store raw; price later
    json.dump(dict(day=f'{d:%Y-%m-%d}',b0=b0,b1=b1,rows=rows),open(fn,'w'))
    cnt=collections.Counter(r['cls'] for r in rows)
    print(chain,f'{d:%Y-%m-%d}',b0,b1,'fills',len(rows),dict(cnt),flush=True)
    d=d2
print(chain,'DONE',flush=True)
