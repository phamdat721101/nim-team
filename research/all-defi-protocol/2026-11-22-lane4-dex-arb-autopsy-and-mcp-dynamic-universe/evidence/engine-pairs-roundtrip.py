import subprocess
RPC='https://arb1.arbitrum.io/rpc'
Q={'Uni':'0x61fFE014bA17989E743c5F6cB21bF9697530B21e','Pcs':'0xB048Bbc1Ee6b733FFfCFb9e9CeF7375518e25997'}
W='0x82aF49447D8a07e3bd95BD0d56f35241523fBab1';U='0xaf88d065e77c8cC2239327C5EDb3A432268e5831';A='0x912CE59144191C1204E64559FE8253a0e49E6548'
def q(qa,i,o,amt,f):
    r=subprocess.run(['cast','call',qa,'quoteExactInputSingle((address,address,uint256,uint24,uint160))(uint256,uint160,uint32,uint256)',f'({i},{o},{amt},{f},0)','--rpc-url',RPC],capture_output=True,text=True)
    return int(r.stdout.split()[0]) if r.returncode==0 else None
for name,mid,f in (('WETH/USDC',W,100),('ARB/USDC',A,500)):
  for amt in (15_000000,1000_000000,10000_000000):
    for a,b in (('Uni','Pcs'),('Pcs','Uni')):
      m=q(Q[a],U,mid,amt,f); o=q(Q[b],mid,U,m,f) if m else None
      print(name,f,a,'->',b,'$%d'%(amt/1e6),'bps',round((o-amt)/amt*1e4,2) if o else 'quote-fail')
