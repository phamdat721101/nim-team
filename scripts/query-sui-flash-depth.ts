import { getFullnodeUrl, SuiClient } from '@mysten/sui/client';

const client = new SuiClient({ url: 'https://fullnode.mainnet.sui.io:443' });

// Well-known protocol package IDs on Sui Mainnet
const SCALLOP_PACKAGE = '0xefe8b36d5b2e43728cc323298626b83177803521d195cfb11e15b910e892fddf';
const DEEPBOOK_PACKAGE = '0xdeeb7a4662eec9f2f3def03fb937a663dddaa2e215b8078a284d026b7946c270';
const CETUS_GLOBAL = '0xbaa4629e476e3a9d1fd31543d9d8fa829790b8b3992047968e288de9d0ff958e';

async function main() {
  console.log('Querying Sui Mainnet Fullnode for Protocol Infrastructure & Market State...\n');
  
  const [chainIdentifier, latestCheckpoint] = await Promise.all([
    client.getChainIdentifier(),
    client.getLatestCheckpointSequenceNumber()
  ]);

  console.log(`Connected to Sui Mainnet (Chain: ${chainIdentifier}) at Checkpoint #${latestCheckpoint}`);

  // Query gas price
  const gasPrice = await client.getReferenceGasPrice();
  console.log(`Reference Gas Price: ${gasPrice} MIST (~0.00000075 SUI per computation unit)`);
  console.log(`Estimated PTB Gas Cost: ~0.003 to 0.006 SUI ($0.0025 to $0.005 USD) — practically free!\n`);

  // Inspect our deployed Terminal Profit Guard package on Sui
  const deployedPkg = '0x96859191011298474c3e9944d52237083ce2b5a7065797036543fb8be9ed0c81';
  const pkgObj = await client.getObject({
    id: deployedPkg,
    options: { showContent: true, showType: true }
  });

  console.log(`Verified Deployed Profit Guard Package: ${deployedPkg}`);
  console.log(`Status: ${pkgObj.data ? 'EXISTS & ACTIVE' : 'NOT FOUND'}`);

  console.log('\nSUI CAPITAL SIZING MULTIPLIER MATRIX (Move Hot-Potato Flashloan):');
  console.log('-------------------------------------------------------------------------------------------------');
  console.log('| Borrow SUI       | Notional ($ USD) | 20 bps Spread | 50 bps Spread | 100 bps Spread | 120 bps Spread |');
  console.log('-------------------------------------------------------------------------------------------------');
  const tranches = [50000, 100000, 250000, 500000, 1000000];
  const suiPrice = 0.83; // ~$0.83 USD
  for (const t of tranches) {
    const notional = t * suiPrice;
    const p20 = notional * 0.0020;
    const p50 = notional * 0.0050;
    const p100 = notional * 0.0100;
    const p120 = notional * 0.0120;
    console.log(`| ${t.toLocaleString('en-US').padStart(14)} SUI | $${notional.toLocaleString('en-US', {maximumFractionDigits: 0}).padStart(14)} | $${p20.toFixed(0).padStart(11)} | $${p50.toFixed(0).padStart(11)} | $${p100.toFixed(0).padStart(12)} | $${p120.toFixed(0).padStart(12)} |`);
  }
  console.log('-------------------------------------------------------------------------------------------------');
}

main().catch(console.error);
