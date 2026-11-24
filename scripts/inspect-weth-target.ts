import { createPublicClient, http, parseAbi } from "viem";
import { base } from "viem/chains";

async function check() {
  const client = createPublicClient({ chain: base, transport: http("https://mainnet.base.org") });
  const morpho = "0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb";
  const marketId = "0x8793cf302b8ffd655ab97bd1c695dbd967807e8367a65cb2f4edaf1380ba1bda";
  const user = "0xA25C8631438D25B2E960721782f77412ADd45f5b";
  const oracle = "0xFEa2D58cEfCb9fcb597723c6bAE66fFE4193aFE4";

  const abi = parseAbi([
    "function position(bytes32 id, address user) view returns (uint256 supplyShares, uint128 borrowShares, uint128 collateral)",
    "function market(bytes32 id) view returns (uint128 totalSupplyAssets, uint128 totalSupplyShares, uint128 totalBorrowAssets, uint128 totalBorrowShares, uint128 lastUpdate, uint128 fee)",
    "function price() view returns (uint256)"
  ]);

  const [pos, mkt, p] = await Promise.all([
    client.readContract({ address: morpho, abi, functionName: "position", args: [marketId, user] }),
    client.readContract({ address: morpho, abi, functionName: "market", args: [marketId] }),
    client.readContract({ address: oracle, abi, functionName: "price" })
  ]);

  console.log("Position:", pos);
  console.log("Market totalBorrowAssets:", mkt[2].toString(), "totalBorrowShares:", mkt[3].toString());
  console.log("Oracle Price:", p.toString());

  const collateral = pos[2];
  const borrowShares = pos[1];
  const totalBorrowAssets = mkt[2];
  const totalBorrowShares = mkt[3];
  const lltv = 860000000000000000n;

  const ORACLE_SCALE = 10n ** 36n;
  const WAD = 10n ** 18n;
  const collateralValue = (collateral * p) / ORACLE_SCALE;
  const maxBorrow = (collateralValue * lltv) / WAD;
  const debtAssets = (borrowShares * totalBorrowAssets + totalBorrowShares - 1n) / totalBorrowShares;

  console.log("Collateral Value:", collateralValue.toString());
  console.log("Max Borrow Assets:", maxBorrow.toString());
  console.log("Debt Assets:", debtAssets.toString());
  console.log("Is Liquidatable:", debtAssets > maxBorrow);
  console.log("Exact HF:", Number(maxBorrow) / Number(debtAssets));
}

check();
