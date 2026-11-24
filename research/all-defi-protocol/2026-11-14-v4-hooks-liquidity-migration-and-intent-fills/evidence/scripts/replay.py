import sys,json,time; sys.path.insert(0,sys.argv[1]); from rpc import rpc
url="https://base-rpc.publicnode.com"; SV="0xa3c0c9b65bad0b08107aa264b0f3db444b867a71"
D=json.load(open(sys.argv[2])); P={p["addr"][:10]:p for p in D["pools"]}
pick={"WETH/USDC":["0x4a7af46b","0xb2cc224c","0x3fe04a59","0xd0b53d92","0x6c561b44","0x96d4b53a"],"cbBTC/USDC":["0x42609aa1","0x784e539f","0x4e962bb3","0xfbb6eed8","0x12d76c5c"]}
FEE={"0x4a7af46b":4,"0xb2cc224c":5,"0x3fe04a59":5,"0xd0b53d92":5,"0x6c561b44":30,"0x96d4b53a":5,"0x42609aa1":14.9,"0x784e539f":2.9,"0x4e962bb3":5,"0xfbb6eed8":5,"0x12d76c5c":5}
DEC={"WETH":18,"ETH":18,"USDC":6,"cbBTC":8}
TOK={"0x833589fcd6edb6e08f4c7c32d4f71b54bda02913":"USDC","0x4200000000000000000000000000000000000006":"WETH","0xcbb7c0000ab88b473b1f5afd9ef808440eed33bf":"cbBTC"}
def px(a,blk,base):
    p=P[a]
    if len(p["addr"])==42:
        r=rpc(url,"eth_call",[{"to":p["addr"],"data":"0x3850c7bd"},hex(blk)]); s0,s1=TOK[p["t0"].lower()],TOK[p["t1"].lower()]
    else:
        r=rpc(url,"eth_call",[{"to":SV,"data":"0xc815641c"+p["addr"][2:]},hex(blk)])
        s0,s1=("ETH","USDC") if base=="WETH" else ("USDC","cbBTC")
    sq=int(r[2:66],16); v=(sq/2**96)**2*10**(DEC[s0]-DEC[s1])
    n=lambda s:"WETH" if s=="ETH" else s
    return v if n(s0)==base else 1/v
blocks=list(range(int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5])))
out={}
for pair,addrs in pick.items():
    base=pair.split("/")[0]; rows=[]
    for b in blocks:
        row={"b":b}
        for a in addrs:
            try: row[a]=px(a,b,base)
            except Exception as e: row[a]=None
        rows.append(row)
    out[pair]=rows
    ref=addrs[0]
    print("==",pair,"ref",P[ref]["name"],"(Aero)")
    worst={}
    for row in rows:
        for a in addrs[1:]:
            if row[a] and row[ref]:
                g=abs(row[a]/row[ref]-1)*1e4-FEE[a]-FEE[ref]
                if a not in worst or g>worst[a][0]: worst[a]=(g,row["b"],abs(row[a]/row[ref]-1)*1e4)
    for a,(g,b,raw) in worst.items(): print(f"  {P[a]['dex'][:22]:22} {P[a]['name'][:22]:22} max raw gap {raw:6.1f} bps at {b}, net of both fees {g:6.1f} bps")
json.dump(out,open(sys.argv[6],"w"),indent=1)
