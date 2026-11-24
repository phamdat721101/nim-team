import { createPublicClient, http, parseAbiItem, formatEther } from 'viem';
import { arbitrum } from 'viem/chains';

const client = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });

const BALANCER_VAULT_ARB = '0xBA12222222228d8Ba53595b4371ac0583fdd323e';
const AAVE_V3_ARB = '0x794a61358D6845594F94dc1DB02A252b5b4814aD';

const BALANCER_FLASH_EVENT = parseAbiItem(
  'event FlashLoan(address indexed recipient, address indexed token, uint256 amount, uint256 feeAmount)'
);

const AAVE_FLASH_EVENT = parseAbiItem(
  'event FlashLoan(address indexed target, address initiator, address indexed asset, uint256 amount, uint8 interestRateMode, uint256 premium, uint16 indexed referralCode)'
);

async function inspectArbToday() {
  const latestBlock = await client.getBlockNumber();
  console.log(`[ARBITRUM ON-CHAIN AUDIT] Latest Block: #${latestBlock}`);

  // Query past 10,000 blocks on Arbitrum (~40 minutes, 0.25s blocks)
  const windowSize = 5000n;
  try {
    const balLogs = await client.getLogs({
      address: BALANCER_VAULT_ARB,
      event: BALANCER_FLASH_EVENT,
      fromBlock: latestBlock - windowSize,
      toBlock: latestBlock
    });
    console.log(`\n=== BALANCER FLASH LOANS ON ARBITRUM (Past ~20 mins): ${balLogs.length} events ===`);
    for (const l of balLogs.slice(-5)) {
      console.log(`  Tx: ${l.transactionHash} | Recipient: ${l.args.recipient} | Token: ${l.args.token} | Amount: ${l.args.amount}`);
    }
  } catch (e: any) {
    console.log('Balancer Arb error:', e.message);
  }

  try {
    const aaveLogs = await client.getLogs({
      address: AAVE_V3_ARB,
      event: AAVE_FLASH_EVENT,
      fromBlock: latestBlock - windowSize,
      toBlock: latestBlock
    });
    console.log(`\n=== AAVE V3 FLASH LOANS ON ARBITRUM (Past ~20 mins): ${aaveLogs.length} events ===`);
    for (const l of aaveLogs.slice(-5)) {
      console.log(`  Tx: ${l.transactionHash} | Target: ${l.args.target} | Asset: ${l.args.asset} | Amount: ${l.args.amount}`);
    }
  } catch (e: any) {
    console.log('Aave Arb error:', e.message);
  }
}

inspectArbToday().catch(console.error);
