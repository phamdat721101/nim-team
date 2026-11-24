import json,subprocess,collections,time
o=json.load(open('orders.json'));f=json.load(open('fills.json'))
CH={'base':'https://base-rpc.publicnode.com','arb':'https://arbitrum-one-rpc.publicnode.com','eth':'https://ethereum-rpc.publicnode.com'}
def get(u,h):
  for _ in range(3):
    try: return json.loads(subprocess.run(['curl','-s','-m','30','-X','POST','-H','content-type: application/json','--data',json.dumps({"jsonrpc":"2.0","id":1,"method":"eth_getTransactionByHash","params":[h]}),u],capture_output=True,text=True).stdout)['result']
    except Exception: time.sleep(1)
out=[]
for ch in o:
  txs=sorted(set(x['tx'] for x in o[ch] if 'post' in x['kind'] and x['fn']=='fillOrderArgs'))
  c=collections.Counter()
  for h in txs:
    t=get(CH[ch],h)
    if not t: c['rpcfail']+=1; continue
    inp=t['input'][2:]; p=inp.find('f497df75')
    while p%2: p=inp.find('f497df75',p+1)
    body=bytes.fromhex(inp[p+8:]); W=lambda k:int.from_bytes(body[32*k:32*k+32],'big')
    try:
      tt=W(11); off=W(12); ln=W(off//32); args=body[off+32:off+32+ln]
      ht=(tt>>251)&1; el=(tt>>224)&((1<<24)-1); a=args[20:] if ht else args; ext=a[:el]
      offs=[int.from_bytes(ext[28-4*i:32-4*i],'big') for i in range(8)]
      post=ext[32+offs[6]:32+offs[7]]
      taker=t['to'][2:].lower()
      inWL=bytes.fromhex(taker[-20:]) in post
      c['whitelisted' if inWL else 'NOT-whitelisted(access-token path)']+=1
      out.append(dict(ch=ch,tx=h,taker=t['to'],inWL=inWL,settle='0x'+post[:20].hex()))
    except Exception as e: c['decodeErr']+=1
  print(ch,len(txs),dict(c))
json.dump(out,open('wl.json','w'))
nw=[x for x in out if not x['inWL']]
print('non-whitelisted takers:',collections.Counter((x['ch'],x['taker']) for x in nw).most_common(8))
