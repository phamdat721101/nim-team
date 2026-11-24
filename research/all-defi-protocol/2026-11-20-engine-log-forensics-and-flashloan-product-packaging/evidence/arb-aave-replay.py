# E2 replay: would our Arbitrum executor have profited on each real Aave liquidation, at block b-1, with real Uniswap v3 quotes?
import json,subprocess,sys
URL='https://arb1.arbitrum.io/rpc'; POOL='0x794a61358D6845594F94dc1DB02A252b5b4814aD'
LIQ='0xe413a321e8681d831f4dbccbca790d2952b56f977908e45be37335533e005286'
EXE='0x093e98a6e2e278426adc7161b61bb2132e0ad192'; OWNER='0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a'
QUOTER='0x61fFE014bA17989E743c5F6cB21bF9697530B21e'
DEC={'0xaf88d065e77c8cc2239327c5edb3a432268e5831':(6,1,'USDC'),'0xfd086bc7cd5c481dcc9c85ebe478a1c0b69fcbb9':(6,1,'USDT'),'0xff970a61a04b1ca14834a43f5de4533ebddb5cc8':(6,1,'USDC.e'),'0x82af49447d8a07e3bd95bd0d56f35241523fbab1':(18,1675,'WETH'),'0x2f2a2543b76a4166549f7aab2e75bef0aefc5b0f':(8,60100,'WBTC'),'0xda10009cbd5d07dd0cecc66161fc93d7c9000da1':(18,1,'DAI')}
def rpc(m,p):
  o=json.loads(subprocess.run(['curl','-s','-m','40','-X','POST','-H','content-type: application/json','--data',json.dumps({"jsonrpc":"2.0","id":1,"method":m,"params":p}),URL],capture_output=True,text=True).stdout)
  return o
w=lambda a: a[2:].lower().rjust(64,'0'); u=lambda n: hex(n)[2:].rjust(64,'0')
blocks=int(sys.argv[1]) if len(sys.argv)>1 else 20000
head=int(rpc('eth_blockNumber',[])['result'],16)
L=rpc('eth_getLogs',[{"address":POOL,"topics":[LIQ],"fromBlock":hex(head-blocks),"toBlock":hex(head)}])['result']
print('liquidations',len(L),'in last',blocks,'blocks')
tot_win=0;tot_ours=0;rows=[]
for l in L:
  b=int(l['blockNumber'],16); tag=hex(b-1)
  col='0x'+l['topics'][1][-40:]; debt='0x'+l['topics'][2][-40:]; user='0x'+l['topics'][3][-40:]
  dtc=int(l['data'][2:66],16); seized=int(l['data'][66:130],16)
  dd,dp,ds=DEC.get(debt,(18,0,debt[:8]))
  best=None
  for fee in (100,500,3000,10000):
    q=rpc('eth_call',[{"to":QUOTER,"data":'0xc6a5026a'+w(col)+w(debt)+u(seized)+u(fee)+u(0)},tag])
    if q.get('result') and len(q['result'])>=66:
      out=int(q['result'][2:66],16)
      if best is None or out>best[1]: best=(fee,out)
  winner_gross=None; ours='no-pool'
  if best:
    fee,out=best; est=(out-dtc)/10**dd*dp; winner_gross=est
    s=rpc('eth_call',[{"from":OWNER,"to":EXE,"data":'0xd3cff17b'+w(debt)+u(dtc)+w(col)+w(user)+u(fee)+u(1)},tag])
    if 'result' in s: ours='SIM_OK'; tot_ours+=max(est,0)
    else: ours='REVERT '+str(s.get('error',{}).get('data',''))[:10]
    tot_win+=max(est,0)
  rc=rpc('eth_getTransactionReceipt',[l['transactionHash']])['result']
  svr=any(x['topics'] and x['topics'][0].startswith('0x8d530b9d') for x in rc['logs'])
  rows.append((b,'SVR' if svr else 'PUB',ds,DEC.get(col,(0,0,col[:8]))[2],round(dtc/10**dd*dp,1),best[0] if best else '-',round(winner_gross,2) if winner_gross is not None else '-',ours))
for r in rows: print(*r)
pub=[r for r in rows if r[1]=='PUB']
print('PUBLIC (no in-tx SVR update): %d liqs, est gross $%.2f, our SIM_OK %d'%(len(pub),sum(max(r[6],0) for r in pub if isinstance(r[6],float)),sum(1 for r in pub if r[-1]=='SIM_OK')))
print('SVR: %d liqs, est gross $%.2f'%(len(rows)-len(pub),sum(max(r[6],0) for r in rows if r[1]=='SVR' and isinstance(r[6],float))))
print('est gross (all, best single v3 pool) $%.2f | our executor SIM_OK at b-1: %d/%d, $%.2f'%(tot_win,sum(1 for r in rows if r[-1]=='SIM_OK'),len(rows),tot_ours))
