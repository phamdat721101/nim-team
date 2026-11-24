# Read-only: page Sui lending liquidation events backward until START, bounded by time budget.
import json,time,sys
from gql import gql
START="2026-11-12T00:00:00"
TYPES={
 "NAVI":"0x1e4a13a0494d5facdbe8473e74127b838c2d446ecec0ce262e2eddafa77259cb::event::LiquidationEvent",
 "Suilend":"0xf95b06141ed4a174f239417323bde3f209b972f5930d8521ea38a52aff3a6ddf::lending_market::LiquidateEvent",
 "Scallop":"0x6e641f0dca8aedab3101d047e96439178f16301bf0b57fe8745086ff1195eb3e::liquidate::LiquidateEventV2",
 "AlphaLend":"0xd631cd66138909636fc3f73ed75820d0c5b76332d1644608ed1c85ea2b8219b4::events::Event<0xd631cd66138909636fc3f73ed75820d0c5b76332d1644608ed1c85ea2b8219b4::alpha_lending::LiquidationEvent>",
}
Q='''query($t:String,$b:String){events(last:50,before:$b,filter:{type:$t}){pageInfo{hasPreviousPage startCursor}
 nodes{timestamp contents{json} transaction{digest sender{address} effects{status gasEffects{gasSummary{computationCost storageCost storageRebate}}}}}}}'''
T0=time.time();out={}
for name,t in TYPES.items():
    evs=[];cur=None;err=None
    while True:
        r=gql(Q,{"t":t,"b":cur})
        if "__error" in r: err=r["__error"];break
        n=r["events"]["nodes"];evs=n+evs
        if not n or n[0]["timestamp"]<START or not r["events"]["pageInfo"]["hasPreviousPage"]:break
        cur=r["events"]["pageInfo"]["startCursor"]
        if time.time()-T0>150: err="time budget";break
    out[name]={"err":err,"events":evs}
    print(name,len(evs),err,evs[0]["timestamp"] if evs else None,evs[-1]["timestamp"] if evs else None,round(time.time()-T0),flush=True)
    if evs: print(" sample:",json.dumps(evs[-1]["contents"]["json"])[:600])
json.dump(out,open("events.json","w"))
