import { initBaseOperatorContext, initOperatorContext } from './lib/live-config.js';
import { decodeAbiParameters, parseAbiParameters, formatUnits, parseAbi } from 'viem';
import { borrowerRegistry } from './lib/shadow-ledger.js';

async function diagnose() {
  console.log('=== FORENSIC DIAGNOSIS: WHY NO TRADES / FILLS EXECUTED YET ===\n');
  const baseCtx = await initBaseOperatorContext();
  const arbCtx = await initOperatorContext();

  // 1. Check Live Wallet Float Balances
  const usdcAbi = parseAbi(['function balanceOf(address) view returns (uint256)']);
  const [bBal, aBal] = await Promise.all([
    baseCtx.publicClient.readContract({
      address: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913',
      abi: usdcAbi,
      functionName: 'balanceOf',
      args: [baseCtx.account.address]
    }),
    arbCtx.publicClient.readContract({
      address: '0xaf88d065e77c8cC2239327C5EDb3A432268e5831',
      abi: usdcAbi,
      functionName: 'balanceOf',
      args: [arbCtx.account.address]
    })
  ]);

  console.log(`[CAPITAL FLOAT INVENTORY]`);
  console.log(`- Base USDC Balance:     ${formatUnits(bBal, 6)} USDC ($${formatUnits(bBal, 6)})`);
  console.log(`- Arbitrum USDC Balance: ${formatUnits(aBal, 6)} USDC ($${formatUnits(aBal, 6)})\n`);

  // 2. Query Recent Across v3 Deposits on Base & Arbitrum
  const [bHead, aHead] = await Promise.all([
    baseCtx.publicClient.getBlockNumber(),
    arbCtx.publicClient.getBlockNumber()
  ]);

  console.log(`[ACROSS V3 PENDING INTENTS INSPECTION]`);
  console.log(`- Scanning recent blocks: Base #${bHead - 50n}..#${bHead}, Arb #${aHead - 50n}..#${aHead}`);

  const [bLogs, aLogs] = await Promise.all([
    baseCtx.publicClient.getLogs({
      address: '0x09aea4b2242abc8bb4bb78d537a67a245a7bec64',
      topics: ['0xa123dc29aebf7d0c3322c8eeb5b999e859f39937950ed31056532713d0de396f'],
      fromBlock: bHead - 60n,
      toBlock: bHead
    }).catch(e => { console.log('Base getLogs error:', e.message); return []; }),
    arbCtx.publicClient.getLogs({
      address: '0xe35e9842fceaaca96570b734083f4a58e8f7c5f2',
      topics: ['0xa123dc29aebf7d0c3322c8eeb5b999e859f39937950ed31056532713d0de396f'],
      fromBlock: aHead - 60n,
      toBlock: aHead
    }).catch(e => { console.log('Arb getLogs error:', e.message); return []; })
  ]);

  console.log(`Found ${bLogs.length} recent deposits from Base, ${aLogs.length} from Arbitrum.`);

  const parseLog = (l: any, origin: string) => {
    try {
      const dest = Number(BigInt(l.topics[1]));
      const depId = Number(BigInt(l.topics[2]) & 0xFFFFFFFFn);
      const dec = decodeAbiParameters(
        parseAbiParameters('bytes32 inputToken, bytes32 outputToken, uint256 inputAmount, uint256 outputAmount, uint256 quoteTimestamp, uint256 fillDeadline, uint256 exclusivityDeadline, bytes32 recipient, bytes32 exclusiveRelayer, bytes message'),
        l.data
      );
      const outAmt = dec[3];
      const relayer = '0x' + dec[8].slice(-40).toLowerCase();
      const now = Math.floor(Date.now() / 1000);
      const exclDeadline = Number(dec[6]);
      const isExclActive = now < exclDeadline && relayer !== '0x0000000000000000000000000000000000000000';
      return {
        depId,
        origin,
        dest,
        outAmt: Number(formatUnits(outAmt, 6)),
        outAmtRaw: outAmt,
        relayer,
        isExclActive,
        exclRemainingSec: Math.max(0, exclDeadline - now)
      };
    } catch {
      return null;
    }
  };

  const parsedB = bLogs.map((l: any) => parseLog(l, 'Base')).filter(Boolean);
  const parsedA = aLogs.map((l: any) => parseLog(l, 'Arb')).filter(Boolean);
  const allParsed = [...parsedB, ...parsedA];

  console.log(`\nSample of recent across bridge intents:`);
  for (const p of allParsed.slice(-8)) {
    console.log(`- Deposit #${p?.depId} (${p?.origin} -> Chain ${p?.dest}): Output Amount = $${p?.outAmt.toFixed(2)} USDC | Exclusive to: ${p?.relayer.slice(0, 10)}... (Active: ${p?.isExclActive}, ${p?.exclRemainingSec}s left)`);
  }

  // 3. Compare Intent Sizes vs Balance
  const executableIntents = allParsed.filter(p => !p?.isExclActive);
  console.log(`\nAnalysis of executable public intents:`);
  console.log(`- Total intents inspected: ${allParsed.length}`);
  console.log(`- Intents currently locked by Across exclusive relayers: ${allParsed.filter(p => p?.isExclActive).length}`);
  console.log(`- Public/unlocked intents: ${executableIntents.length}`);

  let fillableCount = 0;
  for (const p of executableIntents) {
    if (p!.dest === 8453 && p!.outAmtRaw <= bBal) fillableCount++;
    if (p!.dest === 42161 && p!.outAmtRaw <= aBal) fillableCount++;
  }
  console.log(`- Public intents small enough for our float (Base <= $${formatUnits(bBal, 6)}, Arb <= $${formatUnits(aBal, 6)}): ${fillableCount}`);
  if (fillableCount === 0 && allParsed.length > 0) {
    const minSize = Math.min(...allParsed.map(p => p!.outAmt));
    console.log(`💡 REASON 1: All observed intents require between $${minSize.toFixed(2)} and $${Math.max(...allParsed.map(p => p!.outAmt)).toFixed(2)} USDC float capital. Our current float is $${formatUnits(bBal, 6)} on Base and $${formatUnits(aBal, 6)} on Arbitrum!`);
  }

  // 4. EVM Lending Market Liquidation Targets Analysis
  const borrowers = borrowerRegistry.getAll();
  console.log(`\n[LENDING LIQUIDATION TARGETS HEALTH]`);
  console.log(`- Total monitored EVM borrower positions: ${borrowers.length}`);

  // Query on-chain health of top 5 highest debt borrowers
  const topBorrowers = borrowers.sort((a, b) => (b.lastDebtUsd || 0) - (a.lastDebtUsd || 0)).slice(0, 10);
  console.log(`Top 10 largest debt positions in registry:`);
  for (const b of topBorrowers) {
    console.log(`- [${b.chainName.toUpperCase()} / ${b.protocol || 'morpho'}] ${b.userAddress.slice(0, 10)}... | Pair: ${b.collateralSymbol}/${b.loanSymbol} | Debt: $${(b.lastDebtUsd || 0).toLocaleString()} | Collateral: $${(b.lastCollateralUsd || 0).toLocaleString()} | HF: ${b.lastUpdatedHf?.toFixed(4) || 'N/A'} | Trigger Price: $${b.triggerPriceUsd?.toFixed(2) || 'N/A'}`);
  }

  // Count Health Factor bands
  let under1 = 0;
  let between1and105 = 0;
  let between105and120 = 0;
  let healthyAbove120 = 0;
  for (const b of borrowers) {
    const hf = b.lastUpdatedHf || 999;
    if (hf < 1.0) under1++;
    else if (hf < 1.05) between1and105++;
    else if (hf < 1.20) between105and120++;
    else healthyAbove120++;
  }
  console.log(`\nHealth Factor Distribution across all ${borrowers.length} borrowers:`);
  console.log(`- Insolvent (HF < 1.00) [LIQUIDATABLE NOW]: ${under1}`);
  console.log(`- High Risk (1.00 <= HF < 1.05) [CRITICAL WATCH]: ${between1and105}`);
  console.log(`- Medium Risk (1.05 <= HF < 1.20): ${between105and120}`);
  console.log(`- Safe / Healthy (HF >= 1.20): ${healthyAbove120}`);

  const insolvent = borrowers.filter(b => (b.lastUpdatedHf || 999) < 1.0);
  console.log(`\nDetailed breakdown of the ${insolvent.length} insolvent positions:`);
  let zeroColCount = 0;
  let hasColCount = 0;
  for (const b of insolvent) {
    if ((b.lastCollateralUsd || 0) <= 0.0001) {
      zeroColCount++;
    } else {
      hasColCount++;
      if (hasColCount <= 5) {
        console.log(`  * Insolvent WITH collateral: [${b.chainName.toUpperCase()}] ${b.userAddress.slice(0, 10)}... | Pair: ${b.collateralSymbol}/${b.loanSymbol} | Debt: $${b.lastDebtUsd?.toFixed(2)} | Collateral: $${b.lastCollateralUsd?.toFixed(2)} | HF: ${b.lastUpdatedHf}`);
      }
    }
  }
  console.log(`- Insolvent positions with ZERO collateral ($0.00 bad debt): ${zeroColCount}`);
  console.log(`- Insolvent positions with real collateral: ${hasColCount}`);
}

diagnose().catch(console.error);
