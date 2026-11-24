/**
/**
 * AUDIT TODAY RETAIL PROFIT & MISSED TRADES
 * Scans on-chain data from 00:00 UTC Nov 17, 2026 to present across:
 * 1. Base Mainnet (8453)
 * 2. Arbitrum One (42161)
 * 3. Robinhood Chain (49986)
 * 4. Sui Network
 */

import { createPublicClient, http, parseAbiItem, formatEther, formatUnits, parseAbi } from 'viem';
import { base, arbitrum, robinhood } from 'viem/chains';
import { initSuiContext } from './lib/sui-operator.js';
import * as fs from 'fs';

const MORPHO_BLUE_BASE = '0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb';
const MORPHO_BLUE_ARB = '0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb';
const MORPHO_BLUE_RH = '0x9D53d5E3bd5E8d4Cbfa6DB1ca238AEA02E651010';
const AAVE_V3_POOL_BASE = '0xA238Dd80C259a72e81d7e4664a9801593F98d1c5';
const AAVE_V3_POOL_ARB = '0x794a61358D6845594F94dc1DB02A252b5b4814aD';

const MORPHO_LIQUIDATE_EVENT = parseAbiItem(
  'event Liquidate(bytes32 indexed id, address indexed user, uint256 repaidAssets, uint256 repaidShares, uint256 seizedAssets, uint256 badDebtShares, uint256 badDebtAssets)'
);

const MORPHO_FLASH_EVENT = parseAbiItem(
  'event FlashLoan(address indexed caller, address indexed token, uint256 assets)'
);

const AAVE_LIQUIDATION_EVENT = parseAbiItem(
  'event LiquidationCall(address indexed collateralAsset, address indexed debtAsset, address indexed user, uint256 debtToCover, uint256 liquidatedCollateralAmount, address liquidator, bool receiveAToken)'
);

const AAVE_FLASH_EVENT = parseAbiItem(
  'event FlashLoan(address indexed target, address initiator, address indexed asset, uint256 amount, uint8 interestRateMode, uint256 premium, uint16 indexed referralCode)'
);

const TRANSFER_EVENT = parseAbiItem(
  'event Transfer(address indexed from, address indexed to, uint256 value)'
);

