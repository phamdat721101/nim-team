# Read-only 1h snapshot: v4 PoolManager Swap/ModifyLiquidity + all v3-style Mint/Burn/Collect logs.
import sys,json,time; sys.path.insert(0,sys.argv[1]); from rpc import rpc,logs
chain,url,pm,out=sys.argv[2],sys.argv[3],sys.argv[4],sys.argv[5]; secs=int(sys.argv[6]); step=int(sys.argv[7])
SW="0x40e9cecb9f5f1f1c5b9c97dec2917b7ee92e57ba5563708daca94dd84ad7112f";ML="0xf208f4912782fd25c7f114ca3723a2d5dd6f3bcc3ac8db5af63baa85f711d5ec"
MINT="0x7a53080ba414158be7ec69b987b5fb7d07dee101fe85488f0853ae16239d0bde";BURN="0x0c396cd989a39f4459b5fa1aed6a9a8dcdbc45908acfd67e028cd568da98982c"
t0=time.time()
head=int(rpc(url,"eth_blockNumber",[]),16); ht=int(rpc(url,"eth_getBlockByNumber",[hex(head),False])["timestamp"],16)
lo,hi=max(0,head-5_000_000),head
while hi-lo>1:
    mid=(lo+hi)//2; t=int(rpc(url,"eth_getBlockByNumber",[hex(mid),False])["timestamp"],16)
    if t<ht-secs: lo=mid
    else: hi=mid
frm=hi
v4=logs(url,pm,[[SW,ML]],frm,head,step)
alt=sys.argv[8] if len(sys.argv)>8 else url
mint=logs(alt,None,[MINT],frm,head,step); time.sleep(1); burn=logs(alt,None,[BURN],frm,head,step)
json.dump({"chain":chain,"from":frm,"to":head,"headTs":ht,"secs":secs,"v4":v4,"mint":mint,"burn":burn},open(out,"w"))
print(chain,"blocks",frm,"->",head,f"({head-frm} blocks, {secs/60:.0f} min) v4 logs",len(v4),"v3-style mint",len(mint),"burn",len(burn),round(time.time()-t0,1),"s")
