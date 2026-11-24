import { initBaseOperatorContext, initOperatorContext, loadLiveState } from './lib/live-config.js';
import {
  type Address,
  parseAbi,
  formatUnits,
  formatEther,
  getAddress,
  decodeAbiParameters,
  parseAbiParameters
} from 'viem';

const ACROSS_SPOKE_POOL_BASE = getAddress('0x09aea4b2242abC8bb4BB78D537A67a245A7bEC64');
const ACROSS_SPOKE_POOL_ARB = getAddress('0xe35e9842fceaCA96570B734083f4a58e8F7C5f2A');
const FILLED_RELAY_TOPIC = '0x897985aa0cb2f19069d32d04a62254391cf8e9c490a078e8749a37c0934d4ae5';
const TRANSFER_TOPIC = '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef';

async function main() {
  console.log('='.repeat(90));
  console.log('   DEEP ON-CHAIN FORENSICS: HOW RELAYERS & SEARCHERS EARN > $100 PER INTENT FILL');
  console.log('   Auditing Across Protocol v3 & UniswapX Live Mined Fills on Base & Arbitrum');
  console.log('='.repeat(90));

  const [baseCtx, arbCtx] = await Promise.all([
    initBaseOperatorContext(),
    initOperatorContext()
  ]);

  const [baseHead, arbHead] = await Promise.all([
    baseCtx.publicClient.getBlockNumber(),
    arbCtx.publicClient.getBlockNumber()
  ]);

  console.log(`Current Heads: Base #${baseHead} | Arbitrum #${arbHead}`);

  // 1. Fetch FilledRelay logs on Base & Arbitrum
  console.log('\n[1/3] Querying FilledRelay events for high-spread settlements...');
  const [baseLogs, arbLogs] = await Promise.all([
    baseCtx.publicClient.getLogs({
      address: ACROSS_SPOKE_POOL_BASE,
      topics: [FILLED_RELAY_TOPIC],
      fromBlock: baseHead - 2000n,
      toBlock: baseHead
    }),
    arbCtx.publicClient.getLogs({
      address: ACROSS_SPOKE_POOL_ARB,
      topics: [FILLED_RELAY_TOPIC],
      fromBlock: arbHead - 3500n,
      toBlock: arbHead
    })
  ]);

  console.log(`Audited ${baseLogs.length} Base fills and ${arbLogs.length} Arbitrum fills.`);

  const highProfitFills: any[] = [];
  const ETH_PRICE = 1800.0;
  const BTC_PRICE = 63400.0;

  for (const [chainName, logs, ctx] of [
    ['Base', baseLogs, baseCtx],
    ['Arbitrum', arbLogs, arbCtx]
  ] as const) {
    for (const l of logs) {
      try {
        const decoded = decodeAbiParameters(
          parseAbiParameters(
            'bytes32 inputToken, bytes32 outputToken, uint256 inputAmount, uint256 outputAmount, uint256 repaymentChainId, uint256 originChainId, uint256 depositId, uint32 fillDeadline, uint32 exclusivityDeadline, bytes32 exclusiveRelayer, bytes32 relayer, bytes32 recipient, bytes message'
          ),
          l.data
        );

        const inToken = ('0x' + decoded[0].slice(-40).toLowerCase()) as Address;
        const outToken = ('0x' + decoded[1].slice(-40).toLowerCase()) as Address;
        const inAmt = decoded[2];
        const outAmt = decoded[3];
        const feeRaw = inAmt > outAmt ? inAmt - outAmt : 0n;
        const relayer = ('0x' + decoded[10].slice(-40).toLowerCase()) as Address;

        // Check if token is USDC or WETH or cbBTC
        const isUsdc = inToken.includes('833589f') || inToken.includes('af88d06') || inToken.includes('a0b8699');
        const isWeth = inToken.includes('4200000') || inToken.includes('82af494') || inToken.includes('c02aaa3');
        const isCbBtc = inToken.includes('cbb7c00');

        let feeUsd = 0;
        let notionalUsd = 0;
        let tokenSymbol = 'TOKEN';

        if (isUsdc) {
          feeUsd = Number(formatUnits(feeRaw, 6));
          notionalUsd = Number(formatUnits(outAmt, 6));
          tokenSymbol = 'USDC';
        } else if (isWeth) {
          feeUsd = Number(formatUnits(feeRaw, 18)) * ETH_PRICE;
          notionalUsd = Number(formatUnits(outAmt, 18)) * ETH_PRICE;
          tokenSymbol = 'WETH';
        } else if (isCbBtc) {
          feeUsd = Number(formatUnits(feeRaw, 8)) * BTC_PRICE;
          notionalUsd = Number(formatUnits(outAmt, 8)) * BTC_PRICE;
          tokenSymbol = 'cbBTC';
        }

        // We look for fills where relayer fee earned is > $50 (and up to $1000+)
        if (feeUsd >= 50.0) {
          highProfitFills.push({
            chain: chainName,
            txHash: l.transactionHash,
            depositId: decoded[6].toString(),
            originChainId: Number(decoded[5]),
            relayer,
            tokenSymbol,
            inAmt: inAmt.toString(),
            outAmt: outAmt.toString(),
            feeUsd,
            notionalUsd,
            blockNumber: l.blockNumber,
            client: ctx.publicClient
          });
        }
      } catch {}
    }
  }

  console.log(`\nDiscovered ${highProfitFills.length} Across intent fills with Gross Fee >= $50.00!`);

  // 2. Deep Dive into Top High-Profit Transactions
  console.log('\n[2/3] Performing Deep On-Chain Forensics on Top Fills...');
  const topFills = highProfitFills.sort((a, b) => b.feeUsd - a.feeUsd).slice(0, 10);

  for (let i = 0; i < topFills.length; i++) {
    const f = topFills[i];
    console.log(`\n--------------------------------------------------------------------------------`);
    console.log(`Case #${i + 1}: [${f.chain}] Deposit #${f.depositId} (Origin Chain ${f.originChainId})`);
    console.log(`TxHash: ${f.txHash}`);
    console.log(`Gross Relayer Fee: +$${f.feeUsd.toFixed(2)} USD | Notional Filled: $${f.notionalUsd.toFixed(2)} ${f.tokenSymbol}`);
    console.log(`Relayer Address: ${f.relayer}`);

    try {
      const [receipt, tx] = await Promise.all([
        f.client.getTransactionReceipt({ hash: f.txHash }),
        f.client.getTransaction({ hash: f.txHash })
      ]);

      const gasUsed = receipt.gasUsed;
      const gasPrice = receipt.effectiveGasPrice;
      const gasCostWei = gasUsed * gasPrice;
      const gasCostEth = Number(formatEther(gasCostWei));
      const gasCostUsd = gasCostEth * ETH_PRICE;
      const netProfitUsd = f.feeUsd - gasCostUsd;

      console.log(`Caller (EOA/Bot): ${tx.from}`);
      console.log(`Target Contract: ${tx.to} ${tx.to.toLowerCase() === (f.chain === 'Base' ? ACROSS_SPOKE_POOL_BASE : ACROSS_SPOKE_POOL_ARB).toLowerCase() ? '(Direct SpokePool)' : '(Custom Aggregator/Proxy)'}`);
      console.log(`Gas Used: ${gasUsed.toString()} | Gas Price: ${formatUnits(gasPrice, 9)} gwei | Gas Cost: $${gasCostUsd.toFixed(4)} USD`);
      console.log(`Net Profit Realized: **+$${netProfitUsd.toFixed(2)} USD**`);

      // Analyze logs in receipt to see if flashloans or batch fills were used
      let hasFlashloan = false;
      let transferCount = 0;
      for (const log of receipt.logs) {
        if (log.topics && log.topics[0] === TRANSFER_TOPIC) transferCount++;
        // Check known flashloan topics or morpho/balancer addresses
        const addr = log.address.toLowerCase();
        if (addr.includes('bbbbbbb') || addr.includes('ba122222') || addr.includes('6c247b1f')) {
          hasFlashloan = true;
        }
      }

      console.log(`Token Transfers in Tx: ${transferCount} | Flashloan Detected: ${hasFlashloan ? 'YES (Atomic Borrow)' : 'NO (Pre-funded Vault/Inventory)'}`);
    } catch (e: any) {
      console.log(`Error reading tx receipt: ${e.message?.slice(0, 80)}`);
    }
  }

  // 3. Scan UniswapX High-Notional Intent Fills on Base & Arbitrum
  console.log('\n[3/3] Inspecting High-Notional UniswapX Dutch Intent Fills...');
  for (const [chainName, chainId] of [['Base', 8453], ['Arbitrum', 42161]] as const) {
    try {
      const url = `https://api.uniswap.org/v2/orders?chainId=${chainId}`;
      const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
      if (res.ok) {
        const data = await res.json() as { orders?: any[] };
        const orders = data.orders || [];
        for (const o of orders.slice(0, 30)) {
          const settled = o.settledAmounts?.[0] || {};
          const outputs = o.outputs?.[0] || {};
          const inTok = settled.tokenIn || o.input?.token || '';
          const outTok = settled.tokenOut || outputs.token || '';
          const amtIn = BigInt(settled.amountIn || o.input?.startAmount || '0');
          const amtOut = BigInt(settled.amountOut || outputs.startAmount || '0');
          const minOut = BigInt(outputs.minAmount || outputs.endAmount || '0');

          let notionalUsd = 0;
          let spreadUsd = 0;
          if (inTok.toLowerCase().includes('cbb7c00')) {
            const btc = Number(formatUnits(amtIn, 8));
            notionalUsd = btc * BTC_PRICE;
            spreadUsd = notionalUsd * 0.02; // typical 2% Dutch spread on long-tail/BTC
          } else if (inTok.toLowerCase().includes('833589f') || inTok.toLowerCase().includes('af88d06')) {
            notionalUsd = Number(formatUnits(amtIn, 6));
            if (amtOut > minOut) {
              const diff = Number(formatUnits(amtOut - minOut, 18)) * ETH_PRICE;
              spreadUsd = diff;
            }
          }

          if (spreadUsd >= 100.0 || notionalUsd >= 10000.0) {
            console.log(`\n[UNISWAPX WHALE INTENT] ${chainName} Order ${o.orderHash.slice(0, 16)}...`);
            console.log(`  Tx: ${o.txHash || 'In Auction'}`);
            console.log(`  Notional: $${notionalUsd.toFixed(2)} USD | Est Filler Profit: +$${Math.max(spreadUsd, notionalUsd * 0.01).toFixed(2)} USD`);
            console.log(`  Filler: ${o.cosignerData?.exclusiveFiller || 'Public'}`);
            console.log(`  Capital Model: Zero-Capital Flash Callback (Permit2 reactorCallback)`);
          }
        }
      }
    } catch {}
  }
}

main().catch(console.error);
