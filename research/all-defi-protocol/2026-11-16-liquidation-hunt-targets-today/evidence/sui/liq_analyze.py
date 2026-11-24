# Aggregate 7d liquidation events by (protocol, market, collateral, debt). Prices: NAVI/Scallop = on-chain oracle price in event; Suilend/AlphaLend = DefiLlama historical (event UTC-day noon; today=current).
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import json,collections,datetime as dt
from prices import prices,norm,decimals
R=json.load(open("liq7d-raw.json")); NOW=dt.datetime.fromisoformat(R["queried_at"].replace("Z","+00:00"))
pools=json.load(open("navi-pools-all.json"))["data"]
MK={0:"main",1:"ember",2:"rwa",3:"sui-eco",4:"sui-usdc",5:"wbtc-usdc",6:"xbtc-usdc",7:"vsui-usdc",8:"vsui-sui",9:"hasui-sui",10:"high-usdc",11:"eearn-usdc",12:"hbtc-usdc"}
NP={(p["market"],p["id"]):p for p in pools}
def sym(ct): return ct.split("::")[-1]
def day(ts): return ts[:10]
def dayts(d):
    t=dt.datetime.fromisoformat(d+"T12:00:00+00:00")
    return None if t>NOW-dt.timedelta(hours=1) else int(t.timestamp())
rows=[]
# collect coins needing llama prices
need=collections.defaultdict(set)
for name in ("Suilend","AlphaLend","Scallop"):
    for e in R["protocols"][name]["events"]:
        j=e["contents"]["json"]; j=j.get("event",j)
        for k in ("repay_coin_type","withdraw_coin_type","repay_type","withdraw_type","debt_type","collateral_type"):
            if k in j: need[day(e["timestamp"])].add(norm(j[k]))
P={d:prices(cs,dayts(d)) for d,cs in need.items()}
Pnow=prices(set().union(*need.values()))
def px(d,c):
    c=norm(c); v=P.get(d,{}).get(c) or Pnow.get(c); return v
SM=json.load(open("suilend-market.json"))
def ctr(r): return (int(r["available_amount"])+int(r["borrowed_amount"]["value"])/1e18-int(r["unclaimed_spread_fees"]["value"])/1e18)/int(r["ctoken_supply"])
SR={r["id"]:r for r in SM["reserves"]}
unpriced=collections.Counter()
_sm=json.load(open("scallop-market.json")); SCS={norm(x["coinType"]):x["symbol"] for x in _sm["pools"]+_sm["collaterals"]}
for name,p in R["protocols"].items():
    for e in p["events"]:
        j=e["contents"]["json"]; ts=e["timestamp"]; d=day(ts); tx=e["transaction"]; liq=tx["sender"]["address"]
        o={"protocol":name,"ts":ts,"day":d,"digest":tx["digest"],"liquidator":liq,"status":tx["effects"]["status"]}
        if name=="NAVI":
            m=MK.get(int(j["market_id"]),j["market_id"]); cp=NP.get((m,int(j["collateral_asset"]))); dp=NP.get((m,int(j["debt_asset"])))
            o["market"]=m; o["user"]=j["user"]
            if cp and dp:
                o["collateral"]=cp["token"]["symbol"]; o["debt"]=dp["token"]["symbol"]
                o["repay_usd"]=int(j["debt_amount"])/10**dp["token"]["decimals"]*int(j["debt_price"])/10**dp["oracle"]["decimal"]
                o["seized_usd"]=int(j["collateral_amount"])/10**cp["token"]["decimals"]*int(j["collateral_price"])/10**cp["oracle"]["decimal"]
            else: o["collateral"]=f"asset{j['collateral_asset']}"; o["debt"]=f"asset{j['debt_asset']}"; unpriced[name]+=1
        elif name=="Scallop":
            o["market"]="main"; o["user"]=j["obligation"]; o["collateral"]=SCS.get(norm(j["collateral_type"]),sym(j["collateral_type"])); o["debt"]=SCS.get(norm(j["debt_type"]),sym(j["debt_type"]))
            dd_=decimals(j["debt_type"]); cd_=decimals(j["collateral_type"])
            if dd_ is not None and cd_ is not None:
                o["repay_usd"]=int(j["repay_on_behalf"])/10**dd_*int(j["debt_price"]["value"])/2**32
                o["seized_usd"]=int(j["liq_amount"])/10**cd_*int(j["collateral_price"]["value"])/2**32
            else: unpriced[name]+=1
        elif name=="Suilend":
            o["market"]="main" if j["lending_market_id"].startswith("0x84030d26") else j["lending_market_id"][:10]; o["user"]=j["obligation_id"]
            o["collateral"]=sym(j["withdraw_coin_type"]); o["debt"]=sym(j["repay_coin_type"])
            dc=px(d,j["repay_coin_type"]); cc=px(d,j["withdraw_coin_type"])
            if dc:
                o["repay_usd"]=int(j["repay_amount"])/10**dc["decimals"]*dc["price"]
                w=int(j["withdraw_amount"]); f=int(j["protocol_fee_amount"])+int(j["liquidator_bonus_amount"])
                o["seized_usd"]=o["repay_usd"]*w/max(w-f,1); o["liquidator_bonus_usd"]=o["repay_usd"]*int(j["liquidator_bonus_amount"])/max(w-f,1)
            else: unpriced[name]+=1
        else:
            j=j["event"]; o["market"]="main"; o["user"]=j["position_id"]; o["collateral"]=sym(j["withdraw_type"]); o["debt"]=sym(j["repay_type"])
            dc=px(d,j["repay_type"]); cc=px(d,j["withdraw_type"])
            if dc: o["repay_usd"]=int(j["repay_amount"])/10**dc["decimals"]*dc["price"]
            # withdraw_amount units unclear (share-like); seized left null
            if not dc: unpriced[name]+=1
        rows.append(o)
