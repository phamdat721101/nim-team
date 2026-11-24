import re,sys,collections,datetime as dt
L='/Users/phamdat/biz-team/bd-team/scripts/logs/unified-alpha-engine.log'
start=sys.argv[1] if len(sys.argv)>1 else '2026-11-19T15:40'
ts_re=re.compile(r'^\[(\S+?)Z\] (.*)')
tags=collections.Counter(); prev=None; gaps=[]; restarts=[]; first=last=None
tagre=re.compile(r'\[([A-Z][A-Z0-9 _/\-]{2,40})\]')
for line in open(L,errors='ignore'):
    m=ts_re.match(line)
    if not m: continue
    t=m.group(1)
    if t<start: continue
    d=dt.datetime.fromisoformat(t)
    first=first or t; last=t
    if prev and (d-prev).total_seconds()>60: gaps.append((prev.isoformat(),t,int((d-prev).total_seconds())))
    prev=d
    body=m.group(2)
    if 'UNIFIED ALPHA ENGINE: MULTI' in body: restarts.append(t)
    tm=tagre.search(body)
    tags[tm.group(1) if tm else body[:40]]+=1
print('window',first,last); print('restarts',len(restarts),restarts[-8:])
print('gaps>60s',len(gaps)); [print(' ',g) for g in gaps]
for k,v in tags.most_common(60): print(v,k)
