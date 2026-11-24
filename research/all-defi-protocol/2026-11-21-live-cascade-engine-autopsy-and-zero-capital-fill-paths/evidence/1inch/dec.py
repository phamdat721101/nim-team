import json,subprocess,collections
SEL={'9fda64bd':'fillOrder','f497df75':'fillOrderArgs','cc713a04':'fillContractOrder','56a75868':'fillContractOrderArgs'}
CH={'base':'https://base-rpc.publicnode.com','arb':'https://arb1.arbitrum.io/rpc','eth':'https://ethereum-rpc.publicnode.com'}
res=json.load(open('fills.json')); out={}
def batch(u,reqs):
  o={}
  for i in range(0,len(reqs),30):
    for x in json.loads(subprocess.run(['curl','-s','-m','90','-X','POST','-H','content-type: application/json','--data',json.dumps(reqs[i:i+30]),u],capture_output=True,text=True).stdout): o[x['id']]=x.get('result')
  return o
for ch,rows in res.items():
  T=batch(CH[ch],[{"jsonrpc":"2.0","id":i,"method":"eth_getTransactionByHash","params":[r['tx']]} for i,r in enumerate(rows)])
  cls=collections.Counter(); found=0; orders=[]
  for i,r in enumerate(rows):
    inp=(T.get(i) or {}).get('input','')[2:]
    hit=False
    for s,name in SEL.items():
      p=inp.find(s)
      while p!=-1:
        if (p%2)==0:
          w=[inp[p+8+64*k:p+8+64*(k+1)] for k in range(8)]
          if all(len(x)==64 for x in w):
            mt=int(w[7],16); allowed=mt & ((1<<80)-1)
            kind=('private' if allowed else 'public')+('+post' if mt>>251&1 else '')+('+pre' if mt>>252&1 else '')+('+ext' if mt>>249&1 else '')
            if int(w[1],16)>>160==0 and int(w[3],16)>>160==0:
              cls[(name,kind)]+=1; hit=True
              orders.append(dict(tx=r['tx'],to=r['to'],fn=name,kind=kind,maker='0x'+w[1][-40:],allowed=hex(allowed),mA='0x'+w[3][-40:],tA='0x'+w[4][-40:]))
        p=inp.find(s,p+1)
    found+=hit
  print(f'== {ch}: txs {len(rows)}, decoded {found}')
  for k,v in cls.most_common(): print('  ',k,v)
  al=collections.Counter(o['allowed'] for o in orders if o['allowed']!='0x0')
  print('   top allowedSender (masked 80 bits):',al.most_common(4))
  out[ch]=orders
json.dump(out,open('orders.json','w'))
