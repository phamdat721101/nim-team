# Build hunt list + SUMMARY.md from liq7d.json and positions.json.
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import json,collections
L=json.load(open("liq7d.json")); P=json.load(open("positions.json"))
lp={(a["protocol"],a["market"],a["collateral"],a["debt"]):a for a in L["by_pair"]}
Q="2026-11-15T03:00"
quiet={}
for pr in L["per_protocol"]:
    ev=[e for e in L["events"] if e["protocol"]==pr and (e.get("repay_usd") or 0)>=100]
    quiet[pr]={"last_ge_100usd":max((e["ts"] for e in ev),default=None),"n_ge_100usd_since_nov15_0300":sum(1 for e in ev if e["ts"]>=Q),"usd_since":round(sum(e["repay_usd"] for e in ev if e["ts"]>=Q))}
hunt=[]
keys=set((g["protocol"],g["market"],g["collateral"],g["debt"]) for g in P["groups"])|set(k for k,a in lp.items() if a["repaid_usd"]>=1000)
G={(g["protocol"],g["market"],g["collateral"],g["debt"]):g for g in P["groups"]}
BT=P["bonus_tables"]
for k in keys:
    g=G.get(k,{}); a=lp.get(k,{})
    bonus=g.get("bonus")
    if bonus is None:
        if k[0]=="Suilend": bonus=BT["Suilend"].get(k[2],{}).get("bonus")
        elif k[0]=="Scallop": bonus=BT["Scallop"].get(k[2],{}).get("liquidator_discount")
        elif k[0]=="NAVI" and k[1]=="main": bonus=BT["NAVI_main"].get(k[2])
    r10=g.get("reachable_debt_usd_hf_lt1_or_10pct_drop",0); comp=a.get("distinct_liquidators",0)
    stuck=bool(g.get("correlated_pair") or g.get("coll_is_stable"))
    score=0 if stuck else (bonus or 0)*r10/(1+comp)
    hunt.append({"protocol":k[0],"market":k[1],"collateral":k[2],"debt":k[3],"bonus":bonus,"reachable_10pct":round(r10),"reachable_5pct":round(g.get("reachable_debt_usd_hf_lt1_or_5pct_drop",0)),
      "liquidatable_now":round(g.get("liquidatable_now_debt_usd",0)),"le_1.10_nondust":round(g.get("le_1.10_debt_usd",0)),"drop_first":g.get("drop_first_position"),"drop_10k":g.get("drop_for_cum_10k"),
      "liq7d_count":a.get("count",0),"liq7d_repaid":round(a.get("repaid_usd",0)),"liq48h_repaid":round(a.get("repaid_usd_48h",0)),"liquidators7d":comp,"score":round(score,1),
      "flags":",".join(f for f,c in (("correlated",g.get("correlated_pair")),("stable-coll",g.get("coll_is_stable")),("deprecated",g.get("deprecated_asset"))) if c)})
hunt.sort(key=lambda h:(-h["score"],-h["liq7d_repaid"]))
json.dump({"quiet_check":quiet,"hunt":hunt},open("hunt.json","w"),indent=1)
f=lambda x:"-" if x is None else f"{x*100:.1f}%"
u=lambda x:f"${x:,.0f}"
o=[]
o.append(f"# Sui lending liquidation census (read-only) — {L['queried_at']}\n")
o.append("Protocols: NAVI, Suilend, Scallop (positions + events); AlphaLend (events only). Source: Sui GraphQL `graphql.mainnet.sui.io` + NAVI SDK (gRPC) + NAVI/Scallop public APIs. No transactions sent.\n")
o.append("## 1. Liquidations, last 7 days (complete event coverage)\n")
o.append("| Protocol | Events | Repaid USD | Seized USD | Events >=$100 | Liquidators | Events 48h | Last >=$100 | >=$100 since Nov15 03:00 |\n|---|---|---|---|---|---|---|---|---|")
for pr,v in L["per_protocol"].items():
    q=quiet[pr]; o.append(f"| {pr} | {v['events']} | {u(v['repaid_usd'])} | {u(v['seized_usd']) if pr!='AlphaLend' else 'n/a'} | {v['events_ge_100usd']} | {v['distinct_liquidators']} | {v['events_48h']} | {(q['last_ge_100usd'] or '-')[:16]} | {q['n_ge_100usd_since_nov15_0300']} ({u(q['usd_since'])}) |")
