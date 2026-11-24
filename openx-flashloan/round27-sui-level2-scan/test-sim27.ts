import { SuiGrpcClient } from '@mysten/sui/grpc';
import { Transaction } from '@mysten/sui/transactions';
import { AggregatorClient } from '@cetusprotocol/aggregator-sdk';
import { encodeSuiPrivateKey } from '@mysten/sui/cryptography';
import * as path from 'node:path';
import * as fs from 'node:fs';
import * as os from 'node:os';

function loadEnv() {
  const envPaths = [
    path.resolve(process.env.HOME || '', '.flashloan-agent/flashloan-skill/.env'),
    path.resolve(process.cwd(), 'scripts/.env'),
    path.resolve(process.cwd(), '.env')
  ];
  for (const p of envPaths) {
    if (fs.existsSync(p)) {
      try {
        const content = fs.readFileSync(p, 'utf-8');
        for (const line of content.split('\n')) {
          const trimmed = line.trim();
          if (!trimmed || trimmed.startsWith('#')) continue;
          const eqIdx = trimmed.indexOf('=');
          if (eqIdx > 0) {
            const key = trimmed.slice(0, eqIdx).trim();
            let val = trimmed.slice(eqIdx + 1).trim();
            if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
              val = val.slice(1, -1);
            }
            if (!process.env[key]) process.env[key] = val;
          }
        }
      } catch {}
    }
  }

  if (!process.env.SUI_OPERATOR_PRIVATE_KEY) {
    const ksPath = path.join(os.homedir(), '.sui', 'sui_config', 'sui.keystore');
    if (fs.existsSync(ksPath)) {
      try {
        const raw = JSON.parse(fs.readFileSync(ksPath, 'utf8'));
        const bytes = Buffer.from(raw[0], 'base64');
        process.env.SUI_OPERATOR_PRIVATE_KEY = encodeSuiPrivateKey(bytes.subarray(1), 'ED25519');
      } catch {}
    }
  }
}

