import { createPublicClient, http, formatUnits, formatEther, parseAbiItem, getAddress } from 'viem';
import { arbitrum, base } from 'viem/chains';

const ARB_RPC = 'https://arb1.arbitrum.io/rpc';
const BASE_RPC = 'https://mainnet.base.org';
const RH_RPC = 'https://rpc.mainnet.chain.robinhood.com/';

const arbClient = createPublicClient({ chain: arbitrum, transport: http(ARB_RPC) });
const baseClient = createPublicClient({ chain: base, transport: http(BASE_RPC) });
const rhClient = createPublicClient({ transport: http(RH_RPC) });

async function analyzeArbitrumFlashloans() {
  console.log('================================================================');
  console.log('1. ARBITRUM ONE: INVESTIGATING LATEST FLASH LOAN TRANSACTIONS');
  console.log('================================================================');

  const latestBlock = await arbClient.getBlockNumber();
  console.log(`Arbitrum Latest Block: #${latestBlock}`);

  const MORPHO_TOPIC = '0xc76f1b4fe4396ac07a9fa55a415d4ca430e72651d37d3401f3bed7cb13fc4f12';
  const BALANCER_TOPIC = '0x0d7d75e01ab95780d3cd1c8ec0dd6c2ce19e3a20427eec8bf53283b6fb8e95f0';
  const AAVE_TOPIC = '0xefefaba5e921573100900a3ad9cf29f222d995fb3b6045797eaea7521bd8d6f0';

  const logs = await arbClient.getLogs({
    fromBlock: latestBlock - 100n,
    toBlock: latestBlock,
    topics: [[MORPHO_TOPIC, BALANCER_TOPIC, AAVE_TOPIC]]
  });

  console.log(`Found ${logs.length} flash loan events in the last 100 blocks on Arbitrum One.`);

  // Find unique transaction hashes
  const uniqueTxs = Array.from(new Set(logs.map(l => l.transactionHash))).slice(-3);
  console.log(`Inspecting ${uniqueTxs.length} latest unique flash loan transactions:\n`);

  for (const txHash of uniqueTxs) {
    try {
      const receipt = await arbClient.getTransactionReceipt({ hash: txHash });
      const tx = await arbClient.getTransaction({ hash: txHash });
      const gasFeeEth = formatEther(receipt.gasUsed * receipt.effectiveGasPrice);
      const gasFeeUsd = (Number(gasFeeEth) * 2720).toFixed(4);

      console.log(`--- [ARBITRUM FLASH LOAN TX] ---`);
      console.log(`Hash: https://arbiscan.io/tx/${txHash}`);
      console.log(`Block: #${receipt.blockNumber} | Status: ${receipt.status.toUpperCase()}`);
      console.log(`Sender (Bot/EOA): ${tx.from}`);
      console.log(`Target Contract:  ${tx.to}`);
      console.log(`Gas Used: ${receipt.gasUsed.toString()} units ($${gasFeeUsd} USD)`);
      console.log(`Total Events Emitted: ${receipt.logs.length}`);

      // Count transfers
      const transferTopic = '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef';
      const transfers = receipt.logs.filter(l => l.topics[0] === transferTopic);
      console.log(`Token Transfers inside Tx: ${transfers.length}`);
      console.log('');
    } catch (e: any) {
      console.log(`Error inspecting ${txHash}:`, e.message);
    }
  }
}

