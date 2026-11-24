# Read-only analysis of a 1h liquidity snapshot (scan_rt.py output).
import sys,json,math,collections
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0,sys.argv[1]); from rpc import rpc
inp,url,posm,out=sys.argv[2],sys.argv[3],sys.argv[4],sys.argv[5]
D=json.load(open(inp)); chain=D["chain"]
SW="0x40e9cecb9f5f1f1c5b9c97dec2917b7ee92e57ba5563708daca94dd84ad7112f";ML="0xf208f4912782fd25c7f114ca3723a2d5dd6f3bcc3ac8db5af63baa85f711d5ec"
PX={"USDC":1,"USDT":1,"USDC.e":1,"USDG":1,"USD₮0":1,"DAI":1,"USDS":1,"USDe":1,"PYUSD":1,"WETH":1886,"ETH":1886,"cbBTC":66700,"WBTC":66700,"tBTC":66700,"weETH":2000,"wstETH":2270,"cbETH":2157}
def sg(h,b=256): v=int(h,16); return v-(1<<b) if v>=1<<(b-1) else v
def w(l): d=l["data"][2:]; return [d[i:i+64] for i in range(0,len(d),64)]
def call(to,data):
    try: return rpc(url,"eth_call",[{"to":to,"data":data},"latest"],tries=3)
    except Exception: return None
def addr(r): return "0x"+r[-40:] if r and len(r)>=42 else None
symc={}
def tok(a):
    if a in symc: return symc[a]
    if a is None: return ("?",18)
    if int(a,16)==0: symc[a]=("ETH",18); return symc[a]
    r=call(a,"0x95d89b41"); d=call(a,"0x313ce567")
    try:
        b=bytes.fromhex(r[2:]); s=b[64:64+int.from_bytes(b[32:64],"big")].decode(errors="ignore") if len(b)>=96 else b.rstrip(b"\0").decode(errors="ignore")
    except Exception: s="?"
    symc[a]=(s.strip()[:14] or "?", int(d,16) if d and d!="0x" else 18); return symc[a]
# ---------- v3-style pools ----------
v3pools=sorted({l["address"].lower() for l in D["mint"]+D["burn"]})
def pinfo(p):
    f=addr(call(p,"0xc45a0155")); t0=addr(call(p,"0x0dfe1681")); t1=addr(call(p,"0xd21220a7")); s0=call(p,"0x3850c7bd")
    return p,{"factory":f,"t0":t0,"t1":t1,"tick":sg(s0[66:130]) if s0 and len(s0)>=130 else None,"sqrt":int(s0[2:66],16) if s0 and len(s0)>=66 else None}
with ThreadPoolExecutor(8) as ex: PI=dict(ex.map(pinfo,v3pools))
for p in PI.values():
    p["s0"],p["d0"]=tok(p["t0"]); p["s1"],p["d1"]=tok(p["t1"])
# Price only whitelisted token ADDRESSES (symbols can be faked).
WL={"0x0000000000000000000000000000000000000000":("ETH",1886),
 "0x833589fcd6edb6e08f4c7c32d4f71b54bda02913":("USDC",1),"0x4200000000000000000000000000000000000006":("WETH",1886),"0xcbb7c0000ab88b473b1f5afd9ef808440eed33bf":("cbBTC",66700),"0xfde4c96c8593536e31f229ea8f37b2ada2699bb2":("USDT",1),"0x2ae3f1ec7f1f5012cfeab0185bfc7aa3cf0dec22":("cbETH",2157),
 "0xaf88d065e77c8cc2239327c5edb3a432268e5831":("USDC",1),"0xff970a61a04b1ca14834a43f5de4533ebddb5cc8":("USDC.e",1),"0xfd086bc7cd5c481dcc9c85ebe478a1c0b69fcbb9":("USDT0",1),"0x82af49447d8a07e3bd95bd0d56f35241523fbab1":("WETH",1886),"0x2f2a2543b76a4166549f7aab2e75bef0aefc5b0f":("WBTC",66700),
 "0x0bd7d308f8e1639fab988df18a8011f41eacad73":("WETH",1886),"0x5fc5360d0400a0fd4f2af552add042d716f1d168":("USDG",1)}
