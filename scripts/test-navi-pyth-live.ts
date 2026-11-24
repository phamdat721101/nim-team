import { NAVISDKClient } from '@naviprotocol/lending';
import { SuiPythClient, SuiPriceServiceConnection } from '@pythnetwork/pyth-sui-js';
import { SuiClient } from '@mysten/sui/client';

async function main() {
  console.log('Testing NAVI & Pyth SDK imports on Sui Mainnet...');

  const suiClient = new SuiClient({ url: 'https://fullnode.mainnet.sui.io:443' });
  const pythStateId = '0x03719fae774ddab3cfcaa53bbc046f0cbe21410019b6280811bf3f9f4b05839d';
  const wormholeStateId = '0xdbca52b9fb4f712e25f61f974586d93ac541bcf8389564f0323bb07215168b5c';

  const pythClient = new SuiPythClient(suiClient, pythStateId, wormholeStateId);
  console.log('SuiPythClient initialized successfully!');

  // Test NAVISDKClient
  const naviClient = new NAVISDKClient({});
  console.log('NAVISDKClient initialized successfully!');

  // Inspect NAVI pool reserves
  const pool = await naviClient.getPool('Sui');
  console.log(`NAVI SUI Pool: Borrow Rate = ${pool?.supply_rate || 'N/A'}, Total Supply = ${pool?.total_supply || 'N/A'}`);
}

main().catch(console.error);
