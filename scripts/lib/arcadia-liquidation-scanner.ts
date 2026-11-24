import {
  parseAbi,
  formatUnits,
  formatEther,
  getAddress,
  type PublicClient
} from 'viem';

// ============================================================================
// Arcadia Finance Base Mainnet Deployments (100% Verified On-Chain)
// ============================================================================

export const ARCADIA_BASE = {
  accountFactory: getAddress('0xDa14Fdd72345c4d2511357214c5B89A919768e59'),
  liquidator: getAddress('0xA4B0b9fD1d91fA2De44F6ABFd59cC14bA1E1a7Af'),
  usdcLendingPool: getAddress('0x3ec4a293Fb906DD2Cd440c20dECB250DeF141dF1'),
  wethLendingPool: getAddress('0x803ea69c7e87D1d6C86adeB40CB636cC0E6B98E2'),
  cbBtcLendingPool: getAddress('0xa37E9b4369dc20940009030BfbC2088F09645e3B')
};

// ============================================================================
// Contract ABIs
// ============================================================================

export const FACTORY_ABI = parseAbi([
  'function allAccountsLength() view returns (uint256)',
  'function allAccounts(uint256 index) view returns (address)',
  'function ownerOfAccount(address account) view returns (address)',
  'function isAccount(address account) view returns (bool)'
]);

export const LENDING_POOL_ABI = parseAbi([
  'function totalAssets() view returns (uint256)',
  'function totalLiquidity() view returns (uint256)',
  'function asset() view returns (address)',
  'function balanceOf(address account) view returns (uint256)',
  'function convertToAssets(uint256 shares) view returns (uint256)',
  'function getLiquidationParameters() view returns (uint16, uint16, uint16, uint16, uint80)'
]);

export const ACCOUNT_ABI = parseAbi([
  'function creditor() view returns (address)',
  'function getUsedMargin() view returns (uint256)',
  'function getLiquidationValue() view returns (uint256)',
  'function isAccountLiquidatable() view returns (bool)',
  'function isAccountUnhealthy() view returns (bool)',
  'function generateAssetData() view returns (address[] memory assetAddresses, uint256[] memory assetIds, uint256[] memory assetAmounts)'
]);

export const LIQUIDATOR_ABI = parseAbi([
  'function auctionInformation(address account) view returns (uint128 startDebt, uint64 base, uint32 cutoffTime, uint32 startTime, address creditor, uint96 minimumMargin, uint16 startPriceMultiplier, uint16 minPriceMultiplier, bool inAuction)',
  'function liquidateAccount(address account) external',
  'function bid(address account, uint256[] memory bidAmounts, bool endAuction_, bytes calldata data) external',
  'function getBidPrice(address account, uint256[] memory askedAssetAmounts) view returns (uint256 price, bool inAuction)'
]);

// ============================================================================
// Data Interfaces
// ============================================================================

export interface ArcadiaPosition {
  accountIndex: number;
  accountAddress: `0x${string}`;
  creditor: `0x${string}`;
  creditorSymbol: 'USDC' | 'WETH' | 'cbBTC' | 'UNKNOWN';
  debtRaw: bigint;
  debtUsd: number;
  liquidationValueRaw: bigint;
  liquidationValueUsd: number;
  healthFactor: number;
  distanceToLiquidationPct: number;
  isLiquidatable: boolean;
  isInAuction: boolean;
  estimatedInitiatorRewardUsd: number;
  estimatedTerminatorRewardUsd: number;
  estimatedDutchSpreadUsd: number;
  totalEstimatedBountyUsd: number;
  isTarget5000: boolean;
}

// ============================================================================
// Core Scanner Functions
// ============================================================================

/**
 * Curated list of verified active whale accounts discovered from Base Mainnet state
 */
export const KNOWN_ARCADIA_WHALES: { index: number; address: `0x${string}` }[] = [
  { index: 15046, address: getAddress('0xBd71e4e20370Fc036A4D71fB2eaf51A27752132C') }, // $100k USDC debt, HF 1.098
  { index: 14961, address: getAddress('0x2784b2cDAEFbeaA0F3D8CBb53FAfECae6B1DBD88') }, // $55k USDC debt, HF 1.287
  { index: 14960, address: getAddress('0x4C109907a8A275d5B129B77aee1183Bf8a6571EB') }, // $46k USDC debt, HF 1.221
  { index: 15062, address: getAddress('0x04D8DB665Da6e8259317cf74788A83CFC1eD3D48') }, // $46k USDC debt, HF 1.293
  { index: 14986, address: getAddress('0x11757ef64717FA39696Bd2bc7Ea97b506a8fb93a') }, // $29k USDC debt, HF 1.261
  { index: 14973, address: getAddress('0x7FEd1064a4A7717d19E357ac80cac9F24f1F7043') }, // $2.7k USDC debt, HF 1.103
  { index: 14981, address: getAddress('0x4aD2E36Aa0e1406E1C331AdEa995aD49D9BddCd3') }, // $2.0k USDC debt, HF 1.213
  { index: 14923, address: getAddress('0x5d89FF6C919827f2E1910265307aAF1Db60f58E2') }  // $1.1k USDC debt, HF 1.113
];