ADDR_OF={}
def usd_a(t0,d0,a0,t1,d1,a1):
    v0=a0/10**d0*WL[t0.lower()][1] if t0 and t0.lower() in WL else None
    v1=a1/10**d1*WL[t1.lower()][1] if t1 and t1.lower() in WL else None
    if v0 is not None and v1 is not None: return v0+v1
    if v0 is not None: return v0+(v0 if a1>0 else 0)
    if v1 is not None: return v1+(v1 if a0>0 else 0)
    return None
def usd(s0,d0,a0,s1,d1,a1):
    v0=a0/10**d0*PX[s0] if s0 in PX else None; v1=a1/10**d1*PX[s1] if s1 in PX else None
    if v0 is not None and v1 is not None: return v0+v1
    if v0 is not None: return v0*2 if a1==0 and False else v0+ (v0 if a1>0 else 0)   # unknown side ~ same value if nonzero
    if v1 is not None: return v1+(v1 if a0>0 else 0)
    return None
ev=[]  # unified liquidity events
for l in D["mint"]:
    p=PI[l["address"].lower()]; x=w(l)
    ev.append({"ver":"v3","venue":p["factory"],"pool":l["address"].lower(),"tx":l["transactionHash"],"blk":int(l["blockNumber"],16),"li":int(l["logIndex"],16),"kind":"add",
               "tl":sg(l["topics"][2]),"tu":sg(l["topics"][3]),"owner":"0x"+l["topics"][1][26:],"L":int(x[1],16),
               "usd":usd_a(p["t0"],p["d0"],int(x[2],16),p["t1"],p["d1"],int(x[3],16)),"cur":p["tick"],"pair":f'{p["s0"]}/{p["s1"]}'})
for l in D["burn"]:
    p=PI[l["address"].lower()]; x=w(l); L=int(x[0],16)
    ev.append({"ver":"v3","venue":p["factory"],"pool":l["address"].lower(),"tx":l["transactionHash"],"blk":int(l["blockNumber"],16),"li":int(l["logIndex"],16),"kind":"remove" if L>0 else "collect",
               "tl":sg(l["topics"][2]),"tu":sg(l["topics"][3]),"owner":"0x"+l["topics"][1][26:],"L":L,
               "usd":usd_a(p["t0"],p["d0"],int(x[1],16),p["t1"],p["d1"],int(x[2],16)) if L>0 else 0,"cur":p["tick"],"pair":f'{p["s0"]}/{p["s1"]}'})
# ---------- v4 ----------
v4ids=sorted({l["topics"][1] for l in D["v4"]})
last={}
for l in sorted(D["v4"],key=lambda l:(int(l["blockNumber"],16),int(l["logIndex"],16))):
    if l["topics"][0]==SW: x=w(l); last[l["topics"][1]]=(int(x[2],16),sg(x[4]))
if not posm or posm=="auto":   # PositionManager = most common ModifyLiquidity sender with ~23.8k bytes of code
    cnt=collections.Counter("0x"+l["topics"][2][26:] for l in D["v4"] if l["topics"][0]==ML)
    posm=None
    for a,_ in cnt.most_common(8):
        c=call(a,"0x86b6be7d"+"00"*32)
        cs=rpc(url,"eth_getCode",[a,"latest"])
        if 47000<len(cs)<48500: posm=a; break
def key(pid):
    r=call(posm,"0x86b6be7d"+pid[2:52].ljust(64,"0")) if posm else None
    if not r or len(r)<322 or int(r[2:66],16)==0 and int(r[66:130],16)==0: return pid,None
    x=[r[2+i:2+i+64] for i in range(0,320,64)]
    return pid,{"c0":"0x"+x[0][24:],"c1":"0x"+x[1][24:],"fee":int(x[2],16),"ts":sg(x[3]),"hooks":"0x"+x[4][24:]}
