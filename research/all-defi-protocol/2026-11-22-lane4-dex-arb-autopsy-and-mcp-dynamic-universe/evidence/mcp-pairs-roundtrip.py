import json,subprocess,itertools
d=json.load(open('discover-arb.json'))['data']
RPC='https://arb1.arbitrum.io/rpc'; Q='0x61fFE014bA17989E743c5F6cB21bF9697530B21e'
WETH='0x82af49447d8a07e3bd95bd0d56f35241523fbab1'; USDC='0xaf88d065e77c8cc2239327c5edb3a432268e5831'
def call(*a): return subprocess.run(['cast','call',*a,'--rpc-url',RPC],capture_output=True,text=True)
def fee(pool): r=call(pool,'fee()(uint24)'); return int(r.stdout.split()[0]) if r.returncode==0 else None
def quote(tin,tout,amt,f):
    r=call(Q,'quoteExactInputSingle((address,address,uint256,uint24,uint160))(uint256,uint160,uint32,uint256)',f'({tin},{tout},{amt},{f},0)')
    return int(r.stdout.split()[0]) if r.returncode==0 else None
groups={}
for p in d['pools']:
    if p['family']!='V3' or float(p['depth']['reported_liquidity_usd'] or 0)<50000: continue
    a=sorted(x.split(':')[-1] for x in p['asset_ids'])
    if WETH not in a and USDC not in a: continue
    groups.setdefault(tuple(a),[]).append(p['reference']['address'])
ethusd=1666.65
for k,pools in groups.items():
    fees=sorted({fee(x) for x in pools}-{None})
    if len(fees)<2: continue
    base=WETH if WETH in k else USDC; other=[t for t in k if t!=base][0]
    for usd in (1000,5000):
        amt=int(usd/ethusd*1e18) if base==WETH else usd*10**6
        best=None
        for f1,f2 in itertools.permutations(fees,2):
            mid=quote(base,other,amt,f1)
            if not mid: continue
            back=quote(other,base,mid,f2)
            if not back: continue
            bps=(back-amt)/amt*1e4
            if best is None or bps>best[0]: best=(round(bps,2),f1,f2)
        print(other[:10],'vs',('WETH' if base==WETH else 'USDC'),'fees',fees,'$%d'%usd,'best round-trip bps',best)
