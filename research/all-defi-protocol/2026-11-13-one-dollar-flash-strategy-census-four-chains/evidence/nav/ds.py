import json,sys,urllib.request,collections
chain=sys.argv[1]; addrs=sys.argv[2].split(',')
req=urllib.request.Request(f"https://api.dexscreener.com/tokens/v1/{chain}/{','.join(addrs)}",headers={'User-Agent':'Mozilla/5.0'})
d=json.load(urllib.request.urlopen(req,timeout=20))
agg=collections.defaultdict(list)
for p in d:
  for side in ('baseToken','quoteToken'):
    a=p[side]['address'].lower()
    if a in [x.lower() for x in addrs]:
      other=p['quoteToken' if side=='baseToken' else 'baseToken']
      agg[(a,p[side]['symbol'])].append(((p.get('liquidity') or {}).get('usd') or 0,p['dexId'],(p.get('labels') or [''])[0],p['pairAddress'],other['symbol']))
res={}
for (a,s),v in agg.items():
  v.sort(reverse=True); tot=sum(x[0] for x in v)
  print(f"{s:14s} {a} totLiq=${tot:,.0f}  top: "+'; '.join(f"{x[1]}{x[2]}/{x[4]} ${x[0]:,.0f} {x[3][:12]}" for x in v[:3]))
  res[a]={'symbol':s,'totalLiqUSD':tot,'pools':v[:6]}
json.dump(res,open(f'ds-{chain}-{sys.argv[3]}.json','w'),indent=1)