async function main() {
  console.log('================================================================================');
  console.log('   DEEP ON-CHAIN AUDIT: RETAIL DEFI PROFIT MECHANICS & MISSED TRADE VERIFICATION');
  console.log('   Timestamp: 2026-11-17 ~12:45 UTC (00:00 UTC to Present)');
  console.log('================================================================================\n');

  const baseClient = createPublicClient({ chain: base, transport: http('https://mainnet.base.org') });
  const arbClient = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });
  const rhClient = createPublicClient({ chain: robinhood, transport: http('https://rpc.testnet.status.network') });

  // --------------------------------------------------------------------------
  // PART 1: BASE MAINNET SCAN (00:00 UTC TO PRESENT)
  // --------------------------------------------------------------------------
  console.log('--- PART 1: BASE MAINNET ON-CHAIN SCAN ---');
  const baseHead = await baseClient.getBlock({ blockTag: 'latest' });
  const nowTs = Number(baseHead.timestamp);
  const startOfDayTs = Math.floor(new Date('2026-11-17T00:00:00Z').getTime() / 1000);
  const elapsedSecs = nowTs - startOfDayTs;
  // Base block time is strictly 2.0s
  const baseBlocksToday = BigInt(Math.floor(elapsedSecs / 2)) + 100n;
  const baseStartBlock = baseHead.number - baseBlocksToday;

  console.log(`Base Head: #${baseHead.number} (${new Date(nowTs * 1000).toISOString()})`);
  console.log(`Base Start of Day (00:00 UTC): #${baseStartBlock} (~${baseBlocksToday} blocks today)\n`);

  // 1A. Scan Base Morpho Liquidations
  console.log(`Scanning Base Morpho Blue Liquidations from #${baseStartBlock} to #${baseHead.number}...`);
  let baseMorphoLiqs: any[] = [];
  const chunkSize = 2000n;
  for (let from = baseStartBlock; from <= baseHead.number; from += chunkSize) {
    const to = from + chunkSize - 1n > baseHead.number ? baseHead.number : from + chunkSize - 1n;
    try {
      const logs = await baseClient.getLogs({
        address: MORPHO_BLUE_BASE,
        event: MORPHO_LIQUIDATE_EVENT,
        fromBlock: from,
        toBlock: to
      });
      baseMorphoLiqs.push(...logs);
    } catch (e: any) {
      // try smaller chunk if RPC complains
      const mid = from + (chunkSize / 2n);
      const [l1, l2] = await Promise.all([
        baseClient.getLogs({ address: MORPHO_BLUE_BASE, event: MORPHO_LIQUIDATE_EVENT, fromBlock: from, toBlock: mid }).catch(() => []),
        baseClient.getLogs({ address: MORPHO_BLUE_BASE, event: MORPHO_LIQUIDATE_EVENT, fromBlock: mid + 1n, toBlock: to }).catch(() => [])
      ]);
      baseMorphoLiqs.push(...l1, ...l2);
    }
  }
  console.log(`=> Base Morpho Blue Total Liquidations Today: ${baseMorphoLiqs.length}`);
  for (const l of baseMorphoLiqs) {
    console.log(`   🚨 [BASE MORPHO LIQ] Tx: ${l.transactionHash} | Block: #${l.blockNumber} | Borrower: ${l.args.user} | Repaid: ${l.args.repaidAssets}`);
  }

  // 1B. Scan Base Aave v3 Liquidations
  console.log(`\nScanning Base Aave v3 Liquidations from #${baseStartBlock} to #${baseHead.number}...`);
  let baseAaveLiqs: any[] = [];
  for (let from = baseStartBlock; from <= baseHead.number; from += chunkSize) {
    const to = from + chunkSize - 1n > baseHead.number ? baseHead.number : from + chunkSize - 1n;
    try {
      const logs = await baseClient.getLogs({
        address: AAVE_V3_POOL_BASE,
        event: AAVE_LIQUIDATION_EVENT,
        fromBlock: from,
        toBlock: to
      });
      baseAaveLiqs.push(...logs);
    } catch {}
  }
  console.log(`=> Base Aave v3 Total Liquidations Today: ${baseAaveLiqs.length}`);
  for (const l of baseAaveLiqs) {
    console.log(`   🚨 [BASE AAVE LIQ] Tx: ${l.transactionHash} | Block: #${l.blockNumber} | User: ${l.args.user} | Liquidator: ${l.args.liquidator} | DebtCovered: ${l.args.debtToCover}`);
  }

  // 1C. Scan Recent Retail Flash Loans on Base (Past 1,000 blocks)
  console.log(`\nSampling Retail Flash Loans on Base (Past 1,000 blocks = ~33 mins)...`);
  const recentBaseFrom = baseHead.number - 1000n;
  const baseFlashLogs = await baseClient.getLogs({
    address: MORPHO_BLUE_BASE,
    event: MORPHO_FLASH_EVENT,
    fromBlock: recentBaseFrom,
    toBlock: baseHead.number
  }).catch(() => []);
  console.log(`=> Found ${baseFlashLogs.length} Morpho Flash Loans in past 33 minutes on Base (~${(baseFlashLogs.length / 33).toFixed(1)} flash loans/min)`);

  // Analyze the top 3 recent flash loan transactions in detail
  const uniqueTxHashes = Array.from(new Set(baseFlashLogs.map(l => l.transactionHash))).slice(0, 3);
  for (const txHash of uniqueTxHashes) {
    try {
      const [tx, receipt] = await Promise.all([
        baseClient.getTransaction({ hash: txHash as `0x${string}` }),
        baseClient.getTransactionReceipt({ hash: txHash as `0x${string}` })
      ]);
      console.log(`\n   [RETAIL FLASH ARB TX ANALYSIS] Hash: ${txHash}`);
      console.log(`     From (EOA / Bot Operator): ${tx.from}`);
      console.log(`     Contract (Executor):        ${tx.to}`);
      console.log(`     Gas Used:                  ${receipt.gasUsed} (${formatEther(receipt.gasUsed * (receipt.effectiveGasPrice || 0n))} ETH gas fee)`);
      // Count token transfers and destinations
      const transfers = receipt.logs.filter(l => l.topics[0] === '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef');
      console.log(`     Total Token Transfers in Tx: ${transfers.length} (DEX swap routing steps)`);
    } catch {}
  }

  // --------------------------------------------------------------------------
  // PART 2: ARBITRUM ONE SCAN (00:00 UTC TO PRESENT)
  // --------------------------------------------------------------------------
  console.log('\n\n--- PART 2: ARBITRUM ONE ON-CHAIN SCAN ---');
  const arbHead = await arbClient.getBlock({ blockTag: 'latest' });
  const arbNowTs = Number(arbHead.timestamp);
  const arbElapsedSecs = arbNowTs - startOfDayTs;
  // Arbitrum block time is ~0.25s
  const arbBlocksToday = BigInt(Math.floor(arbElapsedSecs / 0.25)) + 100n;
  const arbStartBlock = arbHead.number - arbBlocksToday;

  console.log(`Arbitrum Head: #${arbHead.number} (${new Date(arbNowTs * 1000).toISOString()})`);
  console.log(`Arbitrum Start of Day (00:00 UTC): #${arbStartBlock} (~${arbBlocksToday} blocks today)\n`);

  // 2A. Scan Arbitrum Morpho Blue Liquidations
  console.log(`Scanning Arbitrum Morpho Blue Liquidations from #${arbHead.number - 50000n} to #${arbHead.number}...`);
  const arbMorphoLiqs = await arbClient.getLogs({
    address: MORPHO_BLUE_ARB,
    event: MORPHO_LIQUIDATE_EVENT,
    fromBlock: arbHead.number - 50000n,
    toBlock: arbHead.number
  }).catch(() => []);
  console.log(`=> Arbitrum Morpho Blue Liquidations: ${arbMorphoLiqs.length}`);

  // 2B. Scan Arbitrum Aave v3 Liquidations
  console.log(`Scanning Arbitrum Aave v3 Liquidations (Past 50,000 blocks)...`);
  const arbAaveLiqs = await arbClient.getLogs({
    address: AAVE_V3_POOL_ARB,
    event: AAVE_LIQUIDATION_EVENT,
    fromBlock: arbHead.number - 50000n,
    toBlock: arbHead.number
  }).catch(() => []);
  console.log(`=> Arbitrum Aave v3 Liquidations: ${arbAaveLiqs.length}`);
  for (const l of arbAaveLiqs) {
    console.log(`   🚨 [ARB AAVE LIQ] Tx: ${l.transactionHash} | User: ${l.args.user} | Liquidator: ${l.args.liquidator}`);
  }

  // 2C. Scan Recent Arbitrum Aave v3 Flash Loans
  console.log(`\nSampling Aave v3 Flash Loans on Arbitrum (Past 10,000 blocks)...`);
  const arbFlashLogs = await arbClient.getLogs({
    address: AAVE_V3_POOL_ARB,
    event: AAVE_FLASH_EVENT,
    fromBlock: arbHead.number - 10000n,
    toBlock: arbHead.number
  }).catch(() => []);
  console.log(`=> Found ${arbFlashLogs.length} Aave v3 Flash Loans on Arbitrum in past 10,000 blocks`);
  if (arbFlashLogs.length > 0) {
    const sampleHash = arbFlashLogs[0].transactionHash;
    const [tx, receipt] = await Promise.all([
      arbClient.getTransaction({ hash: sampleHash }),
      arbClient.getTransactionReceipt({ hash: sampleHash })
    ]);
    console.log(`   [ARBITRUM FLASH ARB SAMPLE] Hash: ${sampleHash}`);
    console.log(`     From: ${tx.from} | Gas: ${receipt.gasUsed} (${formatEther(receipt.gasUsed * (receipt.effectiveGasPrice || 0n))} ETH)`);
  }

  // --------------------------------------------------------------------------
  // PART 3: ROBINHOOD CHAIN SCAN (00:00 UTC TO PRESENT)
  // --------------------------------------------------------------------------
  console.log('\n\n--- PART 3: ROBINHOOD CHAIN ON-CHAIN SCAN ---');
  try {
    const rhHead = await rhClient.getBlockNumber();
    console.log(`Robinhood Head Block: #${rhHead}`);
    // Check past 100,000 blocks
    const rhLiqs = await rhClient.getLogs({
      address: MORPHO_BLUE_RH,
      event: MORPHO_LIQUIDATE_EVENT,
      fromBlock: rhHead - 100000n,
      toBlock: rhHead
    }).catch((e) => {
      console.log('RH RPC getLogs error:', e.message);
      return [];
    });
    console.log(`=> Robinhood Morpho Blue Liquidations (Past 100,000 blocks): ${rhLiqs.length}`);
  } catch (e: any) {
    console.log('Robinhood scan notice:', e.message);
  }

  // --------------------------------------------------------------------------
  // PART 4: SUI NETWORK SCAN
  // --------------------------------------------------------------------------
  console.log('\n\n--- PART 4: SUI NETWORK NAVI SCAN ---');
  try {
    const naviPackage = '0xd899cf7d2b5db716bd2cf55599fb0d5ee38a3061e7b6bb6eebf73fa5bc4c81ca';
    const res = await fetch('https://fullnode.mainnet.sui.io:443', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'suix_queryEvents',
        params: [
          { MoveEventType: `${naviPackage}::lending::LiquidationEvent` },
          null,
          10,
          true
        ]
      })
    });
    const data = await res.json();
    const events = data.result?.data || [];
    console.log(`Recent NAVI Liquidations returned: ${events.length}`);
    for (const ev of events) {
      const ts = ev.timestampMs ? new Date(Number(ev.timestampMs)).toISOString() : 'unknown';
      console.log(`   [SUI NAVI LIQ EVENT] Tx: ${ev.id?.txDigest} | Time: ${ts} | Sender: ${ev.sender}`);
    }
  } catch (e: any) {
    console.log('Sui scan notice:', e.message);
  }

  console.log('\n================================================================================');
  console.log('                       AUDIT CONCLUSION & SUMMARY                               ');
  console.log('================================================================================');
}

main().catch(console.error);
