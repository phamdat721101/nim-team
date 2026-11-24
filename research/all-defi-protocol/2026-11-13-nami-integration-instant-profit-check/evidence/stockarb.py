# Read-only: Nami (exact quoter) vs Aerodrome Slipstream (spot*(1-fee), deep pool approximation) round trips.
import subprocess,json,time,sys
R="https://base-rpc.publicnode.com"
def c(*a):
    r=subprocess.run(["cast","call","--rpc-url",R,*a],capture_output=True,text=True); return r.stdout.split() if r.returncode==0 else ["ERR"]
USDC="0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913";NQ="0x262E2B7a85979B438991Afb7086eFA48e5bd5bD0";Z="0x"+"0"*40
S={"NVDAc":("0xb20000000000000000000078ee7ce2fE4908108C","0x337bea70489cd71a8c3951c1aa49c637b4b9b122","0xf668e21993f0acd7ab00bb1cfbaed0df28a3c8ec",0.00121),
   "MSTRc":("0xb2000000000000000000004884b426556b92883d","0x60b36e1f414f9fa1052c68ab4791fa4640e6c8a6","0x66dcd42e6314b287110922ae36cb2a8bdeecc153",0.00015),
   "GOOGLc":("0xb2000000000000000000002D0BA3164cc74f58B7","0x00baeedb7f9e7c990af09fc882cf92778f652444","0x16c70f04c3080a127486cdf5a4c33c066bbf47c3",0.00015),
   "METAc":("0xb2000000000000000000008bC8786B856E61707C","0x6dbf1772aee6f453c6dafe705bb388685d5df1ea","0xd072410fa13d242e1d53721bcf7af02e3455dc96",0.00179)}
def nq(tin,tout,amt):
    o=c(NQ,"quoteExactInputSingle((address,address,address,uint256,uint160))(uint256,uint256,uint160,uint32,uint256,uint16)",f"({tin},{tout},{Z},{amt},0)")
    return int(o[0]) if o[0]!="ERR" else None
out=[]
for rnd in range(int(sys.argv[1])):
    ts=time.strftime("%H:%M:%S",time.gmtime())
    for n,(tok,npool,apool,gtfee) in S.items():
        sq=int(c(apool,"slot0()(uint160,int24,uint16,uint16,uint16,bool)")[0]); fee=max(int(c(apool,"fee()(uint24)")[0])/1e6,gtfee)
        aspot=1/((sq/2**96)**2*1e6/1e8)  # USDC per stock (token0=USDC 6dp, token1=stock 8dp)
        nsq=int(c(npool,"globalState()(uint160,int24,uint16,uint8,uint16,bool)")[0]); nspot=1/((nsq/2**96)**2*1e6/1e8)
        row=dict(ts=ts,stock=n,aero_spot=round(aspot,4),nami_spot=round(nspot,4),gap_bps=round((nspot/aspot-1)*1e4,1),aero_fee=fee)
        for usd in (100,500,2000):
            q=nq(USDC,tok,usd*10**6); a=(q/1e8*aspot*(1-fee)-usd) if q else None          # buy Nami, sell Aero
            q2=int(usd/aspot*(1-fee)*1e8); b=nq(tok,USDC,q2); b=(b/1e6-usd) if b else None  # buy Aero, sell Nami
            row[f"buyNami_sellAero_{usd}"]=round(a,3) if a is not None else None; row[f"buyAero_sellNami_{usd}"]=round(b,3) if b is not None else None
        out.append(row); print(row,flush=True)
    if rnd<int(sys.argv[1])-1: time.sleep(20)
json.dump(out,open(f"stockarb-{int(time.time())}.json","w"),indent=1)
