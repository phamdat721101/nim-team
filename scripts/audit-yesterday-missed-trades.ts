import { createPublicClient, http, parseAbiItem, formatUnits, formatEther, type Address } from 'viem';
import { base, arbitrum } from 'viem/chains';
import { initRobinhoodOperatorContext, initBaseOperatorContext } from './lib/live-config.js';
import * as fs from 'fs';

// Constants
const MORPHO_BLUE_BASE = '0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb' as const;
const MORPHO_BLUE_ARB = '0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb' as const;
const MORPHO_BLUE_RH = '0x83e87498c4b18c76ca4dd21f662580ecad28357f' as const;

const AAVE_V3_BASE = '0xA238Dd80C259a72e81d7e4664a9801593F98d1c5' as const;
const AAVE_V3_ARB = '0x794a61358D6845594F94dc1DB02A252b5b4814aD' as const;

const ACROSS_SPOKE_BASE = '0x09aea4b2242abC3bD2F215320364998570624266' as const;
const ACROSS_SPOKE_ARB = '0xe35e9842fceaCA96570B734083f4a58e8F7C5f2A' as const;

const MORPHO_LIQUIDATE_EVENT = parseAbiItem(
  'event Liquidate(bytes32 indexed id, address indexed user, uint256 repaidAssets, uint256 repaidShares, uint256 seizedAssets, uint256 badDebtShares, uint256 badDebtAssets)'
);

const AAVE_LIQUIDATION_EVENT = parseAbiItem(
  'event LiquidationCall(address indexed collateralAsset, address indexed debtAsset, address indexed user, uint256 debtToCover, uint256 liquidatedCollateralAmount, address liquidator, bool receiveAToken)'
);

const ACROSS_FILLED_EVENT = parseAbiItem(
  'event FilledV3Relay(address inputToken, address outputToken, uint256 inputAmount, uint256 outputAmount, uint256 repaymentChainId, uint256 indexed originChainId, uint32 indexed depositId, uint32 fillDeadline, uint32 exclusivityDeadline, bytes32 exclusiveRelayer, address indexed relayer, (address recipient, address messageSender, bytes message) relayExecutionInfo)'
);

