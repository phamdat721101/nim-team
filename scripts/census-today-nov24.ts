import { initBaseOperatorContext, initOperatorContext } from './lib/live-config.js';
import { formatUnits, formatEther, getAddress, parseAbiItem } from 'viem';

const FILL_EVENT = parseAbiItem('event Fill(bytes32 indexed orderHash, address indexed filler, address indexed swapper, uint256 nonce)');
const MORPHO_LIQUIDATE_EVENT = parseAbiItem('event Liquidate(bytes32 indexed id, address indexed borrower, uint256 repaidAssets, uint256 repaidShares, uint256 seizedAssets, uint256 badDebtAssets, uint256 badDebtShares)');
const AAVE_LIQUIDATION_EVENT = parseAbiItem('event LiquidationCall(address indexed collateralAsset, address indexed debtAsset, address indexed user, uint256 debtToCover, uint256 liquidatedCollateralAmount, address liquidator, bool receiveAToken)');

const BASE_REACTOR = getAddress('0x000000008a8330b5d1f43a62bf4c673a49f27ba0');
const ARB_REACTOR = getAddress('0xb274d5f4b833b61b340b654d600a864fb604a87c');
const BASE_MORPHO = getAddress('0xbbbbbbbbbb9cc5e90e3b3af64bdaf62c37eeffcb');
const ARB_MORPHO = getAddress('0x6c247b1f6182318877311737bac0844baa518f5e');
const BASE_AAVE = getAddress('0xA238Dd80C259a72e81d7e4664a9801593F98d1c5');
const ARB_AAVE = getAddress('0x794a61358D6845594F94dc1DB02A252b5b4814aD');

// Known exclusive RFQ quoters
const KNOWN_QUOTERS = new Set([
  '0xcb0c3e88a0da993478956973ed6a24446c141a7e',
  '0x9b824dd3b11da067aef4847e09ef2adbc8ee74d0',
  '0x41f80d73f1f31f9076f7f6f1c713b5d3a51f8a84',
  '0xa1da7fbd1a88bb97e5967bbf0832fe8acc81cb77',
  '0x7229ec8de2f91ebff08f4088a8d11c0349c23b2c',
  '0x111111125421ca6dc452d289314280a0f8842a65'
]);

