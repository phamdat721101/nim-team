import json,urllib.request,sys,time,collections,concurrent.futures as cf
FILL='0x78ad7ec0e9f89e74012afa58738b6b661c024cb0fd185ee2f616c0a28924bd66'
TR='0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef'
SW={'0xc42079f94a6350d7e6235f29174924f928cc2ac818eb64fed8004e115fbcca67':'UniV3/CL','0x19b47279256b2a23a1665c810c8d55a1758940ee09377d4f8d26497a3577dc83':'PcsV3','0xd78ad95fa46c994b6551d0da85fc275fe613ce37657fb8d5e3d130840159d822':'UniV2','0xb3e2773606abfd36b5bd91394b3a54d1398336c65005baf7bf7a05efeffaf75b':'AeroV2','0x40e9cecb9f5f1f1c5b9c97dec2917b7ee92e57ba5563708daca94dd84ad7112f':'UniV4','0x2170c741c41531aec20e7c107c24eecfdd15e69c9bb0a8dd37b1840b9e0b207b':'BalV2'}
CH={'base':('https://base-rpc.publicnode.com','0x000000008a8330b5d1f43a62bf4c673a49f27ba0',0.2,10000),
    'arb':('https://arb1.arbitrum.io/rpc','0xb274d5f4b833b61b340b654d600a864fb604a87c',0.25,50000)}
def rpc(u,m,p,tries=4):
    for k in range(tries):
        try:
            r=urllib.request.Request(u,json.dumps({"jsonrpc":"2.0","id":1,"method":m,"params":p}).encode(),{'Content-Type':'application/json','User-Agent':'curl/8'})
            j=json.load(urllib.request.urlopen(r,timeout=30))
            if 'error' in j: raise Exception(j['error'])
            return j['result']
        except Exception as e:
            if k==tries-1: raise
            time.sleep(1+k)
H=float(sys.argv[1]); out={}
for n,(u,re,bt,step) in CH.items():
    head=int(rpc(u,'eth_blockNumber',[]),16); s=head-int(H*3600/bt); logs=[]; b=s
    while b<=head:
        e=min(b+step-1,head); logs+=rpc(u,'eth_getLogs',[{"address":re,"fromBlock":hex(b),"toBlock":hex(e),"topics":[FILL]}]); b=e+1
    txs=sorted({l['transactionHash'] for l in logs})
    def get(h): return h,rpc(u,'eth_getTransactionByHash',[h]),rpc(u,'eth_getTransactionReceipt',[h])
    with cf.ThreadPoolExecutor(6) as ex: TX={h:(t,r) for h,t,r in ex.map(get,txs)}
    rows=[]
    for l in logs:
        t,r=TX[l['transactionHash']]; fb=int(l['blockNumber'],16); filler='0x'+l['topics'][2][-40:]
        w=[t['input'][10:][i:i+64] for i in range(0,len(t['input'])-10,64)]
        cand=[]
        for i in range(len(w)-2):
            try: v=int(w[i],16)
            except: continue
            if fb-5000<v<=fb+500 and w[i+1][:24]=='0'*24 and int(w[i+2],16)<=10000: cand.append((v,'0x'+w[i+1][24:],int(w[i+2],16)))
        nf=sum(1 for x in r['logs'] if x['topics'] and x['topics'][0]==FILL)
        ds,ex_,ob=cand[0] if len(cand)>=1 else (None,None,None)
        if ex_ is None: cls='UNDECODED'
        elif int(ex_,16)==0: cls='OPEN'
        elif ex_==filler: cls='EXCLUSIVE'
        elif fb>=ds: cls='POST-EXCL'
        else: cls='OVERRIDE'
        venues=collections.Counter(SW.get(x['topics'][0],None) for x in r['logs'] if x['topics'] and x['topics'][0] in SW)
        base=int(rpc(u,'eth_getBlockByNumber',[l['blockNumber'],False])['baseFeePerGas'],16) if cls!='EXCLUSIVE' else 0
        rows.append(dict(chain=n,tx=l['transactionHash'],blk=fb,idx=int(t['transactionIndex'],16),eoa=t['from'],to=t['to'],sel=t['input'][:10],filler=filler,excl=ex_,ds=ds,obps=ob,cls=cls,nfill=nf,
            venues=dict(venues),gasUsed=int(r['gasUsed'],16),egp=int(r['effectiveGasPrice'],16),base=base,status=int(r['status'],16),
            l1fee=int(r.get('l1Fee','0x0'),16),
            transfers=[(x['address'],'0x'+x['topics'][1][-40:],'0x'+x['topics'][2][-40:],int(x['data'],16) if x['data']!='0x' else 0) for x in r['logs'] if x['topics'] and x['topics'][0]==TR and len(x['topics'])==3]))
    out[n]=rows
    c=collections.Counter(x['cls'] for x in rows); print(n,f'{H}h fills',len(rows),'txs',len(txs),dict(c))
json.dump(out,open('retail-rows.json','w'))
