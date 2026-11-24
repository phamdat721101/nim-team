# Read-only: Scallop obligations (BorrowEventV3 30d + 7d liq targets); tables via GraphQL dynamic fields; params/prices/borrowIndex from sdk.api.scallop.io/api/market/migrate.
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import json,time
from gql import gql
from prices import norm
T0=time.time()
M=json.load(open("scallop-market.json"))
POOL={norm(p["coinType"]):p for p in M["pools"]}; COL={norm(c["coinType"]):c for c in M["collaterals"]}
b=json.load(open("borrowers.json"))["protocols"]["Scallop"]
ids=sorted(set(b["ids"])|set(b["liq7d_targets"]))
Q='query($k:[ObjectKey!]!){multiGetObjects(keys:$k){address asMoveObject{contents{json}}}}'
obs={}
for i in range(0,len(ids),25):
    r=gql(Q,{"k":[{"address":x} for x in ids[i:i+25]]})
    for o in r.get("multiGetObjects",[]):
        if o and o.get("asMoveObject"): obs[o["address"]]=o["asMoveObject"]["contents"]["json"]
tabs=[(oid,kind,j[kind]["table"]["id"]) for oid,j in obs.items() for kind in ("debts","collaterals") if int(j[kind]["table"]["size"])>0]
vals={}; errs=[]
for i in range(0,len(tabs),15):
    chunk=tabs[i:i+15]
    q="{"+" ".join(f't{n}:address(address:"{t[2]}"){{dynamicFields(first:30){{nodes{{name{{json}} value{{... on MoveValue{{json}}}}}}}}}}' for n,t in enumerate(chunk))+"}"
    r=gql(q)
    if "__error" in r: errs.append(r["__error"]); continue
    for n,t in enumerate(chunk):
        vals[(t[0],t[1])]=[(x["name"]["json"],x["value"]["json"]) for x in r[f"t{n}"]["dynamicFields"]["nodes"]]
pos=[];unk=set()
for oid,j in obs.items():
    coll={};debt={}
    for ct,v in vals.get((oid,"collaterals"),[]):
        c=COL.get(norm(ct)); 
        if not c: unk.add(ct); continue
        coll[c["symbol"]]={"usd":int(v["amount"])/10**c["coinDecimal"]*c["coinPrice"],"thr":c["liquidationFactor"],"bonus":c["liquidationDiscount"],"penalty":c["liquidationPenalty"]}
    for ct,v in vals.get((oid,"debts"),[]):
        p=POOL.get(norm(ct))
        if not p: unk.add(ct); continue
        amt=int(v["amount"])*p["borrowIndex"]/int(v["borrow_index"])
        debt[p["symbol"]]={"usd":amt/10**p["coinDecimal"]*p["coinPrice"],"weight":p["borrowWeight"]}
    if debt: pos.append({"protocol":"Scallop","market":"main","id":oid,"coll":coll,"debt":debt,"liquidate_locked":j.get("liquidate_locked")})
json.dump({"queried_at":time.strftime("%Y-%m-%dT%H:%M:%SZ",time.gmtime()),"market_api_updatedAt":M["updatedAt"],"n_ids":len(ids),"n_objects":len(obs),"n_positions":len(pos),"unknown_coins":sorted(unk),"errors":errs,"positions":pos,
 "borrower_discovery":{"borrow_events":b["borrow_events"],"days_covered":b["days_covered"],"liq7d_targets":len(b["liq7d_targets"])}},open("scallop-positions-raw.json","w"))
print(len(ids),len(obs),len(pos),"unk",unk,errs[:1],round(time.time()-T0,1))
