import json,urllib.request,time
def rpc(url,method,params,tries=4):
    for i in range(tries):
        try:
            req=urllib.request.Request(url,json.dumps({"jsonrpc":"2.0","id":1,"method":method,"params":params}).encode(),{"content-type":"application/json","user-agent":"curl/8"})
            r=json.loads(urllib.request.urlopen(req,timeout=30).read())
            if "error" in r: raise Exception(r["error"])
            return r["result"]
        except Exception as e:
            if i==tries-1: raise
            time.sleep(3*(i+1))
def logs(url,addr,topics,frm,to,step):
    out=[];b=frm
    while b<=to:
        e=min(b+step-1,to)
        q={"topics":topics,"fromBlock":hex(b),"toBlock":hex(e)}
        if addr: q["address"]=addr
        try:
            out+=rpc(url,"eth_getLogs",[q],tries=6); b=e+1; time.sleep(0.4)
        except Exception:
            if step>25: step//=2; continue
            raise
    return out
