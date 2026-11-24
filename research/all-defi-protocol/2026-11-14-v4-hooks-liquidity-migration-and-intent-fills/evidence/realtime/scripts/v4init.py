import sys,json,time; sys.path.insert(0,sys.argv[1]); from rpc import rpc
url,pm,inp,out,step,maxwin=sys.argv[2],sys.argv[3],sys.argv[4],sys.argv[5],int(sys.argv[6]),int(sys.argv[7])
D=json.load(open(inp)); want={l["topics"][1] for l in D["v4"]}
IN="0xdd466e674ea557f56295e2d0218a125ea4b4f0f6f3307b95f85e6110838d6438"
def sg(h):v=int(h,16);return v-(1<<256) if v>=1<<255 else v
found={};hi=D["to"];t=time.time();w=0
while want-set(found) and w<maxwin and hi>0:
    lo=max(0,hi-step+1)
    try: L=rpc(url,"eth_getLogs",[{"address":pm,"topics":[IN],"fromBlock":hex(lo),"toBlock":hex(hi)}],tries=3)
    except Exception as ex:
        if "exceeds" in str(ex) and step>2000: step//=2; continue
        raise
    for l in L:
        d=l["data"][2:];x=[d[i:i+64] for i in range(0,len(d),64)]
        found[l["topics"][1]]={"c0":"0x"+l["topics"][2][26:],"c1":"0x"+l["topics"][3][26:],"fee":int(x[0],16),"ts":sg(x[1]),"hooks":"0x"+x[2][24:],"blk":int(l["blockNumber"],16)}
    hi=lo-1;w+=1
print("final step",step,"windows",w,"wanted",len(want),"resolved",len(want&set(found)),"total inits seen",len(found),round(time.time()-t),"s")
json.dump(found,open(out,"w"))
