# 01 — Bitcoin Roots and the Birth of Ethereum

**Session Date:** 2026-11-01  
**Topic:** [Tech Pulse](../README.md)  
**Scope:** The origins of Ethereum's founding team, the technical limitations of Bitcoin Script (UTXO state-blindness, non-Turing completeness), the Colored Coins and Mastercoin precursors, and the formalization of the EVM and Gas mechanics in the Yellow Paper.

---

## 1. How the First Generation Discovered Bitcoin (2011–2013)

Before Ethereum existed, its entire founding cohort operated inside the early Bitcoin ecosystem. Between 2011 and 2013, Bitcoin was not merely an asset; it was the sole operating environment for decentralized computing.

```mermaid
timeline
    title The Road from Bitcoin to the Ethereum World Computer
    2011 : Dmitry Buterin introduces 17-yr-old Vitalik to Bitcoin
         : Vitalik writes for Bitcoin Weekly (5 BTC/article)
         : Joseph Lubin discovers Bitcoin whitepaper post-2008 Lehman collapse
    late 2011 : Vitalik & Mihai Alisie co-found Bitcoin Magazine
    2012 : Anthony Di Iorio organizes Toronto Bitcoin Meetup
         : Yoni Assia, Vitalik & Lior Hakim publish Colored Coins whitepaper
    2013 : J.R. Willett launches Mastercoin on Bitcoin via OP_RETURN
         : Gavin Wood & Jeffrey Wilcke discover Bitcoin and meet Vitalik
         : Vitalik travels globally; proposes generalized scripting for Mastercoin (rejected)
         : Nov 2013: Vitalik drafts Ethereum Whitepaper
    Jan 2014 : Miami Bitcoin Conference & the 20th Street Founders House
    Apr 2014 : Gavin Wood publishes Ethereum Yellow Paper (EVM & Gas formalization)
    Jul 2015 : Ethereum Frontier Mainnet launches (Block #0)
```

### 1.1 The Key Personalities
* **Vitalik Buterin:** Introduced to Bitcoin in early 2011 by his father Dmitry Buterin (a computer scientist). Initially skeptical of currency without physical backing, Vitalik immersed himself in the cypherpunk forums. He wrote technical explainers for *Bitcoin Weekly* for 5 BTC per article (worth ~$3.50 at the time). In September 2011, he co-founded *Bitcoin Magazine* with Romanian entrepreneur **Mihai Alisie**, serving as head writer. This role allowed Vitalik to travel the world in 2013 visiting Bitcoin developers in Israel, London, Berlin, and San Francisco.
* **Dr. Gavin Wood:** A British computer scientist with a PhD in human-computer interface and computer vision from the University of York. Introduced to Bitcoin in 2013 via mutual acquaintances (including Johnny Bitcoin and Amir Taaki). Wood realized that while Bitcoin was designed as sound money, its underlying distributed state machine could be abstracted into a general-purpose world computer. He became the chief architect of the EVM.
* **Jeffrey Wilcke:** A master Swedish software engineer with deep expertise in game engine architecture and Google’s Go language. After reading Vitalik’s whitepaper in late 2013, Wilcke independently began writing **`go-ethereum` (`geth`)**, which would become the dominant client securing the network for the next decade.
* **Joseph Lubin:** A Princeton electrical engineering graduate, former robotics researcher, and Vice President of Technology in Private Wealth Management at Goldman Sachs. Deeply disillusioned by the systemic fragilities exposed by the 2008 Lehman Brothers collapse, Lubin discovered the Bitcoin whitepaper in 2011. He recognized distributed consensus as a foundational societal upgrade and provided early capital and institutional structure, later founding **ConsenSys** in 2014.
* **Anthony Di Iorio:** A Toronto entrepreneur who organized the Toronto Bitcoin Meetup in late 2012, where he met Vitalik Buterin and provided seed funding to draft the initial Ethereum operational plans.
* **Charles Hoskinson:** A mathematician who founded the Bitcoin Education Project in 2013, later joining as an early Ethereum co-founder and brief CEO before departing to build Cardano.

