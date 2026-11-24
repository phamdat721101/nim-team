import json,urllib.request,sys,time
U='https://arb1.arbitrum.io/rpc'; OP='c75aaebd1f395cfc9e7c7f291ea32d5c9d4c270a'
USDC='0xaf88d065e77c8cc2239327c5edb3a432268e5831'; TR='0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef'
def rpc(m,p):
    r=urllib.request.Request(U,json.dumps({"jsonrpc":"2.0","id":1,"method":m,"params":p}).encode(),{'Content-Type':'application/json','User-Agent':'curl/8'})
    return json.load(urllib.request.urlopen(r,timeout=30))['result']
eth=float(sys.argv[1]); G=P=0; ok=0
for h in open(sys.argv[2]).read().split():
    rc=rpc('eth_getTransactionReceipt',[h]); 
    if not rc: print(h[:12],'NOT FOUND'); continue
    fee=int(rc['gasUsed'],16)*int(rc['effectiveGasPrice'],16)/1e18*eth
    # also L1 fee on arbitrum included in gasUsed
    prof=0
    for l in rc['logs']:
        if l['address'].lower()==USDC and l['topics'][0]==TR and l['topics'][2][-40:]==OP: prof+=int(l['data'],16)/1e6
    st=int(rc['status'],16); ok+=st; G+=fee; P+=prof
    print(h[:12],'blk',int(rc['blockNumber'],16),'idx',int(rc['transactionIndex'],16),'status',st,'gas$%.4f'%fee,'usdc_to_op$%.4f'%prof)
print('landed',ok,'gas$%.3f'%G,'profit$%.4f'%P,'net$%.3f'%(P-G))
