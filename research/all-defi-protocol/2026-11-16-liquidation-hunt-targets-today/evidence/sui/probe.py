import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import json,sys
from gql import gql
T={
 "NAVI":"0x1e4a13a0494d5facdbe8473e74127b838c2d446ecec0ce262e2eddafa77259cb::event::LiquidationEvent",
 "NAVI_borrow":"0x1e4a13a0494d5facdbe8473e74127b838c2d446ecec0ce262e2eddafa77259cb::event::BorrowEvent",
 "Suilend":"0xf95b06141ed4a174f239417323bde3f209b972f5930d8521ea38a52aff3a6ddf::lending_market::LiquidateEvent",
 "Suilend_borrow":"0xf95b06141ed4a174f239417323bde3f209b972f5930d8521ea38a52aff3a6ddf::lending_market::BorrowEvent",
 "Scallop":"0x6e641f0dca8aedab3101d047e96439178f16301bf0b57fe8745086ff1195eb3e::liquidate::LiquidateEventV2",
 "Scallop_borrow":"0xefe8b36d5b2e43728cc323298626b83177803521d195cfb11e15b910e892fddf::borrow::BorrowEventV3",
 "AlphaLend":"0xd631cd66138909636fc3f73ed75820d0c5b76332d1644608ed1c85ea2b8219b4::events::Event<0xd631cd66138909636fc3f73ed75820d0c5b76332d1644608ed1c85ea2b8219b4::alpha_lending::LiquidationEvent>",
}
Q='query($t:String){events(last:2,filter:{type:$t}){nodes{timestamp contents{type{repr} json}}}}'
for k,t in T.items():
    r=gql(Q,{"t":t}); print(k, json.dumps(r)[:900]); print()
