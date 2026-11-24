import json,urllib.request,collections,statistics as st
d=json.load(open("events.json"))
navi={p["id"]:p for p in json.load(open("navi-pools-api.json"))["data"]}
def norm(c):
    c=c if c.startswith("0x") else "0x"+c; a,r=c.split("::",1); return "0x"+(a[2:].lstrip("0") or "0")+"::"+r
coins=set()
for e in d["Suilend"]["events"]:
    j=e["contents"]["json"];coins|={norm(j["repay_coin_type"]),norm(j["withdraw_coin_type"])}
for e in d["AlphaLend"]["events"]:
    j=e["contents"]["json"]["event"];coins|={norm(j["repay_type"]),norm(j["withdraw_type"])}
url="https://coins.llama.fi/prices/current/"+",".join("sui:"+c for c in coins)
P={k[4:]:v for k,v in json.loads(urllib.request.urlopen(urllib.request.Request(url,headers={"User-Agent":"research-client"}),timeout=30).read())["coins"].items()}
def lp(c,a):
    p=P.get(norm(c)); return None if not p else int(a)/10**p["decimals"]*p["price"]
rows=[]
for name,blk in d.items():
    for e in blk["events"]:
        j=e["contents"]["json"];tx=e["transaction"];g=tx["effects"]["gasEffects"]["gasSummary"]
        gas=(int(g["computationCost"])+int(g["storageCost"])-int(g["storageRebate"]))/1e9
        rep=sz=None
        if name=="NAVI":
            da,ca=navi[int(j["debt_asset"])],navi[int(j["collateral_asset"])]
            dd,cd=da["token"]["decimals"],ca["token"]["decimals"]
            rep=int(j["debt_amount"])/10**dd*int(j["debt_price"])/10**dd
            sz=int(j["collateral_amount"])/10**cd*int(j["collateral_price"])/10**cd
            pair=(ca["coinType"].split("::")[-1],da["coinType"].split("::")[-1]);liq=j["sender"]
        elif name=="Scallop":
            S=2**32;rep=None;pair=(j["collateral_type"].split("::")[-1],j["debt_type"].split("::")[-1]);liq=j["liquidator"]
            # decimals via llama fallback: price debt in USD using price*amount with decimals from P if available
            dp=int(j["debt_price"]["value"])/S;cp=int(j["collateral_price"]["value"])/S
            dP=P.get(norm(j["debt_type"]));cP=P.get(norm(j["collateral_type"]))
            ddec=dP["decimals"] if dP else {"FDUSD":6,"USDC":6,"USDT":6,"SUI":9}.get(pair[1],9)
            cdec=cP["decimals"] if cP else {"SUI":9,"USDC":6}.get(pair[0],9)
            rep=int(j["repay_on_behalf"])/10**ddec*dp; sz=int(j["liq_amount"])/10**cdec*cp
        elif name=="Suilend":
            rep=lp(j["repay_coin_type"],j["repay_amount"]);b=lp(j["withdraw_coin_type"],j["liquidator_bonus_amount"])
            sz=None if rep is None or b is None else rep+b
            pair=(j["withdraw_coin_type"].split("::")[-1],j["repay_coin_type"].split("::")[-1]);liq=tx["sender"]["address"]
        else:
            k=j["event"];rep=lp(k["repay_type"],k["repay_amount"]);sz=lp(k["withdraw_type"],k["withdraw_amount"])
            pair=(k["withdraw_type"].split("::")[-1],k["repay_type"].split("::")[-1]);liq=tx["sender"]["address"]
        rows.append(dict(p=name,ts=e["timestamp"],day=e["timestamp"][:10],digest=tx["digest"],liq=liq,pair="/".join(pair),rep=rep,seized=sz,
            gross=None if rep is None or sz is None else sz-rep,gas=gas,status=tx["effects"]["status"]))
json.dump(rows,open("rows.json","w"),indent=0)
for day in ["2026-11-12","2026-11-13"]:
    R=[r for r in rows if r["day"]==day]
    print(f"\n=== {day} UTC: {len(R)} liquidation events")
    for p in d:
        X=[r for r in R if r["p"]==p]
        if not X: print(p,0);continue
        rep=[r["rep"] for r in X if r["rep"] is not None];gr=[r["gross"] for r in X if r["gross"] is not None]
        liq=collections.Counter(r["liq"][:10] for r in X)
        buck=collections.Counter(("<$10" if v<10 else "$10-100" if v<100 else "$100-1k" if v<1000 else "$1k-10k" if v<1e4 else ">=$10k") for v in rep)
        print(f"{p:9} n={len(X):3} repay=${sum(rep):,.0f} max=${max(rep) if rep else 0:,.0f} gross_bonus=${sum(gr):,.0f} buckets={dict(buck)} liquidators={liq.most_common(4)} hours={sorted(set(r['ts'][11:13] for r in X))}")
big=sorted([r for r in rows if r["rep"] and r["rep"]>=100],key=lambda r:r["ts"])
print("\n>= $100 events:")
for r in big: print(r["ts"][:19],r["p"],r["pair"],f"repay=${r['rep']:,.0f} gross=${(r['gross'] or 0):,.1f}",r["liq"][:10],r["digest"][:12])
