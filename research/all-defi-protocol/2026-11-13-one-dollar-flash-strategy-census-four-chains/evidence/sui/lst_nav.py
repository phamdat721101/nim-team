# Read-only: LST NAV (from staking objects) vs DEX/aggregator price. Haedal NAV is an approximation from cached counters.
import json,time,urllib.request
from gql import gql
S="0x2::sui::SUI"; HA="0xbde4ba4c2e274a60ce15c1cfff9e5c42e41654ac8b6d906a57efa4bd3c29f47d::hasui::HASUI"; SS="0x83556891f4a0f233ce7b05cfe7f957d4020492a34f5405b2cb9377d060bef4bf::spring_sui::SPRING_SUI"
r=gql('query($k:[ObjectKey!]!){checkpoint{sequenceNumber timestamp} multiGetObjects(keys:$k){address asMoveObject{contents{json}}}}',{"k":[{"address":a} for a in ["0x47b224762220393057ebf4f70501b6e657c3e56684737568439a04f80849b2ca","0x871d8a227114f375170f149f7e9d45be822dd003eba225e83c05ac80828596bc","0x15eda7330c8f99c30e430b4d82fd7ab2af3ead4ae17046fcb224aa9bad394f6b"]]})
h,c,sp=[o["asMoveObject"]["contents"]["json"] for o in r["multiGetObjects"]]
ha_nav=(int(h["total_staked"])-int(h["total_unstaked"])+int(h["total_rewards"])-int(h["total_protocol_fees"]))/int(h["stsui_supply"])
ha_dex=(int(c["current_sqrt_price"])/2**64)**2
ss_nav=int(sp["storage"]["total_sui_supply"])/int(sp["lst_treasury_cap"]["total_supply"]["value"])
def route(fr,to,amt):
    try:
        d=json.loads(urllib.request.urlopen(urllib.request.Request(f"https://api-sui.cetus.zone/router_v2/find_routes?from={fr}&target={to}&amount={amt}&by_amount_in=true",headers={"User-Agent":"research-client"}),timeout=15).read())["data"]
        return {"amount_in":d["amount_in"],"amount_out":d["amount_out"],"providers":[x["provider"] for rt in d["routes"] for x in rt["path"]]}
    except Exception as ex: return {"error":str(ex)}
q={"haSUI->SUI_100":route(HA,S,100*10**9),"SUI->haSUI_100":route(S,HA,100*10**9),"sSUI->SUI_100":route(SS,S,100*10**9),"SUI->sSUI_100":route(S,SS,100*10**9)}
out={"queried_at":time.strftime("%Y-%m-%dT%H:%M:%SZ",time.gmtime()),"checkpoint":r["checkpoint"],
 "haSUI":{"nav_sui_approx":ha_nav,"cetus_0.01pct_pool_price_sui":ha_dex,"dex_vs_nav":ha_dex/ha_nav-1,"instant_unstake_buffer_sui_vault_cache_pool":h["sui_vault"]["cache_pool"],"unstake_note":"normal unstake settles after epoch change (not atomic) when no instant buffer","fees":h["config"]},
 "sSUI":{"nav_sui":ss_nav,"fee_config":sp["fee_config"]["element"],"note":"SpringSui mint/redeem is in-PTB (atomic); aggregator routes via SPRINGSUI mint/redeem"},
 "aggregator_quotes":q}
for k in q: 
    v=q[k]; 
    if "amount_out" in v: v["rate"]=v["amount_out"]/v["amount_in"]
json.dump(out,open("lst-nav.json","w"),indent=1); print(json.dumps({k:v for k,v in out.items() if k!="checkpoint"},indent=0)[:2500])
