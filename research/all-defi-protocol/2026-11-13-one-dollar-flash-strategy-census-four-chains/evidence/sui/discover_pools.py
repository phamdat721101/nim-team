import json,collections,time
from gql import gql
T="0x33ec64e9bb369bf045ddc198c81adbf2acab424da37465d95296ee02045d2b17::router::SwapEvent"
Q='query($t:String,$b:String){events(last:50,before:$b,filter:{type:$t}){pageInfo{hasPreviousPage startCursor} nodes{timestamp contents{json}}}}'
cur=None; ev=[]
for i in range(6):
    r=gql(Q,{"t":T,"b":cur})
    if "__error" in r: print(r);break
    ev=r["events"]["nodes"]+ev; cur=r["events"]["pageInfo"]["startCursor"]
def short(c): return c.split("::")[-1]
pairs=collections.Counter()
for e in ev:
    j=e["contents"]["json"]; a,b=sorted([short(j["from"]),short(j["target"])])
    pairs[(a+"/"+b,j["dex"],j["pool_id"])]+=1
print(len(ev),ev[0]["timestamp"],ev[-1]["timestamp"])
for k,v in pairs.most_common(60): print(v,k)
json.dump({"event_type":T,"n":len(ev),"window":[ev[0]["timestamp"],ev[-1]["timestamp"]],"pairs":[[*k,v] for k,v in pairs.most_common()]},open("pools-discovered.json","w"),indent=0)
