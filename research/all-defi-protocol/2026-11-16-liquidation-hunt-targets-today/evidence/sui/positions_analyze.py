# Combine NAVI/Suilend/Scallop positions -> HF, bands, drop-to-liquidation, cumulative ladders.
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import json,collections,time
STABLE={"eEARN","USDC","USDT","wUSDC","wUSDT","suiUSDT","USDSUI","USDsui","AUSD","USDY","FDUSD","BUCK","suiUSDe","sbUSDT","USDB","USDe","sUSDe"}
SUIFAM={"SUI","vSUI","haSUI","afSUI","SPRING_SUI","sSUI","stSUI","STSUI","scaSUI","SCA_SUI","ESUI","mSUI","CERT","HASUI","AFSUI"}
# NAVI
P={(p["market"],p["id"]):p for p in json.load(open("navi-pools-all.json"))["data"]}
NS=json.load(open("navi-states.json")); pos=[]
for a,st in NS["states"].items():
    bym=collections.defaultdict(lambda:{"coll":{},"debt":{}})
    for x in st:
        p=P.get((x["m"],x["id"]))
        if not p: continue
        pr=float(p["oracle"]["price"]); sym=p["token"]["symbol"]; lf=p["liquidationFactor"]
        s=int(x["s"])/1e9*pr; b=int(x["b"])/1e9*pr
        if s>0: bym[x["m"]]["coll"][sym]={"usd":s,"thr":float(lf["threshold"]),"bonus":float(lf["bonus"])}
        if b>0: bym[x["m"]]["debt"][sym]={"usd":b,"weight":1.0}
    for m,v in bym.items():
        if v["debt"]: pos.append({"protocol":"NAVI","market":m,"id":a,**v})
SU=json.load(open("suilend-positions-raw.json")); SC=json.load(open("scallop-positions-raw.json"))
pos+= [p for p in SU["positions"] if p["debt"]] + SC["positions"]
def metrics(p):
    W=sum(c["usd"]*c["thr"] for c in p["coll"].values()); D=sum(d["usd"]*d["weight"] for d in p["debt"].values())
    debt=sum(d["usd"] for d in p["debt"].values()); coll=sum(c["usd"] for c in p["coll"].values())
    cd=max(p["coll"].items(),key=lambda kv:kv[1]["usd"]) if p["coll"] else ("NONE",{"usd":0,"thr":0,"bonus":0})
    dd=max(p["debt"].items(),key=lambda kv:kv[1]["usd"])
    hf=W/D if D>0 else None
    w_dom=cd[1]["usd"]*cd[1]["thr"]
    drop=0.0 if hf is not None and hf<1 else ((W-D)/w_dom if w_dom>0 else None)
    # SUI-family move: all SUI-family collateral and debt move together
    wsf=sum(c["usd"]*c["thr"] for k,c in p["coll"].items() if k in SUIFAM); dsf=sum(d["usd"]*d["weight"] for k,d in p["debt"].items() if k in SUIFAM)
    sui_drop=0.0 if hf<1 else ((W-D)/(wsf-dsf) if wsf-dsf>1e-9 else None)
    return {"protocol":p["protocol"],"market":p["market"],"id":p["id"],"hf":hf,"debt_usd":debt,"coll_usd":coll,"collateral":cd[0],"debt":dd[0],
      "bonus":cd[1].get("bonus"),"penalty_total":cd[1].get("penalty") or ((cd[1].get("bonus") or 0)+(cd[1].get("protocol_fee") or 0) if p["protocol"]=="Suilend" else None),
      "n_coll":len(p["coll"]),"n_debt":len(p["debt"]),"drop_dom_coll":drop,"sui_family_drop":sui_drop,"debt_is_stable":dd[0] in STABLE,
      "dust":debt<50,**({"liquidate_locked":p["liquidate_locked"]} if "liquidate_locked" in p else {}),"coll_detail":{k:round(v["usd"],2) for k,v in p["coll"].items()},"debt_detail":{k:round(v["usd"],2) for k,v in p["debt"].items()}}
M=[metrics(p) for p in pos if p["coll"] or p["debt"]]
VH=json.load(open("navi-verify-hf.json")) if os.path.exists("navi-verify-hf.json") else {}
DEPREC={p["token"]["symbol"] for p in P.values() if p["market"]=="main" and p["status"]!="active"}
for m in M:
    m["correlated"]=(m["collateral"] in SUIFAM and m["debt"] in SUIFAM) or (m["collateral"] in STABLE and m["debt"] in STABLE)
    m["coll_is_stable"]=m["collateral"] in STABLE
    m["hf_source"]="computed"
    if m["protocol"]=="NAVI" and m["market"]=="main" and m["id"] in VH:
        v=VH[m["id"]]
        if v==0: m["hf_source"]="onchain_returned_0_(likely_emode)_EXCLUDED"
        else: m["hf_source"]="computed=onchain_verified"
    if m["protocol"]=="NAVI" and (m["debt"] in DEPREC or m["collateral"] in DEPREC): m["deprecated_asset"]=True