---

## 2. The Bitcoin Bottleneck: Why Use-Cases Broke on Bitcoin

Between 2012 and 2013, early pioneers attempted to build advanced financial applications—user-issued currencies, equity shares, domain registries, and decentralized escrow—directly on top of Bitcoin. These projects exposed the rigid architectural limitations of the Bitcoin protocol.

### 2.1 Precursor Experiments: Colored Coins & Mastercoin
1. **Colored Coins (2012–2013):** Led by Yoni Assia, Vitalik Buterin, and Lior Hakim. The concept was to "color" specific satoshis by tracking their transaction lineage, designating them to represent real-world assets (company shares, deeds, or gold tokens).
2. **Mastercoin (Omni Layer, 2013):** Created by J.R. Willett. Mastercoin encoded custom transaction metadata into Bitcoin's `OP_RETURN` field and multi-signature script payloads. Mastercoin nodes ran a secondary parser on top of the Bitcoin blockchain to track custom token balances (such as the original USDT issuance).

### 2.2 The Technical Wall of Bitcoin Script
As Vitalik worked closely with the Mastercoin and Colored Coins teams, he discovered that Bitcoin's underlying transaction engine made complex decentralized applications structurally impossible:

```
+-----------------------------------------------------------------------------------+
|                        The Bitcoin Script Architectural Bottlenecks               |
+-----------------------------------------------------------------------------------+
| 1. Lack of Turing Completeness:                                                   |
|    - Script intentionally omits loops (WHILE, FOR) to avoid Halting Problem / DoS. |
|    - Prevents iterative calculations, circular dependencies, or algorithmic curves|
|                                                                                   |
| 2. UTXO State-Blindness (The Fatal Flaw):                                         |
|    - A Bitcoin UTXO is binary: it is either SPENT or UNSPENT.                     |
|    - A UTXO cannot hold dynamic internal memory across multiple transactions.     |
|    - Cannot build multi-stage escrows, auctions, or lending markets that require   |
|      state persistence across blocks.                                             |
|                                                                                   |
| 3. Value-Blindness:                                                               |
|    - An output cannot be split programmatically by Script logic alone; it must be |
|      spent entirely, and change outputs must be hardcoded in the transaction.     |
|                                                                                   |
| 4. Blockchain Blindness:                                                          |
|    - Script has no access to block data (nonce, timestamp, previous hash),       |
|      severely limiting randomized or oracle-dependent financial logic.            |
+-----------------------------------------------------------------------------------+
```

### 2.3 The "Swiss Army Knife" Epiphany
Vitalik proposed that Mastercoin should replace its fragmented, specialized feature-set with a flexible, generalized scripting language. The Mastercoin developers refused, arguing that generalized execution was too dangerous and outside the scope of sound money.

Vitalik had his core epiphany in late 2013:
> *"Instead of building a Swiss Army knife that adds 50 individual protocol extensions to Bitcoin (Namecoin for DNS, Mastercoin for tokens, Bitmessage for messaging), we must build a **generalized CPU**. A universal blockchain that allows anyone to program any arbitrary application simply by writing code."*

---

## 3. Formalizing the World Computer (1982–2014 Heritage)

In November 2013, Vitalik drafted the **Ethereum Whitepaper**: *"A Next-Generation Smart Contract and Decentralized Application Platform"*.

Rather than modeling transactions as discrete inputs and outputs (UTXOs), Ethereum introduced the **Account-Based State Transition Model**:

$$\text{Apply}(S, \text{TX}) \to S' \quad \text{or} \quad \text{ERROR}$$

where:
- $S$ is the comprehensive global state containing balances, nonces, smart contract bytecodes, and persistent contract storage.
- $\text{TX}$ is a signed transaction initiating execution.
- $S'$ is the deterministically updated world state.

