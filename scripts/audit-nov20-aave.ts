import { createPublicClient, http, parseAbiItem, formatUnits } from 'viem';
import { base, arbitrum } from 'viem/chains';

async function auditAave() {
  const baseClient = createPublicClient({ chain: base, transport: http('https://mainnet.base.org') });
  const arbClient = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });

  const aavePoolBase = '0xA238Dd80C259a72e81d7e4664a9801593f98d1C5';
  const aavePoolArb = '0x794a61358D6845594F94dc1DB02A252b5b4814aD';

  const eventAbi = parseAbiItem(
    'event LiquidationCall(address indexed collateralAsset, address indexed debtAsset, address indexed user, uint256 debtToCover, uint256 liquidatedCollateralAmount, address liquidator, bool receiveAToken)'
  );

  // Base Nov 20 blocks: 59714000 to 60143000 (chunk by 10,000)
  console.log('Querying Base Aave v3 LiquidationCall events for Nov 20...');
  let baseLiqs: any[] = [];
  const baseChunk = 25000;
  for (let b = 59714000n; b < 60143000n; b += BigInt(baseChunk)) {
    const toBlock = b + BigInt(baseChunk) > 60143000n ? 60143000n : b + BigInt(baseChunk);
    try {
      const logs = await baseClient.getLogs({
        address: aavePoolBase,
        event: eventAbi,
        fromBlock: b,
        toBlock
      });
      baseLiqs.push(...logs);
    } catch (e: any) {
      console.log(`Base error ${b}-${toBlock}: ${e.message?.slice(0, 40)}`);
    }
  }
  console.log(`Total Base Aave v3 Liquidations on Nov 20: ${baseLiqs.length}`);

  // Arbitrum: block 525000000 to 526000000 approx
  // Let's find exact Arb Nov 20 blocks
  console.log('Querying Arb Aave v3 LiquidationCall events for Nov 20...');
  const latestArb = await arbClient.getBlock({ blockTag: 'latest' });
  // Arbitrum block time is ~0.25s.
  // Latest block ~526100000 at Nov 21 01:48Z.
  // Nov 21 00:00Z was ~6,500s ago = ~26,000 blocks ago -> ~526074000
  // Nov 20 00:00Z was 86400s before that = ~345,600 blocks ago -> ~525728000
  const arbFrom = 525725000n;
  const arbTo = 526075000n;
  let arbLiqs: any[] = [];
  const arbChunk = 20000;
  for (let b = arbFrom; b < arbTo; b += BigInt(arbChunk)) {
    const toBlock = b + BigInt(arbChunk) > arbTo ? arbTo : b + BigInt(arbChunk);
    try {
      const logs = await arbClient.getLogs({
        address: aavePoolArb,
        event: eventAbi,
        fromBlock: b,
        toBlock
      });
      arbLiqs.push(...logs);
    } catch (e: any) {
      console.log(`Arb error ${b}-${toBlock}: ${e.message?.slice(0, 40)}`);
    }
  }
  console.log(`Total Arbitrum Aave v3 Liquidations on Nov 20: ${arbLiqs.length}`);

  console.log('Base Aave sample users:', baseLiqs.slice(0, 5).map(l => l.args.user));
  console.log('Arb Aave sample users:', arbLiqs.slice(0, 5).map(l => l.args.user));
}
auditAave();
