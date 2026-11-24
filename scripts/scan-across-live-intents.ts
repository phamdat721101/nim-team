import {
  createPublicClient,
  http,
  decodeAbiParameters,
  parseAbiParameters,
  getAddress,
  formatUnits
} from 'viem';
import { arbitrum, base } from 'viem/chains';

const ACROSS_SPOKE_POOL_ARBITRUM = getAddress('0xe35e9842fceaca96570b734083f4a58e8f7c5f2a');
const FUNDS_DEPOSITED_TOPIC = '0x32ed1a409ef04c7b0227189c3a103dc5ac10e775a15b785dcc510201f7c25ad3';

function bytes32ToAddress(hexStr: string): string {
  if (hexStr && hexStr.length >= 42) {
    return '0x' + hexStr.slice(-40);
  }
  return hexStr;
}

const CHAIN_NAMES: Record<string, string> = {
  '1': 'Ethereum Mainnet',
  '10': 'Optimism',
  '8453': 'Base',
  '42161': 'Arbitrum One',
  '4663': 'Robinhood Chain',
  '324': 'zkSync Era',
  '137': 'Polygon PoS',
  '59144': 'Linea',
  '534352': 'Scroll',
  '480': 'World Chain',
  '81457': 'Blast'
};

async function main() {
  console.log('================================================================================');
  console.log('   DECODING LIVE ARBITRUM ACROSS V3 / ERC-7683 CROSS-CHAIN INTENTS              ');
  console.log('================================================================================\n');

  const client = createPublicClient({
    chain: arbitrum,
    transport: http('https://arb1.arbitrum.io/rpc')
  });

  const block = await client.getBlockNumber();
  const logs = await client.getLogs({
    address: ACROSS_SPOKE_POOL_ARBITRUM,
    topics: [FUNDS_DEPOSITED_TOPIC],
    fromBlock: block - 800n,
    toBlock: block
  });

  console.log(`Audited blocks #${block - 800n} to #${block} (~200 seconds)`);
  console.log(`Found ${logs.length} live cross-chain user intent deposits on Arbitrum!\n`);

  const now = Math.floor(Date.now() / 1000);

  for (let i = 0; i < logs.length; i++) {
    const l = logs[i];
    const destChainId = BigInt(l.topics[1]).toString();
    const depositId = Number(BigInt(l.topics[2]));
    const depositor = bytes32ToAddress(l.topics[3]);

    // Data layout: bytes32 inputToken, bytes32 outputToken, uint256 inputAmount, uint256 outputAmount, uint256 quoteTimestamp, uint256 fillDeadline, uint256 exclusivityDeadline, bytes32 recipient, bytes32 exclusiveRelayer, bytes message
    try {
      const decoded = decodeAbiParameters(
        parseAbiParameters('bytes32 inputToken, bytes32 outputToken, uint256 inputAmount, uint256 outputAmount, uint256 quoteTimestamp, uint256 fillDeadline, uint256 exclusivityDeadline, bytes32 recipient, bytes32 exclusiveRelayer, bytes message'),
        l.data
      );

      const inputToken = bytes32ToAddress(decoded[0]);
      const outputToken = bytes32ToAddress(decoded[1]);
      const inputAmount = decoded[2];
      const outputAmount = decoded[3];
      const quoteTimestamp = Number(decoded[4]);
      const fillDeadline = Number(decoded[5]);
      const exclusivityDeadline = Number(decoded[6]);
      const recipient = bytes32ToAddress(decoded[7]);
      const exclusiveRelayer = bytes32ToAddress(decoded[8]);

      const feeRaw = inputAmount > outputAmount ? inputAmount - outputAmount : 0n;
      const feeBps = inputAmount > 0n ? (Number(feeRaw * 10000n / inputAmount) / 100) : 0;
      const isPublic = now >= exclusivityDeadline;
      const secsToPublic = exclusivityDeadline > now ? exclusivityDeadline - now : 0;

      const destName = CHAIN_NAMES[destChainId] || `Chain ID ${destChainId}`;

      console.log(`[INTENT #${depositId}] Arbitrum One -> ${destName}`);
      console.log(`  - Input Token:          ${inputToken}`);
      console.log(`  - Output Token:         ${outputToken}`);
      console.log(`  - Input Amount:         ${inputAmount.toString()}`);
      console.log(`  - Output Amount:        ${outputAmount.toString()}`);
      console.log(`  - Fee / Solver Spread:  ${feeRaw.toString()} (${feeBps.toFixed(2)} bps)`);
      console.log(`  - Exclusivity Window:   ${isPublic ? '🟢 EXPIRED (OPEN TO ALL SOLVERS)' : `⏳ Exclusive for ${secsToPublic}s`}`);
      console.log(`  - Exclusive Relayer:    ${exclusiveRelayer}`);
      console.log(`  - Tx Hash:              ${l.transactionHash}\n`);
    } catch (decodeErr: any) {
      console.warn(`  [Decode warning for deposit #${depositId}]: ${decodeErr.message}`);
    }
  }
}

main().catch(console.error);
