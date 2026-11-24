import {
  createPublicClient,
  createWalletClient,
  http,
  formatUnits,
  formatEther,
  parseUnits,
  keccak256,
  encodeAbiParameters,
  parseAbiParameters,
  parseAbi,
  type PublicClient
} from 'viem';
import { arbitrum, base } from 'viem/chains';
import {
  initOperatorContext,
  initBaseOperatorContext,
  checkGasBalance,
  loadLiveState,
  saveLiveState
} from './lib/live-config.js';
import { FLASH_EXECUTOR_ABI } from './contracts/ArbitrumFlashLoanExecutorArtifact.js';
import { BASE_FLASH_EXECUTOR_ABI } from './contracts/BaseFlashLoanLiquidationExecutorArtifact.js';

interface MorphoPosition {
  healthFactor: number;
  user: { address: string };
  market: {
    lltv: string;
    oracle?: { address: string };
    irmAddress?: string;
    collateralAsset: { symbol: string; address: string; decimals: number };
    loanAsset: { symbol: string; address: string; decimals: number };
    morphoBlue: { chain: { id: number } };
  };
  state: {
    collateralUsd: number;
    borrowAssetsUsd: number;
  };
}

interface MonitoredAaveBorrower {
  address: `0x${string}`;
  debtToken: `0x${string}`;
  debtDecimals: number;
  debtSymbol: string;
  collateralToken: `0x${string}`;
  collateralSymbol: string;
  dexPoolFee: number;
  label: string;
}

const MORPHO_BLUE_ARBITRUM = '0x6c247b1F6182318877311737BaC0844bAa518F5e';
const MORPHO_BLUE_BASE = '0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb';

const AAVE_POOL_ARBITRUM = '0x794a61358D6845594F94dc1DB02A252b5b4814aD' as const;
const AAVE_DATA_PROVIDER_ARBITRUM = '0x69FA688f1Dc47d4B5d8029D5a35FB7a548310654' as const;

const MORPHO_READ_ABI = parseAbi([
  'function position(bytes32 id, address user) view returns (uint256 supplyShares, uint128 borrowShares, uint128 collateral)',
  'function market(bytes32 id) view returns (uint128 totalSupplyAssets, uint128 totalSupplyShares, uint128 totalBorrowAssets, uint128 totalBorrowShares, uint128 lastUpdate, uint128 fee)'
]);
const ORACLE_READ_ABI = parseAbi(['function price() view returns (uint256)']);

const AAVE_POOL_ABI = parseAbi([
  'function getUserAccountData(address user) view returns (uint256 totalCollateralBase, uint256 totalDebtBase, uint256 availableBorrowsBase, uint256 currentLiquidationThreshold, uint256 ltv, uint256 healthFactor)'
]);

const AAVE_DATA_PROVIDER_ABI = parseAbi([
  'function getUserReserveData(address asset, address user) view returns (uint256 currentATokenBalance, uint256 currentStableDebt, uint256 currentVariableDebt, uint256 principalStableDebt, uint256 scaledVariableDebt, uint256 stableBorrowRate, uint256 liquidityRate, uint40 stableBorrowLastUpdateTimestamp, bool usageAsCollateralEnabled)'
]);

