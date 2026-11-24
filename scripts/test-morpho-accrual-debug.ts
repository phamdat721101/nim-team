import { fetchScaledMorphoPositions, computeMorphoBonusRate, getMorphoOptimalPoolFee } from "./unified-tri-chain-sentinel.js";
import { createPublicClient, http, parseAbi, keccak256, encodeAbiParameters, parseAbiParameters, formatUnits } from "viem";
import { base } from "viem/chains";

const client = createPublicClient({ chain: base, transport: http("https://mainnet.base.org") });
const MORPHO_BLUE = "0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb";
const MORPHO_ABI = parseAbi([
  "function position(bytes32 id, address user) view returns (uint256 supplyShares, uint128 borrowShares, uint128 collateral)",
  "function market(bytes32 id) view returns (uint128 totalSupplyAssets, uint128 totalSupplyShares, uint128 totalBorrowAssets, uint128 totalBorrowShares, uint128 lastUpdate, uint128 fee)"
]);
const ORACLE_ABI = parseAbi(["function price() view returns (uint256)"]);
const IRM_ABI = parseAbi([
  "function borrowRateView((address loanToken, address collateralToken, address oracle, address irm, uint256 lltv) marketParams, (uint128 totalSupplyAssets, uint128 totalSupplyShares, uint128 totalBorrowAssets, uint128 totalBorrowShares, uint128 lastUpdate, uint128 fee) market) view returns (uint256)"
]);

async function run() {
  const positions = await fetchScaledMorphoPositions();
  const basePos = positions.filter(p => p.market.morphoBlue.chain.id === 8453 && p.market.oracle?.address && Number(p.state.borrowAssetsUsd) >= 500 && Number(p.state.collateralUsd) > 0);
  console.log("Total Base positions:", basePos.length);
  for (let idx = 0; idx < basePos.length; idx++) {
    const target = basePos[idx];
    const m = target.market;
    const borrowUsd = Number(target.state.borrowAssetsUsd);
    const bonusRate = computeMorphoBonusRate(BigInt(m.lltv));
    const estBonus = borrowUsd * bonusRate;

    try {
      const marketId = keccak256(
        encodeAbiParameters(
          parseAbiParameters("address, address, address, address, uint256"),
          [
            m.loanAsset.address as `0x${string}`,
            m.collateralAsset.address as `0x${string}`,
            m.oracle!.address as `0x${string}`,
            (m.irmAddress || "0x46415998764C29aB2a25CbeA6254146D50D22687") as `0x${string}`,
            BigInt(m.lltv)
          ]
        )
      );

      const [oraclePrice, pos, mkt, block] = await Promise.all([
        client.readContract({ address: m.oracle!.address as `0x${string}`, abi: ORACLE_ABI, functionName: "price" }),
        client.readContract({ address: MORPHO_BLUE, abi: MORPHO_ABI, functionName: "position", args: [marketId, target.user.address as `0x${string}`] }),
        client.readContract({ address: MORPHO_BLUE, abi: MORPHO_ABI, functionName: "market", args: [marketId] }),
        client.getBlock()
      ]);

      const borrowShares = BigInt(pos[1]);
      const collateral = BigInt(pos[2]);
      const totalBorrowAssets = BigInt(mkt[2]);
      const totalBorrowShares = BigInt(mkt[3]);
      const lastUpdate = BigInt(mkt[4]);

      let ratePerSecond = 0n;
      if (m.irmAddress && m.irmAddress !== "0x0000000000000000000000000000000000000000") {
        try {
          ratePerSecond = await client.readContract({
            address: m.irmAddress as `0x${string}`,
            abi: IRM_ABI,
            functionName: "borrowRateView",
            args: [
              { loanToken: m.loanAsset.address, collateralToken: m.collateralAsset.address, oracle: m.oracle!.address, irm: m.irmAddress, lltv: BigInt(m.lltv) },
              { totalSupplyAssets: mkt[0], totalSupplyShares: mkt[1], totalBorrowAssets: mkt[2], totalBorrowShares: mkt[3], lastUpdate: mkt[4], fee: mkt[5] }
            ]
          });
        } catch (e: any) {
          console.log(`IRM call failed for ${m.collateralAsset.symbol}:`, e.shortMessage || e.message);
        }
      }

      const elapsedSecs = block.timestamp > lastUpdate ? block.timestamp - lastUpdate : 0n;
      const interest = (totalBorrowAssets * ratePerSecond * elapsedSecs) / (10n ** 18n);
      const accruedTotalBorrowAssets = totalBorrowAssets + interest;

      const currentBorrowAssets = totalBorrowShares > 0n
        ? (borrowShares * accruedTotalBorrowAssets) / totalBorrowShares
        : 0n;
      const maxBorrowUnits = (collateral * oraclePrice) / (10n ** 36n);
      const maxBorrowAllowed = (maxBorrowUnits * BigInt(m.lltv)) / (10n ** 18n);

      const currentHf = currentBorrowAssets > 0n
        ? Number(maxBorrowAllowed) / Number(currentBorrowAssets)
        : 2.0;

      const distancePct = ((currentHf - 1.0) * 100).toFixed(4);
      const bonusPct = (bonusRate * 100).toFixed(2);
      console.log(`[BASE MORPHO #${idx + 1}] ${m.collateralAsset.symbol}/${m.loanAsset.symbol} | User: ${target.user.address} | Debt: $${Math.round(borrowUsd).toLocaleString()} | Accrued HF: ${currentHf.toFixed(6)} (⚡ ${distancePct}%) | Bonus: ${bonusPct}% (+$${Math.round(estBonus).toLocaleString()})`);
    } catch (err: any) {
      console.log(`[ERROR #${idx + 1}] ${m.collateralAsset.symbol}/${m.loanAsset.symbol} for ${target.user.address}:`, err.shortMessage || err.message);
    }
  }
}
run();
