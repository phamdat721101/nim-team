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

async function simulate1000DollarSwap() {
  loadEnv();
  const { loadSuiOperatorWallet } = await import('/Users/phamdat/.flashloan-agent/flashloan-skill/dist/sui/wallet.js');
  const client = new SuiGrpcClient({ baseUrl: 'https://fullnode.mainnet.sui.io:443', network: 'mainnet' });
  const cetus = new AggregatorClient({});
  const wallet = loadSuiOperatorWallet();
  const operatorAddress = wallet.toSuiAddress();

  const SUI_TYPE = '0x0000000000000000000000000000000000000000000000000000000000000002::sui::SUI';
  const USDC_TYPE = '0xdba34672e30cb065b1f93e3ab55318768fd6fef66c15942c9f7cb846e2f900e7::usdc::USDC';
  const DEEPBOOK_PACKAGE_ID = '0x337f4f4f6567fcd778d5454f27c16c70e2f274cc6377ea6249ddf491482ef497';
  const DEEPBOOK_SUI_USDC_POOL = '0xe05dafb5133bcffb8d59f4e12465dc0e9faeaa05e3e342a08fe135800e3e4407';

  const borrowSuiUnits = 50_000_000_000_000n; // 50,000 SUI
  const swap1kMist = 445_000_000_000; // 445 SUI = $1,000 USD

  // Test swapping 445 SUI into SUI/USDC (the deepest pool on Sui)
  const r1 = await cetus.findRouters({ from: SUI_TYPE, target: USDC_TYPE, amount: swap1kMist, byAmountIn: true });
  const mid = Number(r1!.amountOut.toString());
  const r2 = await cetus.findRouters({ from: USDC_TYPE, target: SUI_TYPE, amount: mid, byAmountIn: true });
  const out = Number(r2!.amountOut.toString());

  console.log(`445 SUI swap: In ${swap1kMist} -> Mid ${mid} USDC -> Out ${out} SUI`);
  console.log(`Deficit: ${swap1kMist - out} MIST (${(swap1kMist - out)/1e9} SUI)`);

  const tx = new Transaction();
  tx.setSender(operatorAddress);
  tx.setGasBudget(15_000_000);

  const [borrowedBaseCoin, loanBase] = tx.moveCall({
    target: `${DEEPBOOK_PACKAGE_ID}::pool::borrow_flashloan_base`,
    arguments: [tx.object(DEEPBOOK_SUI_USDC_POOL), tx.pure.u64(borrowSuiUnits)],
    typeArguments: [SUI_TYPE, USDC_TYPE]
  });

  const [tradeCoin] = tx.splitCoins(borrowedBaseCoin, [tx.pure.u64(swap1kMist)]);
  const h1 = await cetus.routerSwap({ router: r1!, txb: tx as any, inputCoin: tradeCoin, slippage: 0.05 });
  const h2 = await cetus.routerSwap({ router: r2!, txb: tx as any, inputCoin: h1, slippage: 0.05 });

  tx.mergeCoins(borrowedBaseCoin, [h2]);

  // Try to repay the full 50,000 SUI
  const [repayBase] = tx.splitCoins(borrowedBaseCoin, [tx.pure.u64(borrowSuiUnits)]);
  tx.moveCall({
    target: `${DEEPBOOK_PACKAGE_ID}::pool::return_flashloan_base`,
    arguments: [tx.object(DEEPBOOK_SUI_USDC_POOL), repayBase, loanBase],
    typeArguments: [SUI_TYPE, USDC_TYPE]
  });

  tx.transferObjects([borrowedBaseCoin], tx.pure.address(operatorAddress));

  console.log('\nSimulating on Sui gRPC...');
  try {
    const sim = await client.simulateTransaction({ transaction: tx, include: { effects: true } });
    console.log('Simulation Raw Result:', JSON.stringify(sim, null, 2));
  } catch (err: any) {
    console.error('Simulation Threw Error:', err.message);
  }
}

simulate1000DollarSwap().catch(console.error);
