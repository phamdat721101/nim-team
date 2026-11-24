# Read-only: Across FilledRelay events on a SpokePool for the last N seconds.
import sys,json,time,collections,statistics; sys.path.insert(0,sys.argv[1]); from rpc import rpc,logs
chain,url,spoke,secs,step,out=sys.argv[2],sys.argv[3],sys.argv[4],int(sys.argv[5]),int(sys.argv[6]),sys.argv[7]
FR="0x44b559f101f8fbcc8a0ea43fa91a05a729a5ea6e14a7c75aa750374690137208"; FV3="0x571749edf1d5c9599318cdbc4e28a6475d65e87fd3b2ddbe1e9a8d5e7a0f0ff7"
head=int(rpc(url,"eth_blockNumber",[]),16); ht=int(rpc(url,"eth_getBlockByNumber",[hex(head),False])["timestamp"],16)
lo,hi=head-2_000_000,head
while hi-lo>1:
    m=(lo+hi)//2; t=int(rpc(url,"eth_getBlockByNumber",[hex(m),False])["timestamp"],16)
    if t<ht-secs: lo=m
    else: hi=m
L=logs(url,spoke,[[FR,FV3]],hi,head,step)
STABLE={"833589fcd6edb6e08f4c7c32d4f71b54bda02913":6,"af88d065e77c8cc2239327c5edb3a432268e5831":6,"5fc5360d0400a0fd4f2af552add042d716f1d168":6,"a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48":6,"0b2c639c533813f4aa9d7837caf62653d097ff85":6,"fd086bc7cd5c481dcc9c85ebe478a1c0b69fcbb9":6,"dac17f958d2ee523a2206206994597c13d831ec7":6}
WETH={"4200000000000000000000000000000000000006","82af49447d8a07e3bd95bd0d56f35241523fbab1","c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2","0bd7d308f8e1639fab988df18a8011f41eacad73"}
rows=[];tsc={}
for l in L:
    if l["topics"][0]!=FR: continue
    d=l["data"][2:];w=[d[i:i+64] for i in range(0,len(d),64)]
    inT,outT=w[0][24:],w[1][24:]; ia,oa=int(w[2],16),int(w[3],16); exDl=int(w[6],16); exR=w[7][24:]; rel=l["topics"][3][26:]
    b=int(l["blockNumber"],16)
    if b not in tsc: tsc[b]=int(rpc(url,"eth_getBlockByNumber",[hex(b),False])["timestamp"],16)
    usd=fee=None
    if outT in STABLE: usd=oa/1e6; fee=(ia-oa)/1e6 if inT in STABLE or True else None
    elif outT in WETH: usd=oa/1e18*1886; fee=(ia-oa)/1e18*1886
    rows.append({"blk":b,"ts":tsc[b],"origin":int(l["topics"][1],16),"relayer":"0x"+rel,"exclusive":"0x"+exR,"exDl":exDl,"usd":usd,"fee":fee,"tx":l["transactionHash"]})
print(f"== {chain}: {len(rows)} fills in {secs/3600:.1f} h (blocks {hi}-{head})")
if rows:
    rel=collections.Counter(r["relayer"][:10] for r in rows); print("   relayers:",rel.most_common(6),"distinct",len(rel))
    ex=[r for r in rows if int(r["exclusive"],16)!=0]; byEx=sum(1 for r in ex if r["exclusive"]==r["relayer"]); inWin=sum(1 for r in ex if r["ts"]<=r["exDl"])
    print(f"   with exclusive relayer: {len(ex)}; filled by that relayer {byEx}; filled inside exclusivity window {inWin}; no exclusivity {len(rows)-len(ex)}")
    nx=[r for r in rows if int(r["exclusive"],16)==0 or r["ts"]>r["exDl"]]
    print(f"   open (no/expired exclusivity) fills: {len(nx)} by {collections.Counter(r['relayer'][:10] for r in nx).most_common(4)}")
    us=[r["usd"] for r in rows if r["usd"]]; fs=[r["fee"] for r in rows if r["fee"] is not None and r["usd"]]
    if us: print(f"   size USD (priced {len(us)}): median ${statistics.median(us):,.0f} max ${max(us):,.0f} total ${sum(us):,.0f} | gross spread (input−output, before gas & LP fee) total ${sum(fs):,.2f}, median ${statistics.median(fs):.3f}, = {100*sum(fs)/max(1,sum(us)):.3f}% of volume")
json.dump(rows,open(out,"w"),indent=1)
