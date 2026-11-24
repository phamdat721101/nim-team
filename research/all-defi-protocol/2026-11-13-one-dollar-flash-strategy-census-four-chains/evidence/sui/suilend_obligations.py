# Read-only bounded scan (<=45s) of Suilend MAIN_POOL Obligation objects; uses CACHED usd values (as of each obligation's last refresh).
import json,time
from gql import gql
T="0xf95b06141ed4a174f239417323bde3f209b972f5930d8521ea38a52aff3a6ddf::obligation::Obligation<0xf95b06141ed4a174f239417323bde3f209b972f5930d8521ea38a52aff3a6ddf::suilend::MAIN_POOL>"
Q='query($t:String,$a:String){objects(first:50,after:$a,filter:{type:$t}){pageInfo{hasNextPage endCursor} nodes{address version asMoveObject{contents{json}}}}}'
t0=time.time();cur=None;rows=[];errs=[]
D=lambda x:int(x["value"])/1e18 if isinstance(x,dict) else int(x)/1e18
while time.time()-t0<45:
    r=gql(Q,{"t":T,"a":cur})
    if "__error" in r: errs.append(r["__error"]); break
    for n in r["objects"]["nodes"]:
        j=n["asMoveObject"]["contents"]["json"]
        try:
            rows.append({"id":n["address"],"dep":D(j["deposited_value_usd"]),"wborrow":D(j["weighted_borrowed_value_usd"]),"unhealthy":D(j["unhealthy_borrow_value_usd"]),"allowed":D(j["allowed_borrow_value_usd"]),"nb":len(j["borrows"]),"lastrefresh":None})
        except Exception as ex: errs.append(str(ex)[:100]); 
    pi=r["objects"]["pageInfo"]
    if not pi["hasNextPage"]: break
    cur=pi["endCursor"]
debtors=[x for x in rows if x["wborrow"]>0.01]
for x in debtors: x["hf_cached"]=x["unhealthy"]/x["wborrow"] if x["wborrow"] else None
liq=[x for x in debtors if x["hf_cached"]<1]; near=[x for x in debtors if 1<=x["hf_cached"]<1.05]
res={"queried_at":time.strftime("%Y-%m-%dT%H:%M:%SZ",time.gmtime()),"type":T,"scanned":len(rows),"complete":not r.get("objects",{}).get("pageInfo",{}).get("hasNextPage",True) if "objects" in r else False,
 "with_debt_gt_1c":len(debtors),"cached_liquidatable":len(liq),"cached_hf_1_to_1.05":len(near),
 "liquidatable_detail":sorted(liq,key=lambda x:-x["wborrow"])[:10],"near_detail":sorted(near,key=lambda x:-x["wborrow"])[:10],
 "debt_usd_sum_scanned":round(sum(x["wborrow"] for x in debtors),0),"errors":errs[:3],"elapsed_s":round(time.time()-t0,1),
 "caveat":"usd values are cached at the obligation's last refresh; live HF requires refresh_reserve_price + simulation"}
json.dump(res,open("suilend-obligations-scan.json","w"),indent=1)
print({k:v for k,v in res.items() if not k.endswith("detail")}); print(res["liquidatable_detail"][:5]); print(res["near_detail"][:3])
