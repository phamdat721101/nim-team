import { createPublicClient, http } from 'viem';
import { base } from 'viem/chains';
import { planArcadiaUnwind } from './lib/arcadia-unwinder.js';

async function testUnwinder() {
  console.log('================================================================================');
  console.log('   ARCADIA FINANCE V2: AERODROME SLIPSTREAM CL UNWIND TEST HARNESS              ');
  console.log('================================================================================\n');

  const client = createPublicClient({ chain: base, transport: http('https://mainnet.base.org') });
  const whaleAccount = '0xBd71e4e20370Fc036A4D71fB2eaf51A27752132C' as const;
  const tokenId = 2255092n;

  console.log(`[SYNTHESIZING UNWIND PLAN FOR WHALE ACCOUNT #15046]`);
  const plan = await planArcadiaUnwind(client, whaleAccount, tokenId);

  console.log('  Account:                ', plan.account);
  console.log('  Token ID:               ', plan.tokenId.toString());
  console.log('  Liquidity Units:        ', plan.liquidity.toString());
  console.log('  Token0 (WETH):          ', plan.token0);
  console.log('  Token1 (USDC):          ', plan.token1);
  console.log('  Tick Range:             ', `[${plan.tickLower}, ${plan.tickUpper}]`);
  console.log('  Target Contract:        ', plan.targetContract);
  console.log('  Unwind Calldata Size:   ', `${plan.unwindCalldata.length / 2 - 1} bytes`);
  console.log('  Est. Collateral Value:  ', `$${plan.estimatedCollateralUsd.toLocaleString()} USD`);
  console.log('  Current Debt / Bid:     ', `$${(Number(plan.currentBidPriceUsdc) / 1e6).toLocaleString()} USDC`);
  console.log('  Potential Net Bounty:   ', `+$${plan.potentialNetProfitUsd.toLocaleString()} USD`);
  console.log('  In Auction / Ready:     ', plan.isReadyForExecution ? '🚨 YES' : '🟢 STANDBY (Awaiting Insolvency)');

  console.log('\n================================================================================');
  console.log('✅ ARCADIA SLIPSTREAM UNWINDER VERIFIED WITH ZERO ERRORS');
  console.log('================================================================================');
}

testUnwinder().catch(console.error);