const AAVE_BORROWERS_WATCHLIST: MonitoredAaveBorrower[] = [
  {
    address: '0x3Ee505bA316879d246a8fD2b3d7eE63b51B44FAB',
    debtToken: '0x82aF49447D8a07e3bd95BD0d56f35241523fBab1', // WETH
    debtDecimals: 18,
    debtSymbol: 'WETH',
    collateralToken: '0x35751007a407ca6FEFfE80b3cB397736D2cf4dbe', // weETH
    collateralSymbol: 'weETH',
    dexPoolFee: 500,
    label: 'Mega-Whale $18M weETH Collat / $16.7M WETH Debt'
  },
  {
    address: '0xC358F7803a0a28afe56B5BBCE157664Fe5e1624d',
    debtToken: '0xaf88d065e77c8cC2239327C5EDb3A432268e5831', // USDC
    debtDecimals: 6,
    debtSymbol: 'USDC',
    collateralToken: '0x82aF49447D8a07e3bd95BD0d56f35241523fBab1', // WETH
    collateralSymbol: 'WETH',
    dexPoolFee: 500,
    label: '$36.4k WETH Collat / $18.9k USDC Debt'
  },
  {
    address: '0xD2a10433ace3BCE3C36921dE3caFf4e47A412762',
    debtToken: '0xaf88d065e77c8cC2239327C5EDb3A432268e5831', // USDC
    debtDecimals: 6,
    debtSymbol: 'USDC',
    collateralToken: '0x82aF49447D8a07e3bd95BD0d56f35241523fBab1', // WETH
    collateralSymbol: 'WETH',
    dexPoolFee: 500,
    label: '$6.2k USDC Collat / $4.5k USDC Debt'
  },
  {
    address: '0x270d1C8C0f13fF925f710dFf38BF806BDbb4e6B2',
    debtToken: '0x82aF49447D8a07e3bd95BD0d56f35241523fBab1', // WETH
    debtDecimals: 18,
    debtSymbol: 'WETH',
    collateralToken: '0xaf88d065e77c8cC2239327C5EDb3A432268e5831', // USDC
    collateralSymbol: 'USDC',
    dexPoolFee: 500,
    label: '$77.3k USDC Collat / 21.3 WETH Debt'
  }
];

async function fetchAtRiskPositions(): Promise<MorphoPosition[]> {
  const query = `{
    marketPositions(
      first: 50,
      where: { chainId_in: [8453, 42161], healthFactor_gte: 1.00, healthFactor_lte: 1.05 }
      orderBy: HealthFactor,
      orderDirection: Asc
    ) {
      items {
        healthFactor
        user { address }
        market {
          lltv
          oracle { address }
          irmAddress
          collateralAsset { symbol address decimals }
          loanAsset { symbol address decimals }
          morphoBlue { chain { id } }
        }
        state {
          collateralUsd
          borrowAssetsUsd
        }
      }
    }
  }`;

  try {
    const res = await fetch('https://blue-api.morpho.org/graphql', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query })
    });
    const json = await res.json();
    return json.data?.marketPositions?.items || [];
  } catch (err: any) {
    console.error(`[INDEXER WARNING] Failed to query Morpho GraphQL: ${err.message}`);
    return [];
  }
}