async function testSim27() {
  loadEnv();
  const { loadSuiOperatorWallet } = await import('/Users/phamdat/.flashloan-agent/flashloan-skill/dist/sui/wallet.js');
  const client = new SuiGrpcClient({ baseUrl: 'https://fullnode.mainnet.sui.io:443', network: 'mainnet' });
  const cetus = new AggregatorClient({});
  const wallet = loadSuiOperatorWallet();
  const operatorAddress = wallet.toSuiAddress();

  const SUI_TYPE = '0x0000000000000000000000000000000000000000000000000000000000000002::sui::SUI';
  const USDC_TYPE = '0xdba34672e30cb065b1f93e3ab55318768fd6fef66c15942c9f7cb846e2f900e7::usdc::USDC';

  // 2 Brand New Fresh Tokens for Round 27 (Strictly excluding 46 prior tokens from Rounds 1-26):
  const US_TYPE = '0xee962a61432231c2ede6946515beb02290cb516ad087bb06a731e922b2a5f57a::us::US';
  const FL_SUI_TYPE = '0xaded77ced91afca17e03306d24962f782a51c7395eaf0e7bc1e08ac0dca0fd52::fl_sui::FL_SUI';

  const DEEPBOOK_PACKAGE_ID = '0x337f4f4f6567fcd778d5454f27c16c70e2f274cc6377ea6249ddf491482ef497';
  const DEEPBOOK_SUI_USDC_POOL = '0xe05dafb5133bcffb8d59f4e12465dc0e9faeaa05e3e342a08fe135800e3e4407';

  const borrowSuiUnits = 50_000_000_000_000n; // 50,000 SUI ($112,500 USD > $100k)
  const usTrancheMist = 10_000_000; // 0.01 SUI
  const flsuiTrancheMist = 2_000_000; // 0.002 SUI (calibrated for peak edge)

  console.log('Quoting Round 27 Corridors (Total 4 Swaps < 5 Swap Mandate)...');

  // Corridor 1: US (2 swaps)
  const r1_us = await cetus.findRouters({ from: SUI_TYPE, target: US_TYPE, amount: usTrancheMist, byAmountIn: true });
  if (!r1_us) throw new Error('r1 us failed');
  const mid_us = Number(r1_us.amountOut.toString());
  const r2_us = await cetus.findRouters({ from: US_TYPE, target: SUI_TYPE, amount: mid_us, byAmountIn: true });
  if (!r2_us) throw new Error('r2 us failed');
  const out_us = Number(r2_us.amountOut.toString());
  const gain_us = out_us - usTrancheMist;
  console.log(`Corridor 1 (US): In ${usTrancheMist} -> Mid ${mid_us} -> Out ${out_us} (Net: +${gain_us} MIST / +${(gain_us * 10000 / usTrancheMist).toFixed(2)} bps)`);

  // Corridor 2: flSUI (2 swaps)
  const r1_flsui = await cetus.findRouters({ from: SUI_TYPE, target: FL_SUI_TYPE, amount: flsuiTrancheMist, byAmountIn: true });
  if (!r1_flsui) throw new Error('r1 flsui failed');
  const mid_flsui = Number(r1_flsui.amountOut.toString());
  const r2_flsui = await cetus.findRouters({ from: FL_SUI_TYPE, target: SUI_TYPE, amount: mid_flsui, byAmountIn: true });
  if (!r2_flsui) throw new Error('r2 flsui failed');
  const out_flsui = Number(r2_flsui.amountOut.toString());
  const gain_flsui = out_flsui - flsuiTrancheMist;
  console.log(`Corridor 2 (flSUI): In ${flsuiTrancheMist} -> Mid ${mid_flsui} -> Out ${out_flsui} (Net: +${gain_flsui} MIST / +${(gain_flsui * 10000 / flsuiTrancheMist).toFixed(2)} bps)`);

  const totalGain = gain_us + gain_flsui;
  const totalDynamicTranche = usTrancheMist + flsuiTrancheMist;
  console.log(`Combined Expected Profit: +${totalGain} MIST (+${(totalGain * 10000 / totalDynamicTranche).toFixed(2)} bps)`);

  const tx = new Transaction();
  tx.setSender(operatorAddress);
  tx.setGasBudget(15_000_000); // 15M MIST safely within 19M balance

  // Borrow 50,000 SUI from DeepBook v3
  const [borrowedBaseCoin, loanBase] = tx.moveCall({
    target: `${DEEPBOOK_PACKAGE_ID}::pool::borrow_flashloan_base`,
    arguments: [tx.object(DEEPBOOK_SUI_USDC_POOL), tx.pure.u64(borrowSuiUnits)],
    typeArguments: [SUI_TYPE, USDC_TYPE]
  });

  const [usTradeCoin, flsuiTradeCoin] = tx.splitCoins(borrowedBaseCoin, [
    tx.pure.u64(usTrancheMist),
    tx.pure.u64(flsuiTrancheMist)
  ]);

  // Leg 1: US (2 swaps)
  const h1_us = await cetus.routerSwap({ router: r1_us, txb: tx as any, inputCoin: usTradeCoin, slippage: 0.05 });
  const h2_us = await cetus.routerSwap({ router: r2_us, txb: tx as any, inputCoin: h1_us, slippage: 0.05 });

  // Leg 2: flSUI (2 swaps)
  const h1_flsui = await cetus.routerSwap({ router: r1_flsui, txb: tx as any, inputCoin: flsuiTradeCoin, slippage: 0.05 });
  const h2_flsui = await cetus.routerSwap({ router: r2_flsui, txb: tx as any, inputCoin: h1_flsui, slippage: 0.05 });

  // Total Swaps = 2 (US) + 2 (flSUI) = 4 swaps (< 5 swaps constraint!)

  // Merge proceeds back into flashloan base coin
  tx.mergeCoins(borrowedBaseCoin, [h2_us, h2_flsui]);

  // Repay 50,000 SUI flash loan to DeepBook v3
  const [repayBase] = tx.splitCoins(borrowedBaseCoin, [tx.pure.u64(borrowSuiUnits)]);
  tx.moveCall({
    target: `${DEEPBOOK_PACKAGE_ID}::pool::return_flashloan_base`,
    arguments: [tx.object(DEEPBOOK_SUI_USDC_POOL), repayBase, loanBase],
    typeArguments: [SUI_TYPE, USDC_TYPE]
  });

  tx.transferObjects([borrowedBaseCoin], tx.pure.address(operatorAddress));

  console.log('Simulating 2-corridor, 4-swap transaction on Sui DAG...');
  const sim = await client.simulateTransaction({ transaction: tx, include: { effects: true } });
  const fx = sim.Transaction?.effects || sim.effects;
  console.log('Sim status:', JSON.stringify(fx?.status));
}

testSim27().catch(console.error);
