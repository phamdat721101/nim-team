import { createPublicClient, http, parseAbiItem, formatUnits, formatEther, getAddress } from 'viem';
import { base, arbitrum } from 'viem/chains';

const ROBINHOOD_RPC = 'https://rpc.mainnet.chain.robinhood.com';

const baseClient = createPublicClient({ chain: base, transport: http('https://mainnet.base.org') });
const arbClient = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });
const rhClient = createPublicClient({
  transport: http(ROBINHOOD_RPC)
});

// Event definitions
const ACROSS_FILL_EVENT = parseAbiItem(
  'event FilledRelay(bytes32 inputToken, bytes32 outputToken, uint256 inputAmount, uint256 outputAmount, uint256 repaymentChainId, uint256 indexed depositId, uint32 fillDeadline, uint32 exclusivityDeadline, bytes32 exclusiveRelayer, address indexed relayer, address indexed recipient, bytes message)'
);

const SYNTHETIX_ORDER_SETTLED = parseAbiItem(
  'event OrderSettled(uint128 indexed accountId, uint128 indexed marketId, uint256 settlementTime, uint256 price, uint256 commitmentTime, uint256 pnl, int256 accruedFunding, int256 priceImpactPercentage, uint256 totalFees, address indexed settlementKeeper)'
);

const PEAPODS_UNWRAP = parseAbiItem(
  'event PodUnwrapped(address indexed user, uint256 shares, uint256 assetsReceived)'
);

const COMET_ABSORB = parseAbiItem(
  'event AbsorbCollateral(address indexed absorber, address indexed borrower, address indexed asset, uint256 basePaidOut, uint256 collateralAbsorbed)'
);

const COMET_BUY_COLLATERAL = parseAbiItem(
  'event BuyCollateral(address indexed buyer, address indexed asset, uint256 baseAmount, uint256 collateralAmount)'
);

const V2_SYNC = parseAbiItem('event Sync(uint112 reserve0, uint112 reserve1)');
const V2_SKIM = parseAbiItem('event Skim(address indexed to)');

async function runAudit() {
  console.log('=== REAL-TIME MULTI-CHAIN AUDIT: 8 PROFIT CATEGORIES ===\n');

  // 1. Probe Robinhood Chain State
  try {
    const rhHead = await rhClient.getBlockNumber();
    const rhBlock = await rhClient.getBlock({ blockNumber: rhHead, includeTransactions: true });
    console.log(`[ROBINHOOD CHAIN 4663] Head: #${rhHead} | Txs in block: ${rhBlock.transactions.length}`);
    
    // Check recent blocks for any transaction activity
    let rhTxs: any[] = [];
    for (let i = 0n; i < 50n; i++) {
      const b = await rhClient.getBlock({ blockNumber: rhHead - i, includeTransactions: true });
      if (b.transactions.length > 0) {
        rhTxs.push(...b.transactions);
      }
    }
    console.log(`[ROBINHOOD CHAIN] Scanned last 50 blocks: found ${rhTxs.length} active transactions.`);
    if (rhTxs.length > 0) {
      for (const tx of rhTxs.slice(0, 5)) {
        console.log(`   RH Tx: ${tx.hash} | from: ${tx.from} | to: ${tx.to}`);
      }
    }
  } catch (err: any) {
    console.error('[ROBINHOOD CHAIN] Error probing RPC:', err.message);
  }

  // 2. Base Across Fills (Category 5: Intent Bridge Gas Harvesting)
  try {
    const baseHead = await baseClient.getBlockNumber();
    console.log(`\n[BASE 8453] Head: #${baseHead}`);
    const SPOKE_POOL_BASE = '0x09aea4b2242abC8bb4BB78D537A67a245A7bEC64';
    const logs = await baseClient.getLogs({
      address: SPOKE_POOL_BASE,
      event: ACROSS_FILL_EVENT,
      fromBlock: baseHead - 2000n,
      toBlock: baseHead
    });
    console.log(`[CATEGORY 5: ACROSS INTENT FILLS] Found ${logs.length} fills on Base in last 2000 blocks:`);
    for (const log of logs.slice(0, 3)) {
      console.log(`   Tx: ${log.transactionHash} | Relayer: ${log.args.relayer} | DepositId: ${log.args.depositId}`);
    }
  } catch (err: any) {
    console.error('[BASE ACROSS] Error:', err.message);
  }

  // 3. Arbitrum Synthetix / GMX / Keeper Order Settlements (Category 1)
  try {
    const arbHead = await arbClient.getBlockNumber();
    console.log(`\n[ARBITRUM 42161] Head: #${arbHead}`);
    // Check GMX Order Execution
    const GMX_ORDER_HANDLER = '0xa4111394c8b0a944fc6bfb774bcbe27271e5c8e2'; // OrderHandler
    const GMX_EXEC_EVENT = parseAbiItem(
      'event OrderExecuted(bytes32 key, address account)'
    );
    const gmxLogs = await arbClient.getLogs({
      address: '0xa4111394c8b0a944fc6bfb774bcbe27271e5c8e2',
      fromBlock: arbHead - 1000n,
      toBlock: arbHead
    });
    console.log(`[CATEGORY 1: GMX KEEPER SETTLEMENTS] Found ${gmxLogs.length} events in last 1000 blocks on Arbitrum.`);
    if (gmxLogs.length > 0) {
      console.log(`   Sample GMX Keeper Tx: ${gmxLogs[0].transactionHash}`);
    }
  } catch (err: any) {
    console.log('[ARBITRUM GMX] Note:', err.message);
  }

  // 4. Base Compound Comet BuyCollateral / Absorb (Category 3)
  try {
    const COMET_USDC_BASE = '0xb125E6687d4313864e53df431d5425969c15Eb2F';
    const baseHead = await baseClient.getBlockNumber();
    const cometLogs = await baseClient.getLogs({
      address: COMET_USDC_BASE,
      event: COMET_BUY_COLLATERAL,
      fromBlock: baseHead - 50000n,
      toBlock: baseHead
    });
    console.log(`\n[CATEGORY 3: COMET BUY COLLATERAL] Found ${cometLogs.length} purchases in last 50,000 blocks on Base.`);
    for (const l of cometLogs.slice(0, 2)) {
      console.log(`   Comet BuyCollateral Tx: ${l.transactionHash} | Buyer: ${l.args.buyer} | Base: ${l.args.baseAmount}`);
    }
  } catch (err: any) {
    console.log('[BASE COMET] Note:', err.message);
  }
}

runAudit().catch(console.error);
