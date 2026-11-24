import json,collections,datetime as dt
pos=json.load(open('pos.json')); liq=json.load(open('liq7d.json'))
CN={8453:'Base',42161:'Arb',4663:'RH'}
def lif(l): l=int(l)/1e18; return min(1.15,1/(0.3*l+0.7))-1
# positions
P=collections.defaultdict(lambda:{'n':0,'dust':0,'debt':collections.Counter(),'unl':0,'lltv':set()})
for p in pos:
  hf=p['healthFactor']; st=p['state'] or {}; debt=st.get('borrowAssetsUsd') or 0; col=st.get('collateralUsd') or 0
  m=p['market']; k=(CN[m['morphoBlue']['chain']['id']],m['collateralAsset']['symbol']+'/'+m['loanAsset']['symbol'])
  if hf is None: continue
  a=P[k]
  if debt<50 or col<1: a['dust']+=1; continue
  band='<1.00' if hf<1 else '1.00-1.01' if hf<1.01 else '1.01-1.03' if hf<1.03 else '1.03-1.10'
  a['n']+=1; a['debt'][band]+=debt; a['lltv'].add(round(lif(m['lltv'])*100,1))
  if not m['listed']: a['unl']+=debt
rows=sorted(P.items(),key=lambda kv:-(kv[1]['debt']['<1.00']*0+kv[1]['debt']['1.00-1.01']+kv[1]['debt']['1.01-1.03']+0.3*kv[1]['debt']['1.03-1.10']))
print('== LIVE near-liq (debt>=$50), USD debt per HF band')
print(f"{'chain':5} {'pair':34} {'n':>4} {'<1.00':>11} {'1.00-1.01':>11} {'1.01-1.03':>11} {'1.03-1.10':>12} {'unlisted$':>10} LIF%")
for (c,pr),a in rows[:40]:
  d=a['debt']; print(f"{c:5} {pr[:34]:34} {a['n']:4} {d['<1.00']:11,.0f} {d['1.00-1.01']:11,.0f} {d['1.01-1.03']:11,.0f} {d['1.03-1.10']:12,.0f} {a['unl']:10,.0f} {sorted(a['lltv'])}")
# liquidations 7d
now=dt.datetime.now(dt.timezone.utc).timestamp()
L=collections.defaultdict(lambda:{'n':0,'rep':0.0,'n48':0,'rep48':0.0,'liqs':set(),'unl':0,'days':set(),'bonus':0.0})
for i in liq:
  m=i['market'];la=m['loanAsset'];rep=int(i['data']['repaidAssets'])/10**la['decimals']*((la.get('price') or {}).get('usd') or 0)
  k=(CN[m['morphoBlue']['chain']['id']],m['collateralAsset']['symbol']+'/'+la['symbol'])
  a=L[k];a['n']+=1;a['rep']+=rep;a['liqs'].add(i['data']['liquidator']);a['bonus']+=rep*lif(m['lltv'])
  a['days'].add(dt.datetime.fromtimestamp(i['timestamp'],dt.timezone.utc).strftime('%m-%d'))
  if not m['listed']: a['unl']+=1
  if now-i['timestamp']<48*3600: a['n48']+=1;a['rep48']+=rep
print('\n== 7d liquidations by pair (sorted by gross bonus)')
print(f"{'chain':5} {'pair':34} {'n':>5} {'repaid$':>12} {'bonus$':>9} {'n48h':>5} {'rep48h$':>10} {'liqrs':>5} {'unl':>4} days")
for (c,pr),a in sorted(L.items(),key=lambda kv:-kv[1]['bonus'])[:35]:
  print(f"{c:5} {pr[:34]:34} {a['n']:5} {a['rep']:12,.0f} {a['bonus']:9,.0f} {a['n48']:5} {a['rep48']:10,.0f} {len(a['liqs']):5} {a['unl']:4} {','.join(sorted(a['days']))}")
# daily totals
D=collections.defaultdict(lambda:[0,0.0])
for i in liq:
  la=i['market']['loanAsset'];D[dt.datetime.fromtimestamp(i['timestamp'],dt.timezone.utc).strftime('%m-%d')][0]+=1;D[dt.datetime.fromtimestamp(i['timestamp'],dt.timezone.utc).strftime('%m-%d')][1]+=int(i['data']['repaidAssets'])/10**la['decimals']*((la.get('price') or {}).get('usd') or 0)
print('\n== daily', {k:(v[0],round(v[1])) for k,v in sorted(D.items())})
