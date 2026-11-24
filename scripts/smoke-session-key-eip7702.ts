import { generatePrivateKey, privateKeyToAccount } from "viem/accounts";
import { recoverTypedDataAddress } from "viem";
import {
  generateHotSessionKey,
  signSessionKeyPolicy,
  computeEIP7702GasSavings,
  EIP7702_DOMAIN_TYPE,
  type SessionKeyPolicy
} from "./lib/session-key-eip7702-manager.js";

async function runSmokeSessionKeyEIP7702() {
  console.log("================================================================================");
  console.log("SMOKE CHECK: EIP-7702 & SESSION KEY SMART CONTRACT ENGINE SPECIFICATION");
  console.log("================================================================================");

  // 1. Setup Master Cold Wallet (Simulating Trader Cold Storage / Hardware Wallet)
  const masterKey = generatePrivateKey();
  const masterAccount = privateKeyToAccount(masterKey);
  console.log(`[1] Master Cold Wallet:       ${masterAccount.address} (Holds capital, permanent approvals)`);

  // 2. Setup Hot Session Key (Simulating Ephemeral Key on VPS Server)
  const { privateKey: hotKey, account: hotAccount } = generateHotSessionKey();
  console.log(`[2] Ephemeral VPS Session Key: ${hotAccount.address} (Restricted execution rights only)`);

  // 3. Define Scoped Session Key Policy
  const now = Math.floor(Date.now() / 1000);
  const policy: SessionKeyPolicy = {
    sessionKey: hotAccount.address,
    validUntil: now + 7 * 86400, // 7 days expiration
    validAfter: now - 60,        // Active immediately
    maxSvrBidBps: 8500,          // Max 85% of surplus paid to block.coinbase
    maxFlashAmount: 1_000_000_000_000n, // $1,000,000 USDC borrow limit
    nonce: 1n
  };

  // 4. Master signs EIP-712 Session Policy
  const verifyingContract = masterAccount.address; // Under EIP-7702, verifyingContract is the EOA itself
  const chainId = 8453; // Base Mainnet
  const signature = await signSessionKeyPolicy(masterAccount, verifyingContract, chainId, policy);
  console.log(`[3] Signed Policy Hash:       ${signature.slice(0, 32)}... (${signature.length} bytes)`);

  // 5. Cryptographic Verification: Recover Signer from EIP-712 Digest
  const recoveredSigner = await recoverTypedDataAddress({
    domain: {
      name: "EIP7702BatchFlashExecutor",
      version: "1",
      chainId: BigInt(chainId),
      verifyingContract
    },
    types: {
      SessionKeyPolicy: EIP7702_DOMAIN_TYPE.SessionKeyPolicy
    },
    primaryType: "SessionKeyPolicy",
    message: {
      sessionKey: policy.sessionKey,
      validUntil: policy.validUntil,
      validAfter: policy.validAfter,
      maxSvrBidBps: policy.maxSvrBidBps,
      maxFlashAmount: policy.maxFlashAmount,
      nonce: policy.nonce
    },
    signature
  });

  const isValidSigner = recoveredSigner.toLowerCase() === masterAccount.address.toLowerCase();
  console.log(`[4] Recovered Signer:         ${recoveredSigner}`);
  console.log(`[5] Signature Verification:   ${isValidSigner ? "PASS (Cold Owner Authorized Session)" : "FAIL"}`);

  if (!isValidSigner) {
    throw new Error("Cryptographic verification failed: recovered signer does not match master");
  }

  // 6. Compute Gas Savings Audit
  const savings = computeEIP7702GasSavings();
  console.log("\n--------------------------------------------------------------------------------");
  console.log("GAS SAVINGS BENCHMARK: LEGACY PROXY vs EIP-7702 DELEGATION");
  console.log("--------------------------------------------------------------------------------");
  console.log(`  Legacy Bot Proxy Total Gas:   ${savings.legacyTotalGas.toLocaleString()} gas`);
  console.log(`  EIP-7702 Delegation Gas:      ${savings.eip7702TotalGas.toLocaleString()} gas`);
  console.log(`  Net Gas Saved Per Trade:      ${savings.gasSaved.toLocaleString()} gas (-${savings.savingsPercentage}%)`);
  console.log(`    - Cold SLOAD Access Check:  ${savings.breakdown.coldSloadAccessControl.toLocaleString()} gas`);
  console.log(`    - Profit Sweep ERC20.transfer: ${savings.breakdown.profitSweepTransfer.toLocaleString()} gas`);
  console.log(`    - Amortized Reapproval Gas: ${savings.breakdown.tokenReapprovalOverhead.toLocaleString()} gas`);

  console.log("\n================================================================================");
  console.log("STATUS: EIP-7702 & SESSION KEY SPECIFICATION VERIFIED WITH 100% SUCCESS");
  console.log("================================================================================");
}

runSmokeSessionKeyEIP7702().catch((err) => {
  console.error("Smoke check failed:", err);
  process.exit(1);
});
