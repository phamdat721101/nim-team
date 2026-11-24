import json,urllib.request,sys,time
T='0x78ad7ec0e9f89e74012afa58738b6b661c024cb0fd185ee2f616c0a28924bd66'
OURS=['0x5c45ae28a8c0884e750ab047de35ee9db230d709','0x43d458254f671ba0fd1e426f116d03e180f71882','0x2e01e34e2f3aecc179cc9f6c1dd06d6bd67a53dd','0xc75aaebd1f395cfc9e7c7f291ea32d5c9d4c270a']
def rpc(u,m,p):
    r=urllib.request.Request(u,json.dumps({"jsonrpc":"2.0","id":1,"method":m,"params":p}).encode(),{'Content-Type':'application/json','User-Agent':'curl/8'})
    return json.load(urllib.request.urlopen(r,timeout=30))
chains={'base':('https://base-rpc.publicnode.com','0x000000008a8330b5d1f43a62bf4c673a49f27ba0',2.0,45000),
        'arb':('https://arbitrum-one-rpc.publicnode.com','0xb274d5f4b833b61b340b654d600a864fb604a87c',0.25,90000)}
hours=float(sys.argv[1]) if len(sys.argv)>1 else 48
for name,(u,reactor,bt,step) in chains.items():
    head=int(rpc(u,'eth_blockNumber',[])['result'],16); start=head-int(hours*3600/bt)
    topics=[T,None,['0x'+'0'*24+a[2:] for a in OURS]]
    tot=0; b=start
    while b<=head:
        e=min(b+step-1,head)
        r=rpc(u,'eth_getLogs',[{"address":reactor,"fromBlock":hex(b),"toBlock":hex(e),"topics":topics}])
        if 'error' in r: print(name,'ERR',r['error']); break
        for l in r['result']:
            blk=int(l['blockNumber'],16); ts=int(rpc(u,'eth_getBlockByNumber',[l['blockNumber'],False])['result']['timestamp'],16)
            print(name,time.strftime('%Y-%m-%dT%H:%M:%SZ',time.gmtime(ts)),blk,l['transactionHash'],'filler=0x'+l['topics'][2][-40:])
            tot+=1
        b=e+1
    print(name,'fills by ours in last',hours,'h:',tot,'(blocks',start,head,')')
    # operator nonce
    print(name,'operator nonce now',int(rpc(u,'eth_getTransactionCount',[OURS[3],'latest'])['result'],16))