async function runAudit() {
  console.log(`================================================================================`);
  console.log(`   DEEP FORENSIC AUDIT: DID THE SYSTEM MISS ANY TRADES YESTERDAY? (NOV 18)      `);
  console.log(`================================================================================\n`);

  const baseCtx = await initBaseOperatorContext();
  const arbClient = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });
  const rhCtx = await initRobinhoodOperatorContext();

  const [bHead, aHead, rHead] = await Promise.all([
    baseCtx.publicClient.getBlockNumber(),
    arbClient.getBlockNumber(),
    rhCtx.publicClient.getBlockNumber()
  ]);

  // ~24-28 hours ago
  const bFrom = bHead - 45000n; // ~25 hours on Base
  const aFrom = aHead - 360000n; // ~25 hours on Arb
  const rFrom = rHead - 220000n; // ~24.4 hours on Robinhood

  console.log(`[SCAN RANGES]`);
  console.log(`  - Base:      #${bFrom} to #${bHead} (~${Number(bHead - bFrom)} blocks)`);
  console.log(`  - Arbitrum:  #${aFrom} to #${aHead} (~${Number(aHead - aFrom)} blocks)`);
  console.log(`  - Robinhood: #${rFrom} to #${rHead} (~${Number(rHead - rFrom)} blocks)\n`);

  // Load Borrower Registry to cross-reference
  const regPath = 'logs/borrower-registry.json';
  let registry: any[] = [];
  if (fs.existsSync(regPath)) {
    registry = JSON.parse(fs.readFileSync(regPath, 'utf8'));
  }
  const regUsers = new Set(registry.map(r => r.userAddress?.toLowerCase()));
  console.log(`Loaded registry with ${registry.length} borrowers (${regUsers.size} unique addresses).\n`);

  // 1. BASE MORPHO BLUE LIQUIDATIONS
  console.log(`--- [1/6] Scanning Base Morpho Blue Liquidations ---`);
  let baseMorphoLiqs: any[] = [];
  try {
    // Scan in chunks of 2000 blocks to avoid 429
    for (let f = bFrom; f < bHead; f += 2500n) {
      const t = f + 2500n > bHead ? bHead : f + 2500n;
      const logs = await baseCtx.publicClient.getLogs({
        address: MORPHO_BLUE_BASE,
        event: MORPHO_LIQUIDATE_EVENT,
        fromBlock: f,
        toBlock: t
      });
      baseMorphoLiqs.push(...logs);
      await new Promise(r => setTimeout(r, 100));
    }
  } catch (err: any) {
    console.error('Error querying Base Morpho:', err.message);
  }
  console.log(`Found ${baseMorphoLiqs.length} Morpho liquidations on Base.`);

  // 2. BASE AAVE V3 LIQUIDATIONS
  console.log(`--- [2/6] Scanning Base Aave v3 Liquidations ---`);
  let baseAaveLiqs: any[] = [];
  try {
    for (let f = bFrom; f < bHead; f += 2500n) {
      const t = f + 2500n > bHead ? bHead : f + 2500n;
      const logs = await baseCtx.publicClient.getLogs({
        address: AAVE_V3_BASE,
        event: AAVE_LIQUIDATION_EVENT,
        fromBlock: f,
        toBlock: t
      });
      baseAaveLiqs.push(...logs);
      await new Promise(r => setTimeout(r, 100));
    }
  } catch (err: any) {
    console.error('Error querying Base Aave:', err.message);
  }
  console.log(`Found ${baseAaveLiqs.length} Aave liquidations on Base.`);

  // 3. ARBITRUM MORPHO BLUE LIQUIDATIONS
  console.log(`--- [3/6] Scanning Arbitrum Morpho Blue Liquidations ---`);
  let arbMorphoLiqs: any[] = [];
  try {
    for (let f = aFrom; f < aHead; f += 50000n) {
      const t = f + 50000n > aHead ? aHead : f + 50000n;
      const logs = await arbClient.getLogs({
        address: MORPHO_BLUE_ARB,
        event: MORPHO_LIQUIDATE_EVENT,
        fromBlock: f,
        toBlock: t
      });
      arbMorphoLiqs.push(...logs);
    }
  } catch (err: any) {
    console.error('Error querying Arb Morpho:', err.message);
  }
  console.log(`Found ${arbMorphoLiqs.length} Morpho liquidations on Arbitrum.`);

  // 4. ARBITRUM AAVE V3 LIQUIDATIONS
  console.log(`--- [4/6] Scanning Arbitrum Aave v3 Liquidations ---`);
  let arbAaveLiqs: any[] = [];
  try {
    for (let f = aFrom; f < aHead; f += 50000n) {
      const t = f + 50000n > aHead ? aHead : f + 50000n;
      const logs = await arbClient.getLogs({
        address: AAVE_V3_ARB,
        event: AAVE_LIQUIDATION_EVENT,
        fromBlock: f,
        toBlock: t
      });
      arbAaveLiqs.push(...logs);
    }
  } catch (err: any) {
    console.error('Error querying Arb Aave:', err.message);
  }
  console.log(`Found ${arbAaveLiqs.length} Aave liquidations on Arbitrum.`);

  // 5. ROBINHOOD MORPHO BLUE LIQUIDATIONS
  console.log(`--- [5/6] Scanning Robinhood Morpho Blue Liquidations ---`);
  let rhMorphoLiqs: any[] = [];
  try {
    for (let f = rFrom; f < rHead; f += 50000n) {
      const t = f + 50000n > rHead ? rHead : f + 50000n;
      const logs = await rhCtx.publicClient.getLogs({
        address: MORPHO_BLUE_RH,
        event: MORPHO_LIQUIDATE_EVENT,
        fromBlock: f,
        toBlock: t
      });
      rhMorphoLiqs.push(...logs);
    }
  } catch (err: any) {
    console.error('Error querying Robinhood Morpho:', err.message);
  }
  console.log(`Found ${rhMorphoLiqs.length} Morpho liquidations on Robinhood.`);

  // 6. ACROSS V3 RELAY FILLS (Arbitrum & Base)
  console.log(`--- [6/6] Scanning Across v3 Relay Fills ---`);
  let acrossFills: any[] = [];
  try {
    const bAcross = await baseCtx.publicClient.getLogs({
      address: ACROSS_SPOKE_BASE,
      event: ACROSS_FILLED_EVENT,
      fromBlock: bHead - 2500n,
      toBlock: bHead
    });
    acrossFills.push(...bAcross.map(l => ({ ...l, chain: 'Base' })));
  } catch (e: any) {
    console.error('Error querying Base Across:', e.message);
  }
  console.log(`Found ${acrossFills.length} Across fills in recent Base blocks.\n`);

  // DETAILED FORENSIC AUDIT OF LIQUIDATIONS
  console.log(`================================================================================`);
  console.log(`   DETAILED LIQUIDATION EVENT AUDIT                                             `);
  console.log(`================================================================================`);

  const allLiqs = [
    ...baseMorphoLiqs.map(l => ({ ...l, chain: 'Base', protocol: 'Morpho' })),
    ...baseAaveLiqs.map(l => ({ ...l, chain: 'Base', protocol: 'Aave' })),
    ...arbMorphoLiqs.map(l => ({ ...l, chain: 'Arb', protocol: 'Morpho' })),
    ...arbAaveLiqs.map(l => ({ ...l, chain: 'Arb', protocol: 'Aave' })),
    ...rhMorphoLiqs.map(l => ({ ...l, chain: 'Robinhood', protocol: 'Morpho' })),
  ];

  console.log(`TOTAL LIQUIDATIONS DETECTED ACROSS ALL PROTOCOLS YESTERDAY: ${allLiqs.length}`);

  for (let i = 0; i < allLiqs.length; i++) {
    const l = allLiqs[i];
    const user = l.args.user?.toLowerCase() || 'unknown';
    const inReg = regUsers.has(user);
    const tx = l.transactionHash;
    const block = l.blockNumber;

    console.log(`\n[#${i + 1}] Chain: ${l.chain} | Protocol: ${l.protocol} | Block: #${block}`);
    console.log(`  - Borrower: ${user} (In Registry: ${inReg ? '✅ YES' : '❌ NO'})`);
    console.log(`  - Tx Hash:  ${tx}`);
    if (l.protocol === 'Morpho') {
      console.log(`  - Repaid Assets: ${l.args.repaidAssets} | Seized: ${l.args.seizedAssets}`);
    } else {
      console.log(`  - Debt to Cover: ${l.args.debtToCover} | Collateral: ${l.args.liquidatedCollateralAmount}`);
    }
  }

  // Save report to disk
  fs.writeFileSync('logs/yesterday-audit-report.json', JSON.stringify({
    timestamp: new Date().toISOString(),
    totalLiquidations: allLiqs.length,
    baseMorphoCount: baseMorphoLiqs.length,
    baseAaveCount: baseAaveLiqs.length,
    arbMorphoCount: arbMorphoLiqs.length,
    arbAaveCount: arbAaveLiqs.length,
    rhMorphoCount: rhMorphoLiqs.length,
    events: allLiqs.map(l => ({
      chain: l.chain,
      protocol: l.protocol,
      blockNumber: l.blockNumber?.toString(),
      txHash: l.transactionHash,
      user: l.args.user,
      inRegistry: regUsers.has(l.args.user?.toLowerCase() || '')
    }))
  }, null, 2));

  console.log(`\n✅ Audit complete. Saved full forensic report to scripts/logs/yesterday-audit-report.json`);
}

runAudit().catch(err => {
  console.error('[AUDIT FAILED]', err);
  process.exit(1);
});
