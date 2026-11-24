import json,urllib.request,time,sys
out={}
for dex in ["aerodrome-slipstream","aerodrome-slipstream-2","aerodrome-slipstream-3","aero-slipstream-base","aero-volatile-base","aerodrome-base","uniswap-v3-base","uniswap-v4-base"]:
    rows=[]
    for pg in (1,2):
        u=f"https://api.geckoterminal.com/api/v2/networks/base/dexes/{dex}/pools?page={pg}&sort=h24_volume_usd_desc"
        for t in range(4):
            try: d=json.loads(urllib.request.urlopen(urllib.request.Request(u,headers={"accept":"application/json","user-agent":"curl/8"}),timeout=20).read());break
            except Exception as e: time.sleep(8)
        else: d={"data":[]}
        for x in d.get("data",[]):
            a=x["attributes"];rows.append({"addr":a["address"],"name":a["name"],"tvl":float(a["reserve_in_usd"] or 0),"vol24":float(a["volume_usd"]["h24"] or 0),"created":a["pool_created_at"],"price":a["base_token_price_quote_token"]})
        time.sleep(2.2)
    out[dex]=rows
    tv=sum(r["tvl"] for r in rows);vo=sum(r["vol24"] for r in rows)
    print(f"{dex:24} top{len(rows)} TVL ${tv/1e6:,.1f}M vol24 ${vo/1e6:,.1f}M | top: "+"; ".join(f'{r["name"][:22]} tvl {r["tvl"]/1e6:.1f}M v {r["vol24"]/1e6:.1f}M' for r in rows[:3]))
json.dump(out,open(sys.argv[1],"w"),indent=1)