EXCL=[m for m in M if "EXCLUDED" in m["hf_source"]]
M=[m for m in M if "EXCLUDED" not in m["hf_source"]]
def band(h):
    return "<1.00" if h<1 else "1.00-1.01" if h<1.01 else "1.01-1.03" if h<1.03 else "1.03-1.10" if h<=1.10 else None
groups=collections.defaultdict(list)
for m in M: groups[(m["protocol"],m["market"],m["collateral"],m["debt"])].append(m)
G=[]
for k,v in groups.items():
    nd=[x for x in v if not x["dust"]]
    bands={b:{"debt_usd":0.0,"n":0} for b in ("<1.00","1.00-1.01","1.01-1.03","1.03-1.10")}; dust={"debt_usd":0.0,"n":0}
    for x in v:
        b=band(x["hf"])
        if not b: continue
        if x["dust"]: dust["debt_usd"]+=x["debt_usd"]; dust["n"]+=1
        else: bands[b]["debt_usd"]+=x["debt_usd"]; bands[b]["n"]+=1
    if not any(bb["n"] for bb in bands.values()) and not dust["n"]: continue
    lad=sorted((x["drop_dom_coll"],x["debt_usd"]) for x in nd if x["drop_dom_coll"] is not None)
    def cum(th):
        s=0
        for d,u in lad:
            s+=u
            if s>=th: return round(d,4)
        return None
    first=[d for d,u in lad if d>0]
    R_=lambda t:sum(x["debt_usd"] for x in nd if x["hf"]<1 or (x["drop_dom_coll"] is not None and x["drop_dom_coll"]<=t and not x["correlated"] and not x["coll_is_stable"]))
    reach5=R_(0.05); reach10=R_(0.10)
    G.append({"protocol":k[0],"market":k[1],"collateral":k[2],"debt":k[3],"bonus":v[0]["bonus"],"penalty_total":v[0]["penalty_total"],"debt_is_stable":v[0]["debt_is_stable"],
      "bands_nondust":{b:{"n":bb["n"],"debt_usd":round(bb["debt_usd"],2)} for b,bb in bands.items()},"dust_le_1.10":{"n":dust["n"],"debt_usd":round(dust["debt_usd"],2)},
      "liquidatable_now_debt_usd":round(bands["<1.00"]["debt_usd"],2),"le_1.10_debt_usd":round(sum(bb["debt_usd"] for bb in bands.values()),2),
      "drop_first_position":round(min(first),4) if first else None,"drop_for_cum_10k":cum(1e4),"drop_for_cum_100k":cum(1e5),"drop_for_cum_1m":cum(1e6),
      "scanned_positions_in_group":len(v),"reachable_debt_usd_hf_lt1_or_5pct_drop":round(reach5,2),"reachable_debt_usd_hf_lt1_or_10pct_drop":round(reach10,2),"correlated_pair":v[0]["correlated"],"coll_is_stable":v[0]["coll_is_stable"],"deprecated_asset":any(x.get("deprecated_asset") for x in v),"scanned_debt_usd_in_group":round(sum(x["debt_usd"] for x in v),2)})
G.sort(key=lambda g:-g["le_1.10_debt_usd"])
# SUI-family ladder per protocol (non-dust; debt that becomes liquidatable when all SUI-family assets drop x)
lad={}
for pr in ("NAVI","Suilend","Scallop"):
    v=[x for x in M if x["protocol"]==pr and not x["dust"]]
    lad[pr]={f"{int(t*100)}%":round(sum(x["debt_usd"] for x in v if x["sui_family_drop"] is not None and x["sui_family_drop"]<=t),0) for t in (0,0.02,0.05,0.10,0.15,0.20,0.30)}
summ={}
for pr in ("NAVI","Suilend","Scallop"):
    v=[x for x in M if x["protocol"]==pr]
    summ[pr]={"positions_with_debt":len(v),"total_debt_usd":round(sum(x["debt_usd"] for x in v),0),"n_le_1.10":sum(1 for x in v if x["hf"]<=1.10),"n_lt_1":sum(1 for x in v if x["hf"]<1),
      "debt_lt_1_nondust":round(sum(x["debt_usd"] for x in v if x["hf"]<1 and not x["dust"]),0),"debt_le_1.10_nondust":round(sum(x["debt_usd"] for x in v if x["hf"]<=1.10 and not x["dust"]),0),
      "n_dust_le_1.10":sum(1 for x in v if x["hf"]<=1.10 and x["dust"]),"debt_dust_le_1.10":round(sum(x["debt_usd"] for x in v if x["hf"]<=1.10 and x["dust"]),2)}