```mermaid
flowchart LR
    subgraph Bitcoin_UTXO ["Bitcoin: UTXO State (Discrete Graph)"]
        UTXO1["UTXO 1 (10 BTC)"] -->|Spend| TX1["Transaction"]
        TX1 --> UTXO2["UTXO 2 (3 BTC)"]
        TX1 --> UTXO3["UTXO 3 (7 BTC Change)"]
    end

    subgraph Ethereum_Account ["Ethereum: Account Global State Trie"]
        State1["Global State S<br/>(Merkle Patricia Trie)"] -->|Apply TX| EVM["Ethereum Virtual Machine<br/>(EVM Execution)"]
        EVM --> State2["Updated Global State S'<br/>(Accounts, Balances, Contract Storage)"]
    end
```

### 3.1 The Miami Assembly (January 2014)
In January 2014, the core group met at the North American Bitcoin Conference in Miami. Vitalik presented Ethereum publicly to a standing-room-only crowd. Following the presentation, the founding group gathered at a rented beach house on 20th Street in Miami to organize the project:
- **Founding Team (8 Co-Founders):** Vitalik Buterin, Gavin Wood, Jeffrey Wilcke, Joseph Lubin, Anthony Di Iorio, Charles Hoskinson, Mihai Alisie, and Amir Chetrit.
- The team debated whether Ethereum should be a commercial corporate entity (advocated by Hoskinson) or a non-profit foundation (championed by Buterin and Lubin). Vitalik ultimately locked in the **non-profit foundation model**, establishing the **Stiftung Ethereum (Ethereum Foundation)** in Zug, Switzerland.

### 3.2 Gavin Wood’s Yellow Paper: Solving the Halting Problem via Gas
In April 2014, Gavin Wood published the **Ethereum Yellow Paper** (*"Ethereum: A Secure Decentralised Generalised Transaction Ledger"*), the formal mathematical specification of the EVM.

The Yellow Paper solved the central dilemma of decentralized Turing completeness: **The Halting Problem** (an infinite loop crashing the decentralized network):
1. **The Gas Mechanism:** Every low-level EVM opcode is assigned an immutable computational cost denominated in **Gas** (e.g., `ADD = 3 gas`, `SSTORE = 20,000 gas`).
2. **Deterministic Termination:** Every transaction specifies a `gasLimit` and pays an upfront fee in ETH ($Gas \times GasPrice$). If execution exceeds the limit, the EVM immediately terminates execution, rolls back all state modifications, and consumes the fee. Runaway loops are mathematically contained.
3. **The Merkle Patricia Trie (MPT):** Defined a modified radix-tree combining cryptographic Merkle trees with Patricia tries, allowing any light client to verify account balances and contract storage slots in $O(\log n)$ proofs without downloading the full blockchain.

---

## 4. The Multi-Client Philosophy & Frontier Launch (2014–2015)

Unlike Bitcoin Core, which operated as a monoculture reference client, Ethereum established the **Multi-Client Specification Philosophy**:
* A formal specification (The Yellow Paper) defined consensus.
* Independent engineering teams built independent client implementations in different programming languages:
  - **`cpp-ethereum`:** Authored in C++ by Gavin Wood.
  - **`go-ethereum` (`geth`):** Authored in Go by Jeffrey Wilcke and Péter Szilágyi.
  - **`pyethereum`:** Authored in Python by Vitalik Buterin.
* **Why this mattered:** If a compiler bug or memory vulnerability compromised one client, the remaining implementations would prevent a total network consensus split.

### The Launch Milestones:
- **July–August 2014 Crowdsale:** Raised **`31,529 BTC`** (worth ~$18.3M USD at the time), issuing 60,102,216 ETH at approximately **`$0.30 per ETH`**.
- **July 30, 2015 (Frontier):** Block #0 mined. The network went live with a 5,000 gas limit per block (the "thawing" phase) before opening up to full smart contract execution.
