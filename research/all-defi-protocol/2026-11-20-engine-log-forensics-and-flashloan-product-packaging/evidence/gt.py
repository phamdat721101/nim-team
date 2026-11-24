import json,subprocess,time,sys
T0=int(time.mktime(time.strptime('2026-11-18 16:00','%Y-%m-%d %H:%M')))-time.timezone if False else 1763481600  # 2026-11-18T16:00Z placeholder fixed below
import calendar; T0=calendar.timegm((2026,11,19,15,40,0)); NOW=int(time.time())
def rpc(url,m,p):
  o=subprocess.run(['curl','-s','-m','40','-X','POST','-H','content-type: application/json','--data',json.dumps({"jsonrpc":"2.0","id":1,"method":m,"params":p}),url],capture_output=True,text=True).stdout
  return json.loads(o)
LIQ='0xe413a321e8681d831f4dbccbca790d2952b56f977908e45be37335533e005286'
out={}
for name,url,pool,bt in [('arb','https://arb1.arbitrum.io/rpc','0x794a61358D6845594F94dc1DB02A252b5b4814aD',0.25),('base','https://base-rpc.publicnode.com','0xA238Dd80C259a72e81d7e4664a9801593F98d1c5',0.2)]:
  head=int(rpc(url,'eth_blockNumber',[])['result'],16)
  frm=head-int((NOW-T0)/bt)-500; logs=[]; step=100000 if name=='arb' else 50000
  b=frm
  while b<=head:
    r=rpc(url,'eth_getLogs',[{"address":pool,"topics":[LIQ],"fromBlock":hex(b),"toBlock":hex(min(head,b+step-1))}])
    if 'error' in r: print(name,'ERR',r['error']); break
    logs+=r['result']; b+=step
  out[name]=[{'block':int(l['blockNumber'],16),'tx':l['transactionHash'],'col':'0x'+l['topics'][1][-40:],'debt':'0x'+l['topics'][2][-40:],'user':'0x'+l['topics'][3][-40:],'debtToCover':int(l['data'][2:66],16),'liqCol':int(l['data'][66:130],16)} for l in logs]
  print(name,'from',frm,'head',head,'liqs',len(logs))
# Morpho
q='{marketTransactions(first:1000,orderBy:Timestamp,orderDirection:Desc,where:{type_in:[Liquidation],chainId_in:[8453,42161,4663],timestamp_gte:%d}){items{txHash timestamp chain{id} user{address} market{collateralAsset{symbol price{usd} decimals} loanAsset{symbol decimals price{usd}}} data{... on MarketTransactionLiquidationData{repaidAssets seizedAssets liquidator}}}}}'%T0
o=subprocess.run(['curl','-s','-m','40','https://blue-api.morpho.org/graphql','-H','content-type: application/json','--data',json.dumps({'query':q})],capture_output=True,text=True).stdout
mi=json.loads(o)['data']['marketTransactions']['items']
out['morpho']=mi
tot=0
for x in mi:
  m=x['market'];d=x['data']
  rep=int(d['repaidAssets'])/10**m['loanAsset']['decimals']*((m['loanAsset'].get('price') or {}).get('usd') or 0)
  sez=int(d['seizedAssets'])/10**m['collateralAsset']['decimals']*((m['collateralAsset'].get('price') or {}).get('usd') or 0)
  tot+=sez-rep
  print('morpho',x['chain']['id'],time.strftime('%H:%MZ',time.gmtime(x['timestamp'])),m['collateralAsset']['symbol'],'/',m['loanAsset']['symbol'],'repay$%.0f gross$%.2f'%(rep,sez-rep))
print('morpho n',len(mi),'gross$%.2f'%tot)
json.dump(out,open('gt.json','w'))
