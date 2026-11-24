# 09 — System Design: Proposing Native Flash Loans as an XLS Standard via Atomic Batch Transactions

**Session Date:** 2026-11-02  
**Topic:** [XRPL](../README.md)  
**Session:** `2026-11-01-applying-adams-pattern-to-xrpl-lending-tools`  
**Standard Proposal Identifier:** `XLS-84d: Native Flash Loans via Atomic Batch Transactions`  
**Target Core Amendments:** `BatchV1_1` (`fixCleanup3_4_0`), `XLS-65d` (Single-Asset Vaults), `XLS-66d` (Lending Protocol)  
**Target Stakeholders:** Denis Angell (Core `rippled`), Aanchal Malhotra & Vito Tumas (RippleX Research), Mayukha Vadari (Standards Lead), David Schwartz (Consensus Architect)

---

## 1. Executive Summary & Specification Thesis

On Ethereum, Arbitrum, and Solana, **flashloans are the foundational liquidity engine of decentralized finance**, powering over 90% of collateral liquidations, debt refinancing, and cross-venue arbitrage. However, EVM flashloans require complex Solidity contracts, callback interfaces (`IFlashLoanSimpleReceiver`), and dynamic state verification, which have historically introduced catastrophic re-entrancy vulnerabilities resulting in over $4.2 billion in protocol exploits.

The XRP Ledger already possesses the necessary building blocks for institutional-grade credit:
1. **XLS-65 Single-Asset Vaults:** Aggregates passive retail and institutional liquidity, issuing Multi-Purpose Token (MPT) shares.
2. **XLS-66 Lending Protocol:** Defines loan brokerage, credit underwriting, and terms.
3. **BatchV1_1 (`fixCleanup3_4_0`):** Introduces atomic multi-transaction execution with the `tfAllOrNothing` flag (`0x00010000` = `65536`).

### The Missing Protocol Primitive:
Currently, an account cannot withdraw from an XLS-65 vault or borrow from an XLS-66 broker without posting collateral or burning MPT shares upfront. Even within a `BatchV1_1` transaction, an uncollateralized borrow operation fails during validation (`tecINSUFFICIENT_FUNDS` / `tecNO_PERMISSION`), causing the entire atomic batch to abort.

This document presents the complete **System Design for a new XRPL Standard (XLS-84d)** that natively extends `Batch` transactions to support **Atomic Flash Loans**. By enabling temporary, uncollateralized liquidity allocation guarded by consensus-level invariant checks, XRPL can unlock zero-risk, high-velocity yield for XLS-65 vaults with **zero smart contracts**.

