import json,statistics as st
d=json.load(open("liquidations-raw.json")); P=json.load(open("liquidations-balances-prices.json"))["prices"]
def norm(c):
    c=c if c.startswith("0x") else "0x"+c; a,r=c.split("::",1); return "0x"+(a[2:].lstrip("0") or "0")+"::"+r
def usd(c,x):
    p=P.get(norm(c)); return None if not p else int(x)/10**p["decimals"]*p["price"]
sl=[int(e["contents"]["json"]["liquidator_bonus_amount"])/(int(e["contents"]["json"]["withdraw_amount"])-int(e["contents"]["json"]["liquidator_bonus_amount"])-int(e["contents"]["json"]["protocol_fee_amount"])) for e in d["protocols"]["Suilend"]["events"] if int(e["contents"]["json"]["withdraw_amount"])>0]
sc=[]
for e in d["protocols"]["Scallop"]["events"]:
    j=e["contents"]["json"]; r=usd(j["debt_type"],j["repay_on_behalf"]); rv=usd(j["debt_type"],j["repay_revenue"]); c=usd(j["collateral_type"],j["liq_amount"])
    if r and c and r>1: sc.append((c-r-rv)/r)
al=[int(e["contents"]["json"]["event"]["liquidation_bonus"])/int(e["contents"]["json"]["event"]["withdraw_value"]) for e in d["protocols"]["AlphaLend"]["events"] if int(e["contents"]["json"]["event"]["withdraw_value"])>0]
lst=json.load(open("lst-nav.json"))
lst["sSUI"]["cetus_pool"]={"pool":"0x5c5e87f0adf458b77cc48e17a7b81a0e7bc2e9c6c609b67c0851ef059a866f3a","fee":0.0001,"sui_per_ssui":1.038121,"dex_vs_nav_bps":round((1.038121/lst["sSUI"]["nav_sui"]-1)*1e4,2),"net_after_dex_fee_and_2bps_redeem_bps":round((1.038121/lst["sSUI"]["nav_sui"]-1)*1e4-1-2,2)}
lst["aggregator_quotes_caveat"]="Cetus router_v2 is deprecated (v3 returned 'version too low'); its routes omit Cetus/SpringSui and are NOT reliable price evidence"
json.dump(lst,open("lst-nav.json","w"),indent=1)
s=json.load(open("liquidations-summary.json")); g=json.load(open("liquidations-gasprice.json")); f=json.load(open("flashloans.json"))
SUI=s["sui_usd"]
summary={"generated_utc":"2026-11-13","endpoint_note":"Public JSON-RPC on fullnode.mainnet.sui.io returns -32601 'JSON-RPC on public fullnodes has been deprecated'; all reads via https://graphql.mainnet.sui.io/graphql",
 "reference_gas_price_mist":100,"epoch":1310,"sui_usd":SUI,"sui_usd_source":"coins.llama.fi","one_usd_in_sui":round(1/SUI,4),
 "effective_bonus":{"Suilend_bonus_over_net_withdraw_median":round(st.median(sl),4),"Scallop_collateral_minus_repay_over_repay_median":round(st.median(sc),4) if sc else None,"Scallop_n":len(sc),
   "AlphaLend_bonus_over_withdraw_value_median":round(st.median(al),4),"NAVI_api_bonus_range":sorted({p["liquidationFactor"]["bonus"] for p in f["navi_api"].values()})},
 "liquidations":{k:{x:y for x,y in v.items() if x!="rows"} for k,v in s["protocols"].items()},
 "liquidation_gasprice":{k:{x:y for x,y in v.items() if x!="txs"} for k,v in g.items()},
 "attempts_per_usd":{k:round((1/SUI)/v["gas_sui_median"],1) for k,v in s["protocols"].items()}}
json.dump(summary,open("SUMMARY.json","w"),indent=1)
print(summary["effective_bonus"]); print(summary["attempts_per_usd"]); print(lst["sSUI"]["cetus_pool"])
