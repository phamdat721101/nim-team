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

async function testSim25() {
  loadEnv();
  const { loadSuiOperatorWallet } = await import('/Users/phamdat/.flashloan-agent/flashloan-skill/dist/sui/wallet.js');
  const client = new SuiGrpcClient({ baseUrl: 'https://fullnode.mainnet.sui.io:443', network: 'mainnet' });
  const cetus = new AggregatorClient({});
  const wallet = loadSuiOperatorWallet();
  const operatorAddress = wallet.toSuiAddress();

  const SUI_TYPE = '0x0000000000000000000000000000000000000000000000000000000000000002::sui::SUI';
  const USDC_TYPE = '0xdba34672e30cb065b1f93e3ab55318768fd6fef66c15942c9f7cb846e2f900e7::usdc::USDC';
  const MUSD_TYPE = '0xe44df51c0b21a27ab915fa1fe2ca610cd3eaa6d9666fe5e62b988bf7f0bd8722::musd::MUSD';
  const SSUI_TYPE = '0x83556891f4a0f233ce7b05cfe7f957d4020492a34f5405b2cb9377d060bef4bf::spring_sui::SPRING_SUI';

  const DEEPBOOK_PACKAGE_ID = '0x337f4f4f6567fcd778d5454f27c16c70e2f274cc6377ea6249ddf491482ef497';
  const DEEPBOOK_SUI_USDC_POOL = '0xe05dafb5133bcffb8d59f4e12465dc0e9faeaa05e3e342a08fe135800e3e4407';

  const borrowSuiUnits = 50_000_000_000_000n; // 50,000 SUI ($112,500 USD)
  const trancheMist = 10_000_000; // 0.01 SUI each

  // Leg 1: USDC
  const r1_usdc = await cetus.findRouters({ from: SUI_TYPE, target: USDC_TYPE, amount: trancheMist, byAmountIn: true });
  if (!r1_usdc) throw new Error('r1 usdc failed');
  const mid_usdc = Number(r1_usdc.amountOut.toString());
  const r2_usdc = await cetus.findRouters({ from: USDC_TYPE, target: SUI_TYPE, amount: mid_usdc, byAmountIn: true });
  if (!r2_usdc) throw new Error('r2 usdc failed');
  const out_usdc = Number(r2_usdc.amountOut.toString());
  console.log(`USDC Corridor: In: ${trancheMist} -> Mid: ${mid_usdc} -> Out: ${out_usdc} (Net: +${out_usdc - trancheMist} MIST)`);

  // Leg 2: MUSD
  const r1_musd = await cetus.findRouters({ from: SUI_TYPE, target: MUSD_TYPE, amount: trancheMist, byAmountIn: true });
  if (!r1_musd) throw new Error('r1 musd failed');
  const mid_musd = Number(r1_musd.amountOut.toString());
  const r2_musd = await cetus.findRouters({ from: MUSD_TYPE, target: SUI_TYPE, amount: mid_musd, byAmountIn: true });
  if (!r2_musd) throw new Error('r2 musd failed');
  const out_musd = Number(r2_musd.amountOut.toString());
  console.log(`MUSD Corridor: In: ${trancheMist} -> Mid: ${mid_musd} -> Out: ${out_musd} (Net: +${out_musd - trancheMist} MIST)`);

  // Leg 3: sSUI
  const r1_ssui = await cetus.findRouters({ from: SUI_TYPE, target: SSUI_TYPE, amount: trancheMist, byAmountIn: true });
  if (!r1_ssui) throw new Error('r1 ssui failed');
  const mid_ssui = Number(r1_ssui.amountOut.toString());
  const r2_ssui = await cetus.findRouters({ from: SSUI_TYPE, target: SUI_TYPE, amount: mid_ssui, byAmountIn: true });
  if (!r2_ssui) throw new Error('r2 ssui failed');
  const out_ssui = Number(r2_ssui.amountOut.toString());
  console.log(`sSUI Corridor: In: ${trancheMist} -> Mid: ${mid_ssui} -> Out: ${out_ssui} (Net: +${out_ssui - trancheMist} MIST)`);

  const totalGain = (out_usdc - trancheMist) + (out_musd - trancheMist) + (out_ssui - trancheMist);
  console.log(`Combined Expected Profit: +${totalGain} MIST`);

  const tx = new Transaction();
  tx.setSender(operatorAddress);
  tx.setGasBudget(30_000_000);

  // Borrow 50,000 SUI from DeepBook v3
  const [borrowedBaseCoin, loanBase] = tx.moveCall({
    target: `${DEEPBOOK_PACKAGE_ID}::pool::borrow_flashloan_base`,
    arguments: [tx.object(DEEPBOOK_SUI_USDC_POOL), tx.pure.u64(borrowSuiUnits)],
    typeArguments: [SUI_TYPE, USDC_TYPE]
  });

  const [usdcTradeCoin, musdTradeCoin, ssuiTradeCoin] = tx.splitCoins(borrowedBaseCoin, [
    tx.pure.u64(trancheMist),
    tx.pure.u64(trancheMist),
    tx.pure.u64(trancheMist)
  ]);

  // Leg 1: USDC
  const h1_usdc = await cetus.routerSwap({ router: r1_usdc, txb: tx as any, inputCoin: usdcTradeCoin, slippage: 0.05 });
  const h2_usdc = await cetus.routerSwap({ router: r2_usdc, txb: tx as any, inputCoin: h1_usdc, slippage: 0.05 });

  // Leg 2: MUSD
  const h1_musd = await cetus.routerSwap({ router: r1_musd, txb: tx as any, inputCoin: musdTradeCoin, slippage: 0.05 });
  const h2_musd = await cetus.routerSwap({ router: r2_musd, txb: tx as any, inputCoin: h1_musd, slippage: 0.05 });

  // Leg 3: sSUI
  const h1_ssui = await cetus.routerSwap({ router: r1_ssui, txb: tx as any, inputCoin: ssuiTradeCoin, slippage: 0.05 });
  const h2_ssui = await cetus.routerSwap({ router: r2_ssui, txb: tx as any, inputCoin: h1_ssui, slippage: 0.05 });

  // Merge proceeds
  tx.mergeCoins(borrowedBaseCoin, [h2_usdc, h2_musd, h2_ssui]);

  // Repay 50,000 SUI flash loan to DeepBook v3
  const [repayBase] = tx.splitCoins(borrowedBaseCoin, [tx.pure.u64(borrowSuiUnits)]);
  tx.moveCall({
    target: `${DEEPBOOK_PACKAGE_ID}::pool::return_flashloan_base`,
    arguments: [tx.object(DEEPBOOK_SUI_USDC_POOL), repayBase, loanBase],
    typeArguments: [SUI_TYPE, USDC_TYPE]
  });

  tx.transferObjects([borrowedBaseCoin], tx.pure.address(operatorAddress));

  console.log('Simulating 3-corridor transaction on Sui...');
  const sim = await client.simulateTransaction({ transaction: tx, include: { effects: true } });
  const fx = sim.Transaction?.effects || sim.effects;
  console.log('Sim status:', JSON.stringify(fx?.status));
}

testSim25().catch(console.error);
