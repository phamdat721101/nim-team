import sys,json; sys.path.insert(0,sys.argv[1]); from rpc import rpc
from collections import defaultdict
url,posm,inp,out=sys.argv[2],sys.argv[3],sys.argv[4],sys.argv[5]
D=json.load(open(inp));L=D["logs"]
SW="0x40e9cecb9f5f1f1c5b9c97dec2917b7ee92e57ba5563708daca94dd84ad7112f";ML="0xf208f4912782fd25c7f114ca3723a2d5dd6f3bcc3ac8db5af63baa85f711d5ec";IN="0xdd466e674ea557f56295e2d0218a125ea4b4f0f6f3307b95f85e6110838d6438"
def s(h,bits): v=int(h,16); return v-(1<<bits) if v>=1<<(bits-1) else v
P=defaultdict(lambda:{"swaps":0,"ml":0,"init":0,"a0":0,"a1":0,"senders":defaultdict(int),"txs":set()})
for l in L:
    pid=l["topics"][1];p=P[pid];d=l["data"][2:];w=[d[i:i+64] for i in range(0,len(d),64)]
    p["txs"].add(l["transactionHash"])
    if l["topics"][0]==SW:
        p["swaps"]+=1;p["a0"]+=abs(s(w[0],256));p["a1"]+=abs(s(w[1],256));p["sqrt"]=int(w[2],16);p["tick"]=s(w[4],256);p["fee"]=int(w[5],16)
        p["senders"]["0x"+l["topics"][2][26:]]+=1
    elif l["topics"][0]==ML: p["ml"]+=1
    else: p["init"]+=1
FLAGS=["afterRemoveLiqReturnsDelta","afterAddLiqReturnsDelta","afterSwapReturnsDelta","beforeSwapReturnsDelta","afterDonate","beforeDonate","afterSwap","beforeSwap","afterRemoveLiq","beforeRemoveLiq","afterAddLiq","beforeAddLiq","afterInit","beforeInit"]
sym={}
def symbol(a):
    if a in sym: return sym[a]
    if int(a,16)==0: sym[a]=("ETH",18); return sym[a]
    try:
        r=rpc(url,"eth_call",[{"to":a,"data":"0x95d89b41"},"latest"]);dec=int(rpc(url,"eth_call",[{"to":a,"data":"0x313ce567"},"latest"]),16)
        b=bytes.fromhex(r[2:]); t=b[64:64+int.from_bytes(b[32:64],"big")].decode(errors="ignore") if len(b)>=96 else b.rstrip(b"\0").decode(errors="ignore")
        sym[a]=(t[:14],dec)
    except Exception: sym[a]=("?",18)
    return sym[a]
rows=[]
for pid,p in P.items():
    try: r=rpc(url,"eth_call",[{"to":posm,"data":"0x86b6be7d"+pid[2:52].ljust(64,"0")},"latest"])
    except Exception: r="0x"
    w=[r[2+i:2+i+64] for i in range(0,len(r)-2,64)]
    if len(w)<5 or int(w[0] or "0",16)==0 and int(w[1] or "0",16)==0: key=None
    else: key={"c0":"0x"+w[0][24:],"c1":"0x"+w[1][24:],"fee":int(w[2],16),"ts":s(w[3],256),"hooks":"0x"+w[4][24:]}
    row={"id":pid,"swaps":p["swaps"],"ml":p["ml"],"init":p["init"],"txs":len(p["txs"]),"lastFee":p.get("fee"),"tick":p.get("tick"),"sqrt":p.get("sqrt"),"a0":p["a0"],"a1":p["a1"],"topSender":max(p["senders"].items(),key=lambda kv:kv[1])[0] if p["senders"] else None,"key":key}
    if key:
        h=int(key["hooks"],16)&0x3fff; row["flags"]=[FLAGS[i] for i in range(14) if h>>i&1]; row["dynFee"]=key["fee"]==0x800000
        row["s0"],row["d0"]=symbol(key["c0"]);row["s1"],row["d1"]=symbol(key["c1"])
    rows.append(row)
rows.sort(key=lambda r:-r["swaps"])
json.dump(rows,open(out,"w"),indent=1)
print("pools",len(rows),"resolved",sum(1 for r in rows if r["key"]))
hooked=[r for r in rows if r["key"] and int(r["key"]["hooks"],16)!=0]
print("swaps total",sum(r["swaps"] for r in rows),"in hooked pools",sum(r["swaps"] for r in hooked),"dynFee pools",sum(1 for r in rows if r.get("dynFee")))
for r in rows[:25]:
    k=r["key"] or {}
    print(f'{r["swaps"]:4} sw {r["ml"]:3} ml {r.get("s0","?")}/{r.get("s1","?")} fee={k.get("fee")} ts={k.get("ts")} hook={(k.get("hooks") or "?")[:10]} flags={",".join(r.get("flags",[]))[:90]}')
