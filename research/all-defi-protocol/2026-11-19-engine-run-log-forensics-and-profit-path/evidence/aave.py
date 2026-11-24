import json,subprocess
g=json.load(open('gt.json'))
def call(url,to,data):
  o=subprocess.run(['curl','-s','-m','30','-X','POST','-H','content-type: application/json','--data',json.dumps({"jsonrpc":"2.0","id":1,"method":"eth_call","params":[{"to":to,"data":data},"latest"]}),url],capture_output=True,text=True).stdout
  return json.loads(o).get('result')
cfg={'arb':('https://arb1.arbitrum.io/rpc','0xb56c2F0B653B2e0b10C9b928C8580Ac5Df02C7C7'),'base':('https://base-rpc.publicnode.com','0x2Cc0Fc26eD4563A5ce5e8bdcfe1A2878676Ae156')}
def dec(url,t):
  r=call(url,t,'0x313ce567'); return int(r,16) if r and r!='0x' else 18
def sym(url,t):
  r=call(url,t,'0x95d89b41')
  try: b=bytes.fromhex(r[2:]); n=int.from_bytes(b[32:64],'big'); return b[64:64+n].decode()
  except: return t[:8]
reg={x['userAddress'].lower() for x in json.load(open('/Users/phamdat/biz-team/bd-team/scripts/logs/borrower-registry.json'))}
tot=0
for ch,(url,orc) in cfg.items():
  for l in g[ch]:
    pc=int(call(url,orc,'0xb3596f07'+l['col'][2:].rjust(64,'0')),16)/1e8; pd=int(call(url,orc,'0xb3596f07'+l['debt'][2:].rjust(64,'0')),16)/1e8
    rep=l['debtToCover']/10**dec(url,l['debt'])*pd; sez=l['liqCol']/10**dec(url,l['col'])*pc
    tot+=sez-rep
    print(ch,l['block'],sym(url,l['col']),'/',sym(url,l['debt']),'repay$%.0f gross$%.2f'%(rep,sez-rep),'inRegistry',l['user'].lower() in reg,l['tx'][:12])
print('aave gross$%.2f'%tot)
