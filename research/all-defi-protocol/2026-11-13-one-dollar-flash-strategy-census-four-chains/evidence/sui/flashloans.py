# Read-only: flash-loan fee evidence from recent repay events + available liquidity from pool objects/API.
import json,time,statistics as st
from gql import gql
out={"queried_at":time.strftime("%Y-%m-%dT%H:%M:%SZ",time.gmtime()),"sources":{}}
EV={"NAVI_FlashRepay":"0x1e4a13a0494d5facdbe8473e74127b838c2d446ecec0ce262e2eddafa77259cb::event::FlashRepay",
    "Scallop_RepayFlashLoanV2":"0x6e641f0dca8aedab3101d047e96439178f16301bf0b57fe8745086ff1195eb3e::flash_loan::RepayFlashLoanV2Event",
    "DeepBook_FlashLoanBorrowed":"0x2c8d603bc51326b8c13cef9dd07031a408a48dddb541963357661df5d3204809::vault::FlashLoanBorrowed"}
for k,t in EV.items():
    r=gql('query($t:String){events(last:50,filter:{type:$t}){nodes{timestamp contents{json} transaction{digest}}}}',{"t":t})
    if "__error" in r: out["sources"][k]={"error":r["__error"]}; continue
    n=r["events"]["nodes"]; rows=[]
    for e in n:
        j=e["contents"]["json"]
        if k.startswith("NAVI"): fee=int(j["fee_to_supplier"])+int(j["fee_to_treasury"]); amt=int(j["amount"])
        elif k.startswith("Scallop"): fee=int(j["fee"]); amt=int(j["amount"])
        else: fee=None; amt=int(j["borrow_quantity"])
        rows.append({"ts":e["timestamp"],"digest":e["transaction"]["digest"],"amount_raw":amt,"fee_raw":fee,"asset":j.get("asset") or j.get("type_name")})
    fees=[r_["fee_raw"]/r_["amount_raw"] for r_ in rows if r_["fee_raw"] is not None and r_["amount_raw"]]
    out["sources"][k]={"event_type":t,"n":len(rows),"window":[n[0]["timestamp"],n[-1]["timestamp"]] if n else None,
       "fee_ratio_max":max(fees) if fees else None,"fee_ratio_median":st.median(fees) if fees else None,"nonzero_fee_events":sum(1 for f in fees if f>0),"sample":rows[-5:]}
    print(k,{x:y for x,y in out["sources"][k].items() if x!="sample"})
# DeepBook SUI_USDC vault + trade params
r=gql('query($a:SuiAddress!){address(address:$a){dynamicFields(first:3){nodes{value{... on MoveValue{json}}}}}}',{"a":"0x50997b5f1f6401674d3d881a61e09a71776ee19cd8b83114a0a21b3a82f130b5"})
j=r["address"]["dynamicFields"]["nodes"][0]["value"]["json"]
out["deepbook_sui_usdc"]={"pool":"0xe05dafb5133bcffb8d59f4e12465dc0e9faeaa05e3e342a08fe135800e3e4407","vault":j.get("vault"),"trade_params":j["state"]["governance"]["trade_params"] if "state" in j else None}
print("deepbook vault",j.get("vault"))
# Cetus SUI/USDC 0.05% + 0.25% vault balances, Momentum flash fee
r=gql('query($k:[ObjectKey!]!){multiGetObjects(keys:$k){address asMoveObject{contents{json}}}}',{"k":[{"address":"0x51e883ba7c0b566a26cbc8a94cd33eb0abd418a77cc1e60ad22fd9b1f29cd2ab"},{"address":"0xb8d7d9e66a60c239e7a60110efcf8de6c705580ed924d0dde141f4a0e2c90105"},{"address":"0x455cf8d2ac91e7cb883f515874af750ed3cd18195c970b7a2d46235ac2b0c388"}]})
for o in r["multiGetObjects"]:
    j=o["asMoveObject"]["contents"]["json"]
    out.setdefault("pools",{})[o["address"]]={k:j.get(k) for k in ["coin_a","coin_b","fee_rate","reserve_x","reserve_y","swap_fee_rate","flash_loan_fee_rate"] if k in j}
    print(o["address"][:10],out["pools"][o["address"]])
navi=json.load(open("navi-pools-api.json"))["data"]
out["navi_api"]={p["token"]["symbol"]:{"id":p["id"],"totalSupply":p.get("totalSupply"),"totalBorrow":p.get("totalBorrow"),"liquidationFactor":p["liquidationFactor"],"price":p["token"]["price"]} for p in navi}
for s in ["SUI","USDC","USDT","haSUI","vSUI","WAL","DEEP"]:
    if s in out["navi_api"]: print("NAVI",s,out["navi_api"][s])
json.dump(out,open("flashloans.json","w"),indent=1)
