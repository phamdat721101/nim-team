import sys,json,itertools; sys.path.insert(0,sys.argv[1]); from rpc import rpc
url="https://base-rpc.publicnode.com"
D=json.load(open(sys.argv[2])); P={p["addr"][:10]:p for p in D["pools"]}; R=json.load(open(sys.argv[3]))
V4FEE={"0x96d4b53a":5,"0x12d76c5c":5}
cache={}
def fee(a,b):
    if a in V4FEE: return V4FEE[a]
    k=(a,b)
    if k not in cache:
        r=rpc(url,"eth_call",[{"to":P[a]["addr"],"data":"0xddca3f43"},hex(b)]); cache[k]=int(r,16)/100  # pips -> bps
    return cache[k]
res=[]
for pair,rows in R.items():
    best={}
    for row in rows:
        ks=[k for k in row if k!="b" and row[k]]
        for a,c in itertools.combinations(ks,2):
            raw=abs(row[a]/row[c]-1)*1e4; net=raw-fee(a,row["b"])-fee(c,row["b"])
            key=(a,c)
            if key not in best or net>best[key][0]: best[key]=(net,raw,row["b"],fee(a,row["b"]),fee(c,row["b"]))
    print("==",pair)
    for (a,c),(net,raw,b,fa,fc) in sorted(best.items(),key=lambda kv:-kv[1][0])[:6]:
        print(f"  {P[a]['dex'][:20]}:{P[a]['name'][:18]} vs {P[c]['dex'][:20]}:{P[c]['name'][:18]} blk {b} raw {raw:.1f} fees {fa:.1f}+{fc:.1f} net {net:+.1f} bps")
