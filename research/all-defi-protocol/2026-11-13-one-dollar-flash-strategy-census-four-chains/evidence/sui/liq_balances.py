# Read-only: fetch balance changes for each liquidation tx (batched multiGetTransactions), then price coins via DefiLlama.
import json, time, urllib.request
from gql import gql
d=json.load(open("liquidations-raw.json"))
digs=sorted({e["transaction"]["digest"] for p in d["protocols"].values() for e in p["events"]})
Q='query($k:[String!]!){multiGetTransactions(keys:$k){digest sender{address} effects{balanceChanges(first:50){nodes{owner{address} coinType{repr} amount}}}}}'
bc={};errs=[]
for i in range(0,len(digs),20):
    r=gql(Q,{"k":digs[i:i+20]})
    if "__error" in r: errs.append(r["__error"]); continue
    for t in r["multiGetTransactions"]:
        if t: bc[t["digest"]]={"sender":t["sender"]["address"],"changes":[{"owner":(n["owner"] or {}).get("address"),"coin":n["coinType"]["repr"],"amount":n["amount"]} for n in t["effects"]["balanceChanges"]["nodes"]]}
coins=set()
for v in bc.values():
    for c in v["changes"]: coins.add(c["coin"])
navi=json.load(open("navi-pools-api.json"))["data"]
for p in navi: coins.add("0x"+p["coinType"].lstrip("0x") if not p["coinType"].startswith("0x") else p["coinType"])
for e in d["protocols"]["Suilend"]["events"]+d["protocols"]["Scallop"]["events"]:
    j=e["contents"]["json"]
    for k in ("repay_coin_type","withdraw_coin_type","debt_type","collateral_type"):
        if k in j: coins.add("0x"+j[k])
for e in d["protocols"]["AlphaLend"]["events"]:
    j=e["contents"]["json"]["event"]
    for k in ("repay_type","withdraw_type"): coins.add("0x"+j[k])
def norm(c):
    a,rest=c.split("::",1); return "0x"+a[2:].lstrip("0").rjust(1,"0")+"::"+rest if a.startswith("0x") else c
prices={}
cl=sorted(coins)
for i in range(0,len(cl),25):
    ks=",".join("sui:"+norm(c) for c in cl[i:i+25])
    try:
        r=json.loads(urllib.request.urlopen(urllib.request.Request("https://coins.llama.fi/prices/current/"+ks,headers={"User-Agent":"research-client"}),timeout=20).read())
        for k,v in r["coins"].items(): prices[k[4:]]=v
    except Exception as ex: errs.append("llama:"+str(ex))
json.dump({"queried_at":time.strftime("%Y-%m-%dT%H:%M:%SZ",time.gmtime()),"price_source":"https://coins.llama.fi/prices/current","balance_changes":bc,"prices":prices,"errors":errs,"unpriced":[c for c in cl if norm(c) not in prices]},open("liquidations-balances-prices.json","w"),indent=0)
print(len(bc),"txs",len(prices),"priced of",len(cl),"errs",errs[:2])
