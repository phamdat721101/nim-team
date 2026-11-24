import { createPublicClient, http, formatUnits, parseAbi } from 'viem';
import { base, arbitrum } from 'viem/chains';
import { fetchScaledMorphoPositions } from './unified-tri-chain-sentinel.ts';
import { evaluateArcadia5FactorUniverse } from './lib/arcadia-5factor-engine.js';

const clientBase = createPublicClient({ chain: base, transport: http('https://mainnet.base.org') });
const clientArb = createPublicClient({ chain: arbitrum, transport: http('https://arb1.arbitrum.io/rpc') });

interface VulnerablePosition {
  chain: string;
  protocol: string;
  market: string;
  user: string;
  debtUsd: number;
  collateralUsd: number;
  healthFactor: number;
  bufferPct: number;
  estBountyUsd: number;
  uncollateralizedFlashVenue: string;
  collateralAsset: string;
  loanAsset: string;
}

async function scanDownturnOpportunities() {
  console.log('================================================================================');
  console.log('       LIVE DEEP DOWNTURN LIQUIDATION AUDIT & VULNERABILITY INVENTORY           ');
  console.log('================================================================================\n');

  const vulnerable: VulnerablePosition[] = [];

  // 1. Fetch live Morpho Blue positions via verified production query
  const morphoPositions = await fetchScaledMorphoPositions().catch(() => []);
  console.log(`Fetched ${morphoPositions.length} vulnerable Morpho borrowing positions from Blue API.`);

  for (const item of morphoPositions) {
    const debtUsd = Number(item.state?.borrowAssetsUsd || 0);
    const collatUsd = Number(item.state?.collateralUsd || 0);
    const hf = Number(item.healthFactor || 2.0);
    const chainId = item.market.morphoBlue.chain.id;
    const chainName = chainId === 8453 ? 'Base' : 'Arbitrum';
    const lltv = Number(item.market.lltv) / 1e18;
    const lif = 1 / (1 - (1 - lltv) * 0.5); // liquidation incentive factor
    const bonusRate = Math.min(lif - 1, 0.15); // capped bonus rate
    const bounty = debtUsd * bonusRate;

    vulnerable.push({
      chain: chainName,
      protocol: 'Morpho Blue',
      market: `${item.market.collateralAsset.symbol}/${item.market.loanAsset.symbol}`,
      user: item.user.address,
      debtUsd,
      collateralUsd: collatUsd,
      healthFactor: hf,
      bufferPct: (hf - 1.0) * 100,
      estBountyUsd: bounty,
      uncollateralizedFlashVenue: 'Morpho 0% / Balancer 0%',
      collateralAsset: item.market.collateralAsset.symbol,
      loanAsset: item.market.loanAsset.symbol
    });
  }

  // 2. Scan Arcadia Finance Whales
  const arcadiaWhales = await evaluateArcadia5FactorUniverse(clientBase).catch(() => []);
  for (const a of arcadiaWhales) {
    if (a.healthFactor <= 1.25 && a.outstandingDebtUsd >= 500) {
      vulnerable.push({
        chain: 'Base',
        protocol: 'Arcadia Finance v2',
        market: `Account #${a.accountIndex} (CL LP)`,
        user: a.accountAddress,
        debtUsd: a.outstandingDebtUsd,
        collateralUsd: a.collateralValuationUsd,
        healthFactor: a.healthFactor,
        bufferPct: a.distanceToLiquidationPct,
        estBountyUsd: a.totalNetBountyUsd,
        uncollateralizedFlashVenue: 'Morpho Blue 0%',
        collateralAsset: 'Slipstream LP NFT',
        loanAsset: 'USDC'
      });
    }
  }

  // 3. Scan Arbitrum Aave v3 Monitored Whales
  const AAVE_POOL_ARBITRUM = '0x794a61358D6845594F94dc1DB02A252b5b4814aD';
  const aaveTargets = [
    { label: 'weETH/WETH Mega-Whale', address: '0x13b3970b56db3645b0351783cfd81b23835f1190', debtToken: 'WETH', collatToken: 'weETH' },
    { label: 'USDC/WETH Whale', address: '0x4384210d760f3801ea07fbe51a141bdf06ce274a', debtToken: 'WETH', collatToken: 'USDC' },
    { label: 'WETH/USDC Whale', address: '0x1921356f966050b1e32560cd8feea66687fb40a9', debtToken: 'USDC', collatToken: 'WETH' }
  ];
  const aaveAbi = parseAbi([
    'function getUserAccountData(address user) view returns (uint256, uint256, uint256, uint256, uint256, uint256)'
  ]);

  for (const t of aaveTargets) {
    try {
      const data = await clientArb.readContract({
        address: AAVE_POOL_ARBITRUM,
        abi: aaveAbi,
        functionName: 'getUserAccountData',
        args: [t.address as `0x${string}`]
      });
      const debtUsd = Number(formatUnits(data[1], 8));
      const collatUsd = Number(formatUnits(data[0], 8));
      const hf = Number(formatUnits(data[5], 18));
      if (hf <= 1.15) {
        vulnerable.push({
          chain: 'Arbitrum',
          protocol: 'Aave v3',
          market: t.label,
          user: t.address,
          debtUsd,
          collateralUsd: collatUsd,
          healthFactor: hf,
          bufferPct: (hf - 1.0) * 100,
          estBountyUsd: (debtUsd * 0.5) * 0.045, // 50% close factor, 4.5% net bonus
          uncollateralizedFlashVenue: 'Balancer 0% / Aave 0.05%',
          collateralAsset: t.collatToken,
          loanAsset: t.debtToken
        });
      }
    } catch {}
  }

  // 4. Scan Sui Lending Whales (NAVI Protocol)
  try {
    const { initSuiContext } = await import('./lib/sui-operator.js');
    const { evaluateVector2PythJIT } = await import('./lib/sui-vector2-engine.js');
    const suiCtx = initSuiContext();
    const suiWhales = await evaluateVector2PythJIT(suiCtx).catch(() => []);
    for (const s of suiWhales) {
      if (s.currentHf <= 1.15) {
        vulnerable.push({
          chain: 'Sui',
          protocol: 'NAVI Protocol',
          market: `${s.collateralAsset}/${s.debtAsset}`,
          user: s.targetAccount,
          debtUsd: s.debtNotionalUsd,
          collateralUsd: s.debtNotionalUsd * s.currentHf,
          healthFactor: s.currentHf,
          bufferPct: (s.currentHf - 1.0) * 100,
          estBountyUsd: s.estNetBountyUsd,
          uncollateralizedFlashVenue: 'DeepBook v3 0%',
          collateralAsset: s.collateralAsset,
          loanAsset: s.debtAsset
        });
      }
    }
  } catch {}

  // Sort by vulnerability (lowest health factor first)
  vulnerable.sort((a, b) => a.healthFactor - b.healthFactor);

  console.log(`\nFound ${vulnerable.length} HIGH-PRIORITY VULNERABLE TARGETS DURING DOWNTURN:\n`);
  console.log('Chain    | Protocol      | Market / Asset        | Debt (USD)   | HF       | Buffer % | Est. Bounty  | Unwind Asset');
  console.log('---------|---------------|-----------------------|--------------|----------|----------|--------------|-------------');
  for (const v of vulnerable) {
    const isImminent = v.bufferPct < 0.5 ? '🚨' : (v.bufferPct < 2.0 ? '⚡' : '🟡');
    console.log(
      `${v.chain.padEnd(8)} | ${v.protocol.padEnd(13)} | ${v.market.padEnd(21)} | $${Math.round(v.debtUsd).toLocaleString().padStart(10)} | ${v.healthFactor.toFixed(4)} | ${isImminent} ${v.bufferPct.toFixed(2).padStart(5)}% | $${Math.round(v.estBountyUsd).toLocaleString().padStart(10)} | ${v.collateralAsset}`
    );
  }

  const totalBounties = vulnerable.reduce((acc, v) => acc + v.estBountyUsd, 0);
  const totalDebt = vulnerable.reduce((acc, v) => acc + v.debtUsd, 0);
  console.log('\n================================================================================');
  console.log(`TOTAL MONITORED VULNERABLE DEBT:   $${Math.round(totalDebt).toLocaleString()} USD`);
  console.log(`TOTAL AVAILABLE BOUNTY POOL:      +$${Math.round(totalBounties).toLocaleString()} USD`);
  console.log('================================================================================\n');
}

scanDownturnOpportunities().catch(console.error);
