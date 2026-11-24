import json,random,itertools
def load(n): return sorted([r for r in json.load(open(f'{n}-fills.json')) if 0<=r['gas']<=50],key=lambda r:r['t'])
FLOWS={'inbound':load('inbound'),'outbound':load('outbound')}
HRS={k:(v[-1]['t']-v[0]['t'])/3600 for k,v in FLOWS.items()}
def run(flow,inv,p,L_min,max_frac=1.0,rebal_bps=0.0,min_net=0.0,seed=0):
  rnd=random.Random(seed); avail=inv; pending=[]; net=0; wins=attempts=0; skipped_cap=0
  for r in flow:
    # release repaid inventory
    while pending and pending[0][0]<=r['t']: avail+=pending.pop(0)[1]
    if r['ex']: continue                      # exclusive orders: newcomer can't win
    if r['net']-r['iu']*rebal_bps/1e4 < min_net: continue
    if r['iu']>avail or r['iu']>inv*max_frac: skipped_cap+=1; continue
    attempts+=1
    if rnd.random()<p:
      wins+=1; net+=r['net']-r['iu']*rebal_bps/1e4; avail-=r['iu']; pending.append((r['t']+L_min*60,r['iu'])); pending.sort()
    else: net-=r['gas']                       # lost race: our fill reverts, gas still paid
  return net,wins,attempts,skipped_cap
print('window hours',{k:round(v,1) for k,v in HRS.items()})
print('flow,inventory$,p_win,repay_min,min_net$ -> net$/day(extrapolated), wins/day, attempts/day, ROI%/yr')
out=[]
for flow,inv,p,L,mn in itertools.product(['inbound','outbound'],[1000,5000,25000,100000],[0.1,0.3,0.6],[60,120],[0.0,0.01]):
  res=[run(FLOWS[flow],inv,p,L,min_net=mn,seed=s) for s in range(20)]
  n=sum(x[0] for x in res)/20; w=sum(x[1] for x in res)/20; a=sum(x[2] for x in res)/20
  k=24/HRS[flow]; out.append(dict(flow=flow,inv=inv,p=p,L=L,min_net=mn,net_day=n*k,wins_day=w*k,att_day=a*k,roi_yr=n*k*365/inv*100))
json.dump(out,open('sim-results.json','w'),indent=1)
for o in out:
  if o['L']==60 and o['min_net']==0.01: print(f"{o['flow']:8s} ${o['inv']:>6} p={o['p']:.1f} L={o['L']} -> ${o['net_day']:8.2f}/day  wins {o['wins_day']:6.0f}  attempts {o['att_day']:6.0f}  ROI {o['roi_yr']:7.1f}%/yr")
print('--- repay 120 min, p=0.3, min_net 0.01')
for o in out:
  if o['L']==120 and o['p']==0.3 and o['min_net']==0.01: print(f"{o['flow']:8s} ${o['inv']:>6} -> ${o['net_day']:8.2f}/day ROI {o['roi_yr']:7.1f}%/yr")
print('--- no fee filter (attempt every open order), p=0.3, L=60')
for o in out:
  if o['L']==60 and o['p']==0.3 and o['min_net']==0.0: print(f"{o['flow']:8s} ${o['inv']:>6} -> ${o['net_day']:8.2f}/day attempts {o['att_day']:.0f}")