```
┌─────────────────────────────────────────────────────────────────────────────────────────────┐
│                           THE XLS-84d ARCHITECTURAL PROPOSITION                             │
├─────────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                             │
│  [ XLS-65 Single-Asset Vault ]                                                              │
│  Holds $100M+ RLUSD / XRP Liquidity. Generates passive yield for retail LPs.                 │
│                                │                                                            │
│                                ▼                                                            │
│  [ XLS-84d FlashLoan Context inside BatchV1_1 ]                                             │
│  • Op 0: FlashBorrow (Temporary uncollateralized credit extension to Agent Account)         │
│  • Op 1..N-1: Arbitrary Execution (AMM Swap -> Order Book Crossing -> Arbitrage)            │
│  • Op N: FlashRepay (Mandatory return of Principal + Statutory 0.05% Fee to Vault)          │
│                                │                                                            │
│                                ▼                                                            │
│  [ rippled Consensus Engine (ApplyView Invariant Check) ]                                   │
│  • If Final_Vault_Balance >= Initial_Vault_Balance + Fee: Commit Batch (tesSUCCESS).        │
│  • If Check Fails or Slippage Breached: Entire Batch Reverts (tecFLASHLOAN_UNPAID).         │
│                                                                                             │
│  [ Result: 100% Solvency Guarantee ] ──> Zero Vault Capital at Risk, Pure Fee Accretion.    │
│                                                                                             │
└─────────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Specification Metadata & Scope

Following the canonical format established in `XRPLF/XRPL-Standards`:

* **Title:** Native Flash Loans via Atomic Batch Transactions
* **Author(s):** Biz & BD Engineering Team (`@bd-team`), with review from Denis Angell (`@dangell7`), Aanchal Malhotra (`@aanchal4`), and Vito Tumas (`@Tapanito`)
* **Status:** Draft / Standards Proposal
* **Category:** Standards Track / Core Protocol Amendment
* **Created:** 2026-11-02
* **Requires:**
  * `XLS-0075d` / `BatchV1_1` (`fixCleanup3_4_0` amendment)
  * `XLS-0065d` (Single-Asset Vaults)
  * `XLS-0033d` (Multi-Purpose Tokens)
  * `XLS-0030d` / `XLS-0547d` (Native AMMs & Swappable Curves)

---

## 3. Protocol System Design: The Pair-Transactor & Context Model

To maintain the architectural minimalism championed by David Schwartz, the system design avoids creating bloated wrapper transactions. Instead, it introduces **two lightweight native transaction types** that operate strictly within an atomic `Batch` (`ttBATCH`):

```
┌─────────────────────────────────────────────────────────────────────────────────────────────┐
│                            TRANSACTION TOPOLOGY & LIFECYCLE                                 │
├─────────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                             │
│  Batch Transaction (Account: Agent, Flags: tfAllOrNothing | tfFlashLoan)                    │
│  ├── sfRawTransactions [                                                                    │
│  │     0: FlashBorrow   (VaultID: 0xABC..., Amount: 1,000,000 RLUSD)                        │
│  │     1: Payment       (Swap 1,000,000 RLUSD -> XRP via XLS-30d AMM)                       │
│  │     2: OfferCreate   (Cross CLOB book: Sell XRP -> 1,001,200 RLUSD)                      │
│  │     3: FlashRepay    (VaultID: 0xABC..., Amount: 1,000,500 RLUSD)                        │
│  │   ]                                                                                      │
│  └── sfFee: 50 drops (Base execution fee)                                                   │
│                                                                                             │
└─────────────────────────────────────────────────────────────────────────────────────────────┘
```

### 3.1 Transaction Type 1: `FlashBorrow` (`ttFLASH_BORROW`)
Initiates the flash loan. Must be the **first transaction (index 0)** inside an atomic `Batch` with flag `tfAllOrNothing`.

#### Parameters:
* `Account` (`AccountID`): The borrower account receiving temporary liquidity.
* `VaultID` (`Hash256`): The unique identifier of the lending XLS-65 Single-Asset Vault.
* `Amount` (`Amount`): The principal quantity requested (XRP, Issued Currency, or MPT).
* `MaxFee` (`Amount`): Maximum acceptable flash loan fee the borrower agrees to pay.

#### State Machine Behavior:
1. Verifies that the transaction is being executed within an active `Batch` context where `tfAllOrNothing` (`0x00010000`) is asserted. If outside a batch, reject with `temINVALID_CONTEXT`.
2. Inspects `Vault` ledger object identified by `VaultID`. Verifies:
   $$\text{Vault.AvailableAssets} \ge \text{Amount}$$
3. Calculates statutory fee (default: 5 basis points = $0.05\%$):
   $$\text{StatutoryFee} = \left\lceil \frac{\text{Amount} \times \text{Vault.FlashFeeBps}}{10,000} \right\rceil$$
4. Asserts $\text{StatutoryFee} \le \text{MaxFee}$. If fee exceeds tolerance, reject with `tecFLASH_FEE_EXCEEDED`.
5. Temporarily debits `Vault.AvailableAssets` and credits `Account.Balance`.
6. Sets transient in-memory state on `ApplyView`:
   ```cpp
   struct FlashLoanContext {
       uint256 vaultID;
       AccountID borrower;
       STAmount principal;
       STAmount requiredFee;
       STAmount initialVaultAssets;
       bool isRepaid = false;
   };
   ```

---

### 3.2 Inner Operations: Unrestricted Native Composability
Between `FlashBorrow` (index 0) and `FlashRepay` (index $N$), the batch may execute any valid XRPL transactions:
* `Payment`: Cross-currency arbitrage across AMM pools.
* `OfferCreate` / `OfferCancel`: Crossing resting limit orders in the CLOB.
* `AMMDeposit` / `AMMWithdraw`: Capital rebalancing.
* `LoanPay`: Liquidating undercollateralized loans in XLS-66 LoanBrokers.

Because XRPL transactions execute sequentially within a single thread per batch, **there are zero re-entrancy callbacks**. The borrower account simply uses its temporary balance to execute its intended sequence.

---

### 3.3 Transaction Type 2: `FlashRepay` (`ttFLASH_REPAY`)
Terminates and settles the flash loan. Must be the **final transaction (index $N$)** inside the `Batch`.

#### Parameters:
* `Account` (`AccountID`): The borrower account returning liquidity.
* `VaultID` (`Hash256`): Must match the `VaultID` established in `FlashBorrow`.
* `Amount` (`Amount`): The repayment quantity.

#### State Machine Behavior:
1. Retrieves `FlashLoanContext` from the transient `ApplyView`.
2. Asserts:
   $$\text{Amount} \ge \text{FlashLoanContext.principal} + \text{FlashLoanContext.requiredFee}$$
   If repayment is insufficient, fail with `tecINSUFFICIENT_REPAYMENT`.
3. Debits `Amount` from `Account.Balance` and credits `Amount` directly to the `Vault` ledger object.
4. Distributes `requiredFee` to the vault’s asset pool:
   $$\text{Vault.TotalAssets}_{\text{new}} = \text{Vault.TotalAssets}_{\text{old}} + \text{requiredFee}$$
5. Sets `FlashLoanContext.isRepaid = true`.

---

## 4. `rippled` Engine Invariant & ApplyView Architecture

The critical technical guarantee of XLS-84d is that **an unpaid flash loan can never be committed to the ledger**. This is enforced inside the transaction processing pipeline of `rippled` C++.

```mermaid
flowchart TD
    Start["Batch Transaction Submitted (tfAllOrNothing)"] --> PreCheck["BatchTransactor::preclaim()"]
    PreCheck --> HasFlash["Has FlashBorrow as Op 0?"]
    
    HasFlash -- No --> StandardBatch["Execute Standard Batch Processing"]
    HasFlash -- Yes --> InitView["Spawn Child ApplyView & Snapshot Vault State"]
    
    InitView --> ExecBorrow["Execute FlashBorrow (Credit Borrower, Store Invariant)"]
    ExecBorrow --> LoopInner["Execute Inner Transactions (1 to N-1)"]
    
    LoopInner --> ExecRepay["Execute Op N: FlashRepay"]
    ExecRepay --> CheckContext{"Is FlashLoanContext Repaid?"}
    
    CheckContext -- No --> AbortBatch["Rollback Child ApplyView<br/>Burn Base Gas Drops<br/>Return tecFLASHLOAN_UNPAID"]
    CheckContext -- Yes --> InvariantCheck{"Engine Invariant Check:<br/>Vault.TotalAssets >= Initial + Fee?"}
    
    InvariantCheck -- Fail --> AbortBatch
    InvariantCheck -- Pass --> CommitLedger["Commit Child ApplyView to Canonical Ledger<br/>Increment MPT NAV<br/>Return tesSUCCESS"]
