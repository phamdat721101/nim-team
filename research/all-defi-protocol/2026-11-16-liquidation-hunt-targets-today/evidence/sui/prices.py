# DefiLlama price/decimals helper (current + historical-by-timestamp), cached to prices-cache.json.
import json,os,urllib.request,time
CF=os.path.join(os.path.dirname(os.path.abspath(__file__)),"prices-cache.json")
C=json.load(open(CF)) if os.path.exists(CF) else {}
def norm(c):
    c=c if c.startswith("0x") else "0x"+c
    a,rest=c.split("::",1); return "0x"+(a[2:].lstrip("0") or "0")+"::"+rest
def _get(url):
    for i in range(3):
        try: return json.loads(urllib.request.urlopen(urllib.request.Request(url,headers={"User-Agent":"research-client"}),timeout=25).read())
        except Exception as e: err=e; time.sleep(2)
    raise err
def prices(coins,ts=None):
    key=str(ts or "now"); C.setdefault(key,{})
    need=sorted({norm(c) for c in coins}-set(C[key]))
    for i in range(0,len(need),20):
        ks=",".join("sui:"+c for c in need[i:i+20])
        url=("https://coins.llama.fi/prices/current/" if ts is None else f"https://coins.llama.fi/prices/historical/{int(ts)}/")+ks
        r=_get(url)["coins"]
        for c in need[i:i+20]: C[key][c]=r.get("sui:"+c)
    json.dump(C,open(CF,"w"))
    return {c:C[key][norm(c)] for c in coins}
def decimals(coin):
    c=norm(coin); D=C.setdefault("decimals",{})
    if c not in D:
        from gql import gql
        r=gql('query($t:String!){coinMetadata(coinType:$t){decimals symbol}}',{"t":c})
        D[c]=(r.get("coinMetadata") or {}).get("decimals"); json.dump(C,open(CF,"w"))
    return D[c]
