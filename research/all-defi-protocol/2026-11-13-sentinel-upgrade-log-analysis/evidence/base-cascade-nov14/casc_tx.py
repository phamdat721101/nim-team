import json,subprocess,datetime
def q(query):
    r=subprocess.run(["curl","-s","https://api.morpho.org/graphql","-H","content-type: application/json","-d",json.dumps({"query":query})],capture_output=True,text=True); return json.loads(r.stdout)
d=q('{marketTransactions(first:300,orderBy:Timestamp,orderDirection:Desc,where:{type_in:[Liquidation],chainId_in:[8453],timestamp_gte:1794622800}){items{txHash blockNumber txIndex timestamp user{address} market{marketId oracleAddress:oracle{address} collateralAsset{symbol decimals price{usd}} loanAsset{symbol decimals price{usd}}} data{... on MarketTransactionLiquidationData{liquidator repaidAssets seizedAssets}}}}}')
if "errors" in d: print(d["errors"][0]["message"][:300])
it=d["data"]["marketTransactions"]["items"]
json.dump(it,open(f"{__import__('sys').argv[1]}","w"),indent=1)
from collections import defaultdict
g=defaultdict(lambda:[0,0.0,set(),None,None,None])
for x in it:
    m=x["market"];la=m["loanAsset"];ca=m["collateralAsset"]
    rep=int(x["data"]["repaidAssets"])/10**la["decimals"]*(la["price"]["usd"] or 0)
    sz=int(x["data"]["seizedAssets"])/10**ca["decimals"]*(ca["price"]["usd"] or 0)
    k=x["txHash"]; e=g[k]; e[0]+=1; e[1]+=sz-rep; e[2].add(ca["symbol"]); e[3]=x["blockNumber"]; e[4]=x["txIndex"]; e[5]=(x["data"]["liquidator"],x["timestamp"],m["oracleAddress"]["address"] if m.get("oracleAddress") else None)
print("txs",len(g),"events",len(it))
for k,e in sorted(g.items(),key=lambda kv:-kv[1][1])[:12]:
    print(k[:14],"blk",e[3],"idx",e[4],datetime.datetime.utcfromtimestamp(e[5][1]).strftime("%H:%M:%S"),e[5][0][:10],"n",e[0],f"gross ${e[1]:,.0f}",sorted(e[2]),"oracle",(e[5][2] or "")[:12])
