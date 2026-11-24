# Current installed acceptance source excerpts
/Users/phamdat/.flashloan-agent/flashloan-skill/src/evm/acceptance.ts
125:       await budget.settle(pending.hash,gas);
126:       const proof=await adapterFor(pending.candidate,pending.calldata,pending.valuation).receipt(pending.hash);
127:       if(!proof || !proof.repaymentProven || !proof.profitCustodyProven || receipt.status!=='success') {state.status='halted';await save();return false;}
128:       const net=uint(proof.profitAfterDebt)-uint(proof.gasCostInProfitAsset);
129:       const realizedPrice=await priceUsdE8(client,config.assetUsdFeed,receipt.blockNumber,config.maxPriceAgeSeconds);
130:       const netUsd=net*realizedPrice/10n**BigInt(pending.valuation.decimals);
131:       if(netUsd<1000000000n) {state.status='halted';await save();return false;}
132:       if(!state.receipts.some(r=>r.transactionHash===pending.hash))state.receipts.push({schemaVersion:'1.0',chainId:config.chainId,transactionHash:pending.hash,blockNumber:receipt.blockNumber.toString(),blockHash:receipt.blockHash,netProfitUsdE8:netUsd.toString(),gasWei:gas.toString(),status:'awaiting-finality',source:proof.source});
174:       if (!wrapped && (price<99000000n || price>101000000n)) throw new Error('STABLECOIN_DEPEG');
175:       const valuation: GasValuation={asset:profitAsset,decimals,nativeUsdFeed:config.nativeUsdFeed,assetUsdFeed:config.assetUsdFeed,maxAgeSeconds:config.maxPriceAgeSeconds};
176:       const reserveNative=budget.remaining('trade');
177:       const gasReserve=wrapped?reserveNative:await nativeCostInAsset(client,reserveNative,block,valuation);
178:       const minimumProfit=(1000000000n*10n**BigInt(decimals)+price-1n)/price;
179:       const cap=100000n*100000000n*10n**BigInt(decimals)/price;
180:       const maximum=available<cap?available:cap;