H48=(NOW-dt.timedelta(hours=48)).strftime("%Y-%m-%dT%H:%M:%S")
g=collections.defaultdict(list)
for o in rows: g[(o["protocol"],o["market"],o["collateral"],o["debt"])].append(o)
agg=[]
for k,v in g.items():
    rep=[x.get("repay_usd") or 0 for x in v]
    agg.append({"protocol":k[0],"market":k[1],"collateral":k[2],"debt":k[3],"count":len(v),"repaid_usd":round(sum(rep),2),
      "seized_usd":round(sum(x.get("seized_usd") or 0 for x in v),2),"max_repay_usd":round(max(rep),2),"n_repay_ge_100usd":sum(1 for x in rep if x>=100),
      "distinct_liquidators":len({x["liquidator"] for x in v}),"distinct_borrowers":len({x["user"] for x in v}),"events_48h":sum(1 for x in v if x["ts"]>=H48),
      "repaid_usd_48h":round(sum((x.get("repay_usd") or 0) for x in v if x["ts"]>=H48),2),"days":sorted({x["day"] for x in v}),"last_ts":max(x["ts"] for x in v)})
agg.sort(key=lambda a:-a["repaid_usd"])
daily=collections.defaultdict(lambda:{"count":0,"repaid_usd":0.0})
for o in rows:
    k=(o["day"],o["protocol"]); daily[k]["count"]+=1; daily[k]["repaid_usd"]+=o.get("repay_usd") or 0
dl=[{"day":k[0],"protocol":k[1],"count":v["count"],"repaid_usd":round(v["repaid_usd"],2)} for k,v in sorted(daily.items())]
proto={}
for name in R["protocols"]:
    v=[o for o in rows if o["protocol"]==name]; rep=[o.get("repay_usd") or 0 for o in v]
    liqs=collections.Counter(o["liquidator"] for o in v)
    proto[name]={"events":len(v),"complete_7d":R["protocols"][name]["complete_7d"],"repaid_usd":round(sum(rep),2),"seized_usd":round(sum(o.get("seized_usd") or 0 for o in v),2),
      "events_ge_100usd":sum(1 for x in rep if x>=100),"repaid_usd_ge_100":round(sum(x for x in rep if x>=100),2),"distinct_liquidators":len(liqs),
      "top_liquidators":[(a[:10],c) for a,c in liqs.most_common(4)],"events_48h":sum(1 for o in v if o["ts"]>=H48),"last_event":max((o["ts"] for o in v),default=None),"unpriced_events":unpriced[name]}
out={"queried_at":R["queried_at"],"window":[R["cutoff"],R["queried_at"]],"price_sources":{"NAVI":"on-chain oracle price in LiquidationEvent","Scallop":"on-chain oracle price in LiquidateEventV2 (FixedPoint32), decimals from GraphQL coinMetadata","Suilend":"DefiLlama historical @ event UTC-day 12:00 (current for today); seized = repay*(withdraw/(withdraw-fee-bonus)) i.e. price-independent, incl. protocol fee","AlphaLend":"DefiLlama historical @ event UTC-day 12:00; seized not computed (withdraw_amount units ambiguous)"},
 "per_protocol":proto,"by_pair":agg,"daily":dl,"events":rows}
json.dump(out,open("liq7d.json","w"),indent=1)
for k,v in proto.items(): print(k,v)
print("\nTOP pairs by repaid USD")
for a in agg[:25]: print(a["protocol"],a["market"],a["collateral"],"->",a["debt"],a["count"],a["repaid_usd"],a["seized_usd"],"liqrs",a["distinct_liquidators"],"48h",a["events_48h"],a["repaid_usd_48h"],a["days"][0][5:],"..",a["days"][-1][5:],len(a["days"]))
print("\nDAILY")
dd=collections.defaultdict(dict)
for x in dl: dd[x["day"]][x["protocol"]]=(x["count"],round(x["repaid_usd"]))
for d in sorted(dd): print(d,dd[d])
