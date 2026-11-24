import { createPublicClient, http, parseAbi, formatUnits, getAddress } from 'viem';
import { base, arbitrum } from 'viem/chains';
import { initOperatorContext, initBaseOperatorContext, initRobinhoodOperatorContext } from './lib/live-config.js';

const ACROSS_SPOKE_POOL_BASE = getAddress('0x09aea4b2242abc8bb4bb78d537a67a245a7bec64');
const ACROSS_SPOKE_POOL_ARBITRUM = getAddress('0xe35e9842fceaca96570b734083f4a58e8f7c5f2a');

const SPOKE_POOL_READ_ABI = parseAbi([
  'function numberOfDeposits() view returns (uint32)',
  'function enabledDepositRoutes(address inputToken, uint256 destinationChainId) view returns (bool)'
]);

async function main() {
  console.log('================================================================================');
  console.log('   FORENSIC AUDIT: ACROSS V3 & INTENT BRIDGE ECOSYSTEM (BASE & ARBITRUM)        ');
  console.log('================================================================================\n');

  const baseCtx = await initBaseOperatorContext();
  const arbCtx = await initOperatorContext();
  const rhCtx = await initRobinhoodOperatorContext();

  const [baseBlock, arbBlock, rhBlock] = await Promise.all([
    baseCtx.publicClient.getBlockNumber(),
    arbCtx.publicClient.getBlockNumber(),
    rhCtx.publicClient.getBlockNumber().catch(() => 0n)
  ]);

  console.log(`Live Heights: Base Block #${baseBlock} | Arbitrum Block #${arbBlock} | Robinhood Block #${rhBlock}`);

  // 1. Audit Base SpokePool
  try {
    const [baseBytecode, baseNumDeposits] = await Promise.all([
      baseCtx.publicClient.getBytecode({ address: ACROSS_SPOKE_POOL_BASE }),
      baseCtx.publicClient.readContract({
        address: ACROSS_SPOKE_POOL_BASE,
        abi: SPOKE_POOL_READ_ABI,
        functionName: 'numberOfDeposits'
      }).catch(() => null)
    ]);

    console.log(`\n[BASE ACROSS SPOKE_POOL] ${ACROSS_SPOKE_POOL_BASE}`);
    console.log(`  - Bytecode length: ${baseBytecode ? baseBytecode.length : 0} bytes`);
    console.log(`  - Total Historical Deposits: ${baseNumDeposits !== null ? baseNumDeposits : 'N/A'}`);
  } catch (err: any) {
    console.warn(`Base SpokePool error: ${err.message}`);
  }

  // 2. Audit Arbitrum SpokePool
  try {
    const [arbBytecode, arbNumDeposits] = await Promise.all([
      arbCtx.publicClient.getBytecode({ address: ACROSS_SPOKE_POOL_ARBITRUM }),
      arbCtx.publicClient.readContract({
        address: ACROSS_SPOKE_POOL_ARBITRUM,
        abi: SPOKE_POOL_READ_ABI,
        functionName: 'numberOfDeposits'
      }).catch(() => null)
    ]);

    console.log(`\n[ARBITRUM ACROSS SPOKE_POOL] ${ACROSS_SPOKE_POOL_ARBITRUM}`);
    console.log(`  - Bytecode length: ${arbBytecode ? arbBytecode.length : 0} bytes`);
    console.log(`  - Total Historical Deposits: ${arbNumDeposits !== null ? arbNumDeposits : 'N/A'}`);
  } catch (err: any) {
    console.warn(`Arbitrum SpokePool error: ${err.message}`);
  }

  // 3. Scan recent deposit events on Base (last 100 blocks)
  try {
    console.log(`\n[SCANNING RECENT DEPOSIT EVENTS ON BASE (LAST 100 BLOCKS)]`);
    const logs = await baseCtx.publicClient.getLogs({
      address: ACROSS_SPOKE_POOL_BASE,
      fromBlock: baseBlock - 100n,
      toBlock: baseBlock
    });
    console.log(`  - Detected ${logs.length} Across SpokePool events in the last 100 blocks (~200 seconds) on Base!`);
    console.log(`  - Annualized Event Velocity: ~${(logs.length * 432).toLocaleString()} bridge interactions/day.`);
  } catch (err: any) {
    console.warn(`Event scan warning: ${err.message}`);
  }

  // 4. Scan recent deposit events on Arbitrum (last 200 blocks)
  try {
    console.log(`\n[SCANNING RECENT DEPOSIT EVENTS ON ARBITRUM (LAST 200 BLOCKS)]`);
    const logs = await arbCtx.publicClient.getLogs({
      address: ACROSS_SPOKE_POOL_ARBITRUM,
      fromBlock: arbBlock - 200n,
      toBlock: arbBlock
    });
    console.log(`  - Detected ${logs.length} Across SpokePool events in the last 200 blocks (~50 seconds) on Arbitrum!`);
  } catch (err: any) {
    console.warn(`Arbitrum event scan warning: ${err.message}`);
  }
}

main().catch(console.error);
