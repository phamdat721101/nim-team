import json
from gql import gql
rows=json.load(open("rows.json"))
pre=["gV8sgafrAnQt","2oW8HH36THGE","DxKjQQmMbt5d","FHiaep1nAFNN","5UromuCNK4kT","H4Y9jbKkog6u","HVP5sjVZwQuN"]
dg=[next(r["digest"] for r in rows if r["digest"].startswith(p)) for p in pre]
Q='''query($d:String!){transaction(digest:$d){digest sender{address} gasInput{gasPrice gasBudget}
 effects{timestamp checkpoint{sequenceNumber} status}
 kind{... on ProgrammableTransaction{commands(first:50){nodes{__typename ... on MoveCallCommand{function{fullyQualifiedName}}}}}}}}'''
out=[]
for d in dg:
    r=gql(Q,{"d":d})
    if "__error" in r: print(d,r["__error"][:200]);continue
    t=r["transaction"];cmds=[c["function"]["fullyQualifiedName"] if c.get("function") else c["__typename"] for c in t["kind"]["commands"]["nodes"]]
    short=[c.split("::",1)[0][:8]+"::"+c.split("::",1)[1] if "::" in c else c for c in cmds]
    out.append(t);print("\n",d[:12],t["effects"]["timestamp"],"cp",t["effects"]["checkpoint"]["sequenceNumber"],"gasPrice",t["gasInput"]["gasPrice"],"sender",t["sender"]["address"][:10],"ncmd",len(cmds))
    print("  ",[s for s in short if any(k in s.lower() for k in ("pyth","oracle","price","liquid","flash","swap","refresh","update"))][:14])
json.dump(out,open("bigtx.json","w"))
