import json,urllib.request,time,collections
T='0x78ad7ec0e9f89e74012afa58738b6b661c024cb0fd185ee2f616c0a28924bd66'
RPC={42161:'https://arb1.arbitrum.io/rpc',8453:'https://base-rpc.publicnode.com'}
STABLE={'0xaf88d065e77c8cc2239327c5edb3a432268e5831','0xfd086bc7cd5c481dcc9c85ebe478a1c0b69fcbb9','0x833589fcd6edb6e08f4c7c32d4f71b54bda02913'}
def rpc(u,m,p):
    r=urllib.request.Request(u,json.dumps({"jsonrpc":"2.0","id":1,"method":m,"params":p}).encode(),{'Content-Type':'application/json','User-Agent':'curl/8'})
    return json.load(urllib.request.urlopen(r,timeout=30))['result']
for c in (42161,8453):
    O=json.load(open(f'uxapi/filled-{c}.json'))['orders']; cls=collections.Counter(); rows=[]
    for o in O:
        cd=o.get('cosignerData') or {}; ex=(cd.get('exclusiveFiller') or '0x'+'0'*40).lower()
        ds=cd.get('decayStartBlock') or 0; fb=o.get('fillBlock') or 0
        filler=None
        try:
            rc=rpc(RPC[c],'eth_getTransactionReceipt',[o['txHash']])
            for l in rc['logs']:
                if l['topics'][0]==T and l['topics'][1].lower()==o['orderHash'].lower(): filler='0x'+l['topics'][2][-40:]
            if not fb: fb=int(rc['blockNumber'],16)
        except Exception as e: pass
        if ex=='0x'+'0'*40: k='OPEN (no exclusive filler)'
        elif filler and filler.lower()==ex: k='exclusive quoter filled' + (' (after decayStart)' if ds and fb>=ds else '')
        elif ds and fb>=ds: k='POST-EXCLUSIVITY by other filler'
        else: k='OVERRIDE by other filler'
        s=o['settledAmounts'][0]; usd=None
        if s['tokenIn'].lower() in STABLE: usd=int(s['amountIn'])/1e6
        elif s['tokenOut'].lower() in STABLE: usd=int(s['amountOut'])/1e6
        q=(cd.get('outputOverrides') or ['0'])[0]; dec=None
        if q and q!='0' and int(q)>0: dec=(int(q)-int(s['amountOut']))/int(q)*1e4
        delay=(o.get('fillTimestamp') or 0)-(o.get('createdAt') or 0)
        cls[k]+=1; rows.append((k,usd,dec,delay,filler))
    span=(max(o['createdAt'] for o in O)-min(o['createdAt'] for o in O))/3600
    print(f'== chain {c}: {len(O)} filled orders spanning {span:.1f} h')
    for k,v in cls.most_common(): 
        r=[x for x in rows if x[0]==k]; usd=[x[1] for x in r if x[1]]; dec=[round(x[2],1) for x in r if x[2] is not None]
        print(f'  {v:3d}  {k:42s} notional ${sum(usd):,.0f} | delay s med {sorted(x[3] for x in r)[len(r)//2]} | quote-vs-settled bps {dec[:8]}')
    nonq=[x for x in rows if not x[0].startswith('exclusive')]
    for x in nonq: print('   reachable:',x)