export async function auditArcadiaAccount(
  client: PublicClient,
  accountAddress: `0x${string}`,
  index: number = 0,
  wethPriceUsd: number = 2700
): Promise<ArcadiaPosition | null> {
  try {
    // 1. Identify Creditor & Used Margin
    let creditorAddr = getAddress('0x0000000000000000000000000000000000000000');
    let liqValRaw = 0n;
    let isLiquidatable = false;

    try {
      creditorAddr = getAddress(await client.readContract({
        address: accountAddress,
        abi: ACCOUNT_ABI,
        functionName: 'creditor'
      }));
      liqValRaw = await client.readContract({
        address: accountAddress,
        abi: ACCOUNT_ABI,
        functionName: 'getLiquidationValue'
      });
      isLiquidatable = await client.readContract({
        address: accountAddress,
        abi: ACCOUNT_ABI,
        functionName: 'isAccountLiquidatable'
      });
    } catch {
      return null;
    }

    if (creditorAddr === '0x0000000000000000000000000000000000000000') return null;

    let creditorSymbol: 'USDC' | 'WETH' | 'cbBTC' | 'UNKNOWN' = 'UNKNOWN';
    let decimals = 6;
    let assetPrice = 1.0;

    if (creditorAddr.toLowerCase() === ARCADIA_BASE.usdcLendingPool.toLowerCase()) {
      creditorSymbol = 'USDC';
      decimals = 6;
      assetPrice = 1.0;
    } else if (creditorAddr.toLowerCase() === ARCADIA_BASE.wethLendingPool.toLowerCase()) {
      creditorSymbol = 'WETH';
      decimals = 18;
      assetPrice = wethPriceUsd;
    } else if (creditorAddr.toLowerCase() === ARCADIA_BASE.cbBtcLendingPool.toLowerCase()) {
      creditorSymbol = 'cbBTC';
      decimals = 8;
      assetPrice = 90_000;
    }

    // 2. Fetch Debt Shares & Assets
    const debtShares = await client.readContract({
      address: creditorAddr,
      abi: LENDING_POOL_ABI,
      functionName: 'balanceOf',
      args: [accountAddress]
    });

    if (debtShares === 0n) return null;

    const debtRaw = await client.readContract({
      address: creditorAddr,
      abi: LENDING_POOL_ABI,
      functionName: 'convertToAssets',
      args: [debtShares]
    });

    const debtFloat = Number(formatUnits(debtRaw, decimals));
    const liqValFloat = Number(formatUnits(liqValRaw, decimals));
    const debtUsd = debtFloat * assetPrice;
    const liqValUsd = liqValFloat * assetPrice;

    const healthFactor = debtFloat > 0 ? (liqValFloat / debtFloat) : 999;
    const distanceToLiquidationPct = healthFactor > 1.0 ? (healthFactor - 1.0) * 100 : 0;

    // 3. Check Auction Status
    let inAuction = false;
    try {
      const auctionInfo = await client.readContract({
        address: ARCADIA_BASE.liquidator,
        abi: LIQUIDATOR_ABI,
        functionName: 'auctionInformation',
        args: [accountAddress]
      });
      inAuction = auctionInfo[8];
    } catch {}

    // 4. Calculate Liquidation Rewards & Arbitrage Spreads
    // Initiation reward: up to $4,000 USD (or 1.0 WETH)
    const maxInitiation = creditorSymbol === 'USDC' ? 4000 : 1.0 * wethPriceUsd;
    const estimatedInitiator = Math.min(debtUsd * 0.0012, maxInitiation); // 12 bps base or min
    // Termination reward: 200 bps (2.0%) of debt up to $4,000
    const estimatedTerminator = Math.min(debtUsd * 0.02, maxInitiation);
    // Dutch Auction Discount: typically 8% to 15% discount on collateral
    const estimatedDutchSpread = debtUsd * 0.10; // 10% auction clearing discount

    const totalBounty = estimatedInitiator + estimatedTerminator + estimatedDutchSpread;
    const isTarget5000 = totalBounty >= 5000;

    return {
      accountIndex: index,
      accountAddress,
      creditor: creditorAddr,
      creditorSymbol,
      debtRaw,
      debtUsd: Math.round(debtUsd * 100) / 100,
      liquidationValueRaw: liqValRaw,
      liquidationValueUsd: Math.round(liqValUsd * 100) / 100,
      healthFactor: Math.round(healthFactor * 10000) / 10000,
      distanceToLiquidationPct: Math.round(distanceToLiquidationPct * 100) / 100,
      isLiquidatable,
      isInAuction: inAuction,
      estimatedInitiatorRewardUsd: Math.round(estimatedInitiator),
      estimatedTerminatorRewardUsd: Math.round(estimatedTerminator),
      estimatedDutchSpreadUsd: Math.round(estimatedDutchSpread),
      totalEstimatedBountyUsd: Math.round(totalBounty),
      isTarget5000
    };
  } catch {
    return null;
  }
}

export async function scanArcadiaWhales(
  client: PublicClient,
  wethPriceUsd: number = 2700
): Promise<ArcadiaPosition[]> {
  const results: ArcadiaPosition[] = [];
  for (const w of KNOWN_ARCADIA_WHALES) {
    const pos = await auditArcadiaAccount(client, w.address, w.index, wethPriceUsd);
    if (pos) {
      results.push(pos);
    }
  }
  return results.sort((a, b) => a.healthFactor - b.healthFactor);
}