cov={"NAVI":{"borrower_source":"BorrowEvent sender, last %.1f days (%d events, budget-capped) + 7d liquidation users + 8 sentinel seeds"%(json.load(open("borrowers.json"))["protocols"]["NAVI"]["days_covered"],json.load(open("borrowers.json"))["protocols"]["NAVI"]["borrow_events"]),
      "addresses_checked":NS["n_ok"],"method":"@naviprotocol/lending getLendingState (gRPC fullnode, 13 markets); HF recomputed = sum(supply*oracle_price*threshold)/sum(borrow*oracle_price) with open-api pool oracle prices/thresholds"},
     "Suilend":{"borrower_source":"BorrowEvent obligation_id (main LendingMarket), last %.1f days + 7d liquidated obligations"%SU["borrower_discovery"]["days_covered"],"obligations_checked":SU["n_positions"],
      "method":"GraphQL multiGetObjects; deposits/borrows revalued with LendingMarket reserve price (last on-chain refresh), ctoken ratio and cumulative borrow rate; HF=sum(dep*close_ltv)/sum(borrow*borrow_weight)"},
     "Scallop":{"borrower_source":"BorrowEventV3 obligation, last %.1f days (complete) + 7d liquidated obligations"%SC["borrower_discovery"]["days_covered"],"obligations_checked":SC["n_objects"],
      "method":"GraphQL obligation + debt/collateral table dynamic fields; prices, borrowIndex, liquidationFactor/Discount from sdk.api.scallop.io/api/market/migrate (%s)"%SC["market_api_updatedAt"]},
     "AlphaLend":{"status":"positions not scanned (7d liquidation flow is pure dust: $0.72 repaid)"}}
cov["NAVI"]["onchain_hf_check"]="all %d NAVI main-market non-dust HF<=1.10 positions re-checked with SDK getHealthFactor: %d matched within 0.005, %d returned 0 (all correlated vSUI/SUI or USDC/USDSUI pairs, likely e-mode; excluded, debt $%.0f)"%(len(VH),sum(1 for v in VH.values() if v),sum(1 for v in VH.values() if v==0),sum(m["debt_usd"] for m in EXCL))
out={"excluded_unverified_emode":EXCL,"queried_at":time.strftime("%Y-%m-%dT%H:%M:%SZ",time.gmtime()),"coverage":cov,"per_protocol":summ,"sui_family_drop_ladder_debt_usd":lad,"groups":G,
     "positions_le_1.10":sorted([x for x in M if x["hf"]<=1.10],key=lambda x:(x["hf"])),"bonus_tables":{
     "NAVI_main":{p["token"]["symbol"]:float(p["liquidationFactor"]["bonus"]) for p in P.values() if p["market"]=="main"},
     "Suilend":{r["sym"]:{"bonus":r["bonus"],"protocol_fee":r["protocol_fee"],"close_ltv":r["close_ltv"]} for r in SU["reserves"].values()},
     "Scallop":{c["symbol"]:{"liquidator_discount":c["liquidationDiscount"],"penalty":c["liquidationPenalty"],"liq_factor":c["liquidationFactor"]} for c in json.load(open("scallop-market.json"))["collaterals"]}}}
json.dump(out,open("positions.json","w"),indent=1)
for k,v in summ.items(): print(k,v)
print("ladder",json.dumps(lad))
for g in G[:30]:
    b=g["bands_nondust"]; print(g["protocol"],g["market"],g["collateral"],"/",g["debt"],"bonus",g["bonus"],"| <1",b["<1.00"]["n"],round(b["<1.00"]["debt_usd"]),"| 1-1.01",b["1.00-1.01"]["n"],round(b["1.00-1.01"]["debt_usd"]),"| 1.01-1.03",b["1.01-1.03"]["n"],round(b["1.01-1.03"]["debt_usd"]),"| 1.03-1.1",b["1.03-1.10"]["n"],round(b["1.03-1.10"]["debt_usd"]),"| dust",g["dust_le_1.10"]["n"],"| drop1",g["drop_first_position"],"10k",g["drop_for_cum_10k"],"100k",g["drop_for_cum_100k"],"1m",g["drop_for_cum_1m"],"grpdebt",round(g["scanned_debt_usd_in_group"]))