o.append("\n**Daily repaid USD (count)**\n\n| Day | NAVI | Suilend | Scallop | AlphaLend |\n|---|---|---|---|---|")
dd=collections.defaultdict(dict)
for x in L["daily"]: dd[x["day"]][x["protocol"]]=f"{u(x['repaid_usd'])} ({x['count']})"
for d in sorted(dd): o.append(f"| {d} | "+" | ".join(dd[d].get(p,"-") for p in ("NAVI","Suilend","Scallop","AlphaLend"))+" |")
o.append("\n**Top pairs by 7d repaid (collateral -> debt)**\n\n| Protocol/mkt | Coll -> Debt | N | Repaid | Seized | Liqrs | 48h N / USD | Days |\n|---|---|---|---|---|---|---|---|")
for a in L["by_pair"][:18]:
    o.append(f"| {a['protocol']}/{a['market']} | {a['collateral']} -> {a['debt']} | {a['count']} | {u(a['repaid_usd'])} | {u(a['seized_usd'])} | {a['distinct_liquidators']} | {a['events_48h']} / {u(a['repaid_usd_48h'])} | {','.join(d[8:] for d in a['days'])} |")
o.append("\n## 2. Live positions with HF <= 1.10 (non-dust = debt >= $50)\n")
o.append("| Protocol | Positions w/ debt scanned | Debt scanned | N HF<=1.10 | Non-dust debt HF<1 | Non-dust debt HF<=1.10 | Dust HF<=1.10 (n / USD) |\n|---|---|---|---|---|---|---|")
for pr,v in P["per_protocol"].items():
    o.append(f"| {pr} | {v['positions_with_debt']} | {u(v['total_debt_usd'])} | {v['n_le_1.10']} | {u(v['debt_lt_1_nondust'])} | {u(v['debt_le_1.10_nondust'])} | {v['n_dust_le_1.10']} / {u(v['debt_dust_le_1.10'])} |")
o.append("\n**By dominant collateral / dominant debt (non-dust debt USD per HF band; drop = % fall in dominant collateral price to liquidation)**\n\n| Protocol/mkt | Coll / Debt | Bonus | <1.00 | 1.00-1.01 | 1.01-1.03 | 1.03-1.10 | Dust n | Drop 1st | Drop $10k | $100k | $1M | Flags |\n|---|---|---|---|---|---|---|---|---|---|---|---|---|")
for g in P["groups"][:28]:
    b=g["bands_nondust"]; fl=",".join(x for x,c in (("corr",g["correlated_pair"]),("stable-coll",g["coll_is_stable"]),("deprec",g["deprecated_asset"])) if c)
    o.append(f"| {g['protocol']}/{g['market']} | {g['collateral']} / {g['debt']} | {f(g['bonus'])} | "+" | ".join(f"{u(b[k]['debt_usd'])} ({b[k]['n']})" if b[k]['n'] else "-" for k in ("<1.00","1.00-1.01","1.01-1.03","1.03-1.10"))+f" | {g['dust_le_1.10']['n']} | {f(g['drop_first_position'])} | {f(g['drop_for_cum_10k'])} | {f(g['drop_for_cum_100k'])} | {f(g['drop_for_cum_1m'])} | {fl} |")
o.append("\n**Debt that becomes liquidatable if all SUI-family assets (SUI + LSTs) fall together by x%, other prices fixed (non-dust, scanned set)**\n\n| Protocol | "+" | ".join(P["sui_family_drop_ladder_debt_usd"]["NAVI"].keys())+" |\n|---|"+"---|"*7)
for pr,v in P["sui_family_drop_ladder_debt_usd"].items(): o.append(f"| {pr} | "+" | ".join(u(x) for x in v.values())+" |")
o.append("\n## 3. Hunt list\n\nScore = liquidator bonus x reachable debt (HF<1 now, or liquidatable after <=10% drop of the dominant collateral price) / (1 + distinct 7d liquidators on that pair). Correlated (LST/SUI, stable/stable) and stable/yield-stable-collateral pairs are excluded from scoring (they need a depeg, not a price move) and listed under anomalies .\n")
o.append("| # | Protocol/mkt | Coll -> Debt | Bonus | Reachable <=10% | <=5% | HF<1 now | 1st drop | 7d liqs / repaid | Liqrs 7d | Score | Flags |\n|---|---|---|---|---|---|---|---|---|---|---|---|")
for i,h in enumerate([h for h in hunt if h["score"]>0][:15],1):
    o.append(f"| {i} | {h['protocol']}/{h['market']} | {h['collateral']} -> {h['debt']} | {f(h['bonus'])} | {u(h['reachable_10pct'])} | {u(h['reachable_5pct'])} | {u(h['liquidatable_now'])} | {f(h['drop_first'])} | {h['liq7d_count']} / {u(h['liq7d_repaid'])} | {h['liquidators7d']} | {h['score']:,} | {h['flags']} |")
open("SUMMARY_tables.md","w").write("\n".join(o)+"\n")
print("\n".join(o))
