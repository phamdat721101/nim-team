import { createPublicClient, http, parseAbi, formatUnits, getAddress } from 'viem';
import { base, arbitrum, robinhood } from 'viem/chains';
import { initSuiContext } from './lib/sui-operator.js';
import { getPriceFeeds, getPool } from '@naviprotocol/lending';

async function verifyRealtimeData() {
  console.log('=== REAL-TIME DATA FEED VERIFICATION ===\n');

  // 1. Base Chain Verification
  const baseClient = createPublicClient({ chain: base, transport: http('https://mainnet.base.org') });
  const baseBlock = await baseClient.getBlock({ blockTag: 'latest' });
  const baseNow = Math.floor(Date.now() / 1000);
  const baseDiff = baseNow - Number(baseBlock.timestamp);
  console.log(`[BASE] Latest Block: #${baseBlock.number} | Block Time: ${new Date(Number(baseBlock.timestamp) * 1000).toISOString()} | Lag: ${baseDiff}s`);

  // 2. Arbitrum One Verification
  const arbClient = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });
  const arbBlock = await arbClient.getBlock({ blockTag: 'latest' });
  const arbDiff = baseNow - Number(arbBlock.timestamp);
  console.log(`[ARBITRUM] Latest Block: #${arbBlock.number} | Block Time: ${new Date(Number(arbBlock.timestamp) * 1000).toISOString()} | Lag: ${arbDiff}s`);

  // 3. Robinhood Chain Verification
  const rhClient = createPublicClient({ chain: robinhood, transport: http('https://rpc.mainnet.chain.robinhood.com') });
  const rhBlock = await rhClient.getBlock({ blockTag: 'latest' });
  const rhDiff = baseNow - Number(rhBlock.timestamp);
  console.log(`[ROBINHOOD] Latest Block: #${rhBlock.number} | Block Time: ${new Date(Number(rhBlock.timestamp) * 1000).toISOString()} | Lag: ${rhDiff}s`);

  // 4. Sui Mainnet Verification via gRPC & NAVI SDK
  const suiPool = await getPool(0, { env: 'prod' });
  const storedPrice = Number(suiPool.oracle.price) / 10 ** Number(suiPool.oracle.decimal);
  console.log(`[SUI NAVI SDK] Pool 0 (SUI) Stored Oracle Price: $${storedPrice.toFixed(4)}`);

  // 5. Check Live Morpho Oracle Feeds on Base
  const ORACLE_READ_ABI = parseAbi(['function price() view returns (uint256)']);
  // cbBTC/USDC Oracle
  const cbBtcOracle = getAddress('0x663BECd10daE6C4A3Dcd89F1d76c1174199639B9');
  const cbBtcPrice = await baseClient.readContract({
    address: cbBtcOracle,
    abi: ORACLE_READ_ABI,
    functionName: 'price'
  });
  console.log(`\n[BASE ORACLE] cbBTC/USDC Raw Price: ${cbBtcPrice.toString()} ($${(Number(cbBtcPrice) / 1e36).toFixed(2)})`);

  // cbETH/WETH Oracle (Push feed)
  const cbEthOracle = getAddress('0xB03855Ad5AFD6B8db8091DD5551CAC4ed621d9E6');
  const cbEthPrice = await baseClient.readContract({
    address: cbEthOracle,
    abi: ORACLE_READ_ABI,
    functionName: 'price'
  });
  console.log(`[BASE ORACLE] cbETH/WETH Raw Price: ${cbEthPrice.toString()} (${(Number(cbEthPrice) / 1e36).toFixed(6)} ETH)`);

  console.log('\n=== VERIFICATION FINISHED ===');
}

verifyRealtimeData().catch(console.error);
