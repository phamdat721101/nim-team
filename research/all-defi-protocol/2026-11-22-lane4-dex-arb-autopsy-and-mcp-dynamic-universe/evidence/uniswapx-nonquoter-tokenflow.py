import json,urllib.request,collections,subprocess
U='https://base-rpc.publicnode.com'
def rpc(m,p):
    r=urllib.request.Request(U,json.dumps({"jsonrpc":"2.0","id":1,"method":m,"params":p}).encode(),{'Content-Type':'application/json','User-Agent':'curl/8'})
    return json.load(urllib.request.urlopen(r,timeout=30))['result']
meta={}
def tok(a):
    if a not in meta:
        try:
            sym=bytes.fromhex(rpc('eth_call',[{"to":a,"data":"0x95d89b41"},"latest"])[2:])
            sym=sym[64:64+int.from_bytes(sym[32:64],'big')].decode(errors='ignore') if len(sym)>64 else sym.rstrip(b'\0').decode(errors='ignore')
            dec=int(rpc('eth_call',[{"to":a,"data":"0x313ce567"},"latest"]),16)
        except Exception: sym,dec=a[:8],18
        meta[a]=(sym,dec)
    return meta[a]
R=[r for r in json.load(open('retail-rows.json'))['base'] if r['cls'] in ('OPEN','POST-EXCL','OVERRIDE')]
for r in R:
    rc=rpc('eth_getTransactionReceipt',[r['tx']])
    me={r['filler'].lower(),r['eoa'].lower()}
    print('\n=====',r['cls'],r['tx'],'filler',r['filler'],'eoa',r['eoa'])
    topics=collections.Counter(l['topics'][0][:10] for l in rc['logs'] if l['topics'])
    print(' log topic0s:',dict(topics))
    net=collections.defaultdict(int)
    for (a,f,t,v) in r['transfers']:
        s,d=tok(a.lower()); 
        tag=('IN ' if t.lower() in me else 'OUT' if f.lower() in me else '   ')
        print(f'  {tag} {s:8s} {v/10**d:>18.6f}  {f[:10]} -> {t[:10]}')
        if t.lower() in me: net[a.lower()]+=v
        if f.lower() in me: net[a.lower()]-=v
    print(' NET to filler+eoa:',{tok(a)[0]:round(v/10**tok(a)[1],8) for a,v in net.items() if v})
    gas_eth=(r['gasUsed']*r['egp']+r['l1fee'])/1e18
    print(f" gas: {gas_eth:.8f} ETH (L2 {r['gasUsed']*r['egp']/1e18:.8f} + L1 {r['l1fee']/1e18:.8f}), idx {r['idx']}")
    # internal ETH: check eoa/filler balance diffs
    b=int(rc['blockNumber'],16)
    for a in me:
        try:
            d=int(rpc('eth_getBalance',[a,hex(b)]),16)-int(rpc('eth_getBalance',[a,hex(b-1)]),16)
            print(f'  ETH balance delta {a[:10]}: {d/1e18:+.8f}')
        except Exception as e: print('  bal n/a',str(e)[:60])
