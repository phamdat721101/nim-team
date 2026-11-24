import subprocess,json,time,sys
R="https://base-rpc.publicnode.com"
def c(*a):
    r=subprocess.run(["cast","call","--rpc-url",R,*a],capture_output=True,text=True); return r.stdout.split() if r.returncode==0 else ["ERR:"+r.stderr[:120]]
USDC="0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913";CB="0xcbB7C0000aB88B473b1f5aFd9ef808440eed33Bf";W="0x4200000000000000000000000000000000000006"
NQ="0x262E2B7a85979B438991Afb7086eFA48e5bd5bD0";UQ="0x3d4e44Eb1374240CE5F1B871ab261CD16335B76a";Z="0x0000000000000000000000000000000000000000"
def nami(tin,tout,amt):
    o=c(NQ,"quoteExactInputSingle((address,address,address,uint256,uint160))(uint256,uint256,uint160,uint32,uint256,uint16)",f"({tin},{tout},{Z},{amt},0)"); 
    return int(o[0]) if not o[0].startswith("ERR") else o[0]
def uni(tin,tout,amt,fee):
    o=c(UQ,"quoteExactInputSingle((address,address,uint256,uint24,uint160))(uint256,uint160,uint32,uint256)",f"({tin},{tout},{amt},{fee},0)")
    return int(o[0]) if not o[0].startswith("ERR") else o[0]
out=[]
for rnd in range(int(sys.argv[1]) if len(sys.argv)>1 else 1):
    ts=time.strftime("%H:%M:%S",time.gmtime())
    for name,base,bdec,fee in [("WETH",W,18,500),("cbBTC",CB,8,500)]:
        for usd in (100,500,2000):
            a=usd*10**6
            # A: USDC->base on Nami, base->USDC on Uni
            x=nami(USDC,base,a); y=uni(base,USDC,x,fee) if isinstance(x,int) else x
            # B: USDC->base on Uni, base->USDC on Nami
            x2=uni(USDC,base,a,fee); y2=nami(base,USDC,x2) if isinstance(x2,int) else x2
            pa=(y-a)/1e6 if isinstance(y,int) else y; pb=(y2-a)/1e6 if isinstance(y2,int) else y2
            out.append(dict(ts=ts,asset=name,usd=usd,nami_then_uni=pa,uni_then_nami=pb)); print(ts,name,usd,"N->U",pa,"U->N",pb,flush=True)
    time.sleep(20)
json.dump(out,open(f"roundtrip-{int(time.time())}.json","w"),indent=1)