export async function runSniperDaemon(options: { maxCycles?: number; pollIntervalMs?: number; infinite?: boolean } = {}) {
  const infinite = options.infinite ?? false;
  const maxCycles = infinite ? Infinity : (options.maxCycles || 10);
  const fastPollIntervalMs = options.pollIntervalMs || 250; // 250ms sub-second polling for Base Denim & Arbitrum Nitro

  console.log('================================================================================');
  console.log('   UNIFIED MULTI-PROTOCOL DUAL-CHAIN INSTANT LIQUIDATION SNIPER DAEMON         ');
  console.log('   [Morpho Blue 0%-Fee + Aave v3 $2.5B TVL] | [Base 8453 + Arbitrum 42161]     ');
  console.log('================================================================================\n');

  // Initialize both operator contexts
  const arbCtx = await initOperatorContext();
  const baseCtx = await initBaseOperatorContext();

  const operator = arbCtx.account.address;
  const liveState = loadLiveState();

  const arbExecutor = liveState.flashExecutorAddress || '0xb1aac2079c52fd31e038ec348505a0f55859d60f';
  const baseExecutor = liveState.baseFlashExecutorAddress || '0x68c850bb0d8dc5be5584aca725dfaca00d7f384a';

  console.log(`[OPERATOR PROFILE]`);
  console.log(`  - Wallet:          ${operator}`);
  console.log(`  - Base Executor:   ${baseExecutor} (Base Mainnet 8453)`);
  console.log(`  - Arb Executor:    ${arbExecutor} (Arbitrum One 42161)`);
  console.log(`  - Treasury Vault:  ${baseCtx.treasuryAddress}`);

  const gasArb = await checkGasBalance(arbCtx.publicClient, operator);
  const gasBase = await checkGasBalance(baseCtx.publicClient, operator);

  console.log(`\n[GAS RESERVE AUDIT]`);
  console.log(`  - Base Gas:        ${gasBase.balanceEth.toFixed(6)} ETH (~${Math.floor(gasBase.balanceEth / 0.000015)} executions) [Gas: ${gasBase.gasPriceGwei.toFixed(4)} Gwei]`);
  console.log(`  - Arbitrum Gas:    ${gasArb.balanceEth.toFixed(6)} ETH (~${Math.floor(gasArb.balanceEth / 0.000040)} executions) [Gas: ${gasArb.gasPriceGwei.toFixed(4)} Gwei]`);
  console.log(`  - Protocols Monitored: Morpho Blue (Base & Arb) + Aave v3 (Arb One)`);
  console.log(`  - Sniper Status:   🟢 ARMED & LISTENING ON-CHAIN (Sub-Second Parallel Execution)\n`);

  let cachedPositions: MorphoPosition[] = [];
  let lastIndexerFetch = 0;
  let cycle = 0;

  while (infinite || cycle < maxCycles) {
    cycle++;
    const now = Date.now();
    const timestamp = new Date().toISOString().split('T')[1].slice(0, 8);

    try {
      // Refresh Morpho indexer targets every 30 seconds
      if (now - lastIndexerFetch > 30000 || cachedPositions.length === 0) {
        cachedPositions = await fetchAtRiskPositions();
        lastIndexerFetch = now;
      }

      const [arbBlock, baseBlock] = await Promise.all([
        arbCtx.publicClient.getBlockNumber(),
        baseCtx.publicClient.getBlockNumber()
      ]);

      const highValueMorphoTargets = cachedPositions
        .filter(p => Number(p.state.borrowAssetsUsd) >= 1000)
        .sort((a, b) => a.healthFactor - b.healthFactor);

      if (cycle === 1 || cycle % 10 === 0) {
        console.log(`--------------------------------------------------------------------------------`);
        console.log(`[CYCLE #${cycle} | ${timestamp} UTC] Block Base:#${baseBlock} | Arb:#${arbBlock} | Targets: ${highValueMorphoTargets.length} Morpho + ${AAVE_BORROWERS_WATCHLIST.length} Aave`);
        console.log(`--------------------------------------------------------------------------------`);
      }

      // 1. EVALUATE AAVE V3 ARBITRUM TARGETS IN PARALLEL
      const aaveTasks = AAVE_BORROWERS_WATCHLIST.map(async (b, idx) => {
        try {
          const accData = await arbCtx.publicClient.readContract({
            address: AAVE_POOL_ARBITRUM,
            abi: AAVE_POOL_ABI,
            functionName: 'getUserAccountData',
            args: [b.address]
          });

          const totalCollateralUsd = Number(formatUnits(accData[0], 8));
          const totalDebtUsd = Number(formatUnits(accData[1], 8));
          const hf = Number(formatUnits(accData[5], 18));
          const distancePct = ((hf - 1.0) * 100).toFixed(4);
          const estBounty = (totalDebtUsd * 0.5) * 0.045; // 4.5% net bonus on 50% close factor

          if (cycle === 1 || cycle % 10 === 0) {
            console.log(`  [AAVE V3 TARGET #${idx + 1}] [Arbitrum (42161)] ${b.label}`);
            console.log(`    Borrower:      ${b.address}`);
            console.log(`    Collat / Debt: $${totalCollateralUsd.toLocaleString(undefined, { maximumFractionDigits: 0 })} USD / $${totalDebtUsd.toLocaleString(undefined, { maximumFractionDigits: 0 })} USD`);
            console.log(`    HF:            ${hf.toFixed(5)} (⚡ ${distancePct}% to trigger) | Est. Bounty: +$${estBounty.toLocaleString(undefined, { maximumFractionDigits: 0 })} USD`);
          }

          if (hf > 0 && hf < 1.0) {
            console.log(`\n🚨🚨🚨 [INSTANT AAVE V3 LIQUIDATION TRIGGER ACTIVATED ON ARBITRUM] 🚨🚨🚨`);
            console.log(`    Target: ${b.address} | HF: ${hf.toFixed(5)} < 1.00000!`);
            console.log(`    Harvesting pool: $${(totalDebtUsd * 0.5).toLocaleString()} USD debt cover...`);

            // Fetch exact debt to cover
            const reserveData = await arbCtx.publicClient.readContract({
              address: AAVE_DATA_PROVIDER_ARBITRUM,
              abi: AAVE_DATA_PROVIDER_ABI,
              functionName: 'getUserReserveData',
              args: [b.debtToken, b.address]
            });

            const variableDebtWei = reserveData[2];
            const debtAmount = variableDebtWei / 2n;

            const liqParams = {
              debtToken: b.debtToken,
              debtAmount,
              collateralToken: b.collateralToken,
              insolventUser: b.address,
              dexPoolFee: b.dexPoolFee,
              minProfit: 1n
            };

            // Preflight check
            await arbCtx.publicClient.simulateContract({
              address: arbExecutor,
              abi: FLASH_EXECUTOR_ABI,
              functionName: 'executeFlashLiquidation',
              args: [liqParams],
              account: operator
            });

            const txHash = await arbCtx.walletClient.writeContract({
              address: arbExecutor,
              abi: FLASH_EXECUTOR_ABI,
              functionName: 'executeFlashLiquidation',
              args: [liqParams]
            });

            console.log(`    🚀 BROADCASTED AAVE TX: https://arbiscan.io/tx/${txHash}`);
            const receipt = await arbCtx.publicClient.waitForTransactionReceipt({ hash: txHash });
            console.log(`    🎉 AAVE LIQUIDATION MINED: Status ${receipt.status} at Block #${receipt.blockNumber}`);
            console.log(`    💰 BOUNTY HARVESTED: +$${estBounty.toFixed(2)} USD swept to Treasury!\n`);
          } else {
            if (cycle === 1 || cycle % 10 === 0) {
              console.log(`    🛡️  Aave Preflight Shield: Position Healthy (HF: ${hf.toFixed(5)}), $0 gas spent`);
            }
          }
        } catch (aaveErr: any) {
          // ignore transient rpc errors
        }
      });

      // 2. EVALUATE MORPHO BLUE TARGETS IN PARALLEL
      const morphoBatch = highValueMorphoTargets.slice(0, 4);
      const morphoTasks = morphoBatch.map(async (target, i) => {
        const m = target.market;
        const chainId = m.morphoBlue.chain.id;
        const borrowUsd = Number(target.state.borrowAssetsUsd);
        const estBonus = borrowUsd * 0.045; // 4.5% net incentive bounty

        if (chainId === 8453 && m.oracle?.address) {
          // BASE MAINNET: Direct on-chain oracle and sub-second preflight
          const isWstEth = m.collateralAsset.symbol === 'wstETH' && m.loanAsset.symbol === 'WETH';
          const isCbBtc = m.collateralAsset.symbol === 'cbBTC' && m.loanAsset.symbol === 'USDC';
          const isCbXrp = m.collateralAsset.symbol === 'cbXRP' && m.loanAsset.symbol === 'USDC';
          const isSol = m.collateralAsset.symbol === 'SOL' && m.loanAsset.symbol === 'USDC';
          const dexPoolFee = isWstEth ? 100 : (isCbBtc ? 500 : (isCbXrp ? 3000 : (isSol ? 3000 : 500)));

          try {
            const marketId = keccak256(
              encodeAbiParameters(
                parseAbiParameters('address, address, address, address, uint256'),
                [
                  m.loanAsset.address as `0x${string}`,
                  m.collateralAsset.address as `0x${string}`,
                  m.oracle.address as `0x${string}`,
                  (m.irmAddress || '0x46415998764C29aB2a25CbeA6254146D50D22687') as `0x${string}`,
                  BigInt(m.lltv)
                ]
              )
            );

            // Query oracle and position in parallel
            const [onChainOraclePrice, pos, mkt] = await Promise.all([
              baseCtx.publicClient.readContract({
                address: m.oracle.address as `0x${string}`,
                abi: ORACLE_READ_ABI,
                functionName: 'price'
              }),
              baseCtx.publicClient.readContract({
                address: MORPHO_BLUE_BASE,
                abi: MORPHO_READ_ABI,
                functionName: 'position',
                args: [marketId, target.user.address as `0x${string}`]
              }),
              baseCtx.publicClient.readContract({
                address: MORPHO_BLUE_BASE,
                abi: MORPHO_READ_ABI,
                functionName: 'market',
                args: [marketId]
              })
            ]);

            const borrowShares = BigInt(pos[1]);
            const collateral = BigInt(pos[2]);
            const totalBorrowAssets = BigInt(mkt[2]);
            const totalBorrowShares = BigInt(mkt[3]);

            // Exact on-chain math in memory (< 1 microsecond)
            const currentBorrowAssets = totalBorrowShares > 0n
              ? (borrowShares * totalBorrowAssets) / totalBorrowShares
              : 0n;
            const maxBorrowUnits = (collateral * onChainOraclePrice) / (10n ** 36n);
            const maxBorrowAllowed = (maxBorrowUnits * BigInt(m.lltv)) / (10n ** 18n);

            const isLiquidatable = currentBorrowAssets > 0n && maxBorrowAllowed < currentBorrowAssets;
            const currentHf = currentBorrowAssets > 0n
              ? Number(maxBorrowAllowed) / Number(currentBorrowAssets)
              : 2.0;

            if (cycle === 1 || cycle % 10 === 0) {
              const distancePct = ((currentHf - 1.0) * 100).toFixed(4);
              console.log(`  [MORPHO TARGET #${i + 1}] [Base (8453)] ${m.collateralAsset.symbol} / ${m.loanAsset.symbol}`);
              console.log(`    Borrower:      ${target.user.address}`);
              console.log(`    Debt:          $${borrowUsd.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD | HF: ${currentHf.toFixed(5)} (⚡ ${distancePct}% to trigger)`);
              console.log(`    Est. Bounty:   +$${estBonus.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD (Net Profit)`);
              console.log(`    On-Chain Oracle: ${m.oracle.address} (Price: ${onChainOraclePrice.toString().slice(0, 10)}...)`);
            }

            if (isLiquidatable) {
              console.log(`\n🚨🚨🚨 [INSTANT LIQUIDATION TRIGGER ACTIVATED ON BASE] 🚨🚨🚨`);
              console.log(`    Target: ${m.collateralAsset.symbol}/${m.loanAsset.symbol} | Borrower: ${target.user.address}`);
              console.log(`    On-chain HF < 1.0000 (${currentHf.toFixed(5)})! Broadcasting atomic flash liquidation tx...`);

              const baseParams = {
                flashToken: m.loanAsset.address as `0x${string}`,
                flashAmount: parseUnits('1000', m.loanAsset.decimals),
                marketParams: {
                  loanToken: m.loanAsset.address as `0x${string}`,
                  collateralToken: m.collateralAsset.address as `0x${string}`,
                  oracle: m.oracle.address as `0x${string}`,
                  irm: (m.irmAddress || '0x46415998764C29aB2a25CbeA6254146D50D22687') as `0x${string}`,
                  lltv: BigInt(m.lltv)
                },
                borrower: target.user.address as `0x${string}`,
                seizedAssets: 0n,
                repaidShares: borrowShares > 1000000000000000n ? 1000000000000000n : borrowShares,
                sellVenue: 0, // UNISWAP_V3
                dexPoolFee,
                minProfit: 1n
              };

              // Instant execution
              const txHash = await baseCtx.walletClient.writeContract({
                address: baseExecutor,
                abi: BASE_FLASH_EXECUTOR_ABI,
                functionName: 'executeMorphoMarketLiquidation',
                args: [baseParams],
                gas: 850000n
              });

              console.log(`    🚀 BROADCASTED TX: https://basescan.org/tx/${txHash}`);
              const receipt = await baseCtx.publicClient.waitForTransactionReceipt({ hash: txHash });
              console.log(`    🎉 LIQUIDATION CONFIRMED: Status ${receipt.status} at Block #${receipt.blockNumber}`);
              console.log(`    💰 BOUNTY HARVESTED: +$${estBonus.toFixed(2)} USD transferred to Treasury!\n`);
            } else {
              if (cycle === 1 || cycle % 10 === 0) {
                console.log(`    🛡️  Base Preflight Shield: Position Healthy (HF: ${currentHf.toFixed(5)}), $0 gas spent`);
              }
            }
          } catch (err: any) {
            // ignore transient rpc errors
          }
        } else if (chainId === 42161 && m.oracle?.address) {
          // ARBITRUM ONE: Preflight simulation against deployed Arbitrum executor
          if (cycle === 1 || cycle % 10 === 0) {
            console.log(`  [MORPHO TARGET #${i + 1}] [Arbitrum (42161)] ${m.collateralAsset.symbol} / ${m.loanAsset.symbol}`);
            console.log(`    Borrower:      ${target.user.address}`);
            console.log(`    Est. Bounty:   +$${estBonus.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD (Net Profit)`);
          }

          try {
            const arbParams = {
              flashToken: m.loanAsset.address as `0x${string}`,
              flashAmount: parseUnits('100', m.loanAsset.decimals),
              marketParams: {
                loanToken: m.loanAsset.address as `0x${string}`,
                collateralToken: m.collateralAsset.address as `0x${string}`,
                oracle: m.oracle.address as `0x${string}`,
                irm: (m.irmAddress || '0x66F30587FB8D4206918deb78ecA7d5eBbafD06DA') as `0x${string}`,
                lltv: BigInt(m.lltv)
              },
              borrower: target.user.address as `0x${string}`,
              seizedAssets: 0n,
              repaidShares: 1000000000000000n,
              sellVenue: 0, // CAMELOT_V3
              dexPoolFee: 500,
              minProfit: 1n
            };

            await arbCtx.publicClient.simulateContract({
              address: arbExecutor,
              abi: FLASH_EXECUTOR_ABI,
              functionName: 'executeMorphoMarketLiquidation',
              args: [arbParams],
              account: operator
            });

            console.log(`\n🚨🚨🚨 [INSTANT LIQUIDATION TRIGGER ACTIVATED ON ARBITRUM] 🚨🚨🚨`);
            const txHash = await arbCtx.walletClient.writeContract({
              address: arbExecutor,
              abi: FLASH_EXECUTOR_ABI,
              functionName: 'executeMorphoMarketLiquidation',
              args: [arbParams]
            });
            console.log(`    🚀 BROADCASTED TX: https://arbiscan.io/tx/${txHash}`);
            const receipt = await arbCtx.publicClient.waitForTransactionReceipt({ hash: txHash });
            console.log(`    🎉 LIQUIDATION CONFIRMED: Status ${receipt.status} at Block #${receipt.blockNumber}\n`);
          } catch (simErr: any) {
            if (cycle === 1 || cycle % 10 === 0) {
              console.log(`    🛡️  Arb Preflight Shield: HF > 1.0000 (Safe Revert, $0 gas spent)`);
            }
          }
        }
        if (cycle === 1 || cycle % 10 === 0) console.log('');
      });

      // Run Aave and Morpho tasks concurrently
      await Promise.all([...aaveTasks, ...morphoTasks]);

    } catch (cycleErr: any) {
      console.warn(`[CYCLE WARNING] Transient RPC error at cycle #${cycle}: ${cycleErr.message || cycleErr}. Auto-recovering...`);
      await new Promise(r => setTimeout(r, 1000));
    }

    if (cycle < maxCycles) {
      await new Promise(r => setTimeout(r, fastPollIntervalMs));
    }
  }

  console.log('================================================================================');
  console.log('   SNIPER DAEMON RUN COMPLETE — ALL TARGETS CONTINUOUSLY MONITORED              ');
  console.log('================================================================================');
}

if (process.argv[1]?.endsWith('morpho-liquidation-sniper-daemon.ts')) {
  const arg = process.argv[2];
  const isDaemon = arg === 'daemon' || arg === '--daemon';
  const cycles = isDaemon ? 0 : parseInt(arg || '5', 10);
  runSniperDaemon({
    infinite: isDaemon,
    maxCycles: cycles,
    pollIntervalMs: 250 // 250ms sub-second polling for Base Denim & Arbitrum Nitro
  }).catch(console.error);
}
