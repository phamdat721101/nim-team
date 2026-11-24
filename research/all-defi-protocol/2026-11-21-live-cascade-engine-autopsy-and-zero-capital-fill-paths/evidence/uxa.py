import json,subprocess,collections,sys
R={8453:'https://base-rpc.publicnode.com',42161:'https://arb1.arbitrum.io/rpc',1:'https://ethereum-rpc.publicnode.com'}
FILL='0x78ad7ec0e9f89e74012afa58738b6b661c024cb0fd185ee2f616c0a28924bd66'
STABLE={'usdc','usdt','dai','usdbc','usdt0','usdc.e'}
for c in (42161,1):
  o=json.load(open(f'ux-{c}-filled.json'))['orders']
  batch=[{"jsonrpc":"2.0","id":i,"method":"eth_getTransactionReceipt","params":[x['txHash']]} for i,x in enumerate(o)]
  rs={r['id']:r.get('result') for r in json.loads(subprocess.run(['curl','-s','-m','60','-X','POST','-H','content-type: application/json','--data',json.dumps(batch),R[c]],capture_output=True,text=True).stdout)}
  fillers=collections.Counter(); stats=collections.defaultdict(list); override=0
  for i,x in enumerate(o):
    r=rs.get(i); ex=(x.get('cosignerData') or {}).get('exclusiveFiller','0x'+'0'*40).lower()
    kind='open' if int(ex,16)==0 else 'excl'
    f=None
    if r:
      for l in r['logs']:
        if l['topics'] and l['topics'][0]==FILL: f='0x'+l['topics'][2][-40:]
    fillers[(kind,f)]+=1
    if kind=='excl' and f and f!=ex: override+=1
    d=(x.get('fillTimestamp') or 0)-(x.get('createdAt') or 0)
    stats[kind].append((d,r and int(r['transactionIndex'],16),r and int(r['effectiveGasPrice'],16)/1e9))
  print('chain',c,'override-fills(excl but other filler):',override)
  for k,v in fillers.most_common(8): print('  ',k,v)
  for k,v in stats.items():
    ds=sorted(a for a,_,_ in v); print('  ',k,'n',len(v),'fill delay s median',ds[len(ds)//2],'max',ds[-1],'gwei med %.3f'%sorted(g for _,_,g in v if g is not None)[len([1 for _,_,g in v if g is not None])//2] if any(g is not None for _,_,g in v) else 0)
