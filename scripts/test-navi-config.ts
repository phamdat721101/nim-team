import { getConfig, getPool, getMarketConfig } from '@naviprotocol/lending';

async function main() {
  console.log('Querying NAVI Protocol Mainnet Configuration...');

  try {
    const config = await getConfig();
    console.log(`- Package ID:    ${config.package}`);
    console.log(`- Storage ID:    ${config.storage}`);
    console.log(`- Price Oracle:  ${config.priceOracle}`);
    console.log(`- Incentive V2:  ${config.incentiveV2}`);
    console.log(`- Incentive V3:  ${config.incentiveV3}`);
    console.log(`- Version:       ${config.version}\n`);

    const suiPool = await getPool('Sui');
    console.log('Sui Pool Details:');
    console.log(`- Asset ID:      ${suiPool?.id}`);
    console.log(`- Coin Type:     ${suiPool?.suiCoinType}`);
    console.log(`- Pool Address:  ${suiPool?.contract?.pool}`);
    console.log(`- Supply Balance:${suiPool?.contract?.supplyBalance}`);

    const usdcPool = await getPool('USDC');
    console.log('\nUSDC Pool Details:');
    console.log(`- Asset ID:      ${usdcPool?.id}`);
    console.log(`- Coin Type:     ${usdcPool?.suiCoinType}`);
    console.log(`- Pool Address:  ${usdcPool?.contract?.pool}`);
  } catch (err: any) {
    console.error('Error querying NAVI config:', err.message);
  }
}

main().catch(console.error);
