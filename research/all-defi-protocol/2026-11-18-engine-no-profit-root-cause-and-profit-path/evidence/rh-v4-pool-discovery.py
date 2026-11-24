import json,subprocess,sys
R='https://rpc.mainnet.chain.robinhood.com'; PM='0x8366a39cc670b4001a1121b8f6a443a643e40951'
T0='0xdd466e674ea557f56295e2d0218a125ea4b4f0f6f3307b95f85e6110838d6438'
USDG='0x5fc5360d0400a0fd4f2af552add042d716f1d168'
def rpc(m,p):
  j=json.loads(subprocess.run(['curl','-s',R,'-H','content-type: application/json','-d',json.dumps({'jsonrpc':'2.0','id':1,'method':m,'params':p})],capture_output=True,text=True).stdout)
  if 'error' in j: raise SystemExit(j['error'])
  return j['result']
pad=lambda a:'0x'+'0'*24+a[2:].lower()
head=int(rpc('eth_blockNumber',[]),16); res={}
for line in open(sys.argv[1]):
  sym,mid=line.split()
  r=subprocess.run(['cast','call','0x9D53d5E3bd5E8d4Cbfa6DB1ca238AEA02E651010','idToMarketParams(bytes32)(address,address,address,address,uint256)',mid,'--rpc-url',R],capture_output=True,text=True).stdout.split()
  col=r[1].lower(); c0,c1=sorted([col,USDG])
  keys=[]
  for a in range(0,head+1,10_000_000):
    for l in rpc('eth_getLogs',[{'address':PM,'fromBlock':hex(a),'toBlock':hex(min(a+9_999_999,head)),'topics':[T0,None,pad(c0),pad(c1)]}]):
      w=[l['data'][2+i:66+i] for i in range(0,len(l['data'])-2,64)]
      ts=int(w[1],16); ts=ts-(1<<256) if ts>=1<<255 else ts
      keys.append({'id':l['topics'][1],'currency0':c0,'currency1':c1,'fee':int(w[0],16),'tickSpacing':ts,'hooks':'0x'+w[2][-40:]})
  res[sym]={'collateral':col,'marketId':mid,'pools':keys}
  print(sym,col,len(keys),[ (k['fee'],k['tickSpacing'],k['hooks'][:8],k['id'][:10]) for k in keys])
json.dump(res,open(sys.argv[2],'w'),indent=1)
# --- ranking step ---
# import json,subprocess,sys,time
# from hashlib import sha3_256
# R='https://rpc.mainnet.chain.robinhood.com'; PM='0x8366a39cc670b4001a1121b8f6a443a643e40951'
# def keccak(b):
#   return subprocess.run(['cast','keccak','0x'+b.hex()],capture_output=True,text=True).stdout.strip()
# d=json.load(open(sys.argv[1])); out={}
# for sym,v in d.items():
#   pools=[p for p in v['pools'] if int(p['hooks'],16)==0]
#   reqs=[];meta=[]
#   for p in pools:
#     s=int(keccak(bytes.fromhex(p['id'][2:])+(6).to_bytes(32,'big')),16)
#     for off in (0,3):
#       reqs.append({'jsonrpc':'2.0','id':len(reqs),'method':'eth_call','params':[{'to':PM,'data':'0x1e2eaeaf'+'%064x'%(s+off)},'latest']})
#   res={}
#   for k in range(0,len(reqs),40):
#     o=json.loads(subprocess.run(['curl','-s',R,'-H','content-type: application/json','-d',json.dumps(reqs[k:k+40])],capture_output=True,text=True).stdout)
#     if isinstance(o,dict): time.sleep(3); o=json.loads(subprocess.run(["curl","-s",R,"-H","content-type: application/json","-d",json.dumps(reqs[k:k+40])],capture_output=True,text=True).stdout)
#     if isinstance(o,dict): raise SystemExit(o)
#     time.sleep(0.7)
#     res.update({r['id']:r.get('result','0x0') for r in o})
#   ranked=[]
#   for i,p in enumerate(pools):
#     s0=int(res[2*i],16); liq=int(res[2*i+1],16)
#     sp=s0 & ((1<<160)-1)
#     if sp==0 or liq==0: continue
#     # price of currency1 in currency0 units (USDG per stock if USDG is currency0), adjust decimals 6/18
#     px=(sp/2**96)**2
#     usdg_per_stock = (1/px)*1e12 if p['currency0']==v['collateral'] else 0  # placeholder
#     usdg_per_stock = px*1e12 if p['currency0']!=v['collateral'] else px*1e-12
#     # virtual depth ~ liquidity in USDG terms: L*sqrtP (currency1 side) 
#     ranked.append({**p,'liquidity':liq,'priceUsdg':(1/ (px) *1e12) if p['currency0']!=v['collateral'] else px*1e12})
#   ranked.sort(key=lambda x:-x['liquidity'])
#   out[sym]={'collateral':v['collateral'],'marketId':v['marketId'],'pools':ranked[:5]}
#   print(sym,len(pools),'unhooked;',[(r['fee'],r['tickSpacing'],r['id'][:10],r['liquidity'],round(r['priceUsdg'],2)) for r in ranked[:4]])
# json.dump(out,open(sys.argv[2],'w'),indent=1)
