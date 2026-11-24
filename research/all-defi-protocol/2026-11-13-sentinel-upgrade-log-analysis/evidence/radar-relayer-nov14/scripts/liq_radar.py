# Read-only: all liquidation events (6 protocol families) in given UTC windows; group by emitting contract.
import sys,json,time,datetime,collections; sys.path.insert(0,sys.argv[1]); from rpc import rpc,logs
chain,url,out=sys.argv[2],sys.argv[3],sys.argv[4]; wins=[w.split("-") for w in sys.argv[5].split(",")]; step=int(sys.argv[6])
T={"0xe413a321e8681d831f4dbccbca790d2952b56f977908e45be37335533e005286":"Aave-v3-style LiquidationCall",
   "0x298637f684da70674f26509b10f07ec2fbc77a335ab1e7d6215a4b2484d8bb52":"Compound-v2-style LiquidateBorrow",
   "0x9850ab1af75177e4a9201c65a2cf7976d5d28e40ef63494b44366f86b2f9412e":"Compound-v3 AbsorbCollateral",
   "0x1547a878dc89ad3c367b6338b4be6a65a5dd74fb77ae044da1e8747ef1f4f62f":"Compound-v3 AbsorbDebt",
   "0xa4946ede45d0c6f06a0f5ce92c9ad3b4751452d2fe0e25010783bcab57a67e41":"Morpho Liquidate",
   "0x8246cc71ab01533b5bebc672a636df812f10637ad720797319d5741d5ebb3962":"Euler-v2 Liquidate"}
head=int(rpc(url,"eth_blockNumber",[]),16)
def blk_at(ts):
    lo,hi=head-3_000_000,head
    while hi-lo>1:
        m=(lo+hi)//2; t=int(rpc(url,"eth_getBlockByNumber",[hex(m),False])["timestamp"],16)
        if t<ts: lo=m
        else: hi=m
    return hi
allL=[];ranges=[]
for a,b in wins:
    ta=int(datetime.datetime.strptime("2026-11-14 "+a,"%Y-%m-%d %H:%M").replace(tzinfo=datetime.timezone.utc).timestamp()); tb=int(datetime.datetime.strptime("2026-11-14 "+b,"%Y-%m-%d %H:%M").replace(tzinfo=datetime.timezone.utc).timestamp())
    fa,fb=blk_at(ta),blk_at(tb); ranges.append((a,b,fa,fb))
    allL+=logs(url,None,[list(T)],fa,fb,step)
by=collections.defaultdict(lambda:collections.Counter()); txs=collections.defaultdict(set)
for l in allL: by[l["address"].lower()][T[l["topics"][0]]]+=1; txs[l["address"].lower()].add(l["transactionHash"])
print(chain,"windows",ranges,"liquidation events",len(allL))
for a,c in sorted(by.items(),key=lambda kv:-sum(kv[1].values())): print(f"  {a} {dict(c)} txs {len(txs[a])}")
json.dump({"ranges":ranges,"logs":allL},open(out,"w"))
