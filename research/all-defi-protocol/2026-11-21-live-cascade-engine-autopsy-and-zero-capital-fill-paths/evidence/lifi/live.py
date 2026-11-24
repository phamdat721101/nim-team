import json,subprocess,collections,sys
A='0x00fc00edbe7c003b006f870068c548940000223e'
CH={'base':('https://base-rpc.publicnode.com',18000*6),'arb':('https://arb1.arbitrum.io/rpc',14400*6),'eth':('https://ethereum-rpc.publicnode.com',1800)}
def rpc(u,m,p): return json.loads(subprocess.run(['curl','-s','-m','60','-X','POST','-H','content-type: application/json','--data',json.dumps({"jsonrpc":"2.0","id":1,"method":m,"params":p}),u],capture_output=True,text=True).stdout)
for n,(u,blk) in CH.items():
  h=int(rpc(u,'eth_blockNumber',[])['result'],16); logs=[]; b=h-blk
  while b<=h:
    r=rpc(u,'eth_getLogs',[{"address":A,"fromBlock":hex(b),"toBlock":hex(min(h,b+9999))}])
    if 'error' in r: print(n,'ERR',r['error']); break
    logs+=r['result']; b+=10000
  t=collections.Counter(l['topics'][0][:10] for l in logs)
  fin=[l for l in logs if l['topics'][0]=='0x6d1ab3c99edb0b034244c4a410afdfc12e0fef57313ad9bc936138f2b080025b']
  solv=collections.Counter('0x'+l['data'][2+24:2+64] for l in fin)
  print(n,'~6h' if n!='eth' else '~6h','logs',len(logs),dict(t),'finalised',len(fin),'distinct solvers',len(solv),solv.most_common(4))
  json.dump(logs,open(f'live-{n}.json','w'))
