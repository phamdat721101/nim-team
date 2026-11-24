import json,subprocess,sys
R='https://base-rpc.publicnode.com'
def rpc(m,p): return json.loads(subprocess.run(['curl','-s','-m','30','-X','POST','-H','content-type: application/json','--data',json.dumps({"jsonrpc":"2.0","id":1,"method":m,"params":p}),R],capture_output=True,text=True).stdout)['result']
AU='0x0559884fd3a460db3073b7fc896cc77986f16e378210ded43186175bf646fc5f'
for b in map(int,sys.argv[1:]):
  for bb in (b-1,b):
    blk=rpc('eth_getBlockByNumber',[hex(bb),True])
    logs=rpc('eth_getLogs',[{"fromBlock":hex(bb),"toBlock":hex(bb),"topics":[AU]}])
    print(bb,'AnswerUpdated:',[(l['address'][:10],int(l['transactionIndex'],16),int(l['topics'][1],16)/1e8) for l in logs])
    if bb==b:
      for t in blk['transactions'][:4]: print('   idx',int(t['transactionIndex'],16),'from',t['from'][:10],'to',(t['to'] or '')[:10],'prio gwei',int(t.get('maxPriorityFeePerGas','0x0'),16)/1e9)
