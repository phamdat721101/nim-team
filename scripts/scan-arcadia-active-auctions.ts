import { createPublicClient, http, parseAbiItem, parseAbi } from 'viem';
import { base } from 'viem/chains';

const LIQUIDATOR_L2 = '0xA4B0b9fD1d91fA2De44F6ABFd59cC14bA1E1a7Af' as const;

const AUCTION_STARTED_EVENT = parseAbiItem(
  'event AuctionStarted(address indexed account, address indexed creditor, uint256 debt, uint256 startTime, uint256 cutoffTime)'
);

const LIQUIDATOR_ABI = parseAbi([
  'function auctionInformation(address account) view returns (uint128 startDebt, uint64 base, uint32 cutoffTime, uint32 startTime, address creditor, uint96 minimumMargin, uint16 startPriceMultiplier, uint16 minPriceMultiplier, bool inAuction)',
  'function getBidPrice(address account, uint256[] askedAssetAmounts) view returns (uint256 price, bool inAuction)'
]);

async function scanActiveAuctions() {
  console.log('================================================================================');
  console.log('   BASE MAINNET: ARCADIA V2 ACTIVE AUCTION DISCOVERY RADAR                      ');
  console.log('================================================================================\n');

  const client = createPublicClient({ chain: base, transport: http('https://mainnet.base.org') });
  const currentBlock = await client.getBlockNumber();
  console.log(`Current Base Block: #${currentBlock}`);

  // Scan in 2,000 block chunks (last 6,000 blocks ~ 3.3 hours)
  const chunkSize = 2000n;
  const numChunks = 3n;

  let totalEvents = 0;

  for (let i = 0n; i < numChunks; i++) {
    const to = currentBlock - (i * chunkSize);
    const from = to - chunkSize;
    console.log(`Scanning blocks #${from} to #${to}...`);

    try {
      const logs = await client.getLogs({
        address: LIQUIDATOR_L2,
        event: AUCTION_STARTED_EVENT,
        fromBlock: from,
        toBlock: to
      });

      console.log(`  Chunk ${i + 1}: Found ${logs.length} AuctionStarted events.`);
      totalEvents += logs.length;

      for (const log of logs) {
        const account = log.args.account!;
        console.log(`\n  🚨 Detected Auction on Account: ${account}`);
        console.log(`    Debt:            ${log.args.debt?.toString()}`);
        console.log(`    Creditor:        ${log.args.creditor}`);

        const info = await client.readContract({
          address: LIQUIDATOR_L2,
          abi: LIQUIDATOR_ABI,
          functionName: 'auctionInformation',
          args: [account]
        });

        console.log(`    Still In Auction: ${info[8] ? '🚨 YES (DUTCH BID POSSIBLE)' : '🟢 FINISHED'}`);
      }
    } catch (err: any) {
      console.warn(`  Chunk note: ${err.message?.slice(0, 80)}`);
    }
  }

  console.log(`\nTotal Recent Auctions Found: ${totalEvents}`);
}

scanActiveAuctions().catch(console.error);
