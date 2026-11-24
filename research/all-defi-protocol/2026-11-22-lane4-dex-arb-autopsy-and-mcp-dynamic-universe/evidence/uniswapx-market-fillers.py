import json,urllib.request,collections,time
T='0x78ad7ec0e9f89e74012afa58738b6b661c024cb0fd185ee2f616c0a28924bd66'
def rpc(u,m,p):
    r=urllib.request.Request(u,json.dumps({"jsonrpc":"2.0","id":1,"method":m,"params":p}).encode(),{'Content-Type':'application/json','User-Agent':'curl/8'})
    j=json.load(urllib.request.urlopen(r,timeout=40)); 
    if 'error' in j: raise Exception(j['error'])
    return j['result']
for n,u,re,bt,step,H in [('base','https://base-rpc.publicnode.com','0x000000008a8330b5d1f43a62bf4c673a49f27ba0',2,10000,24),('arb','https://arb1.arbitrum.io/rpc','0xb274d5f4b833b61b340b654d600a864fb604a87c',0.25,50000,6)]:
    head=int(rpc(u,'eth_blockNumber',[]),16); s=head-int(H*3600/bt); c=collections.Counter(); hrs=collections.Counter(); b=s
    while b<=head:
        e=min(b+step-1,head); L=rpc(u,'eth_getLogs',[{"address":re,"fromBlock":hex(b),"toBlock":hex(e),"topics":[T]}])
        for l in L: c['0x'+l['topics'][2][-40:]]+=1; hrs[(int(l['blockNumber'],16)-s)*bt//3600]+=1
        b=e+1
    print(n,'last',H,'h fills:',sum(c.values()),'distinct fillers:',len(c)); print(' top fillers:',c.most_common(6)); print(' per-hour:',[hrs[i] for i in range(int(H))])