with ThreadPoolExecutor(8) as ex: K=dict(ex.map(key,v4ids))
if len(sys.argv)>7:
    extra=json.load(open(sys.argv[7]))
    for pid in v4ids:
        if not K.get(pid) and pid in extra: K[pid]=extra[pid]
def amts(L,tl,tu,sq):
    if sq is None: return None
    sa,sb,sp=1.0001**(tl/2),1.0001**(tu/2),sq/2**96
    if sp<=sa: return L*(sb-sa)/(sa*sb),0
    if sp>=sb: return 0,L*(sb-sa)
    return L*(sb-sp)/(sp*sb),L*(sp-sa)
for l in D["v4"]:
    if l["topics"][0]!=ML: continue
    x=w(l); dL=sg(x[2]); pid=l["topics"][1]; k=K.get(pid); s=last.get(pid)
    tl,tu=sg(x[0]),sg(x[1]); u=None; pair="?"
    if k:
        s0,d0=tok(k["c0"]); s1,d1=tok(k["c1"]); pair=f"{s0}/{s1}"
        a=amts(abs(dL),tl,tu,s[0] if s else None)
        if a: u=usd_a(k["c0"],d0,int(a[0]),k["c1"],d1,int(a[1]))
    ev.append({"ver":"v4","venue":"v4-hooked" if k and int(k["hooks"],16) else ("v4-hookless" if k else "v4-unresolved"),"pool":pid,"tx":l["transactionHash"],"blk":int(l["blockNumber"],16),"li":int(l["logIndex"],16),
               "kind":"add" if dL>0 else ("remove" if dL<0 else "collect"),"tl":tl,"tu":tu,"owner":"0x"+l["topics"][2][26:],"L":abs(dL),"usd":u if dL else 0,"cur":s[1] if s else None,"pair":pair,
               "hooks":k["hooks"] if k else None})
# ---------- venue naming ----------
VEN=json.load(open(sys.argv[6])) if len(sys.argv)>6 else {}
def vname(v): return VEN.get((v or "").lower(), v[:10] if v and v.startswith("0x") else v)
# ---------- report ----------
R={"chain":chain,"blocks":[D["from"],D["to"]],"posm":posm}
flow=collections.defaultdict(lambda:{"add_n":0,"rem_n":0,"col_n":0,"add_usd":0.0,"rem_usd":0.0,"pools":set()})
for e in ev:
    f=flow[vname(e["venue"])]; f["pools"].add(e["pool"])
    if e["kind"]=="add": f["add_n"]+=1; f["add_usd"]+=e["usd"] or 0
    elif e["kind"]=="remove": f["rem_n"]+=1; f["rem_usd"]+=e["usd"] or 0
    else: f["col_n"]+=1
swaps=collections.Counter();
for l in D["v4"]:
    if l["topics"][0]==SW: swaps["v4"]+=1
print(f"===== {chain}: blocks {D['from']}–{D['to']} (1h) | v4 swaps {swaps['v4']} | v4 PositionManager {posm}")
print(f"{'venue':26} {'pools':>5} {'adds':>5} {'add $':>11} {'removes':>7} {'remove $':>11} {'net $':>11} {'collects':>8}")
for v,f in sorted(flow.items(),key=lambda kv:-(kv[1]['add_usd']+kv[1]['rem_usd'])):
    print(f"{str(v)[:26]:26} {len(f['pools']):5} {f['add_n']:5} {f['add_usd']:11,.0f} {f['rem_n']:7} {f['rem_usd']:11,.0f} {f['add_usd']-f['rem_usd']:+11,.0f} {f['col_n']:8}")
