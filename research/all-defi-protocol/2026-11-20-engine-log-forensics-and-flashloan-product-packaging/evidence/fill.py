import json,subprocess,time,calendar
R='https://arb1.arbitrum.io/rpc'
def rpc(m,p):
  o=json.loads(subprocess.run(['curl','-s','-m','30','-X','POST','-H','content-type: application/json','--data',json.dumps({"jsonrpc":"2.0","id":1,"method":m,"params":p}),R],capture_output=True,text=True).stdout)
  return o.get('result',o.get('error'))
head=int(rpc('eth_blockNumber',[]),16); now=int(time.time())
t=calendar.timegm((2026,11,20,10,28,47)); est=head-int((now-t)/0.25)
pad=lambda n:'0x'+hex(n)[2:].rjust(64,'0')
logs=rpc('eth_getLogs',[{"address":"0xe35e9842fceaCA96570B734083f4a58e8F7C5f2A","topics":[None,pad(8453),pad(6476284)],"fromBlock":hex(est-20000),"toBlock":hex(est+20000)}])
for l in logs if isinstance(logs,list) else [logs]:
  if isinstance(l,dict) and 'blockNumber' in l:
    b=rpc('eth_getBlockByNumber',[l['blockNumber'],False]); tx=rpc('eth_getTransactionByHash',[l['transactionHash']])
    print('topic0',l['topics'][0][:12],'block',int(l['blockNumber'],16),time.strftime('%H:%M:%SZ',time.gmtime(int(b['timestamp'],16))),'relayer(topic3)',l['topics'][3][-40:][:10] if len(l['topics'])>3 else '', 'tx.from',tx['from'][:10])
  else: print(l)
print('searched',est-20000,est+20000)
