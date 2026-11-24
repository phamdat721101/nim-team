import { createPublicClient, http, parseAbiItem, decodeEventLog } from 'viem';
import { ROBINHOOD_CONFIG } from './lib/robinhood-scanner.js';
import { initRobinhoodOperatorContext } from './lib/live-config.js';

const MORPHO_ABI = [
  parseAbiItem('event Borrow(bytes32 indexed id, address caller, address indexed onBehalf, address indexed receiver, uint256 assets, uint256 shares)'),
  parseAbiItem('event SupplyCollateral(bytes32 indexed id, address caller, address indexed onBehalf, uint256 assets)'),
  parseAbiItem('event Repay(bytes32 indexed id, address caller, address indexed onBehalf, uint256 assets, uint256 shares)'),
  parseAbiItem('event WithdrawCollateral(bytes32 indexed id, address caller, address indexed onBehalf, address indexed receiver, uint256 assets)'),
  parseAbiItem('event Liquidate(bytes32 indexed id, address caller, address indexed borrower, uint256 repaidAssets, uint256 repaidShares, uint256 seizedAssets, uint256 badDebtAssets, uint256 badDebtShares)')
];

async function main() {
  const rhCtx = await initRobinhoodOperatorContext();
  const client = rhCtx.publicClient;

  const fromBlock = 111769580n;
  const toBlock = 111769600n;

  console.log(`Inspecting exact logs between ${fromBlock} and ${toBlock}...`);
  const logs = await client.getLogs({
    address: ROBINHOOD_CONFIG.morphoBlue,
    fromBlock,
    toBlock
  });

  console.log(`Found ${logs.length} logs:`);
  for (const l of logs) {
    console.log(`Log block #${l.blockNumber}:`);
    console.log(`  txHash: ${l.transactionHash}`);
    console.log(`  topics:`, l.topics);
    const tx = await client.getTransaction({ hash: l.transactionHash });
    console.log(`  tx selector: ${tx.input.slice(0, 10)} | sender: ${tx.from}`);
  }
}

main().catch(console.error);
