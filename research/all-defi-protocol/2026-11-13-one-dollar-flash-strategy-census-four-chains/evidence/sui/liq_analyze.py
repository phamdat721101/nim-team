import json, statistics as st, datetime as dt, collections
d=json.load(open("liquidations-raw.json")); bp=json.load(open("liquidations-balances-prices.json"))
P=bp["prices"]; BC=bp["balance_changes"]
def norm(c):
    c=c if c.startswith("0x") else "0x"+c
    a,rest=c.split("::",1); return "0x"+(a[2:].lstrip("0") or "0")+"::"+rest
def usd(coin,raw):
    p=P.get(norm(coin)); 
    return None if not p else int(raw)/10**p["decimals"]*p["price"]
navi={p["id"]:p for p in json.load(open("navi-pools-api.json"))["data"]}
SUI=P["0x2::sui::SUI"]["price"]
FLASH=("flash","borrow_flashloan")
res={"sui_usd":SUI,"price_source":bp["price_source"],"protocols":{}}
for name,p in d["protocols"].items():
    ev=p["events"]; rows=[]
    for e in ev:
        tx=e["transaction"]; g=tx["effects"]["gasEffects"]["gasSummary"]
        gas=(int(g["computationCost"])+int(g["storageCost"])-int(g["storageRebate"]))/1e9
        cmds=[c["function"]["fullyQualifiedName"] if c.get("function") else c["__typename"] for c in tx["kind"]["commands"]["nodes"]]
        fl=[c for c in cmds if any(f in c.lower() for f in FLASH)]
        obf=sum(1 for c in cmds if "::m" in c and len(c.split("::")[-1])>20)
        j=e["contents"]["json"]; repay=None
        if name=="NAVI":
            a=navi.get(int(j["debt_asset"])); repay=usd(a["coinType"],j["debt_amount"]) if a else None
        elif name=="Suilend": repay=usd(j["repay_coin_type"],j["repay_amount"])
        elif name=="Scallop": repay=usd(j["debt_type"],j["repay_on_behalf"])
        else: repay=usd(j["event"]["repay_type"],j["event"]["repay_amount"])
        sender=tx["sender"]["address"]; b=BC.get(tx["digest"],{"changes":[]})
        net=0; unp=False
        for c in b["changes"]:
            if c["owner"]==sender:
                u=usd(c["coin"],c["amount"]); 
                if u is None: unp=True
                else: net+=u
        rows.append({"ts":e["timestamp"],"digest":tx["digest"],"sender":sender,"status":tx["effects"]["status"],"gas_sui":gas,"repay_usd":repay,
          "sender_net_usd_incl_gas":None if unp else round(net,4),"flash_calls":sorted(set(x.split("::",1)[0][:10]+"::"+x.split("::",1)[1] for x in fl)),"obfuscated_calls":obf})
    # dedupe by digest for per-tx stats
    txs={r["digest"]:r for r in rows}.values()
    t0=dt.datetime.fromisoformat(ev[0]["timestamp"].replace("Z","+00:00")); t1=dt.datetime.fromisoformat(ev[-1]["timestamp"].replace("Z","+00:00"))
    days=(t1-t0).total_seconds()/86400
    snd=collections.Counter(r["sender"] for r in txs)
    gas=[r["gas_sui"] for r in txs]; rep=[r["repay_usd"] for r in rows if r["repay_usd"] is not None]
    prof=[r["sender_net_usd_incl_gas"] for r in txs if r["sender_net_usd_incl_gas"] is not None]
    flash_tx=sum(1 for r in txs if r["flash_calls"]); obf_tx=sum(1 for r in txs if r["obfuscated_calls"]>3)
    fsrc=collections.Counter(f for r in txs for f in r["flash_calls"])
    res["protocols"][name]={"event_type":p["event_type"],"events":len(ev),"txs":len(txs),"window_utc":[ev[0]["timestamp"],ev[-1]["timestamp"]],"window_days":round(days,2),
      "events_per_day":round(len(ev)/days,1) if days else None,"distinct_liquidators":len(snd),"top_liquidators":[(a,c,round(c/len(txs),3)) for a,c in snd.most_common(3)],
      "gas_sui_median":round(st.median(gas),5),"gas_sui_p90":round(sorted(gas)[int(.9*len(gas))-1],5),"gas_usd_median":round(st.median(gas)*SUI,4),
      "repay_usd_median":round(st.median(rep),2) if rep else None,"repay_usd_sum":round(sum(rep),0),"repay_usd_max":round(max(rep),0) if rep else None,
      "repay_lt_100usd_share":round(sum(1 for x in rep if x<100)/len(rep),2) if rep else None,
      "liquidator_net_usd_median":round(st.median(prof),3) if prof else None,"liquidator_net_usd_sum":round(sum(prof),1),"liquidator_net_usd_max":round(max(prof),1) if prof else None,"priced_profit_txs":len(prof),
      "flash_loan_txs":flash_tx,"obfuscated_bot_txs":obf_tx,"flash_sources":fsrc.most_common(6),
      "sample_digests":[r["digest"] for r in rows[-5:]],"rows":rows}
    q=res["protocols"][name]; print(name,{k:v for k,v in q.items() if k not in("rows","event_type")})
json.dump(res,open("liquidations-summary.json","w"),indent=1)