R["flow"]={str(k):{**{kk:vv for kk,vv in v.items() if kk!='pools'},"pools":len(v["pools"])} for k,v in flow.items()}
# management patterns per (tx,pool)
grp=collections.defaultdict(list)
for e in ev: grp[(e["tx"],e["pool"])].append(e)
pat=collections.Counter(); usdpat=collections.defaultdict(float); shifts=[]
for (tx,pool),es in grp.items():
    ks={e["kind"] for e in es}
    if "add" in ks and "remove" in ks:
        p="rebalance (remove+add same tx)"
        r=[e for e in es if e["kind"]=="remove"][0]; a=[e for e in es if e["kind"]=="add"][-1]
        shifts.append({"tx":tx,"venue":vname(es[0]["venue"]),"pair":es[0]["pair"],"old":[r["tl"],r["tu"]],"new":[a["tl"],a["tu"]],"shift":((a["tl"]+a["tu"])-(r["tl"]+r["tu"]))//2,
                       "oldW":r["tu"]-r["tl"],"newW":a["tu"]-a["tl"],"cur":a["cur"],"usd":a["usd"],"owner":a["owner"]})
    elif ks=={"collect"}: p="collect fees only"
    elif "add" in ks and "collect" in ks: p="collect + add (compound/top-up)"
    elif "add" in ks: p="add only"
    elif "remove" in ks: p="remove only"
    else: p="other"
    pat[p]+=1; usdpat[p]+=sum((e["usd"] or 0) for e in es if e["kind"]!="collect")
print("-- management pattern (per tx×pool):"," | ".join(f"{k}: {v} (${usdpat[k]:,.0f})" for k,v in pat.most_common()))
R["patterns"]={k:{"n":v,"usd":usdpat[k]} for k,v in pat.items()}
adds=[e for e in ev if e["kind"]=="add" and e["cur"] is not None]
one=[e for e in adds if e["cur"]<e["tl"] or e["cur"]>=e["tu"]]
widths=sorted((1.0001**(e["tu"]-e["tl"])-1)*100 for e in adds)
def q(a,p): return a[min(len(a)-1,int(p*len(a)))] if a else None
print(f"-- adds: {len(adds)} | one-sided (out of range at add = limit-order style) {len(one)} ({len(one)/max(1,len(adds)):.0%}), ${sum(e['usd'] or 0 for e in one):,.0f} | range width % p25 {q(widths,.25):.2f} median {q(widths,.5):.2f} p75 {q(widths,.75):.1f} | full-range adds {sum(1 for e in adds if e['tu']-e['tl']>1_700_000)}")
R["adds"]={"n":len(adds),"one_sided":len(one),"one_sided_usd":sum(e['usd'] or 0 for e in one),"width_pct_median":q(widths,.5),"width_p25":q(widths,.25),"width_p75":q(widths,.75)}
shifts.sort(key=lambda s:-(s["usd"] or 0))
print(f"-- rebalances: {len(shifts)}; top by size:")
for s in shifts[:8]:
    print(f"   {s['venue'][:18]:18} {s['pair'][:16]:16} old {s['old']} -> new {s['new']} shift {s['shift']:+} ticks width {s['oldW']}->{s['newW']} cur {s['cur']} ${s['usd'] or 0:,.0f} owner {s['owner'][:10]} tx {s['tx'][:10]}")
R["rebalances"]=shifts[:50]
own=collections.Counter(); ownu=collections.defaultdict(float)
for e in ev:
    if e["kind"]!="collect": own[e["owner"]]+=1; ownu[e["owner"]]+=e["usd"] or 0
print("-- top liquidity actors (event owner/sender):"," | ".join(f"{a[:10]} n={n} ${ownu[a]:,.0f}" for a,n in sorted(own.items(),key=lambda kv:-ownu[kv[0]])[:8]))
R["actors"]=[{"addr":a,"n":own[a],"usd":ownu[a]} for a in sorted(own,key=lambda a:-ownu[a])[:20]]
json.dump(R,open(out,"w"),indent=1,default=str)
json.dump(ev,open(out.replace(".json","_events.json"),"w"),default=str)
