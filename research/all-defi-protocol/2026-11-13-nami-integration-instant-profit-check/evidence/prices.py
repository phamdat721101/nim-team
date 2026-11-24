import subprocess,json,time
R="https://base-rpc.publicnode.com"
def c(*a): return subprocess.run(["cast","call","--rpc-url",R,*a],capture_output=True,text=True).stdout.split()
USDC="0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913";CB="0xcbB7C0000aB88B473b1f5aFd9ef808440eed33Bf";W="0x4200000000000000000000000000000000000006"
F="0x33128a8fC17869897dcE68Ed026d694621f6FDfD"
dec={USDC.lower():6,CB.lower():8,W.lower():18}
def px(sqrt,t0,t1,d0,d1): return (int(sqrt)/2**96)**2*10**d0/10**d1  # token1 per token0
nami={"WETH/USDC":("0x0e8af367dba0c9cb4674d38539ef3465a25a7237",W,USDC),"cbBTC/USDC":("0x0b32f738a582126d395c796332b51e534e04c7d0",USDC,CB),"cbBTC/WETH":("0x4ebfc9d7e194c7829d2046b6deb6f6db3cbedfdf",W,CB)}
res={"ts":time.strftime("%Y-%m-%dT%H:%M:%SZ",time.gmtime())}
for n,(p,t0,t1) in nami.items():
    s=c(p,"globalState()(uint160,int24,uint16,uint8,uint16,bool)")[0]
    pn=px(s,t0,t1,dec[t0.lower()],dec[t1.lower()])
    best=None
    for fee in (100,500,3000):
        a,b=sorted([t0,t1],key=lambda x:int(x,16))
        up=c(F,"getPool(address,address,uint24)(address)",a,b,str(fee))[0]
        if int(up,16)==0: continue
        L=int(c(up,"liquidity()(uint128)")[0]); s2=c(up,"slot0()(uint160,int24,uint16,uint16,uint16,uint8,bool)")[0]
        pu=px(s2,a,b,dec[a.lower()],dec[b.lower()])
        if a.lower()!=t0.lower(): pu=1/pu
        if best is None or L>best[2]: best=(fee,up,L,pu)
    gap=(pn/best[3]-1)*1e4
    res[n]=dict(nami=pn,uni_fee=best[0],uni_pool=best[1],uni_px=best[3],gap_bps=round(gap,2))
    print(n,"nami",pn,"uni",best[3],"fee",best[0],"gap_bps",round(gap,2))
json.dump(res,open(f"gap-{res['ts']}.json","w"),indent=1)
