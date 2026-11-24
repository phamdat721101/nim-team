# Read-only: fetch latest <=200 liquidation events per protocol via Sui GraphQL, with tx gas + command list.
import json, time, urllib.request, sys
from gql import gql
T0=time.time()
TYPES={
 "NAVI":"0x1e4a13a0494d5facdbe8473e74127b838c2d446ecec0ce262e2eddafa77259cb::event::LiquidationEvent",
 "Suilend":"0xf95b06141ed4a174f239417323bde3f209b972f5930d8521ea38a52aff3a6ddf::lending_market::LiquidateEvent",
 "Scallop":"0x6e641f0dca8aedab3101d047e96439178f16301bf0b57fe8745086ff1195eb3e::liquidate::LiquidateEventV2",
 "AlphaLend":"0xd631cd66138909636fc3f73ed75820d0c5b76332d1644608ed1c85ea2b8219b4::events::Event<0xd631cd66138909636fc3f73ed75820d0c5b76332d1644608ed1c85ea2b8219b4::alpha_lending::LiquidationEvent>",
}
MAXN=int(sys.argv[1]) if len(sys.argv)>1 else 150
Q='''query($t:String,$b:String){events(last:25,before:$b,filter:{type:$t}){pageInfo{hasPreviousPage startCursor}
 nodes{timestamp sender{address} contents{json} transaction{digest sender{address}
  effects{status gasEffects{gasSummary{computationCost storageCost storageRebate nonRefundableStorageFee}}}
  kind{... on ProgrammableTransaction{commands(first:50){nodes{__typename ... on MoveCallCommand{function{fullyQualifiedName}}}}}}}}}}'''
out={"queried_at":time.strftime("%Y-%m-%dT%H:%M:%SZ",time.gmtime()),"endpoint":"https://graphql.mainnet.sui.io/graphql","max_events_per_protocol":MAXN,"protocols":{}}
for name,t in TYPES.items():
    evs=[];cur=None;errs=[]
    while len(evs)<MAXN:
        r=gql(Q,{"t":t,"b":cur})
        if "__error" in r: errs.append(r["__error"]); break
        if "__partial_errors" in r: errs.append(json.dumps(r["__partial_errors"])[:300])
        n=r["events"]["nodes"]; evs=n+evs
        pi=r["events"]["pageInfo"]
        if not pi["hasPreviousPage"] or not n: break
        cur=pi["startCursor"]
        if time.time()-T0>50: errs.append("time budget hit"); break
    out["protocols"][name]={"event_type":t,"n":len(evs),"errors":errs,"events":evs}
    print(name,len(evs),errs[:1],evs[0]["timestamp"] if evs else None, evs[-1]["timestamp"] if evs else None, round(time.time()-T0,1),flush=True)
json.dump(out,open("liquidations-raw.json","w"))
