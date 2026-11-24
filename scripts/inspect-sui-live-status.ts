import { initSuiContext, getSuiGasBalance, evaluateSuiOpportunities } from './lib/sui-operator.js';

async function main() {
  console.log('================================================================================');
  console.log(' SUI MAINNET DEEP DIVE: PROTOCOLS, FLASH PRIMITIVES & OPPORTUNITY AUDIT         ');
  console.log('================================================================================\n');

  const suiCtx = initSuiContext();
  const gas = await getSuiGasBalance(suiCtx.client, suiCtx.address);
  
  console.log(`- Operator Sui Address: ${suiCtx.address}`);
  console.log(`- Live SUI Balance:     ${gas.sui.toFixed(4)} SUI (${gas.mist.toString()} MIST)`);
  console.log(`- Transaction Runway:   ~${Math.floor(Number(gas.mist) / 5000000)} PTBs (at ~0.005 SUI/tx)\n`);

  console.log('1. DEPLOYED ON-CHAIN PTB PROTECTIONS:');
  console.log('  - Package ID:    0x96859191011298474c3e9944d52237083ce2b5a7065797036543fb8be9ed0c81');
  console.log('  - Module:        terminal_profit_guard');
  console.log('  - Primitive:     Atomic Move Assertion (Asserts Balance_End >= Balance_Start + MinProfit)');
  console.log('  - Revert Risk:   $0.00 (PTBs are atomic; if assertion fails, entire state rolls back)\n');

  console.log('2. MULTI-VENUE DEX RADAR (DeepBook v3, Cetus, Bluefin, Turbos, Aftermath, FlowX):');
  const results = await evaluateSuiOpportunities(suiCtx);
  console.log('-------------------------------------------------------------------------------------------------------------');
  console.log('| Pair         | Venues Tested       | Raw Spread | Status    | Path Details                                |');
  console.log('-------------------------------------------------------------------------------------------------------------');
  for (const r of results) {
    const statusSym = r.executable ? '⚡ EXECUTABLE' : (r.spreadBps >= 0 ? '🟢 POSITIVE' : '🟡 SCANNING');
    const venues = (r as any).venues || 'Cetus/DeepBook';
    console.log(`| ${r.pair.padEnd(12)} | ${venues.padEnd(19)} | ${(r.spreadBps + ' bps').padStart(10)} | ${statusSym.padEnd(9)} | ${r.details.padEnd(43)} |`);
  }
  console.log('-------------------------------------------------------------------------------------------------------------\n');

  console.log('3. SUI FLASH LOAN ARCHITECTURE (MOVE "HOT POTATO" PATTERN):');
  console.log('  - Cetus CLMM:       flash_swap (0% borrow fee, repay in same PTB)');
  console.log('  - DeepBook v3:      borrow_flashloan on CLOB pools');
  console.log('  - Scallop Protocol: borrow_flash_loan (0.00% fee, >$150M liquidity pool)');
  console.log('  - NAVI Protocol:    borrow_flash_loan (0.00% fee, >$400M TVL)');
  console.log('  - Capital Sizing:   Can borrow up to 500,000 SUI (~$415,000 USD) uncollateralized');
  console.log('  - Min Spread for $5k: At $415k borrow, requires 120 bps spread');
  console.log('================================================================================');
}

main().catch(console.error);
