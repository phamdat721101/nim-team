import json, time, urllib.request
URL="https://graphql.mainnet.sui.io/graphql"
def gql(query, variables=None, retries=4):
    body=json.dumps({"query":query,"variables":variables or {}}).encode()
    last=""
    for i in range(retries):
        try:
            req=urllib.request.Request(URL,data=body,headers={"Content-Type":"application/json","User-Agent":"sui-research-client"})
            r=json.loads(urllib.request.urlopen(req,timeout=30).read())
            if r.get("errors") and not r.get("data"):
                last=json.dumps(r["errors"])[:500]
                if "rate" in last.lower() or "timeout" in last.lower(): time.sleep(2**i); continue
                return {"__error":last}
            if r.get("errors"): r["data"]["__partial_errors"]=r["errors"]
            return r["data"]
        except urllib.error.HTTPError as e:
            last=f"HTTP {e.code}: {e.read()[:300]}"; time.sleep(2*(i+1))
        except Exception as e:
            last=str(e); time.sleep(2*(i+1))
    return {"__error":"transport:"+last}
def intro(t):
    return gql('{__type(name:"%s"){fields{name args{name type{name kind ofType{name}}} type{name kind ofType{name}}} inputFields{name type{name kind ofType{name}}}}}'%t)
