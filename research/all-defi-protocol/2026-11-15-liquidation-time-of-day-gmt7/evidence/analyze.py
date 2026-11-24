import json,collections,datetime,bisect,statistics as st
btc=json.load(open('btc-1h.json')); bt=[k[0]//1000 for k in btc]; bc=[k[4] for k in btc]
def ret(ts,hrs):
  i=bisect.bisect_right(bt,ts)-1; j=i-hrs
  return None if j<0 else bc[i]/bc[j]-1
rows=[]
for c in (8453,4663,42161):
  for x in json.load(open('liq-%d.json'%c)):
    m=x['market']; la=m['loanAsset']
    if m.get('listed') is False: continue
    try: rep=int(x['data']['repaidAssets'])/10**la['decimals']*(la['price']['usd'] or 0)
    except: continue
    if rep<1: continue
    ca=m['collateralAsset']
    try: sz=int(x['data']['seizedAssets'])/10**ca['decimals']*(ca['priceUsd']['usd'] or 0)
    except: sz=rep
    rows.append(dict(c=c,ts=x['timestamp'],rep=rep,bonus=max(0,min(sz-rep,rep*0.2)),liq=x['data']['liquidator'].lower(),pair=ca['symbol']+'/'+la['symbol']))
print('rows (listed, >=$1)',len(rows), collections.Counter(r['c'] for r in rows))
for r in rows:
  d=datetime.datetime.utcfromtimestamp(r['ts']); r['h7']=(d.hour+7)%24; r['d7']=(d+datetime.timedelta(hours=7)); r['day7']=r['d7'].date(); r['dow7']=r['d7'].strftime('%a')
  r['r24']=ret(r['ts'],24); r['r7d']=ret(r['ts'],168)
alldays={r['day7'] for r in rows}
def table(sub,title):
  cnt=collections.Counter(); rep=collections.Counter(); bon=collections.Counter(); days=collections.defaultdict(set); small=collections.Counter()
  for r in sub:
    h=r['h7']; cnt[h]+=1; rep[h]+=r['rep']; bon[h]+=r['bonus']; days[h].add(r['day7']); small[h]+= r['rep']<5000
  N=len(sub); D=len({r['day7'] for r in sub}) or 1; B=sum(bon.values()) or 1
  print('\n== %s | events %d | days %d | bonus $%.0f'%(title,N,D,B))
  print('h(GMT+7)  events  %%ev  smallLane  daysHit  %%days  bonus$    %%bonus')
  for h in range(24):
    print('%02d:00   %6d %5.1f %8d %8d %6.1f %9.0f %6.1f'%(h,cnt[h],100*cnt[h]/N,small[h],len(days[h]),100*len(days[h])/D,bon[h],100*bon[h]/B))
  return cnt,days,bon
table(rows,'ALL chains, all history')
down=[r for r in rows if r['r7d'] is not None and r['r7d']<-0.05]
table(down,'DOWN regime (BTC 7d return < -5%)')
# cascade starts: cluster events per chain with gaps < 30min, keep clusters >=20 events
clusters=[]
for c in (8453,4663,42161):
  s=sorted([r for r in rows if r['c']==c],key=lambda r:r['ts']); cur=[]
  for r in s:
    if cur and r['ts']-cur[-1]['ts']>1800:
      clusters.append(cur); cur=[]
    cur.append(r)
  if cur: clusters.append(cur)
big=[k for k in clusters if len(k)>=20]
print('\n== cascades (>=20 events, gap<30m):',len(big))
sc=collections.Counter(k[0]['h7'] for k in big); sb=collections.Counter()
for k in big: sb[k[0]['h7']]+=sum(r['bonus'] for r in k)
for h in range(24): print('%02d:00 starts %3d  bonus $%9.0f'%(h,sc[h],sb[h]))
print('top 12 cascades:')
for k in sorted(big,key=lambda k:-sum(r['bonus'] for r in k))[:12]:
  print('  ',k[0]['d7'].strftime('%Y-%m-%d %H:%M GMT+7 %a'),'chain',k[0]['c'],'n',len(k),'dur %.1fh'%((k[-1]['ts']-k[0]['ts'])/3600),'bonus $%.0f'%sum(r['bonus'] for r in k),'btc24h %.1f%%'%(100*(k[0]['r24'] or 0)))
print('\n== day of week (GMT+7), events / bonus')
dw=collections.Counter(r['dow7'] for r in rows); db=collections.Counter()
for r in rows: db[r['dow7']]+=r['bonus']
for d in ['Mon','Tue','Wed','Thu','Fri','Sat','Sun']: print(d,dw[d],'$%.0f'%db[d])
# BTC hourly abs-return profile by GMT+7 hour, all vs down regime
print('\n== BTC hourly |return| (bps) by GMT+7 hour: all / down-regime ; share of -1% hourly candles')
prof=collections.defaultdict(list); profd=collections.defaultdict(list); drops=collections.Counter(); dropsd=collections.Counter()
for i in range(168,len(btc)):
  h=(datetime.datetime.utcfromtimestamp(bt[i]).hour+7)%24; r=bc[i]/btc[i][1]-1
  prof[h].append(abs(r)*1e4); d7=bc[i-1]/bc[i-169]-1
  if r<-0.01: drops[h]+=1
  if d7<-0.05:
    profd[h].append(abs(r)*1e4)
    if r<-0.01: dropsd[h]+=1
for h in range(24): print('%02d:00  %5.1f  %5.1f   drops<-1%%: %3d  (down regime %3d)'%(h,st.mean(prof[h]),st.mean(profd[h]) if profd[h] else 0,drops[h],dropsd[h]))
i=len(bc)-1
print('\nCURRENT: BTC %.0f | 24h %.1f%% | 7d %.1f%% | 30d %.1f%%'%(bc[i],100*(bc[i]/bc[i-24]-1),100*(bc[i]/bc[i-168]-1),100*(bc[i]/bc[i-720]-1)))
json.dump([{k:(str(v) if k in('d7','day7') else v) for k,v in r.items()} for r in rows],open('rows.json','w'))
