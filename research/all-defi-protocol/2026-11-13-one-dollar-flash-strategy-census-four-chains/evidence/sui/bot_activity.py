# Read-only: recent tx success/failure + gas for top liquidator addresses (competition evidence).
import json,time,collections,statistics as st
from gql import gql
s=json.load(open("liquidations-summary.json"))
addrs={}
for p,v in s["protocols"].items():
    for a,c,sh in v["top_liquidators"][:2]: addrs.setdefault(a,[]).append(f"{p}:{c}")
Q='query($a:SuiAddress){transactions(last:50,filter:{sentAddress:$a}){nodes{digest gasInput{gasPrice} effects{timestamp status gasEffects{gasSummary{computationCost storageCost storageRebate}}}}}}'
out={"queried_at":time.strftime("%Y-%m-%dT%H:%M:%SZ",time.gmtime()),"addresses":{}}
for a,tags in addrs.items():
    r=gql(Q,{"a":a})
    if "__error" in r: out["addresses"][a]={"error":r["__error"]}; continue
    n=r["transactions"]["nodes"]
    st_=collections.Counter(t["effects"]["status"] for t in n)
    gas=[(int(t["effects"]["gasEffects"]["gasSummary"]["computationCost"])+int(t["effects"]["gasEffects"]["gasSummary"]["storageCost"])-int(t["effects"]["gasEffects"]["gasSummary"]["storageRebate"]))/1e9 for t in n]
    failgas=[g for g,t in zip(gas,n) if t["effects"]["status"]!="SUCCESS"]
    out["addresses"][a]={"tags":tags,"n":len(n),"window":[n[0]["effects"]["timestamp"],n[-1]["effects"]["timestamp"]] if n else None,"status":dict(st_),
      "gas_sui_total":round(sum(gas),4),"failed_gas_sui_median":round(st.median(failgas),6) if failgas else None,
      "gasPrice_median":st.median(int(t["gasInput"]["gasPrice"]) for t in n) if n else None,"sample_failed":[t["digest"] for t in n if t["effects"]["status"]!="SUCCESS"][:3]}
    print(a[:12],out["addresses"][a])
json.dump(out,open("liquidator-bot-activity.json","w"),indent=1)
