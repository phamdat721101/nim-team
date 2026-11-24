import sys,json,time; sys.path.insert(0,sys.argv[1]); from rpc import rpc,logs
url,pm,blocks,out=sys.argv[2],sys.argv[3],int(sys.argv[4]),sys.argv[5]
SW="0x40e9cecb9f5f1f1c5b9c97dec2917b7ee92e57ba5563708daca94dd84ad7112f";ML="0xf208f4912782fd25c7f114ca3723a2d5dd6f3bcc3ac8db5af63baa85f711d5ec";IN="0xdd466e674ea557f56295e2d0218a125ea4b4f0f6f3307b95f85e6110838d6438"
t=time.time();head=int(rpc(url,"eth_blockNumber",[]),16);frm=head-blocks
L=logs(url,pm,[[SW,ML,IN]],frm,head,400)
json.dump({"from":frm,"to":head,"logs":L},open(out,"w"))
from collections import Counter
print("blocks",frm,head,"logs",len(L),Counter({SW:"Swap",ML:"ModifyLiquidity",IN:"Initialize"}[l["topics"][0]] for l in L),round(time.time()-t,1),"s")