async function analyzeBaseFlashloans() {
  console.log('================================================================');
  console.log('2. BASE MAINNET: INVESTIGATING LATEST FLASH LOAN TRANSACTIONS');
  console.log('================================================================');

  const latestBlock = await baseClient.getBlockNumber();
  console.log(`Base Latest Block: #${latestBlock}`);

  const AAVE_BASE_POOL = getAddress('0xA238Dd80C259a72e81d7e4664a9801593F98d1c5');
  const BALANCER_BASE_VAULT = getAddress('0xBA12222222228d8Ba5314F45464202048A4424cd');
  const MORPHO_BASE = getAddress('0xBBBBBbbBBb9cC5e90e3b3Ce599dE5083325700A0');

  // Search last 2000 blocks for Aave v3 on Base (Base produces blocks every 2s)
  const AAVE_FLASH_TOPIC = '0xefefaba5e921573100900a3ad9cf29f222d995fb3b6045797eaea7521bd8d6f0';
  const BAL_FLASH_TOPIC = '0x0d7d75e01ab95780d3cd1c8ec0dd6c2ce19e3a20427eec8bf53283b6fb8e95f0';
  const MORPHO_FLASH_TOPIC = '0xc76f1b4fe4396ac07a9fa55a415d4ca430e72651d37d3401f3bed7cb13fc4f12';

  let foundTx: string[] = [];

  try {
    const aaveLogs = await baseClient.getLogs({
      address: AAVE_BASE_POOL,
      fromBlock: latestBlock - 2000n,
      toBlock: latestBlock,
      topics: [AAVE_FLASH_TOPIC]
    });
    console.log(`Base Aave v3 FlashLoans found (last 2000 blocks): ${aaveLogs.length}`);
    for (const l of aaveLogs) foundTx.push(l.transactionHash);
  } catch (e: any) {
    console.log('Base Aave log search error:', e.message);
  }

  try {
    const balLogs = await baseClient.getLogs({
      address: BALANCER_BASE_VAULT,
      fromBlock: latestBlock - 2000n,
      toBlock: latestBlock,
      topics: [BAL_FLASH_TOPIC]
    });
    console.log(`Base Balancer FlashLoans found (last 2000 blocks): ${balLogs.length}`);
    for (const l of balLogs) foundTx.push(l.transactionHash);
  } catch (e: any) {
    console.log('Base Balancer log search error:', e.message);
  }

  try {
    const morphoLogs = await baseClient.getLogs({
      address: MORPHO_BASE,
      fromBlock: latestBlock - 2000n,
      toBlock: latestBlock,
      topics: [MORPHO_FLASH_TOPIC]
    });
    console.log(`Base Morpho FlashLoans found (last 2000 blocks): ${morphoLogs.length}`);
    for (const l of morphoLogs) foundTx.push(l.transactionHash);
  } catch (e: any) {
    console.log('Base Morpho log search error:', e.message);
  }

  const uniqueBaseTxs = Array.from(new Set(foundTx)).slice(-3);
  console.log(`\nInspecting ${uniqueBaseTxs.length} latest flash loan transactions on Base:`);

  for (const txHash of uniqueBaseTxs) {
    try {
      const receipt = await baseClient.getTransactionReceipt({ hash: txHash as `0x${string}` });
      const tx = await baseClient.getTransaction({ hash: txHash as `0x${string}` });
      const gasFeeEth = formatEther(receipt.gasUsed * receipt.effectiveGasPrice);
      const gasFeeUsd = (Number(gasFeeEth) * 2720).toFixed(4);

      console.log(`--- [BASE FLASH LOAN TX] ---`);
      console.log(`Hash: https://basescan.org/tx/${txHash}`);
      console.log(`Block: #${receipt.blockNumber} | Status: ${receipt.status.toUpperCase()}`);
      console.log(`Sender (Bot/EOA): ${tx.from}`);
      console.log(`Target Contract:  ${tx.to}`);
      console.log(`Gas Used: ${receipt.gasUsed.toString()} units ($${gasFeeUsd} USD)`);
      console.log(`Total Events Emitted: ${receipt.logs.length}`);

      const transferTopic = '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef';
      const transfers = receipt.logs.filter(l => l.topics[0] === transferTopic);
      console.log(`Token Transfers inside Tx: ${transfers.length}\n`);
    } catch (e: any) {
      console.log(`Error inspecting Base ${txHash}:`, e.message);
    }
  }
}

async function analyzeRobinhoodFlashloans() {
  console.log('================================================================');
  console.log('3. ROBINHOOD CHAIN: INVESTIGATING FLASH LOANS & DEFI ECOSYSTEM');
  console.log('================================================================');

  const latestBlock = await rhClient.getBlockNumber();
  console.log(`Robinhood Chain Latest Block: #${latestBlock}`);

  // Query block details and contract interactions
  let contractCalls = 0;
  let activeContracts = new Set<string>();

  for (let i = 0n; i < 20n; i++) {
    const b = await rhClient.getBlock({ blockNumber: latestBlock - i, includeTransactions: true });
    for (const tx of b.transactions) {
      if (tx.to && tx.to !== '0x00000000000000000000000000000000000a4b05') {
        contractCalls++;
        activeContracts.add(tx.to.toLowerCase());
      }
    }
  }

  console.log(`Scanned last 20 blocks on Robinhood Chain:`);
  console.log(`- Contract Interaction Transactions: ${contractCalls}`);
  console.log(`- Unique Target Contracts Active: ${activeContracts.size}`);
  console.log(`Active Contracts Sample:`, Array.from(activeContracts).slice(0, 5));
}

async function main() {
  await analyzeArbitrumFlashloans();
  await analyzeBaseFlashloans();
  await analyzeRobinhoodFlashloans();
}

main().catch(console.error);
