import json,urllib.request,time
TYPES={"NAVI":"0x1e4a13a0494d5facdbe8473e74127b838c2d446ecec0ce262e2eddafa77259cb::event::LiquidationEvent",
 "Suilend":"0xf95b06141ed4a174f239417323bde3f209b972f5930d8521ea38a52aff3a6ddf::lending_market::LiquidateEvent",
 "Scallop":"0x6e641f0dca8aedab3101d047e96439178f16301bf0b57fe8745086ff1195eb3e::liquidate::LiquidateEventV2"}
Q='query($t:String,$b:String){events(last:50,before:$b,filter:{type:$t}){pageInfo{hasPreviousPage startCursor} nodes{timestamp transaction{digest sender{address} gasInput{gasPrice}}}}}'
def gql(v):
    req=urllib.request.Request("https://graphql.mainnet.sui.io/graphql",json.dumps({"query":Q,"variables":v}).encode(),{"content-type":"application/json"})
    return json.loads(urllib.request.urlopen(req,timeout=20).read())
T0=time.time()
for n,t in TYPES.items():
    evs=[];cur=None
    while time.time()-T0<50:
        r=gql({"t":t,"b":cur})
        if "errors" in r: print(n,r["errors"][0]["message"][:120]);break
        e=r["data"]["events"];evs=e["nodes"]+evs
        if not e["nodes"] or e["nodes"][0]["timestamp"]<"2026-11-14T02:00" or not e["pageInfo"]["hasPreviousPage"]:break
        cur=e["pageInfo"]["startCursor"]
    w=[x for x in evs if "2026-11-14T02:00"<=x["timestamp"]<"2026-11-14T03:00"]
    gp=sorted(int(x["transaction"]["gasInput"]["gasPrice"]) for x in w)
    snd={}
    for x in w: snd[x["transaction"]["sender"]["address"][:10]]=snd.get(x["transaction"]["sender"]["address"][:10],0)+1
    print(n,"02-03h events",len(w),"first",w[0]["timestamp"][11:19] if w else "-","max gasPrice",gp[-1] if gp else "-","senders",sorted(snd.items(),key=lambda kv:-kv[1])[:4])
