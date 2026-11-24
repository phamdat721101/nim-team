import json,statistics as st,collections
from gql import gql
s=json.load(open("liquidations-summary.json"))
out={}
for name,p in s["protocols"].items():
    digs=sorted({r["digest"] for r in p["rows"]}); gp=[]
    for i in range(0,len(digs),25):
        r=gql('query($k:[String!]!){multiGetTransactions(keys:$k){digest gasInput{gasPrice gasBudget} effects{gasEffects{gasSummary{computationCost storageCost storageRebate}}}}}',{"k":digs[i:i+25]})
        if "__error" in r: print(r); continue
        for t in r["multiGetTransactions"]:
            g=t["effects"]["gasEffects"]["gasSummary"]; gp.append({"digest":t["digest"],"gasPrice":int(t["gasInput"]["gasPrice"]),"budget":int(t["gasInput"]["gasBudget"]),"comp":int(g["computationCost"]),"storage":int(g["storageCost"]),"rebate":int(g["storageRebate"])})
    prices=[x["gasPrice"] for x in gp]
    out[name]={"n":len(gp),"gasPrice_min":min(prices),"gasPrice_median":st.median(prices),"gasPrice_max":max(prices),"share_gasPrice_gt_1000":round(sum(1 for x in prices if x>1000)/len(prices),2),
      "comp_sui_median":st.median(x["comp"] for x in gp)/1e9,"net_storage_sui_median":st.median(x["storage"]-x["rebate"] for x in gp)/1e9,"txs":gp}
    print(name,{k:v for k,v in out[name].items() if k!="txs"})
json.dump(out,open("liquidations-gasprice.json","w"),indent=0)
