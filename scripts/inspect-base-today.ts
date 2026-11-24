import { createPublicClient, http, parseAbiItem, formatEther, formatUnits } from 'viem';
import { base, arbitrum } from 'viem/chains';

const MORPHO_BLUE = '0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb';
const BALANCER_VAULT = '0xBA12222222228d8Ba53595b4371ac0583fdd323e';
const AAVE_V3_POOL_BASE = '0xA238Dd80C259a72e81d7e4664a9801593F98d1c5';

const MORPHO_FLASH_EVENT = parseAbiItem(
  'event FlashLoan(address indexed caller, address indexed token, uint256 assets)'
);

const BALANCER_FLASH_EVENT = parseAbiItem(
  'event FlashLoan(address indexed recipient, address indexed token, uint256 amount, uint256 feeAmount)'
);

const AAVE_FLASH_EVENT = parseAbiItem(
  'event FlashLoan(address indexed target, address initiator, address indexed asset, uint256 amount, uint8 interestRateMode, uint256 premium, uint16 indexed referralCode)'
);

const MORPHO_LIQUIDATE_EVENT = parseAbiItem(
  'event Liquidate(bytes32 indexed id, address indexed user, uint256 repaidAssets, uint256 repaidShares, uint256 seizedAssets, uint256 badDebtShares, uint256 badDebtAssets)'
);

async function inspectBaseToday() {
  const rpcs = [
    'https://base.llamarpc.com',
    'https://base-rpc.publicnode.com',
    'https://mainnet.base.org'
  ];
  let client = createPublicClient({ chain: base, transport: http(rpcs[0]) });
  let latestBlock = 0n;
  try {
    latestBlock = await client.getBlockNumber();
  } catch {
    client = createPublicClient({ chain: base, transport: http(rpcs[1]) });
    latestBlock = await client.getBlockNumber();
  }
  
  console.log(`[BASE ON-CHAIN AUDIT] Latest Block: #${latestBlock}`);

  // Query in 1,000 block windows to respect RPC limits
  const windowSize = 1000n;
  const numWindows = 5; // past 5,000 blocks (~2.77 hours)

  console.log(`\n=== 1. SCANNING MORPHO BLUE LIQUIDATIONS (Past 5,000 Blocks) ===`);
  let totalLiqs = 0;
  for (let i = 0; i < numWindows; i++) {
    const to = latestBlock - BigInt(i) * windowSize;
    const from = to - windowSize + 1n;
    try {
      const logs = await client.getLogs({
        address: MORPHO_BLUE,
        event: MORPHO_LIQUIDATE_EVENT,
        fromBlock: from,
        toBlock: to
      });
      totalLiqs += logs.length;
      for (const l of logs) {
        console.log(`  [LIQ] Tx: ${l.transactionHash} | Block: #${l.blockNumber} | Borrower: ${l.args.user} | Repaid: ${l.args.repaidAssets} | Seized: ${l.args.seizedAssets}`);
      }
    } catch (e: any) {
      console.log(`  Window ${from}-${to} error: ${e.shortMessage || e.message}`);
    }
  }
  console.log(`Total Morpho Liquidations Found: ${totalLiqs}`);

  console.log(`\n=== 2. SCANNING BALANCER FLASH LOANS (Past 3,000 Blocks) ===`);
  let totalBal = 0;
  for (let i = 0; i < 3; i++) {
    const to = latestBlock - BigInt(i) * windowSize;
    const from = to - windowSize + 1n;
    try {
      const logs = await client.getLogs({
        address: BALANCER_VAULT,
        event: BALANCER_FLASH_EVENT,
        fromBlock: from,
        toBlock: to
      });
      totalBal += logs.length;
      for (const l of logs) {
        console.log(`  [BAL FLASH] Tx: ${l.transactionHash} | Recipient: ${l.args.recipient} | Token: ${l.args.token} | Amount: ${l.args.amount}`);
      }
    } catch (e: any) {
      console.log(`  Window ${from}-${to} error: ${e.shortMessage || e.message}`);
    }
  }
  console.log(`Total Balancer Flashloans Found: ${totalBal}`);

  console.log(`\n=== 3. SCANNING MORPHO BLUE FLASH LOANS (Past 3,000 Blocks) ===`);
  let totalMorpho = 0;
  for (let i = 0; i < 3; i++) {
    const to = latestBlock - BigInt(i) * windowSize;
    const from = to - windowSize + 1n;
    try {
      const logs = await client.getLogs({
        address: MORPHO_BLUE,
        event: MORPHO_FLASH_EVENT,
        fromBlock: from,
        toBlock: to
      });
      totalMorpho += logs.length;
      for (const l of logs) {
        console.log(`  [MORPHO FLASH] Tx: ${l.transactionHash} | Caller: ${l.args.caller} | Token: ${l.args.token} | Assets: ${l.args.assets}`);
      }
    } catch (e: any) {
      console.log(`  Window ${from}-${to} error: ${e.shortMessage || e.message}`);
    }
  }
  console.log(`Total Morpho Flashloans Found: ${totalMorpho}`);
}

inspectBaseToday().catch(console.error);
