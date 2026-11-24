import json,subprocess,datetime,sys
def q(query):
    r=subprocess.run(["curl","-s","https://api.morpho.org/graphql","-H","content-type: application/json","-d",json.dumps({"query":query})],capture_output=True,text=True)
    return json.loads(r.stdout)
since=int(datetime.datetime(2026,11,13,15,45,tzinfo=datetime.timezone.utc).timestamp())
for cid,name in [(8453,"Base"),(42161,"Arbitrum"),(4663,"Robinhood")]:
    d=q('{marketTransactions(first:200,orderBy:Timestamp,orderDirection:Desc,where:{type_in:[Liquidation],chainId_in:[%d],timestamp_gte:%d}){items{txHash timestamp user{address} market{collateralAsset{symbol decimals price{usd}} loanAsset{symbol decimals price{usd}}} data{... on MarketTransactionLiquidationData{liquidator repaidAssets seizedAssets}}}}}'%(cid,since))
    if "errors" in d: print(name,d["errors"]); continue
    it=d["data"]["marketTransactions"]["items"]; tot=0
    print(f"== {name}: {len(it)} liquidations")
    for x in it:
        m=x["market"];la=m["loanAsset"];ca=m["collateralAsset"]
        rep=int(x["data"]["repaidAssets"])/10**la["decimals"]*(la["price"]["usd"] or 0)
        sz=int(x["data"]["seizedAssets"])/10**ca["decimals"]*(ca["price"]["usd"] or 0)
        tot+=sz-rep
        print(datetime.datetime.utcfromtimestamp(x["timestamp"]).strftime("%m-%d %H:%M"),f'{ca["symbol"]}/{la["symbol"]}',x["user"]["address"][:10],f"rep ${rep:,.0f} seized ${sz:,.0f} gross ${sz-rep:,.0f}","liq",x["data"]["liquidator"][:10],x["txHash"][:12])
    print(f"   gross total ${tot:,.0f}")
addrs=[l.strip() for l in open(sys.argv[1]) if l.strip()]
d=q('{marketPositions(first:500,where:{userAddress_in:%s,chainId_in:[8453]}){items{user{address} healthFactor market{collateralAsset{symbol} loanAsset{symbol}} state{borrowAssetsUsd collateralUsd}}}}'%json.dumps(addrs))
if "errors" in d: print(d["errors"]); sys.exit()
rows=[x for x in d["data"]["marketPositions"]["items"] if x["state"] and (x["state"]["borrowAssetsUsd"] or 0)>1]
hfs=sorted(rows,key=lambda x:x["healthFactor"] or 9)
print(f"== flagged Base addrs: {len(addrs)}, positions with debt>$1: {len(rows)}, HF<1: {sum(1 for x in rows if (x['healthFactor'] or 9)<1)}")
for x in hfs[:8]: print(x["user"]["address"][:10],x["market"]["collateralAsset"]["symbol"],round(x["healthFactor"],4),f'${x["state"]["borrowAssetsUsd"]:,.0f}')
