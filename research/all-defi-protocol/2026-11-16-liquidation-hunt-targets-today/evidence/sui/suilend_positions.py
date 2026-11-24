# Read-only: Suilend MAIN_POOL obligations (discovered from BorrowEvents + 7d liquidations) re-valued with current reserve prices from the LendingMarket object.
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import json,time
from gql import gql
T0=time.time()
MKT="0x84030d26d85eaa7035084a057f2f11f701b7e2e4eda87551becbc7c97505ece1"
Q1='query($a:SuiAddress!){object(address:$a){version asMoveObject{contents{json}}}}'
m=gql(Q1,{"a":MKT})["object"]["asMoveObject"]["contents"]["json"]; json.dump(m,open("suilend-market.json","w"))
RS=m["reserves"]; now=time.time()
def F(x): return int(x["value"])/1e18
res={}
for r in RS:
    c=r["config"]["element"]
    res[int(r["array_index"])]={"sym":r["coin_type"].split("::")[-1],"coin":r["coin_type"],"dec":int(r["mint_decimals"]),"price":F(r["price"]),"price_age_s":round(now-int(r["price_last_update_timestamp_s"])),
      "ctr":(int(r["available_amount"])+F(r["borrowed_amount"])-F(r["unclaimed_spread_fees"]))/max(int(r["ctoken_supply"]),1),"cbr":F(r["cumulative_borrow_rate"]),
      "close_ltv":c["close_ltv_pct"]/100,"open_ltv":c["open_ltv_pct"]/100,"bw":int(c["borrow_weight_bps"])/1e4,"bonus":int(c["liquidation_bonus_bps"])/1e4,"protocol_fee":int(c["protocol_liquidation_fee_bps"])/1e4}
b=json.load(open("borrowers.json"))["protocols"]["Suilend"]
ids=sorted(set(b["ids"])|set(b["liq7d_targets"]))
Q='query($k:[ObjectKey!]!){multiGetObjects(keys:$k){address asMoveObject{contents{json}}}}'
pos=[];errs=[]
for i in range(0,len(ids),25):
    r=gql(Q,{"k":[{"address":x} for x in ids[i:i+25]]})
    if "__error" in r: errs.append(r["__error"]); continue
    for o in r["multiGetObjects"]:
        if not o or not o.get("asMoveObject"): continue
        j=o["asMoveObject"]["contents"]["json"]
        if not j["lending_market_id"].startswith("0x84030d26"): continue
        coll={};debt={}
        for d in j["deposits"]:
            R=res[int(d["reserve_array_index"])]; u=int(d["deposited_ctoken_amount"])*R["ctr"]/10**R["dec"]*R["price"]
            coll[R["sym"]]={"usd":u,"thr":R["close_ltv"],"bonus":R["bonus"]+0,"protocol_fee":R["protocol_fee"]}
        for d in j["borrows"]:
            R=res[int(d["reserve_array_index"])]; amt=F(d["borrowed_amount"])*R["cbr"]/F(d["cumulative_borrow_rate"])
            debt[R["sym"]]={"usd":amt/10**R["dec"]*R["price"],"weight":R["bw"]}
        pos.append({"protocol":"Suilend","market":"main","id":o["address"],"coll":coll,"debt":debt,"cached_hf":F(j["unhealthy_borrow_value_usd"])/F(j["weighted_borrowed_value_usd"]) if F(j["weighted_borrowed_value_usd"])>0 else None})
json.dump({"queried_at":time.strftime("%Y-%m-%dT%H:%M:%SZ",time.gmtime()),"reserves":res,"n_ids":len(ids),"n_positions":len(pos),"errors":errs,"positions":pos,
  "borrower_discovery":{"borrow_events":b["borrow_events"],"days_covered":b["days_covered"],"liq7d_targets":len(b["liq7d_targets"])}},open("suilend-positions-raw.json","w"))
print(len(ids),"ids",len(pos),"positions",errs[:1],round(time.time()-T0,1),"max price age",max(r["price_age_s"] for r in res.values()))
