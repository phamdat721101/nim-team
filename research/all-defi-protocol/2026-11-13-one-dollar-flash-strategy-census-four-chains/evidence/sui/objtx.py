import json,sys
from gql import gql
Q='''query($o:SuiAddress){transactions(last:25,filter:{affectedObject:$o}){nodes{digest effects{timestamp events(first:50){nodes{contents{type{repr}}}}}
 kind{... on ProgrammableTransaction{commands(first:50){nodes{... on MoveCallCommand{function{fullyQualifiedName}}}}}}}}}'''
for o in sys.argv[1:]:
    r=gql(Q,{"o":o})
    if "__error" in r: print(o,r["__error"]);continue
    ev={};fn={}
    n=r["transactions"]["nodes"]
    for t in n:
        for e in t["effects"]["events"]["nodes"]: k=e["contents"]["type"]["repr"]; ev[k]=ev.get(k,0)+1
        for c in (t["kind"] or {}).get("commands",{}).get("nodes",[]):
            if c.get("function"): k=c["function"]["fullyQualifiedName"]; fn[k]=fn.get(k,0)+1
    print("==",o,len(n),n[0]["effects"]["timestamp"] if n else "",n[-1]["effects"]["timestamp"] if n else "")
    for k,v in sorted(ev.items(),key=lambda x:-x[1])[:25]: print("  EV",v,k[:160])
    for k,v in sorted(fn.items(),key=lambda x:-x[1])[:25]: print("  FN",v,k[:160])
