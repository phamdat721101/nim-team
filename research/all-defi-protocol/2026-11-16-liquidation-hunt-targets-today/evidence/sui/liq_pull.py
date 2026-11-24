# Read-only: pull last-7d liquidation events per protocol via Sui GraphQL (paginate backward until cutoff).
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import json,time,datetime as dt
from concurrent.futures import ThreadPoolExecutor
from gql import gql
TYPES={
 "NAVI":"0x1e4a13a0494d5facdbe8473e74127b838c2d446ecec0ce262e2eddafa77259cb::event::LiquidationEvent",
 "Suilend":"0xf95b06141ed4a174f239417323bde3f209b972f5930d8521ea38a52aff3a6ddf::lending_market::LiquidateEvent",
 "Scallop":"0x6e641f0dca8aedab3101d047e96439178f16301bf0b57fe8745086ff1195eb3e::liquidate::LiquidateEventV2",
 "AlphaLend":"0xd631cd66138909636fc3f73ed75820d0c5b76332d1644608ed1c85ea2b8219b4::events::Event<0xd631cd66138909636fc3f73ed75820d0c5b76332d1644608ed1c85ea2b8219b4::alpha_lending::LiquidationEvent>",
}
NOW=dt.datetime.now(dt.timezone.utc); CUT=(NOW-dt.timedelta(days=7)).strftime("%Y-%m-%dT%H:%M:%S")
Q='''query($t:String,$b:String){events(last:50,before:$b,filter:{type:$t}){pageInfo{hasPreviousPage startCursor}
 nodes{timestamp contents{json} transaction{digest sender{address} effects{status}}}}}'''
def pull(name):
    t=TYPES[name]; t0=time.time(); evs=[]; cur=None; errs=[]; complete=False
    while time.time()-t0<200:
        r=gql(Q,{"t":t,"b":cur})
        if "__error" in r: errs.append(r["__error"]); break
        n=r["events"]["nodes"]; evs=n+evs
        if not n or n[0]["timestamp"]<CUT or not r["events"]["pageInfo"]["hasPreviousPage"]: complete=True; break
        cur=r["events"]["pageInfo"]["startCursor"]
    else: errs.append("time budget 200s hit")
    oldest=evs[0]["timestamp"] if evs else None
    evs=[e for e in evs if e["timestamp"]>=CUT]
    print(name,len(evs),"complete",complete,"oldest_fetched",oldest,round(time.time()-t0,1),errs[:1],flush=True)
    return name,{"event_type":t,"n":len(evs),"complete_7d":complete,"oldest_fetched":oldest,"errors":errs,"events":evs}
with ThreadPoolExecutor(4) as ex: res=dict(ex.map(pull,TYPES))
json.dump({"queried_at":NOW.strftime("%Y-%m-%dT%H:%M:%SZ"),"cutoff":CUT+"Z","endpoint":"https://graphql.mainnet.sui.io/graphql","protocols":res},open("liq7d-raw.json","w"))
