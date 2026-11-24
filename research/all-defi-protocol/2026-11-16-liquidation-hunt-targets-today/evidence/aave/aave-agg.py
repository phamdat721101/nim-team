import json,collections
data=[json.load(open(f'aave-raw-{c}.json'))[0] for c in ('base','arbitrum','ethereum')]
STABLE={'USDC','USDbC','USDT','USDT0','DAI','GHO','USDe','sUSDe','USDS','sUSDS','FRAX','LUSD','PYUSD','crvUSD','RLUSD','USDtb','EURC','EURe','USD₮0','USDC.e','pyUSD','syrupUSDC','eUSDe','PT-sUSDE','USDf','FDUSD','sDAI','fxUSD','mUSD'}
def fam(s):
  if s in STABLE or s.startswith('PT-') and 'USD' in s or 'USD' in s.upper() and 'ETH' not in s.upper(): return 'USD'
  u=s.upper()
  if 'BTC' in u: return 'BTC'
  if 'ETH' in u or u in ('WEETH','EZETH','RSETH','OSETH','ETHX','WSTETH','RETH','CBETH','METH'): return 'ETH'
  return s
json.dump([x for d in data for x in d['liqs']],open('aave-liq7d.json','w'))
print('== Aave 7d liquidations by chain/pair (sorted by gross bonus, current prices)')
L=collections.defaultdict(lambda:{'n':0,'rep':0,'bon':0,'n48':0,'rep48':0,'lq':set()})
for d in data:
  for x in d['liqs']:
    a=L[(d['chain'],f"{x['coll']}/{x['debt']}")];a['n']+=1;a['rep']+=x['repaidUsd'];a['bon']+=x['bonusUsd'];a['lq'].add(x['liquidator'])
    if x['ageH']<=48: a['n48']+=1;a['rep48']+=x['repaidUsd']
print(f"{'chain':8} {'pair':22} {'n':>5} {'repaid$':>12} {'bonus$':>9} {'n48h':>5} {'rep48h$':>11} {'liqrs':>5}")
for (c,p),a in sorted(L.items(),key=lambda kv:-kv[1]['bon'])[:30]:
  print(f"{c:8} {p[:22]:22} {a['n']:5} {a['rep']:12,.0f} {a['bon']:9,.0f} {a['n48']:5} {a['rep48']:11,.0f} {len(a['lq']):5}")
for d in data:
  tot=sum(x['repaidUsd'] for x in d['liqs']); t48=sum(x['repaidUsd'] for x in d['liqs'] if x['ageH']<=48); t34=sum(x['repaidUsd'] for x in d['liqs'] if x['ageH']<=34)
  print(f"  {d['chain']}: borrowers scanned {d['borrowers']}, 7d liq {len(d['liqs'])} ${tot:,.0f}; last48h ${t48:,.0f}; last34h ${t34:,.0f}; liquidators {len({x['liquidator'] for x in d['liqs']})}")
print('\n== Aave live positions HF<=1.10 (debt>=$50) by dominant collateral/debt; drop = dominant-collateral price fall to HF 1.0')
P=collections.defaultdict(lambda:{'n':0,'b':collections.Counter(),'bonus':set(),'drops':[]})
for d in data:
  for p in d['risky']:
    if p['debtUsd']<50 or not p.get('coll'): continue
    cd=max(p['coll'],key=lambda c:c['usd']*c['lt']); dd=max(p['debts'],key=lambda x:x['usd']) if p['debts'] else {'sym':'?'}
    corr=fam(cd['sym'])==fam(dd['sym'])
    drop=(p['hf']-1)*p['debtUsd']/(cd['usd']*cd['lt']) if cd['usd']*cd['lt']>0 else 9
    hf=p['hf']; band='<1.00' if hf<1 else '1.00-1.01' if hf<1.01 else '1.01-1.03' if hf<1.03 else '1.03-1.10'
    k=(d['chain'],f"{cd['sym']}/{dd['sym']}"+(' (corr)' if corr else ''))
    a=P[k];a['n']+=1;a['b'][band]+=p['debtUsd'];a['bonus'].add(round(cd['bonus']*100,1))
    if not corr and hf>=1: a['drops'].append((drop,p['debtUsd']))
rows=sorted(P.items(),key=lambda kv:-(kv[1]['b']['<1.00']+kv[1]['b']['1.00-1.01']+kv[1]['b']['1.01-1.03']+0.3*kv[1]['b']['1.03-1.10']))
print(f"{'chain':8} {'pair':30} {'n':>4} {'<1.00':>11} {'1.00-1.01':>11} {'1.01-1.03':>11} {'1.03-1.10':>12} bonus%  first-drop / cum$ by -3% / -5%")
for (c,pr),a in rows[:40]:
  b=a['b'];ds=sorted(a['drops']);
  w=f"-{ds[0][0]*100:.1f}% (${ds[0][1]:,.0f}) / ${sum(v for x,v in ds if x<0.03):,.0f} / ${sum(v for x,v in ds if x<0.05):,.0f}" if ds else ''
  print(f"{c:8} {pr[:30]:30} {a['n']:4} {b['<1.00']:11,.0f} {b['1.00-1.01']:11,.0f} {b['1.01-1.03']:11,.0f} {b['1.03-1.10']:12,.0f} {sorted(a['bonus'])} {w}")