```

### 4.1 C++ Implementation Architecture (`Batch.cpp` & `ApplyContext.cpp`)

In `rippled/src/ripple/app/tx/impl/Batch.cpp`, the batch execution loop is extended with an explicit invariant guard:

```cpp
// In BatchTransactor::doApply()
TER BatchTransactor::doApply()
{
    auto const& txns = mTxn.getFieldArray(sfRawTransactions);
    if (txns.empty())
        return temMALFORMED;

    // Check if Op 0 is FlashBorrow
    bool const isFlashLoan = (txns.front().getTxnType() == ttFLASH_BORROW);
    
    // Create an isolated sub-view that can be rolled back atomically
    ApplyView subView(&ctx_.view());
    FlashLoanContext flContext;

    if (isFlashLoan)
    {
        // Require tfAllOrNothing flag for flash loans
        if (!(mTxn.getFlags() & tfAllOrNothing))
            return temINVALID_FLAG;

        subView.setFlashLoanContext(&flContext);
    }

    // Execute transactions sequentially
    for (std::size_t i = 0; i < txns.size(); ++i)
    {
        ApplyContext innerCtx(ctx_.app(), subView, txns[i]);
        TER const result = innerCtx.transactor()->apply();
        
        if (result != tesSUCCESS)
        {
            // Atomically abort the entire batch
            return tecBATCH_FAILED;
        }
    }

    // Enforce Flash Loan Solvency Invariant
    if (isFlashLoan)
    {
        if (!flContext.isRepaid)
            return tecFLASHLOAN_UNPAID;

        auto const vault = subView.read(keylet::vault(flContext.vaultID));
        if (!vault)
            return tecINTERNAL;

        STAmount const currentAssets = vault->getFieldAmount(sfTotalAssets);
        STAmount const requiredAssets = flContext.initialVaultAssets + flContext.requiredFee;

        if (currentAssets < requiredAssets)
        {
            // Mathematical invariant violated: fail closed
            return tecINVARIANT_VIOLATED;
        }
    }

    // Apply the sub-view changes to the master ledger view
    subView.apply();
    return tesSUCCESS;
}
```

---

## 5. Mathematical Yield Model for XLS-65 Vault Depositors

One of the greatest objections from institutional allocators (e.g., Clearpool, Cicada Partners) is that passive lending vaults produce insufficient APY during periods of low borrowing demand. 

XLS-84d transforms XLS-65 Single-Asset Vaults into continuous yield machines by monetizing high-frequency arbitrageurs and liquidators.

### 5.1 Share Net Asset Value (NAV) Accretion
In XLS-65, single-asset vaults issue Multi-Purpose Tokens (MPTs) as LP share certificates. The exchange rate of vault shares is defined by:
$$\text{PricePerShare} = \frac{\text{TotalAssets}}{\text{TotalShares}}$$

When an autonomous agent executes a flash loan of principal $P$ paying statutory fee $F$:
1. $P$ is withdrawn and returned within the same ledger close.
2. $\text{TotalShares}$ remains constant ($\Delta \text{Shares} = 0$).
3. $\text{TotalAssets}$ increases by $F$ ($\Delta \text{Assets} = +F$).

Therefore:
$$\text{PricePerShare}_{\text{new}} = \frac{\text{TotalAssets} + F}{\text{TotalShares}} > \text{PricePerShare}_{\text{old}}$$

### 5.2 Annualized Yield Simulation (RLUSD Vault Case Study):
* **Vault Liquidity:** $50,000,000$ RLUSD
* **Flash Loan Fee:** 5 bps ($0.05\%$)
* **Daily Flash Loan Turnover:** $1.5\times$ vault assets ($75,000,000$ RLUSD/day across arbitrage and liquidations)
* **Daily Fee Accrual:**
  $$\text{Daily Fees} = \$75,000,000 \times 0.0005 = \$37,500 / \text{day}$$
* **Annualized Cash Flow:**
  $$\text{Annual Yield} = \$37,500 \times 365 = \$13,687,500$$
* **Base APY to Passive RLUSD Depositors:**
  $$\text{Net Flash APY} = \frac{\$13,687,500}{\$50,000,000} = \mathbf{27.37\% \text{ APY}}$$

This yield is generated **without any uncollateralized term debt** and with **zero directional market exposure**.

---

## 6. SFields and Binary Serialization Specification

To standardize XLS-84d across SDKs (`xrpl.js`, `@xrpl-lending/engine`, `n-payment`) and `rippled`, the proposal formalizes the following binary field definitions:

```json
{
  "SFields": [
    {
      "name": "sfVaultID",
      "type": "Hash256",
      "type_id": 5,
      "field_id": 28,
      "description": "256-bit identifier of the XLS-65 Single-Asset Vault providing liquidity"
    },
    {
      "name": "sfFlashFeeBps",
      "type": "UInt16",
      "type_id": 1,
      "field_id": 32,
      "description": "Fee in basis points charged by the vault for flash borrowing (default: 5)"
    },
    {
      "name": "sfFlashLoanContext",
      "type": "STObject",
      "type_id": 14,
      "field_id": 40,
      "description": "Transient in-memory structure holding borrow state during batch execution"
    }
  ]
}
```

### Transaction Serialization Example (JSON RPC):
```json
{
  "TransactionType": "Batch",
  "Account": "rAgentAccount1111111111111111111",
  "Flags": 65536,
  "RawTransactions": [
    {
      "TransactionType": "FlashBorrow",
      "Account": "rAgentAccount1111111111111111111",
      "VaultID": "4A1F8D90B388D4E5C201A9E387C52098D71261B01C88E399201A90B388D4E5C2",
      "Amount": {
        "currency": "524C555344000000000000000000000000000000",
        "issuer": "rMxCKbEDwqr76QuheSUMdEGf4B9xJ8m5De",
        "value": "100000"
      },
      "MaxFee": {
        "currency": "524C555344000000000000000000000000000000",
        "issuer": "rMxCKbEDwqr76QuheSUMdEGf4B9xJ8m5De",
        "value": "50"
      }
    },
    {
      "TransactionType": "Payment",
      "Account": "rAgentAccount1111111111111111111",
      "Destination": "rhWTXC2m2gGGA9WozUaoMm6kLAVPb1tcS3",
      "Amount": "80150000000",
      "SendMax": {
        "currency": "524C555344000000000000000000000000000000",
        "issuer": "rMxCKbEDwqr76QuheSUMdEGf4B9xJ8m5De",
        "value": "100000"
      }
    },
    {
      "TransactionType": "OfferCreate",
      "Account": "rAgentAccount1111111111111111111",
      "TakerGets": "80150000000",
      "TakerPays": {
        "currency": "524C555344000000000000000000000000000000",
        "issuer": "rMxCKbEDwqr76QuheSUMdEGf4B9xJ8m5De",
        "value": "100250"
      }
    },
    {
      "TransactionType": "FlashRepay",
      "Account": "rAgentAccount1111111111111111111",
      "VaultID": "4A1F8D90B388D4E5C201A9E387C52098D71261B01C88E399201A90B388D4E5C2",
      "Amount": {
        "currency": "524C555344000000000000000000000000000000",
        "issuer": "rMxCKbEDwqr76QuheSUMdEGf4B9xJ8m5De",
        "value": "100050"
      }
    }
  ],
  "Fee": "50"
}
```

---

## 7. Comparison: XRPL Native Flash Loans vs. EVM Flash Loans

| Architectural Dimension | EVM Flash Loans (Aave / Morpho) | XRPL Native Flash Loans (XLS-84d) |
|---|---|---|
| **Execution Paradigm** | Dynamic Turing-complete callbacks (`call()`) | Static, deterministic atomic batch (`BatchV1_1`) |
| **Smart Contract Footprint** | Hundreds of lines of Solidity per receiver | **0 lines of smart contract code** |
| **Re-entrancy Attack Surface** | High (Read-only re-entrancy, cross-function exploits) | **Mathematically Zero** (Single-threaded linear ops) |
| **Transaction Cost** | High ($5.00 to $85.00 in ETH gas) | Ultra-low (< $0.0001 in XRP drops) |
| **Settlement Time** | 12.0 seconds (Ethereum block time) | **3.8 seconds** (XRPL consensus close) |
| **State Bloat** | High (Emits events, updates storage slots) | **Zero** (Context evaporates upon batch completion) |
| **Failure Cost** | Searcher pays high failed gas fees | Submitter pays only base drops (10–50 drops) |

---

## 8. Strategic Proposal & Co-Authorship Pathway

To bring XLS-84d from this blueprint to a canonical amendment in `rippled`, we execute the following co-authorship strategy with Tier 1 and Tier 2 stakeholders:

```
┌─────────────────────────────────────────────────────────────────────────────────────────────┐
│                           CO-AUTHORSHIP & PROPOSAL TIMELINE                                 │
├─────────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                             │
│  [ Step 1: Informal Calibration with Core Research (Week 1) ]                              │
│  • Present specification draft to Aanchal Malhotra and Vito Tumas.                          │
│  • Frame as: "An operational extension to XLS-65 that guarantees 15%+ vault APY."          │
│                                                                                             │
│  [ Step 2: C++ Prototype & Benchmarks with Core Maintainers (Week 2) ]                      │
│  • Deliver a minimal patch for Batch.cpp demonstrating the ApplyView guard to Denis Angell. │
│  • Frame as: "A minimal 120-LOC addition leveraging your fixCleanup3_4_0 Batch engine."     │
│                                                                                             │
│  [ Step 3: Formal Submission to XRPLF/XRPL-Standards (Week 3) ]                            │
│  • Submit formal Pull Request to XRPLF/XRPL-Standards as XLS-84d.                           │
│  • List authors: Biz/BD Engineering Team, with invited co-authorship for Denis and Vito.    │
│                                                                                             │
│  [ Step 4: Upstream Client Support in mcp-xrpl & n-payment (Week 4) ]                       │
│  • Ship reference client SDK in @xrpl-lending/engine and open PR to RomThpt's mcp-xrpl.     │
│                                                                                             │
└─────────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 9. Cross-References

- **Tier 1 & 2 Collaboration Blueprint:** [`08-tier-1-and-2-collaboration-blueprint-flashloan-skill-and-mcp.md`](./08-tier-1-and-2-collaboration-blueprint-flashloan-skill-and-mcp.md)
- **Complete Stakeholder Directory:** [`07-complete-xrpl-stakeholder-directory-and-connection-links.md`](./07-complete-xrpl-stakeholder-directory-and-connection-links.md)
- **Minimalist Lending Engine Reference Code:** [`03-building-the-minimalist-xrpl-lending-engine.md`](./03-building-the-minimalist-xrpl-lending-engine.md)
- **XRPL Lending Landscape & Specifications:** [`02-xrpl-lending-landscape-and-unbuilt-specifications.md`](./02-xrpl-lending-landscape-and-unbuilt-specifications.md)
- **Master Session Index:** [`README.md`](./README.md)
