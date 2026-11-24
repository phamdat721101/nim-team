import sys,json,time,re; sys.path.insert(0,sys.argv[1]); from rpc import rpc
url="https://base-rpc.publicnode.com"; SV="0xa3c0c9b65bad0b08107aa264b0f3db444b867a71"
G=json.load(open(sys.argv[2]))
PAIRS={"WETH/USDC":("WETH","USDC"),"cbBTC/USDC":("cbBTC","USDC"),"cbBTC/WETH":("cbBTC","WETH"),"USDT/USDC":("USDT","USDC"),"cbETH/WETH":("cbETH","WETH"),"WETH/USDT":("WETH","USDT")}
DEC={"WETH":18,"ETH":18,"USDC":6,"USDT":6,"cbBTC":8,"cbETH":18}
pools=[]
for dex,rows in G.items():
    if dex in ("aero-volatile-base","aerodrome-base"): continue
    for r in rows:
        nm=r["name"].replace(" ","");m=re.match(r"([^/]+)/([^\d]+?)(\d.*)?$",nm)
        if not m: continue
        a,b=m.group(1),m.group(2)
        for k,(x,y) in PAIRS.items():
            if {a,b}=={x,y} or {a.replace("ETH","WETH") if a=="ETH" else a,b}=={x,y}:
                if r["tvl"]>20000: pools.append({"dex":dex,"pair":k,"name":r["name"],"addr":r["addr"],"tvl":r["tvl"],"vol":r["vol24"]})
def word(h,i): return int(h[2+64*i:2+64*(i+1)],16)
meta={}
for p in pools:
    if len(p["addr"])==42:
        t0=rpc(url,"eth_call",[{"to":p["addr"],"data":"0x0dfe1681"},"latest"]);t1=rpc(url,"eth_call",[{"to":p["addr"],"data":"0xd21220a7"},"latest"])
        p["t0"]="0x"+t0[-40:];p["t1"]="0x"+t1[-40:]
TOK={"0x833589fcd6edb6e08f4c7c32d4f71b54bda02913":"USDC","0x4200000000000000000000000000000000000006":"WETH","0x0000000000000000000000000000000000000000":"ETH","0xcbb7c0000ab88b473b1f5afd9ef808440eed33bf":"cbBTC","0xfde4c96c8593536e31f229ea8f37b2ada2699bb2":"USDT","0x2ae3f1ec7f1f5012cfeab0185bfc7aa3cf0dec22":"cbETH"}
def price(p,blk):
    if len(p["addr"])==42:
        r=rpc(url,"eth_call",[{"to":p["addr"],"data":"0x3850c7bd"},blk]); sq=word(r,0)
        s0,s1=TOK.get(p["t0"].lower(),"?"),TOK.get(p["t1"].lower(),"?")
    else:
        r=rpc(url,"eth_call",[{"to":SV,"data":"0xc815641c"+p["addr"][2:]},blk]); sq=word(r,0)
        x,y=PAIRS[p["pair"]]; s0,s1=sorted([x,y],key=lambda s:{"ETH":0}.get(s,1)) # unknown order for v4; fixed below
        s0,s1=p.get("v4order",(None,None))
    if sq==0 or s0 is None: return None
    raw=(sq/2**96)**2; px=raw*10**(DEC[s0]-DEC[s1])  # price of token0 in token1
    base,quote=PAIRS[p["pair"]]
    norm=lambda s:"WETH" if s=="ETH" else s
    if norm(s0)==base: return px
    if norm(s1)==base: return 1/px
    return None
# v4 order: currency0 < currency1 by address
ADDR={v:k for k,v in TOK.items()}
for p in pools:
    if len(p["addr"])!=42:
        x,y=PAIRS[p["pair"]]; cands=[]
        for xs in ([x,"ETH"] if x=="WETH" else [x]):
            for ys in ([y,"ETH"] if y=="WETH" else [y]): cands.append(tuple(sorted([xs,ys],key=lambda s:int(ADDR[s],16))))
        p["v4cands"]=cands
samples=[]
T=time.time()
for it in range(int(sys.argv[4])):
    blk=rpc(url,"eth_blockNumber",[])
    row={"blk":int(blk,16),"px":{}}
    for p in pools:
        try:
            if "v4cands" in p:
                best=None
                for c in p["v4cands"]:
                    p["v4order"]=c; v=price(p,blk)
                    if v and (best is None): best=v
                v=best
            else: v=price(p,blk)
        except Exception as e: v=None
        if v: row["px"][p["dex"]+"|"+p["name"]+"|"+p["addr"][:10]]=v
    samples.append(row); time.sleep(float(sys.argv[5]))
json.dump({"pools":pools,"samples":samples},open(sys.argv[3],"w"),indent=1)
# report max gap per pair per sample vs fee labels
import statistics
for pair in PAIRS:
    keys=sorted({k for s in samples for k in s["px"] if any(p["pair"]==pair and k.endswith(p["addr"][:10]) for p in pools)})
    if len(keys)<2: continue
    print("==",pair)
    for k in keys:
        p=[q for q in pools if k.endswith(q["addr"][:10])][0]
        vs=[s["px"][k] for s in samples if k in s["px"]]
        print(f'  {k[:60]:60} tvl ${p["tvl"]/1e6:6.2f}M vol ${p["vol"]/1e6:7.2f}M px {statistics.median(vs):.6g}')
    gaps=[]
    for s in samples:
        v=[s["px"][k] for k in keys if k in s["px"]]
        if len(v)>1: gaps.append((max(v)/min(v)-1)*1e4)
    print(f"  max-min gap bps: median {statistics.median(gaps):.1f} max {max(gaps):.1f} over {len(gaps)} samples")
print("elapsed",round(time.time()-T),"s")
