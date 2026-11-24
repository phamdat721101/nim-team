import json,glob,collections,sys
STAB={'0x833589fcd6edb6e08f4c7c32d4f71b54bda02913':6,'0xfde4c96c8593536e31f229ea8f37b2ada2699bb2':6,'0x50c5725949a6f0c72e6c4a641f24049a917db0cb':18,
      '0xaf88d065e77c8cc2239327c5edb3a432268e5831':6,'0xfd086bc7cd5c481dcc9c85ebe478a1c0b69fcbb9':6,'0xff970a61a04b1ca14834a43f5de4533ebddb5cc8':6}
WETH={'0x4200000000000000000000000000000000000006','0x82af49447d8a07e3bd95bd0d56f35241523fbab1'}
ETH=float(sys.argv[1]) if len(sys.argv)>1 else 1700
def usd(net):
    s=0;unp=0
    for a,v in net.items():
        if a in STAB: s+=v/10**STAB[a]
        elif a in WETH: s+=v/1e18*ETH
        else: unp+=1
    return s,unp
for ch in ('base','arb'):
    files=sorted(glob.glob(f'{ch}/*.json'))
    if not files: continue
    quoters=set(); allrows=[]
    for f in files:
        D=json.load(open(f))
        for r in D['rows']:
            r['day']=D['day']; allrows.append(r)
            if r['cls']=='EXCLUSIVE': quoters.add(r['filler'])
    print(f'\n######## {ch}: {len(files)} days, {len(allrows)} fills, quoters seen: {len(quoters)}')
    print('class totals:',dict(collections.Counter(r['cls'] for r in allrows)))
    print('day        fills  excl  undec  ovr  open  post | reach$net(priced)')
    for f in files:
        d=json.load(open(f))['day']; R=[r for r in allrows if r['day']==d]; c=collections.Counter(r['cls'] for r in R)
        reach=[r for r in R if r['cls'] in('OVERRIDE','OPEN','POST-EXCL')]
        net=sum(usd(r.get('net',{}))[0]-r.get('gasEth',0)*ETH for r in reach)
        print(f"{d} {len(R):6d} {c['EXCLUSIVE']:5d} {c['UNDECODED']:5d} {c['OVERRIDE']:4d} {c['OPEN']:5d} {c['POST-EXCL']:5d} | {net:+8.2f}")
    reach=[r for r in allrows if r['cls'] in('OVERRIDE','OPEN','POST-EXCL')]
    by=collections.defaultdict(lambda: dict(n=0,cls=collections.Counter(),gross=0,gas=0,unpriced=0,quoter=False,eoas=set(),wins=0))
    for r in reach:
        g,unp=usd(r.get('net',{})); b=by[r['filler']]; b['n']+=1; b['cls'][r['cls']]+=1; b['gross']+=g; b['gas']+=r.get('gasEth',0)*ETH; b['unpriced']+=unp; b['quoter']=r['filler'] in quoters; b['eoas'].add(r['eoa'])
        if g-r.get('gasEth',0)*ETH>0: b['wins']+=1
    print('\nreachable fills by filler (gross/gas/net USD on priced tokens):')
    for f,b in sorted(by.items(),key=lambda x:-(x[1]['gross']-x[1]['gas'])):
        print(f"  {f} {'QUOTER' if b['quoter'] else 'non-quoter':10s} n={b['n']:3d} {dict(b['cls'])} gross={b['gross']:8.2f} gas={b['gas']:6.2f} net={b['gross']-b['gas']:+8.2f} profitable={b['wins']} unpricedTokenLegs={b['unpriced']} eoas={len(b['eoas'])}")
    tot=sum(b['gross']-b['gas'] for b in by.values()); nq=sum(b['gross']-b['gas'] for b in by.values() if not b['quoter'])
    print(f'  TOTAL reachable net ${tot:.2f} | non-quoter-only net ${nq:.2f} over {len(files)} days')
    top=sorted(reach,key=lambda r:-(usd(r.get('net',{}))[0]-r.get('gasEth',0)*ETH))[:12]
    print('\ntop reachable fills:')
    for r in top:
        g,_=usd(r.get('net',{})); print(f"  {r['day']} {r['cls']:9s} {r['tx']} filler {r['filler'][:10]} {'Q' if r['filler'] in quoters else 'NQ'} vol={r.get('vol')} net=${g-r.get('gasEth',0)*ETH:+.2f} idx={r['idx']} dBlk={(r['blk']-r['ds']) if r['ds'] else None}")
