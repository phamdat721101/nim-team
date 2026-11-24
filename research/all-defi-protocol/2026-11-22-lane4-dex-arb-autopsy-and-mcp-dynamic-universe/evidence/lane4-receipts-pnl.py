import json,sys,subprocess
USDC='0xaf88d065e77c8cc2239327c5edb3a432268e5831'; EX='0xb1aac2079c52fd31e038ec348505a0f55859d60f'
tot_fee=0;tot_d=0
for h in open(sys.argv[1]).read().split():
    out=subprocess.run(['cast','receipt',h,'--rpc-url','https://arb1.arbitrum.io/rpc','--json'],capture_output=True,text=True).stdout
    try: r=json.loads(out)
    except Exception: print(h[:12],'ERR'); continue
    fee=int(r['gasUsed'],16)*int(r['effectiveGasPrice'],16)/1e18
    frm=r['from'].lower(); d=0; pools=set()
    for l in r['logs']:
        if l['address'].lower()==USDC and l['topics'][0].startswith('0xddf252ad'):
            fr='0x'+l['topics'][1][-40:]; to='0x'+l['topics'][2][-40:]; v=int(l['data'],16)/1e6
            for who in (frm,EX):
                if to==who: d+=v
                if fr==who: d-=v
        if l['topics'] and l['topics'][0].startswith('0xc42079f9'): pools.add(l['address'][:8])
    tot_fee+=fee; tot_d+=d
    print(h[:12],'st',int(r['status'],16),'blk',int(r['blockNumber'],16),'idx',int(r['transactionIndex'],16),'gas %.7f ETH'%fee,'usdcΔ(op+exec) %+.6f'%d,'swaps',sorted(pools))
print('TOTAL gasETH %.7f usdcΔ %+.6f'%(tot_fee,tot_d))
