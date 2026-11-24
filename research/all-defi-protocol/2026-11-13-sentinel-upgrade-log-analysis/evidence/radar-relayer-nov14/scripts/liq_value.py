import sys,json,collections; sys.path.insert(0,sys.argv[1]); from rpc import rpc
url,inp=sys.argv[2],sys.argv[3]; D=json.load(open(inp))
WL={"0x833589fcd6edb6e08f4c7c32d4f71b54bda02913":("USDC",6,1),"0x4200000000000000000000000000000000000006":("WETH",18,1886),"0xcbb7c0000ab88b473b1f5afd9ef808440eed33bf":("cbBTC",8,66700),"0xfde4c96c8593536e31f229ea8f37b2ada2699bb2":("USDT",6,1),"0x2ae3f1ec7f1f5012cfeab0185bfc7aa3cf0dec22":("cbETH",18,2157),"0xc1cba3fcea344f92d9239c08c0568f6f2f0ee452":("wstETH",18,2270),"0x04c0599ae5a44757c0af6f9ec3b93da8976c150a":("weETH",18,2000),"0x50c5725949a6f0c72e6c4a641f24049a917db0cb":("DAI",18,1),"0x60a3e35cc302bfa44cb288bc5a4f316fdb1adb42":("EURC",6,1.08),
 "0xaf88d065e77c8cc2239327c5edb3a432268e5831":("USDC",6,1),"0xff970a61a04b1ca14834a43f5de4533ebddb5cc8":("USDC.e",6,1),"0xfd086bc7cd5c481dcc9c85ebe478a1c0b69fcbb9":("USDT0",6,1),"0x82af49447d8a07e3bd95bd0d56f35241523fbab1":("WETH",18,1886),"0x2f2a2543b76a4166549f7aab2e75bef0aefc5b0f":("WBTC",8,66700),"0x5979d7b546e38e414f7e9822514be443a4800529":("wstETH",18,2270),"0x35751007a407ca6feffe80b3cb397736d2cf4dbe":("weETH",18,2000),"0x912ce59144191c1204e64559fe8253a0e49e6548":("ARB",18,0.3)}
def call(to,data):
    try: return rpc(url,"eth_call",[{"to":to,"data":data},"latest"],tries=3)
    except Exception: return None
def name(a):
    for sel in ("0x95d89b41","0x06fdde03"):
        r=call(a,sel)
        if r and len(r)>=130:
            b=bytes.fromhex(r[2:]); n=int.from_bytes(b[32:64],"big"); s=b[64:64+n].decode(errors="ignore")
            if s: return s[:30]
    return "?"
und={}
def underlying(m):
    if m not in und:
        r=call(m,"0x6f307dc3"); und[m]=("0x"+r[-40:]).lower() if r and len(r)>=66 else None
    return und[m]
def val(tok,amt):
    w=WL.get(tok.lower()) if tok else None
    return amt/10**w[1]*w[2] if w else None
agg=collections.defaultdict(lambda:{"n":0,"rep":0.0,"unk":0,"liqs":collections.Counter(),"idx":collections.Counter()})
for l in D["logs"]:
    t=l["topics"][0];a=l["address"].lower();d=l["data"][2:];w=[d[i:i+64] for i in range(0,len(d),64)]; e=agg[a]; e["n"]+=1
    if t.startswith("0xe413a3"):   # Aave: topics collateral, debt, user; data debtToCover, collAmt, liquidator, receiveAToken
        v=val("0x"+l["topics"][2][26:],int(w[0],16)); e["liqs"]["0x"+w[2][24:34]]+=1
    elif t.startswith("0x298637"): # Compound v2: data liquidator, borrower, repayAmount, cTokenCollateral, seizeTokens
        v=val(underlying(a),int(w[2],16)); e["liqs"]["0x"+w[0][24:34]]+=1
    else: v=None
    if v is None: e["unk"]+=1
    else: e["rep"]+=v
    e["idx"][int(l["transactionIndex"],16)]+=1
for a,e in sorted(agg.items(),key=lambda kv:-kv[1]["rep"]):
    if a.startswith("0xbbbbbbbbbb"): print(f"  {a[:12]} Morpho Blue  events {e['n']} (valued separately via Morpho API)"); continue
    print(f"  {a[:12]} {name(a):22} underlying {(und.get(a) or '-')[:10]} events {e['n']} repaid ≈ ${e['rep']:,.0f} (unpriced {e['unk']}) liquidators {e['liqs'].most_common(3)} txIndex {e['idx'].most_common(3)}")
