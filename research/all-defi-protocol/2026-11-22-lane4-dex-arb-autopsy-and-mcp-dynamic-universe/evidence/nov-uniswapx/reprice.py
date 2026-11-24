# Re-price reachable fills: value every token the filler/EOA kept using the order's own implied rate.
import json,glob,sys,collections,urllib.request,time,concurrent.futures as cf
TR='0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef'
U={'base':'https://base-rpc.publicnode.com','arb':'https://arb1.arbitrum.io/rpc'}
STAB={'0x833589fcd6edb6e08f4c7c32d4f71b54bda02913':6,'0xfde4c96c8593536e31f229ea8f37b2ada2699bb2':6,'0x50c5725949a6f0c72e6c4a641f24049a917db0cb':18,
      '0xaf88d065e77c8cc2239327c5edb3a432268e5831':6,'0xfd086bc7cd5c481dcc9c85ebe478a1c0b69fcbb9':6,'0xff970a61a04b1ca14834a43f5de4533ebddb5cc8':6}
WETH={'0x4200000000000000000000000000000000000006','0x82af49447d8a07e3bd95bd0d56f35241523fbab1','0x00000000e20e49e6dcee6e8283a0c090578f0fb9'}
E20='0x00000000e20e49e6dcee6e8283a0c090578f0fb9'
ETH=float(sys.argv[2]); ch=sys.argv[1]
def rpc(m,p):
    for k in range(8):
        try:
            r=urllib.request.Request(U[ch],json.dumps({"jsonrpc":"2.0","id":1,"method":m,"params":p}).encode(),{'Content-Type':'application/json','User-Agent':'curl/8'})
            j=json.load(urllib.request.urlopen(r,timeout=40)); 
            if 'error' not in j: return j['result']
        except Exception: pass
        time.sleep(min(60,2*2**k))
def px(a,raw):  # usd of raw amount for priced tokens
    if a in STAB: return raw/10**STAB[a]
    if a in WETH: return raw/1e18*ETH
    return None
rows=[]
for f in sorted(glob.glob(f'{ch}/*.json')):
    D=json.load(open(f))
    rows+=[dict(r,day=D['day']) for r in D['rows'] if r['cls'] in ('OVERRIDE','OPEN','POST-EXCL')]
quoters=set()
for f in glob.glob(f'{ch}/*.json'):
    for r in json.load(open(f))['rows']:
        if r['cls']=='EXCLUSIVE': quoters.add(r['filler'])
def work(r):
    rc=rpc('eth_getTransactionReceipt',[r['tx']]); me={r['filler'],r['eoa']}; sw=r['swapper']
    net=collections.defaultdict(int); swin=collections.defaultdict(int); swout=collections.defaultdict(int)
    for x in rc['logs']:
        tp=x['topics']
        if ch=='base' and tp and x['address'].lower()=='0x4200000000000000000000000000000000000006' and len(tp)==2:
            who='0x'+tp[1][-40:]; v=int(x['data'],16)
            if who in me and tp[0].startswith('0xe1fffcc4'): net['0x4200000000000000000000000000000000000006']+=v
            if who in me and tp[0].startswith('0x7fcf532c'): net['0x4200000000000000000000000000000000000006']-=v
            continue
        if not tp or tp[0]!=TR or len(tp)!=3: continue
        a=x['address'].lower(); f='0x'+x['topics'][1][-40:]; t='0x'+x['topics'][2][-40:]; v=int(x['data'],16) if x['data']!='0x' else 0
        if a!=E20:
            if t in me: net[a]+=v
            if f in me: net[a]-=v
        if f==sw: swin[a]+=v      # swapper's input token
        if t==sw: swout[a]+=v     # swapper's output token
    # implied USD per raw unit for unpriced tokens via the order's own rate
    usd_in=sum(px(a,v) or 0 for a,v in swin.items() if px(a,v) is not None)
    usd_out=sum(px(a,v) or 0 for a,v in swout.items() if px(a,v) is not None)
    implied={}
    for a,v in swout.items():
        if px(a,v) is None and usd_in>0 and v>0: implied[a]=usd_in/v
    for a,v in swin.items():
        if px(a,v) is None and usd_out>0 and v>0: implied[a]=usd_out/v
    notional=max(usd_in,usd_out)
    nativeOut=not swout
    zc=any(True for x in rc['logs'] if x['topics'] and x['topics'][0]==TR and len(x['topics'])==3 and x['address'].lower() in swin and ('0x'+x['topics'][1][-40:]) in me and ('0x'+x['topics'][2][-40:])!=sw)
    g=0;unpriced=False
    for a,v in net.items():
        p=px(a,v)
        if p is None:
            if a in implied: p=v*implied[a]
            else: unpriced=True; continue
        g+=p
    gas=r.get('gasEth',0)*ETH
    if nativeOut: g=0; unpriced=True
    return dict(day=r['day'],tx=r['tx'],cls=r['cls'],filler=r['filler'],quoter=r['filler'] in quoters,eoa=r['eoa'],idx=r['idx'],
                dblk=(r['blk']-r['ds']) if r['ds'] else None,notional=round(notional,2),gross=round(g,4),gas=round(gas,4),net=round(g-gas,4),unpriced=unpriced,nativeOut=nativeOut,zeroCapital=zc,status=r.get('status'))
with cf.ThreadPoolExecutor(5) as ex: out=list(ex.map(work,rows))
json.dump(out,open(f'{ch}-reachable-priced.json','w'),indent=0)
by=collections.defaultdict(lambda: collections.Counter())
for o in out:
    b=by[o['filler']]; b['n']+=1; b[o['cls']]+=1; b['gross']+=o['gross']; b['gas']+=o['gas']; b['net']+=o['net']; b['win']+=o['net']>0; b['notional']+=o['notional']; b['unpriced']+=o['unpriced']; b['zc']+=o['zeroCapital']; b['native']+=o['nativeOut']
print(f'## {ch}: {len(out)} reachable fills; non-quoter={sum(1 for o in out if not o["quoter"])}')
for f,b in sorted(by.items(),key=lambda x:-x[1]['net']):
    q=next(o['quoter'] for o in out if o['filler']==f)
    print(f"  {f} {'QUOTER' if q else 'NON-QUOTER':10s} n={b['n']:3d} ovr={b['OVERRIDE']} open={b['OPEN']} post={b['POST-EXCL']} notional=${b['notional']:,.0f} gross=${b['gross']:.2f} gas=${b['gas']:.2f} net=${b['net']:+.2f} wins={b['win']} unpriced={b['unpriced']} nativeOut={b['native']} zeroCap={b['zc']}/{b['n']}")
print('  TOTAL net $%.2f | non-quoter net $%.2f'%(sum(o['net'] for o in out),sum(o['net'] for o in out if not o['quoter'])))
print('  top fills:')
for o in sorted(out,key=lambda o:-o['net'])[:10]: print('   ',o)