async function main() {
  console.log('='.repeat(90));
  console.log('   REAL-TIME ON-CHAIN CENSUS: TODAY (NOV 24, 2026) ZERO-CAPITAL RETAIL PROFIT   ');
  console.log('='.repeat(90));

  const [baseCtx, arbCtx] = await Promise.all([
    initBaseOperatorContext(),
    initOperatorContext()
  ]);

  const [baseHead, arbHead] = await Promise.all([
    baseCtx.publicClient.getBlockNumber(),
    arbCtx.publicClient.getBlockNumber()
  ]);

  console.log(`Current Blocks: Base #${baseHead} | Arbitrum #${arbHead}`);

  // Base 2s block time: 00:00 UTC (~7.75h ago) is ~13,950 blocks ago
  const baseStart = baseHead - 14500n;
  // Arb 0.25s block time: 00:00 UTC is ~111,600 blocks ago
  const arbStart = arbHead - 115000n;

  console.log(`Scanning Base from #${baseStart} to #${baseHead} (~${baseHead - baseStart} blocks)...`);
  console.log(`Scanning Arbitrum from #${arbStart} to #${arbHead} (~${arbHead - arbStart} blocks)...`);

  // 1. Base UniswapX Fills
  let baseFills: any[] = [];
  try {
    // Query in 2000-block chunks to avoid RPC block range limits
    for (let from = baseStart; from < baseHead; from += 2000n) {
      const to = (from + 1999n > baseHead) ? baseHead : from + 1999n;
      const logs = await baseCtx.publicClient.getLogs({
        address: BASE_REACTOR,
        event: FILL_EVENT,
        fromBlock: from,
        toBlock: to
      });
      baseFills = baseFills.concat(logs);
    }
  } catch (e: any) {
    console.error('Base UniswapX getLogs error:', e.message);
  }

  // 2. Arbitrum UniswapX Fills
  let arbFills: any[] = [];
  try {
    for (let from = arbStart; from < arbHead; from += 10000n) {
      const to = (from + 9999n > arbHead) ? arbHead : from + 9999n;
      const logs = await arbCtx.publicClient.getLogs({
        address: ARB_REACTOR,
        event: FILL_EVENT,
        fromBlock: from,
        toBlock: to
      });
      arbFills = arbFills.concat(logs);
    }
  } catch (e: any) {
    console.error('Arb UniswapX getLogs error:', e.message);
  }

  // 3. Base Morpho Liquidations
  let baseMorphoEvents: any[] = [];
  try {
    baseMorphoEvents = await baseCtx.publicClient.getLogs({
      address: BASE_MORPHO,
      event: MORPHO_LIQUIDATE_EVENT,
      fromBlock: baseStart,
      toBlock: baseHead
    });
  } catch (e: any) {
    console.error('Base Morpho getLogs error:', e.message);
  }

  // 4. Arb Aave Liquidations
  let arbAaveEvents: any[] = [];
  try {
    for (let from = arbStart; from < arbHead; from += 20000n) {
      const to = (from + 19999n > arbHead) ? arbHead : from + 19999n;
      const logs = await arbCtx.publicClient.getLogs({
        address: ARB_AAVE,
        event: AAVE_LIQUIDATION_EVENT,
        fromBlock: from,
        toBlock: to
      });
      arbAaveEvents = arbAaveEvents.concat(logs);
    }
  } catch (e: any) {
    console.error('Arb Aave getLogs error:', e.message);
  }

  console.log(`\nResults for Today (Nov 24):`);
  console.log(`  Base UniswapX Fills:         ${baseFills.length}`);
  console.log(`  Arbitrum UniswapX Fills:     ${arbFills.length}`);
  console.log(`  Base Morpho Liquidations:    ${baseMorphoEvents.length}`);
  console.log(`  Arbitrum Aave Liquidations:  ${arbAaveEvents.length}`);

  // Analyze Base Fillers
  const baseFillerCounts = new Map<string, number>();
  const baseNonQuoterFills: any[] = [];

  for (const f of baseFills) {
    const filler = f.args.filler.toLowerCase();
    baseFillerCounts.set(filler, (baseFillerCounts.get(filler) || 0) + 1);
    if (!KNOWN_QUOTERS.has(filler)) {
      baseNonQuoterFills.push(f);
    }
  }

  console.log(`\nBase Fillers Breakdown (${baseFillerCounts.size} unique addresses):`);
  for (const [addr, count] of baseFillerCounts.entries()) {
    const isQuoter = KNOWN_QUOTERS.has(addr);
    console.log(`  - ${addr}: ${count} fills (${isQuoter ? 'Exclusive RFQ Quoter' : 'NON-QUOTER / RETAIL SEARCHER'})`);
  }

  // Analyze Non-Quoter Fills on Base
  console.log(`\nNon-Quoter / Retail Searcher Fills on Base Today: ${baseNonQuoterFills.length}`);
  for (const f of baseNonQuoterFills.slice(0, 10)) {
    console.log(`  * Block: #${f.blockNumber} | Tx: ${f.transactionHash} | Filler: ${f.args.filler} | Swapper: ${f.args.swapper}`);
  }

  // Analyze Morpho Liquidations on Base
  if (baseMorphoEvents.length > 0) {
    console.log(`\nBase Morpho Liquidations Today: ${baseMorphoEvents.length}`);
    for (const m of baseMorphoEvents) {
      console.log(`  * Block: #${m.blockNumber} | Tx: ${m.transactionHash} | Borrower: ${m.args.borrower} | Seized: ${m.args.seizedAssets.toString()}`);
    }
  }

  // Analyze Aave Liquidations on Arbitrum
  if (arbAaveEvents.length > 0) {
    console.log(`\nArbitrum Aave Liquidations Today: ${arbAaveEvents.length}`);
    for (const a of arbAaveEvents) {
      console.log(`  * Block: #${a.blockNumber} | Tx: ${a.transactionHash} | Liquidator: ${a.args.liquidator} | User: ${a.args.user} | Debt: ${a.args.debtToCover.toString()}`);
    }
  }
}

main().catch(console.error);
