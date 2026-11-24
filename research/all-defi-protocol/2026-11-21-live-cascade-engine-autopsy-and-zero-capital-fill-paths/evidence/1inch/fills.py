import json,subprocess,collections,sys
LOP='0x111111125421ca6dc452d289314280a0f8842a65'
T=sys.argv[1]
CH={'base':('https://base-rpc.publicnode.com',18000),'arb':('https://arb1.arbitrum.io/rpc',14400),'eth':('https://ethereum-rpc.publicnode.com',300)}
def rpc(u,m,p): return json.loads(subprocess.run(['curl','-s','-m','60','-X','POST','-H','content-type: application/json','--data',json.dumps({"jsonrpc":"2.0","id":1,"method":m,"params":p}),u],capture_output=True,text=True).stdout)
def batch(u,reqs):
  out={}
  for i in range(0,len(reqs),30):
    r=json.loads(subprocess.run(['curl','-s','-m','90','-X','POST','-H','content-type: application/json','--data',json.dumps(reqs[i:i+30]),u],capture_output=True,text=True).stdout)
    for x in r: out[x['id']]=x.get('result')
  return out
res={}
for name,(u,n) in CH.items():
  head=int(rpc(u,'eth_blockNumber',[])['result'],16)
  logs=[];b=head-n
  while b<=head:
    r=rpc(u,'eth_getLogs',[{"address":LOP,"topics":[T],"fromBlock":hex(b),"toBlock":hex(min(head,b+9999))}])
    if 'error' in r: print(name,'ERR',r['error']); break
    logs+=r['result']; b+=10000
  txs=sorted(set(l['transactionHash'] for l in logs))
  T_=batch(u,[{"jsonrpc":"2.0","id":i,"method":"eth_getTransactionByHash","params":[h]} for i,h in enumerate(txs)])
  R_=batch(u,[{"jsonrpc":"2.0","id":i,"method":"eth_getTransactionReceipt","params":[h]} for i,h in enumerate(txs)])
  rows=[]
  for i,h in enumerate(txs):
    t=T_.get(i) or {}; r=R_.get(i) or {}
    emit=collections.Counter(l['address'].lower() for l in r.get('logs',[]))
    rows.append(dict(tx=h,frm=t.get('from'),to=(t.get('to') or '').lower(),sel=(t.get('input') or '')[:10],emitters=list(emit),idx=int(r.get('transactionIndex','0x0'),16),gwei=int(r.get('effectiveGasPrice','0x0'),16)/1e9))
  res[name]=rows
  print(f'== {name}: blocks {n}, OrderFilled {len(logs)}, txs {len(txs)}')
  print(' tx.to:',collections.Counter(x['to'] for x in rows).most_common(6))
  print(' selector:',collections.Counter(x['sel'] for x in rows).most_common(6))
  print(' from (EOAs):',len(set(x['frm'] for x in rows)),collections.Counter(x['frm'] for x in rows).most_common(5))
json.dump(res,open('fills.json','w'))
