import sys,json,glob,os,urllib.request
def sels(code):
    b=bytes.fromhex(code[2:] if code.startswith('0x') else code); out=[]; i=0
    while i<len(b):
        op=b[i]
        if op==0x63 and i+6<len(b):  # PUSH4
            s=b[i+1:i+5].hex(); nxt=b[i+5]
            # dispatcher pattern: PUSH4 sel; EQ (0x14) or DUP2/GT then PUSH2 jump
            if nxt in (0x14,0x81,0x11,0x10) or (nxt==0x82 and b[i+6]==0x14): out.append(s)
        if 0x60<=op<=0x7f: i+=op-0x5f
        i+=1
    return sorted(set(out))
files=[f for f in sorted(glob.glob('*.hex')) if os.path.getsize(f)>500]
allsel={f:sels(open(f).read().strip()) for f in files}
uniq=sorted({s for v in allsel.values() for s in v})
names={}
for k in range(0,len(uniq),40):
    q=','.join('0x'+s for s in uniq[k:k+40])
    with urllib.request.urlopen(f'https://api.openchain.xyz/signature-database/v1/lookup?function={q}&filter=true',timeout=30) as r:
        d=json.load(r)['result']['function']
    for s,v in d.items():
        if v: names[s[2:]]=v[0]['name']
json.dump({'selectors':allsel,'names':names},open('selectors.json','w'),indent=1)
for f,v in allsel.items():
    print(f'\n== {f} ({len(v)} selectors)'); print('  '+'; '.join(names.get(s,'0x'+s) for s in v))
