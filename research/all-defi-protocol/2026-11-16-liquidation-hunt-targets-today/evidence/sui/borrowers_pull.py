# Read-only: discover borrower set from BorrowEvents (paginate backward, 30d cap, 150s/protocol budget) + 7d liquidation targets.
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import json,time,datetime as dt
from concurrent.futures import ThreadPoolExecutor
from gql import gql
B={"NAVI":("0x1e4a13a0494d5facdbe8473e74127b838c2d446ecec0ce262e2eddafa77259cb::event::BorrowEvent",lambda j:j["sender"]),
   "Suilend":("0xf95b06141ed4a174f239417323bde3f209b972f5930d8521ea38a52aff3a6ddf::lending_market::BorrowEvent",lambda j:j["obligation_id"] if j["lending_market_id"].startswith("0x84030d26") else None),
   "Scallop":("0x6e641f0dca8aedab3101d047e96439178f16301bf0b57fe8745086ff1195eb3e::borrow::BorrowEventV3",lambda j:j["obligation"])}
NOW=dt.datetime.now(dt.timezone.utc); CUT=(NOW-dt.timedelta(days=30)).strftime("%Y-%m-%dT%H:%M:%S")
Q='query($t:String,$b:String){events(last:50,before:$b,filter:{type:$t}){pageInfo{hasPreviousPage startCursor} nodes{timestamp contents{json}}}}'
def pull(name):
    t,f=B[name]; t0=time.time(); ids={}; cur=None; oldest=None; n_ev=0; complete=False; errs=[]
    while time.time()-t0<150:
        r=gql(Q,{"t":t,"b":cur})
        if "__error" in r: errs.append(r["__error"]); break
        n=r["events"]["nodes"]
        for e in n:
            if e["timestamp"]<CUT: continue
            k=f(e["contents"]["json"]); n_ev+=1
            if k: ids[k]=max(ids.get(k,""),e["timestamp"])
        if n: oldest=n[0]["timestamp"]
        if not n or oldest<CUT or not r["events"]["pageInfo"]["hasPreviousPage"]: complete=True; break
        cur=r["events"]["pageInfo"]["startCursor"]
    days=(NOW-dt.datetime.fromisoformat(oldest.replace("Z","+00:00"))).total_seconds()/86400 if oldest else 0
    print(name,"events",n_ev,"borrowers",len(ids),"days_covered",round(days,2),"complete30d",complete,errs[:1],round(time.time()-t0),flush=True)
    return name,{"event_type":t,"borrow_events":n_ev,"days_covered":round(min(days,30),2),"complete_30d":complete,"ids":ids,"errors":errs}
with ThreadPoolExecutor(3) as ex: res=dict(ex.map(pull,B))
L=json.load(open("liq7d-raw.json"))["protocols"]
extra={"NAVI":{e["contents"]["json"]["user"] for e in L["NAVI"]["events"]},
       "Suilend":{e["contents"]["json"]["obligation_id"] for e in L["Suilend"]["events"]},
       "Scallop":{e["contents"]["json"]["obligation"] for e in L["Scallop"]["events"]}}
for k,v in extra.items(): res[k]["liq7d_targets"]=sorted(v)
json.dump({"queried_at":NOW.strftime("%Y-%m-%dT%H:%M:%SZ"),"protocols":res},open("borrowers.json","w"))
