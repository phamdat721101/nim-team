import { createPublicClient, http, parseUnits, formatUnits, formatEther, getAddress, parseAbi } from 'viem';
import { arbitrum } from 'viem/chains';
import { initOperatorContext } from './lib/live-config.js';
import { FLASH_EXECUTOR_ABI } from './contracts/ArbitrumFlashLoanExecutorArtifact.js';

const client = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });

const TOKENS = {
  USDC: getAddress('0xaf88d065e77c8cC2239327C5EDb3A432268e5831'),
  USDT: getAddress('0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9'),
  WETH: getAddress('0x82aF49447D8a07e3bd95BD0d56f35241523fBab1'),
  ARB: getAddress('0x912CE59144191C1204E64559FE8253a0e49E6548'),
  WBTC: getAddress('0x2f2a2543B76A4166549F7aaB2e75Bef0aefC5B0f'),
  weETH: getAddress('0x35751007a407ca6FEFfE80b3cB397736D2cf4dbe'),
  wstETH: getAddress('0x5979D7b546E38E414F7E9822514be443A4800529')
};

const AAVE_POOL = getAddress('0x794a61358D6845594F94dc1DB02A252b5b4814aD');
const AAVE_POOL_ABI = parseAbi([
  'function getUserAccountData(address user) external view returns (uint256 totalCollateralBase, uint256 totalDebtBase, uint256 availableBorrowsBase, uint256 currentLiquidationThreshold, uint256 ltv, uint256 healthFactor)'
]);

const BORROWERS = [
  '0x270d1C5eB8771A1FE0C1e03157A3C4c7a6b4e6B2', // HF ~ 1.0099
  '0xC358F7e049d566374f4b232670D980c6e1e1624d', // HF ~ 1.0459
  '0x9F74dD3a8A8Ab82a7f5a7e6b72dAcD4fe7e82442', // HF ~ 1.0579
  '0x2782f8a846175e5ebE6b92a275468538e10A15d4', // HF ~ 1.0501
  '0xD2a10410cb23B6e9c4fcf432a5C77b819f412762', // HF ~ 1.0563
  '0x5419803126f5343468593a8930773d328cc1e4FA'  // HF ~ 1.0621
];

async function main() {
  console.log('========================================================================');
  console.log('   EVALUATING FLASH LOAN OPPORTUNITIES FOR MIN PROFIT >= $5.00 USD      ');
  console.log('========================================================================\n');

  // 1. Audit Aave v3 Borrowers for Liquidation Bonus (5% bonus on debt)
  console.log('--- Scanning Aave v3 At-Risk Borrowers ---');
  for (const b of BORROWERS) {
    try {
      const data = await client.readContract({
        address: AAVE_POOL,
        abi: AAVE_POOL_ABI,
        functionName: 'getUserAccountData',
        args: [getAddress(b)]
      });
      const colUsd = Number(formatUnits(data[0], 8));
      const debtUsd = Number(formatUnits(data[1], 8));
      const hf = Number(formatUnits(data[5], 18));
      const maxLiqDebt = debtUsd * 0.5;
      const grossBonusUsd = maxLiqDebt * 0.05; // 5% bonus
      const netProfitEst = grossBonusUsd - 0.50; // DEX swap fee & gas

      const isLiq = hf < 1.0;
      console.log(`Borrower: ${b.slice(0, 10)}... | HF: ${hf.toFixed(4)} | Debt: $${debtUsd.toFixed(0)} | Max Bonus: $${grossBonusUsd.toFixed(2)} | Net: $${netProfitEst.toFixed(2)} [${isLiq ? '🚨 LIQUIDATABLE NOW!' : (hf < 1.02 ? '⚠️ IMMINENT (<1%)' : 'MONITORING')}]`);
    } catch {}
  }

  // 2. Audit Deep DEX Sizing Ladders ($1,000 to $50,000) for >= $5 Net Profit
  console.log('\n--- Scanning Deep DEX Pools for >= $5 Net Profit ---');
  const ctx = await initOperatorContext();
  const executor = ctx.executorAddress;

  const dexRoutes = [
    // WETH / USDC: $5 profit at 2720 = 0.00184 WETH ($5 profit constraint)
    { name: 'WETH/USDC (Camelot -> Uni 500)', flash: TOKENS.WETH, dec: 18, target: TOKENS.USDC, buy: 0, sell: 1, fee: 500, sizes: [10000, 20000, 35000, 50000], minProfitUsd: 5.0 },
    { name: 'WETH/USDC (Uni 500 -> Camelot)', flash: TOKENS.WETH, dec: 18, target: TOKENS.USDC, buy: 1, sell: 0, fee: 500, sizes: [10000, 20000, 35000, 50000], minProfitUsd: 5.0 },
    // wstETH / WETH: Camelot <-> Uni 100
    { name: 'wstETH/WETH (Uni 100 -> Camelot)', flash: TOKENS.WETH, dec: 18, target: TOKENS.wstETH, buy: 1, sell: 0, fee: 100, sizes: [10000, 25000, 50000], minProfitUsd: 5.0 },
    { name: 'wstETH/WETH (Camelot -> Uni 100)', flash: TOKENS.WETH, dec: 18, target: TOKENS.wstETH, buy: 0, sell: 1, fee: 100, sizes: [10000, 25000, 50000], minProfitUsd: 5.0 },
    // ARB / USDC: $2,000 to $10,000
    { name: 'ARB/USDC (Pancake 100 -> Camelot)', flash: TOKENS.USDC, dec: 6, target: TOKENS.ARB, buy: 2, sell: 0, fee: 100, sizes: [2000, 5000, 10000], minProfitUsd: 5.0 },
    { name: 'ARB/USDC (Camelot -> Pancake 100)', flash: TOKENS.USDC, dec: 6, target: TOKENS.ARB, buy: 0, sell: 2, fee: 100, sizes: [2000, 5000, 10000], minProfitUsd: 5.0 },
    // WBTC / USDC: $5,000 to $25,000
    { name: 'WBTC/USDC (Uni 500 -> Pancake 500)', flash: TOKENS.USDC, dec: 6, target: TOKENS.WBTC, buy: 1, sell: 2, fee: 500, sizes: [5000, 15000, 25000], minProfitUsd: 5.0 }
  ];

  for (const r of dexRoutes) {
    for (const sz of r.sizes) {
      let flashAmount: bigint;
      let minProfit: bigint;

      if (r.flash === TOKENS.WETH) {
        const ethAmt = sz / 2720;
        flashAmount = parseUnits(ethAmt.toFixed(6), 18);
        const minProfitEth = r.minProfitUsd / 2720;
        minProfit = parseUnits(minProfitEth.toFixed(8), 18);
      } else {
        flashAmount = parseUnits(sz.toString(), r.dec);
        minProfit = parseUnits(r.minProfitUsd.toFixed(r.dec), r.dec);
      }

      try {
        await ctx.publicClient.simulateContract({
          address: executor,
          abi: FLASH_EXECUTOR_ABI,
          functionName: 'executeDexPairArbitrage',
          args: [{
            flashToken: r.flash,
            flashAmount,
            targetToken: r.target,
            buyVenue: r.buy,
            sellVenue: r.sell,
            uniFee: r.fee,
            minProfit
          }],
          account: ctx.account.address
        });
        console.log(`🎉 [SUCCESS] Route ${r.name} at $${sz.toLocaleString()} sizing passed simulation for >= $5.00 net profit!`);
      } catch (err: any) {
        // failed preflight
      }
    }
  }
}

main().catch(console.error);
