import json,subprocess,collections
rows=json.load(open('rows.json'))
R={8453:'https://base-rpc.publicnode.com',42161:'https://arbitrum-one-rpc.publicnode.com',1:'https://ethereum-rpc.publicnode.com',480:'https://worldchain-mainnet.g.alchemy.com/public',4663:None}
by=collections.defaultdict(lambda:{'g':0,'n':0});txs={}
for g,ch,ts,mk,rep,tx,lq,bn in rows:
  if ts<'11-21T03:00' : continue
  by[(ch,tx)]['g']+=g; by[(ch,tx)]['n']+=1; by[(ch,tx)]['mk']=mk; by[(ch,tx)]['ts']=ts
keys=list(by); out=[]
for ch in set(k[0] for k in keys):
  if not R.get(ch): continue
  ks=[k for k in keys if k[0]==ch]
  for i in range(0,len(ks),40):
    batch=[{"jsonrpc":"2.0","id":j,"method":"eth_getTransactionReceipt","params":[k[1]]} for j,k in enumerate(ks[i:i+40])]
    o=json.loads(subprocess.run(['curl','-s','-m','60','-X','POST','-H','content-type: application/json','--data',json.dumps(batch),R[ch]],capture_output=True,text=True).stdout)
    for x in o:
      r=x.get('result'); k=ks[i:i+40][x['id']]
      if not r: continue
      svr= (r['to'] or '').lower()=='0x583dcfef0d240dc80753f0f0b26513fee27d9b77' or any(l['topics'] and l['topics'][0].startswith('0x8d530b9d') for l in r['logs'])
      out.append(dict(ch=ch,tx=k[1],idx=int(r['transactionIndex'],16),gwei=int(r['effectiveGasPrice'],16)/1e9,fee=int(r['effectiveGasPrice'],16)*int(r['gasUsed'],16)/1e18,svr=svr,**by[k]))
s=collections.defaultdict(lambda:[0,0,0.0,0.0])
for o in out:
  key=(o['ch'],'SVR' if o['svr'] else 'public'); s[key][0]+=1; s[key][1]+=o['n']; s[key][2]+=o['g']; s[key][3]+=o['fee']
for k,v in sorted(s.items()): print(k,'txs',v[0],'liqs',v[1],'gross$%.0f'%v[2],'gasETH %.4f'%v[3])
pub=sorted([o for o in out if not o['svr']],key=lambda o:-o['g'])
print('top public:')
for o in pub[:15]: print(o['ch'],o['ts'],o['mk'],'gross$%.0f'%o['g'],'idx',o['idx'],'gwei %.1f'%o['gwei'],'feeETH %.5f'%o['fee'])
json.dump(out,open('cls.json','w'))
