# Read-only SUI/USDC price snapshot across venues from on-chain pool objects (GraphQL) + DeepBook indexer orderbook.
import json,time,urllib.request
from gql import gql
Q='query($k:[ObjectKey!]!){checkpoint{sequenceNumber timestamp} multiGetObjects(keys:$k){address version asMoveObject{contents{json}}}}'
POOLS=[("CETUS-0.05%","0x51e883ba7c0b566a26cbc8a94cd33eb0abd418a77cc1e60ad22fd9b1f29cd2ab","cetus_usdc_sui"),
       ("CETUS-0.25%","0xb8d7d9e66a60c239e7a60110efcf8de6c705580ed924d0dde141f4a0e2c90105","cetus_usdc_sui"),
       ("TURBOS","0x0df4f02d0e210169cb6d5aabd03c3058328c06f2c4dbb0804faa041159c78443","turbos_sui_usdc"),
       ("BLUEFIN-0.175%","0x15dbcac854b1fc68fc9467dbd9ab34270447aabd8cc0e04a5864d95ccb86b74a","bluefin_sui_usdc"),
       ("BLUEFIN-0.2%","0x3b585786b13af1d8ea067ab37101b6513a05d2f90cfe60e8b1d9e1b46a63c4fa","bluefin_sui_usdc"),
       ("MOMENTUM","0x455cf8d2ac91e7cb883f515874af750ed3cd18195c970b7a2d46235ac2b0c388","mmt_sui_usdc"),
       ("AFTERMATH","0xb0cc4ce941a6c6ac0ca6d8e6875ae5d86edbec392c3333d008ca88f377e5e181","af")]
X64=2**64
def px(kind,j):
    if kind=="cetus_usdc_sui":  # a=USDC(6) b=SUI(9): (s)^2 = b per a raw
        p=(int(j["current_sqrt_price"])/X64)**2*10**(6-9); return 1/p, int(j["fee_rate"])/1e6
    if kind=="turbos_sui_usdc": return (int(j["sqrt_price"])/X64)**2*10**(9-6), int(j["fee"])/1e6
    if kind=="bluefin_sui_usdc": return (int(j["current_sqrt_price"])/X64)**2*10**(9-6), int(j["fee_rate"])/1e6
    if kind=="mmt_sui_usdc": return (int(j["sqrt_price"])/X64)**2*10**(9-6), int(j["swap_fee_rate"])/1e6
    if kind=="af":
        tn=j["type_names"]; nb=[int(x) for x in j["normalized_balances"]]; w=[int(x) for x in j["weights"]]
        isui=[i for i,t in enumerate(tn) if t.endswith("::sui::SUI")][0]; iu=1-isui
        return (nb[iu]/w[iu])/(nb[isui]/w[isui])*10**(9-6), (int(j["fees_swap_in"][0])+int(j["fees_swap_out"][0]))/1e18
snaps=[]
for k in range(4):
    r=gql(Q,{"k":[{"address":a} for _,a,_ in POOLS]})
    s={"checkpoint":r.get("checkpoint"),"venues":{}}
    if "__error" in r: s["error"]=r["__error"]
    else:
        for (name,a,kind),o in zip(POOLS,r["multiGetObjects"]):
            j=o["asMoveObject"]["contents"]["json"]; p,f=px(kind,j)
            s["venues"][name]={"pool":a,"version":o["version"],"price_usdc_per_sui":round(p,6),"fee":f,"liquidity":j.get("liquidity")}
    try:
        ob=json.loads(urllib.request.urlopen(urllib.request.Request("https://deepbook-indexer.mainnet.mystenlabs.com/orderbook/SUI_USDC?level=2&depth=4",headers={"User-Agent":"research-client"}),timeout=15).read())
        bid=float(ob["bids"][0][0]);ask=float(ob["asks"][0][0])
        s["venues"]["DEEPBOOK"]={"bid":bid,"ask":ask,"bid_size_sui":ob["bids"][0][1],"ask_size_sui":ob["asks"][0][1],"price_usdc_per_sui":(bid+ask)/2,"fee":0.0002,"fee_note":"taker_fee 200000/1e9 from pool trade_params; +25% if paid in input coin","indexer_ts":ob["timestamp"]}
    except Exception as ex: s["deepbook_error"]=str(ex)
    v=s["venues"]
    # best directional gap: buy SUI where cheapest (pay fee), sell where highest (pay fee); CLMM mids, DeepBook uses touch
    best=None
    for a,va in v.items():
        for b,vb in v.items():
            if a==b: continue
            buy=va.get("ask",va["price_usdc_per_sui"]); sell=vb.get("bid",vb["price_usdc_per_sui"])
            gross=sell/buy-1; net=gross-va["fee"]-vb["fee"]
            if best is None or net>best["net"]: best={"buy_on":a,"sell_on":b,"gross":gross,"fees":va["fee"]+vb["fee"],"net":net}
    s["best_pair"]=best
    ps=[x["price_usdc_per_sui"] for x in v.values()]
    s["max_min_spread_bps"]=round((max(ps)/min(ps)-1)*1e4,2)
    snaps.append(s)
    print(k,s["checkpoint"],s["max_min_spread_bps"],{n:(x["price_usdc_per_sui"],x["fee"]) for n,x in v.items()},"BEST",{kk:(round(vv*1e4,2) if isinstance(vv,float) else vv) for kk,vv in best.items()},flush=True)
    if k<3: time.sleep(13)
json.dump({"pair":"SUI/USDC(native)","note":"CLMM spot from sqrt_price (X64); excludes price impact and gas; net = sell/buy-1 - feeA - feeB","snapshots":snaps},open("dex-sui-usdc-snapshots.json","w"),indent=1)
