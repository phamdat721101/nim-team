# Read-only: v4 swap share by hook for a 1h snapshot.
import sys,json,collections
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0,sys.argv[1]); from rpc import rpc
inp,url,posm,keyfile,out=sys.argv[2],sys.argv[3],sys.argv[4],sys.argv[5],sys.argv[6]
D=json.load(open(inp)); SW="0x40e9cecb9f5f1f1c5b9c97dec2917b7ee92e57ba5563708daca94dd84ad7112f"
K=json.load(open(keyfile)) if keyfile!="-" else {}
sw=collections.Counter(l["topics"][1] for l in D["v4"] if l["topics"][0]==SW)
def sg(h):v=int(h,16);return v-(1<<256) if v>=1<<255 else v
def key(pid):
    if pid in K: return pid,K[pid]
    try: r=rpc(url,"eth_call",[{"to":posm,"data":"0x86b6be7d"+pid[2:52].ljust(64,"0")},"latest"],tries=3)
    except Exception: return pid,None
    if len(r)<322 or int(r[2:66],16)==0 and int(r[66:130],16)==0: return pid,None
    x=[r[2+i:2+i+64] for i in range(0,320,64)]
    return pid,{"c0":"0x"+x[0][24:],"c1":"0x"+x[1][24:],"fee":int(x[2],16),"ts":sg(x[3]),"hooks":"0x"+x[4][24:]}
with ThreadPoolExecutor(8) as ex: KK=dict(ex.map(key,list(sw)))
FLAGS=["aRemRD","aAddRD","aSwapRD","bSwapRD","aDonate","bDonate","aSwap","bSwap","aRem","bRem","aAdd","bAdd","aInit","bInit"]
tot=sum(sw.values()); res=sum(n for p,n in sw.items() if KK.get(p))
hooked=collections.Counter(); hookless=0; dyn=0; pools=collections.Counter()
for p,n in sw.items():
    k=KK.get(p)
    if not k: continue
    if k["fee"]==0x800000: dyn+=n
    if int(k["hooks"],16)==0: hookless+=n
    else: hooked[k["hooks"]]+=n; pools[k["hooks"]]+=1
print(f"{D['chain']}: v4 swaps {tot}, resolved {res} ({res/max(1,tot):.0%}) | hookless {hookless} ({hookless/max(1,res):.0%}) | hooked {sum(hooked.values())} ({sum(hooked.values())/max(1,res):.0%}) in {len(hooked)} hooks | dynamic-fee pools carry {dyn} ({dyn/max(1,res):.0%})")
rows=[]
for h,n in hooked.most_common(10):
    f=[FLAGS[i] for i in range(14) if int(h,16)>>i&1]
    rows.append({"hook":h,"swaps":n,"pools":pools[h],"flags":f}); print(f"   {h} swaps {n:6} pools {pools[h]:5} flags {','.join(f)}")
json.dump({"chain":D["chain"],"swaps":tot,"resolved":res,"hookless":hookless,"hooked":sum(hooked.values()),"dyn":dyn,"top":rows},open(out,"w"),indent=1)
