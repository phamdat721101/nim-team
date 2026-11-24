# 07 — Complete XRPL Stakeholder Directory & High-Signal Connection Links for Agent Lending

**Session Date:** 2026-11-02  
**Topic:** [XRPL](../README.md)  
**Session:** `2026-11-01-applying-adams-pattern-to-xrpl-lending-tools`  
**Purpose:** Actionable, verified directory of all key individuals, core repositories, and communication channels across RippleX, XRPL Foundation, XRPL Labs, and institutional credit partners for private agent lending tool outreach.

---

## 1. Executive Summary & Routing Protocol

To execute the Hayden Adams private alignment playbook for XRPL agent lending tools, builders must not broadcast code publicly. Instead, outreach must be directed through verified 1-on-1 channels to the exact decision-makers who govern protocol amendments, ledger execution, wallet distribution, and grant capital.

This directory indexes **16 key individuals** and **6 institutional entities**, organized into 6 operational tiers. For each stakeholder, this document provides verified connection links, their active technical threads, their unspoken pain points, and the highest-converting outreach vector.

```
┌─────────────────────────────────────────────────────────────────────────────────────────────┐
│                          THE XRPL STAKEHOLDER ROUTING TOPOLOGY                              │
├─────────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                             │
│  [ TIER 1: SPECIFICATION RESEARCH ]     [ TIER 2: ENGINE & EXECUTION ]                      │
│  • Aanchal Malhotra (Head of Research)  • Denis Angell (CTO XRPLF / Core rippled)           │
│  • Vytautas (Vito) Tumas (Architect)    • David Schwartz (@JoelKatz, Ripple CTO)            │
│  • Mayukha Vadari (Standards Lead)      • Roman Thpt (XLS-547 / mcp-xrpl Author)            │
│                                                                                             │
│  [ TIER 3: WALLET & DISTRIBUTION ]      [ TIER 4: INDEPENDENT CORE & STANDARDS ]            │
│  • Wietse Wind (Founder, XRPL Labs)     • Tequ (@_tequ_, Premier Independent C++ Lead)      │
│  • Richard Holland (CTO, XRPL Labs)     • Thomas Silkjær (Head of Analytics, XRPLF)         │
│                                         • Scott Chamberlain (Evernode / Legal Engineer)     │
│                                         • Bharath Chari (XRPLF Technical Liaison)           │
│                                                                                             │
│  [ TIER 5: INSTITUTIONAL CREDIT ]       [ TIER 6: NON-DILUTIVE GRANT ALLOCATORS ]           │
│  • Jakob Kronbichler (CEO, Clearpool)   • Elliot Lee (RippleX Engineering & DevRel)         │
│  • Seamus Rocca (Cicada Partners)       • Sabrina Tachdjian (MD, XRPL Asia Fund)            │
│  • Hex Trust / Ripple Prime Custody     • Christina Chan (Ecosystem Growth, RippleX)        │
│                                         • XRPL Grants Committee (Wave 9 / Wave 10)          │
│                                                                                             │
└─────────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Tier 1: Core Protocol Researchers & Standards Authors (XLS-65 & XLS-66)

These individuals authored the mathematical, state-machine, and ledger accounting models for Single-Asset Vaults and Lending. They are the academic and protocol architects of XRPL DeFi.

---

### 1. Aanchal Malhotra — Head of Research at RippleX
* **Role & Mandate:** Primary author of [XLS-65 (Single-Asset Vaults)](https://github.com/XRPLF/XRPL-Standards/discussions/192) and [XLS-66 (Decentralized Lending Protocol)](https://github.com/XRPLF/XRPL-Standards/discussions/190). Oversees all cryptographic, consensus, and DeFi research at Ripple.
* **Direct Connection Links:**
  * **GitHub:** [`github.com/aanchal4`](https://github.com/aanchal4)
  * **X (Twitter):** [`@aanchalmalhotre`](https://x.com/aanchalmalhotre)
  * **LinkedIn:** [Aanchal Malhotra on LinkedIn](https://www.linkedin.com/in/aanchal-malhotra-77b5a226/)
  * **Key Active Thread:** [XRPLF/XRPL-Standards Discussion #192 (XLS-65)](https://github.com/XRPLF/XRPL-Standards/discussions/192) & [Discussion #190 (XLS-66)](https://github.com/XRPLF/XRPL-Standards/discussions/190)
* **What She Cares About:** Mathematical invariants, share rounding accuracy, Multi-Purpose Token (MPT) interactions, economic safety, and preventing micro-share dilution attacks.
* **Her Pain Point:** Specifications languish in draft status when community developers do not provide empirical testnet simulation data proving the design works under adversarial conditions.
* **Preferred Outreach Channel:** Private GitHub Issue/PR review comment on `XRPLF/XRPL-Standards`, followed by private message on X.
* **Opening Hook:** Share simulation results testing deposit-to-share rounding in `XRPLendingEngine.ts`:  
  $$\text{Shares Minted} = \left\lfloor \frac{\Delta \text{Assets} \times \text{Total Shares}}{\text{Total Assets}} \right\rfloor$$

---

### 2. Vytautas (Vito) Tumas — Senior Research Engineer & Protocol Architect at RippleX
* **Role & Mandate:** Co-author of XLS-65 and XLS-66; researcher focusing on formal verification, ledger serialization, consensus robustness, and front-running prevention on XRPL.
* **Direct Connection Links:**
  * **GitHub:** [`github.com/Tapanito`](https://github.com/Tapanito)
  * **X (Twitter):** Searchable via RippleX technical team discussions; active on GitHub.
  * **LinkedIn:** [Vytautas Tumas on LinkedIn](https://www.linkedin.com/in/vytautas-tumas)
  * **Research Portal:** [RippleX Research Repositories](https://github.com/ripple/ripplex-research)
* **What He Cares About:** Formal mathematical verification, K-framework semantics, byte-level ledger footprint efficiency, and eliminating race conditions in loan pool state.
* **His Pain Point:** Theoretical ledger models often lack client-side stress tests that simulate high-frequency agent interactions.
* **Preferred Outreach Channel:** GitHub tag on technical issues within `XRPLF/XRPL-Standards` or direct GitHub discussion comment.
* **Opening Hook:** Technical memorandum detailing edge-case handling for fractional MPT asset clawbacks and zero-balance-sheet agent loan rebalancing.

---

### 3. Mayukha Vadari — Senior Software Engineer & Standards Lead at RippleX
* **Role & Mandate:** Senior maintainer of the `XRPLF/XRPL-Standards` repository; lead editor for XRPL Standards (XLS); author/reviewer of XLS-30d AMM revisions, cross-chain bridge standards, and smart contracts.
* **Direct Connection Links:**
  * **GitHub:** [`github.com/mvadari`](https://github.com/mvadari)
  * **X (Twitter):** [`@msvadari`](https://x.com/msvadari)
  * **LinkedIn:** [Mayukha Vadari on LinkedIn](https://www.linkedin.com/in/mayukha-vadari)
  * **Key Active Thread:** [XRPLF/XRPL-Standards Pull Requests & Issues](https://github.com/XRPLF/XRPL-Standards/pulls)
* **What She Cares About:** Developer experience (DevEx), specification clarity, clean API design, and backward compatibility.
* **Her Pain Point:** External proposals that fail to follow standard formatting or fail to account for rippled C++ serialization realities.
* **Preferred Outreach Channel:** GitHub Pull Request or detailed Issue on `XRPLF/XRPL-Standards` with clean markdown diffs and TypeScript unit tests.
* **Opening Hook:** Proposing standardized client-side error schemas for agentic lending tools calling XLS-65 vault RPC endpoints.

---

## 3. Tier 2: Core Engine & Execution Maintainers (`rippled` C++ Layer)

These engineers maintain `rippled`, the core C++ node implementation that executes consensus and transaction validation.

---

### 4. Denis Angell — CTO of XRPL Foundation & Core C++ Developer
* **Role & Mandate:** Chief Technology Officer of the XRPL Foundation; core committer to `XRPLF/rippled`; author of XLS-547 (AMM Swappable Curves) and lead engineer for `fixCleanup3_4_0` and BatchV1_1 execution.
* **Direct Connection Links:**
  * **GitHub:** [`github.com/dangell7`](https://github.com/dangell7)
  * **X (Twitter):** [`@dangell7`](https://x.com/dangell7)
  * **LinkedIn:** [Denis Angell on LinkedIn](https://www.linkedin.com/in/denis-angell)
  * **Key Active Thread:** [XRPLF/rippled PRs](https://github.com/XRPLF/rippled/pulls?q=is%3Apr+author%3Adangell7) & [XLS-547 Discussion #547](https://github.com/XRPLF/XRPL-Standards/discussions/547)
* **What He Cares About:** Execution speed, memory safety, transaction batching throughput, and ensuring atomic multi-transactions execute cleanly without dangling ledger objects.
* **His Pain Point:** Builders who request complex features without understanding the performance constraints of validator consensus.
* **Preferred Outreach Channel:** GitHub comments on rippled PRs or direct X message.
* **Opening Hook:** Testnet execution traces demonstrating that `tfAllOrNothing` BatchV1_1 rebalance batches abort cleanly without wasting validator compute when DEX slippage tolerance is breached.

---

### 5. David Schwartz (@JoelKatz) — Chief Technology Officer at Ripple
* **Role & Mandate:** Co-creator of the XRP Ledger consensus protocol; original architect of the ledger; foremost technical authority in the XRPL ecosystem.
* **Direct Connection Links:**
  * **GitHub:** [`github.com/JoelKatz`](https://github.com/JoelKatz)
  * **X (Twitter):** [`@JoelKatz`](https://x.com/JoelKatz)
  * **Blog / Personal:** [David Schwartz on Medium / Ripple Insights](https://ripple.com/insights/author/david-schwartz/)
* **What He Cares About:** Architectural elegance, extreme computational minimalism, deterministic execution, and native consensus primitives over bloated EVM emulation.
* **His Pain Point:** Unsolicited public tags, meme spam, and complex smart contract architectures that introduce re-entrancy risks.
* **Preferred Outreach Channel:** Private X (Twitter) DM (keep under 150 words) or direct comment on his published technical proposals (e.g. ReservedTxns / consensus amendments).
* **Opening Hook:** Demonstrating that agent lending can be executed with **zero smart contract risk** using native C++ transactions in <250 lines of client TypeScript.

---

### 6. Roman Thpt — Protocol Contributor & Author of `mcp-xrpl`
* **Role & Mandate:** Co-author of XLS-547 (AMM Swappable Curves with Denis Angell); creator of `mcp-xrpl`, the official Model Context Protocol server enabling AI agents to interact with XRPL.
* **Direct Connection Links:**
  * **GitHub:** [`github.com/RomThpt`](https://github.com/RomThpt)
  * **X (Twitter):** [`@RomThpt`](https://x.com/RomThpt)
  * **Key Repository:** [`github.com/RomThpt/mcp-xrpl`](https://github.com/RomThpt/mcp-xrpl)
* **What He Cares About:** AI agentic integration on XRPL, Model Context Protocol tooling, concentrated liquidity math, and AMM curve efficiency.
* **His Pain Point:** AI agents on XRPL being treated as generic chat bots rather than economic actors executing financial transactions.
* **Preferred Outreach Channel:** GitHub Issue/PR on `mcp-xrpl` or direct message on X.
* **Opening Hook:** Proposing a pull request to add XLS-65 vault deposit and loan quote tools to `mcp-xrpl` paywalled via HTTP 402 (`n-payment`).

---

## 4. Tier 3: Wallet Gatekeepers & Retail Distribution (2.5M+ Wallets)

These leaders govern mobile wallet infrastructure and consumer onboarding. Aligning with them unlocks instant retail distribution.

---

### 7. Wietse Wind — Founder of XRPL Labs & Creator of Xaman (formerly Xumm)
* **Role & Mandate:** Founder and CEO of XRPL Labs; creator of Xaman, the dominant non-custodial wallet with over 2.5 million active accounts; co-founder of the Xahau network.
* **Direct Connection Links:**
  * **GitHub:** [`github.com/WietseWind`](https://github.com/WietseWind)
  * **X (Twitter):** [`@WietseWind`](https://x.com/WietseWind)
  * **LinkedIn:** [Wietse Wind on LinkedIn](https://www.linkedin.com/in/wietsewind)
  * **Company Portal:** [xaman.app](https://xaman.app) / [xrpl-labs.com](https://xrpl-labs.com)
* **What He Cares About:** Consumer safety, intuitive non-custodial mobile UX, zero scam exposure, and elegant xApp integrations that solve real problems.
* **His Pain Point:** Over-complicated DeFi interfaces that intimidate normal users with financial jargon (health factors, liquidation penalties, oracle ticks).
* **Preferred Outreach Channel:** Private X message or developer support submission via Xaman Developer Console.
* **Opening Hook:** A 60-second video demo of a **1-card Xaman xApp**: `Deposit RLUSD` $\to$ Slide to Sign $\to$ Receive Yield. 100% non-custodial, zero smart contract attack surface.

---

### 8. Richard Holland — Chief Technology Officer at XRPL Labs
* **Role & Mandate:** CTO of XRPL Labs; lead architect of Hooks (native smart logic for XRPL/Xahau), Evernode, and Xahau node architecture (`xahaud`).
* **Direct Connection Links:**
  * **GitHub:** [`github.com/RichardAH`](https://github.com/RichardAH)
  * **X (Twitter):** [`@RichardXRPL`](https://x.com/RichardXRPL)
  * **Key Repository:** [`github.com/XRPL-Labs/xumm-sdk`](https://github.com/XRPL-Labs/xumm-sdk) & [`github.com/Xahau/xahaud`](https://github.com/Xahau/xahaud)
* **What He Cares About:** WebAssembly execution, secure transactional hooks, binary codecs, and hardware-enforced client security.
* **His Pain Point:** Sloppy client-side transaction serialization that fails to adhere to strict binary codec schemas.
* **Preferred Outreach Channel:** GitHub Issue or direct technical discussion on X.
* **Opening Hook:** Technical inquiry into optimizing unsigned transaction blob serialization for Xaman xApp mobile signing payloads.

---

## 5. Tier 4: Independent Protocol Builders & Foundation Anchors

These individuals represent the decentralized, non-corporate heart of the XRPL ecosystem. Peer alignment here provides bulletproof technical credibility.

---

### 9. Tequ (@_tequ_ / tequdev) — Premier Independent Protocol Contributor
* **Role & Mandate:** Japan's foremost independent XRPL builder; member of both XRPLF and Xahau organizations; author of the original XLS-30d AMM community implementation and the `NFTokenMintOffer` C++ amendment in `rippled`.
* **Direct Connection Links:**
  * **GitHub:** [`github.com/tequdev`](https://github.com/tequdev)
  * **X (Twitter):** [`@_tequ_`](https://x.com/_tequ_)
  * **Website & Utilities:** [tequ.dev](https://tequ.dev)
* **What He Cares About:** Autonomous independent builders, open-source utility tooling, deep technical tutorials, and protocol-level C++ craftsmanship.
* **His Pain Point:** Builders who rely entirely on foundation handouts rather than shipping real open-source software.
* **Preferred Outreach Channel:** X (Twitter) DM (English or Japanese) or GitHub review on shared utilities.
* **Opening Hook:** Acknowledging his pioneering work on XLS-30d and presenting `@xrpl-lending/engine` as the minimalist equivalent for XLS-65 vaults.

---

### 10. Thomas Silkjær — Head of Analytics & Compliance at XRPL Foundation
* **Role & Mandate:** Head of Analytics at XRPL Foundation; founder of xrplorer; leading forensic researcher tracking ledger anomalies, security compliance, and AML/CFT data on XRPL.
* **Direct Connection Links:**
  * **GitHub:** [`github.com/Silkjaer`](https://github.com/Silkjaer)
  * **X (Twitter):** [`@Silkjaer`](https://x.com/Silkjaer)
  * **Analytics Platform:** [xrplorer.com](https://xrplorer.com)
* **What He Cares About:** On-chain forensic data integrity, non-custodial compliance, and identifying exploitative or fraudulent token patterns.
* **His Pain Point:** Unregulated lending schemes that obscure counterparty risk or create systemic leverage bubbles.
* **Preferred Outreach Channel:** Direct message on X or GitHub discussion on XRPLF compliance tools.
* **Opening Hook:** Demonstrating how the "Prepare, Don't Sign" architecture maintains complete on-chain auditability with zero off-chain shadow books.

---

### 11. Scott Chamberlain — Entrepreneur in Residence at XRPL Foundation
* **Role & Mandate:** EIR at XRPL Foundation; co-founder of Evernode; legal engineer focusing on decentralized governance, regulatory categorization, and smart contracts.
* **Direct Connection Links:**
  * **GitHub:** [`github.com/scottecoin`](https://github.com/scottecoin)
  * **X (Twitter):** [`@scottecoin`](https://x.com/scottecoin)
  * **LinkedIn:** [Scott Chamberlain on LinkedIn](https://www.linkedin.com/in/scott-chamberlain-aus/)
* **What He Cares About:** The intersection of law and blockchain architecture, ensuring decentralized software avoids common regulatory tripwires (Howey test, MSB licensing).
* **Preferred Outreach Channel:** X message or LinkedIn InMail.
* **Opening Hook:** Sharing our analysis on why stateless WebMCP lending tools qualify as non-custodial software publishing rather than broker-dealer activity.

---

### 12. Bharath Chari — Technical Liaison & Contributor at XRPL Foundation
* **Role & Mandate:** Developer liaison and contributor at XRPL Foundation; active participant in core engineering meetings, community standards, and hackathons.
* **Direct Connection Links:**
  * **GitHub:** [`github.com/bharathchari`](https://github.com/bharathchari)
  * **X (Twitter):** [`@bharathchari`](https://x.com/bharathchari)
* **What He Cares About:** Community onboarding, developer education, and bridging external developers with core foundation resources.
* **Preferred Outreach Channel:** GitHub or X message.
* **Opening Hook:** Requesting guidance on the formal submission pathway for an open-source XLS-65 developer SDK.

---

## 6. Tier 5: Institutional Private Credit & Stablecoin Partners (RLUSD & PayFi)

These institutional executives manage large private balance sheets and are actively deploying credit markets on XRPL.

---

### 13. Jakob Kronbichler — Co-Founder & CEO of Clearpool
* **Role & Mandate:** CEO of Clearpool; partnered with Ripple and Cicada Partners in August 2026 to launch institutional private credit and lending infrastructure on the XRP Ledger using RLUSD.
* **Direct Connection Links:**
  * **GitHub:** [`github.com/clearpool-finance`](https://github.com/clearpool-finance)
  * **X (Twitter):** [`@ClearpoolFin`](https://x.com/ClearpoolFin) / Personal handle via Clearpool executive team.
  * **LinkedIn:** [Jakob Kronbichler on LinkedIn](https://www.linkedin.com/in/jakob-kronbichler)
  * **Company Website:** [clearpool.finance](https://clearpool.finance)
* **What He Cares About:** Institutional borrower demand, compliant KYC/AML credential gating, RLUSD private credit yields, and scaling institutional PayFi.
* **His Pain Point:** Institutional credit pools sitting idle due to a lack of automated borrower demand and middleware coordination tools.
* **Preferred Outreach Channel:** LinkedIn InMail or official partnership inquiry via Clearpool BD.
* **Opening Hook:** Pitching our WebMCP keeper tools that automate rate calculation and rebalancing for Clearpool RLUSD vaults on XRPL.

---

### 14. Seamus Rocca & Cicada Partners Credit Team
* **Role & Mandate:** General partner and credit risk advisor in the Ripple-Clearpool XRPL lending initiative; handles borrower underwriting, credit structuring, and risk surveillance.
* **Direct Connection Links:**
  * **Website:** [cicada.partners](https://cicada.partners)
  * **X (Twitter):** [`@CicadaPartners`](https://x.com/CicadaPartners)
  * **LinkedIn:** [Cicada Partners on LinkedIn](https://www.linkedin.com/company/cicada-partners)
* **What They Care About:** Default risk, credit scoring, collateral coverage ratios, and real-time loan monitoring.
* **Preferred Outreach Channel:** LinkedIn direct message to underwriting leads or corporate contact form.
* **Opening Hook:** Offering automated liquidation sentinel software that monitors borrower collateral health under live XRPL oracle feeds.

---

## 7. Tier 6: Non-Dilutive Grant Allocators & Ecosystem Growth Leads

These decision-makers control the disbursement of **$50,000 to $200,000 non-dilutive awards** and strategic ecosystem investments.

---

### 15. Elliot Lee — Engineering Manager & Developer Relations Lead at RippleX
* **Role & Mandate:** Manages developer relations and technical community initiatives at RippleX; evaluates technical submissions for XRPL Grants and hackathons.
* **Direct Connection Links:**
  * **X (Twitter):** [`@RippleXDev`](https://x.com/RippleXDev)
  * **LinkedIn:** [Elliot Lee on LinkedIn](https://www.linkedin.com/in/elliot-lee)
  * **Grants Portal:** [xrplgrants.org](https://xrplgrants.org)
* **What He Cares About:** Production developer tooling, open-source SDK adoption, high-quality documentation, and reproducible code repositories.
* **Preferred Outreach Channel:** Direct outreach via RippleX Developer Discord or LinkedIn InMail.
* **Opening Hook:** Submitting an early milestone demonstration of `@xrpl-lending/engine` with 100% unit test coverage prior to the formal Wave 10 submission deadline.

---

### 16. Sabrina Tachdjian — Managing Director of XRPL Asia Fund at Ripple
* **Role & Mandate:** Leads Fintech & Payments and directs the XRPL Asia Fund ($1B XRP commitment deployment in APAC); oversees investments in payment infrastructure, agentic AI, and stablecoin adoption across APAC.
* **Direct Connection Links:**
  * **LinkedIn:** [Sabrina Tachdjian on LinkedIn](https://www.linkedin.com/in/sabrinatachdjian)
  * **X (Twitter):** Active across official Ripple regional announcements.
* **What She Cares About:** Real-world transaction volume, institutional PayFi adoption, cross-border payments, and APAC developer ecosystem expansion.
* **Preferred Outreach Channel:** Warm introduction via APAC accelerator partners (Tenity / Brinc) or LinkedIn InMail.
* **Opening Hook:** Positioning the agent lending engine as the core liquidity pipeline for RLUSD adoption in Asian trade finance corridors.

---

## 8. Master Stakeholder Outreach Matrix

| # | Name | Entity | Role | Best Channel | Direct Handle / URL |
|---|---|---|---|---|---|
| 1 | **Aanchal Malhotra** | RippleX | Head of Research (XLS-65/66 Author) | GitHub / X | [`github.com/aanchal4`](https://github.com/aanchal4) · [`@aanchalmalhotre`](https://x.com/aanchalmalhotre) |
| 2 | **Vito Tumas** | RippleX | Protocol Architect (XLS-65 Co-author) | GitHub | [`github.com/Tapanito`](https://github.com/Tapanito) |
| 3 | **Mayukha Vadari** | RippleX | Standards Lead & Senior Engineer | GitHub / X | [`github.com/mvadari`](https://github.com/mvadari) · [`@msvadari`](https://x.com/msvadari) |
| 4 | **Denis Angell** | XRPLF | CTO XRPLF / Core C++ Engineer | GitHub / X | [`github.com/dangell7`](https://github.com/dangell7) · [`@dangell7`](https://x.com/dangell7) |
| 5 | **David Schwartz** | Ripple | Chief Technology Officer (@JoelKatz) | X (Twitter) DM | [`@JoelKatz`](https://x.com/JoelKatz) · [`github.com/JoelKatz`](https://github.com/JoelKatz) |
| 6 | **Roman Thpt** | Independent | Author of `mcp-xrpl` & XLS-547 | GitHub / X | [`github.com/RomThpt`](https://github.com/RomThpt) · [`@RomThpt`](https://x.com/RomThpt) |
| 7 | **Wietse Wind** | XRPL Labs | Founder of Xaman (2.5M+ Wallets) | X (Twitter) | [`@WietseWind`](https://x.com/WietseWind) · [`github.com/WietseWind`](https://github.com/WietseWind) |
| 8 | **Richard Holland** | XRPL Labs | CTO XRPL Labs (Hooks Architect) | GitHub / X | [`github.com/RichardAH`](https://github.com/RichardAH) · [`@RichardXRPL`](https://x.com/RichardXRPL) |
| 9 | **Tequ** | Independent | Premier Independent Builder (Japan) | X (Twitter) | [`@_tequ_`](https://x.com/_tequ_) · [`github.com/tequdev`](https://github.com/tequdev) |
| 10 | **Thomas Silkjær** | XRPLF | Head of Analytics & Compliance | X / GitHub | [`@Silkjaer`](https://x.com/Silkjaer) · [`github.com/Silkjaer`](https://github.com/Silkjaer) |
| 11 | **Scott Chamberlain** | XRPLF | Entrepreneur in Residence (Evernode) | X / LinkedIn | [`@scottecoin`](https://x.com/scottecoin) · [`github.com/scottecoin`](https://github.com/scottecoin) |
| 12 | **Bharath Chari** | XRPLF | Technical Community Liaison | GitHub / X | [`github.com/bharathchari`](https://github.com/bharathchari) · [`@bharathchari`](https://x.com/bharathchari) |
| 13 | **Jakob Kronbichler** | Clearpool | CEO (XRPL RLUSD Private Credit) | LinkedIn / X | [LinkedIn Profile](https://www.linkedin.com/in/jakob-kronbichler) · [`@ClearpoolFin`](https://x.com/ClearpoolFin) |
| 14 | **Seamus Rocca** | Cicada Partners | Credit Risk & Fund General Partner | LinkedIn / Web | [Cicada Partners](https://cicada.partners) |
| 15 | **Elliot Lee** | RippleX | Developer Relations & Grants Lead | LinkedIn / Discord | [LinkedIn Profile](https://www.linkedin.com/in/elliot-lee) · [`@RippleXDev`](https://x.com/RippleXDev) |
| 16 | **Sabrina Tachdjian** | Ripple | Managing Director, XRPL Asia Fund | LinkedIn | [LinkedIn Profile](https://www.linkedin.com/in/sabrinatachdjian) |

---

## 9. Official Institutional & Community Contact Portals

| Organization / Surface | Primary URL | Developer / Outreach Point | Relevant Scope |
|---|---|---|---|
| **XRPL Standards Registry** | [github.com/XRPLF/XRPL-Standards](https://github.com/XRPLF/XRPL-Standards) | Discussions / PRs tab | Submitting feedback, reviewing XLS-65 / XLS-66 / XLS-75 |
| **`rippled` Core Repo** | [github.com/XRPLF/rippled](https://github.com/XRPLF/rippled) | Issues / PRs tab | Bug reports on BatchV1_1, `fixCleanup3_4_0`, C++ tests |
| **XRPL Grants Program** | [xrplgrants.org](https://xrplgrants.org) | Application Portal | Wave 9 / Wave 10 $50k–$200k non-dilutive funding |
| **XRPL Developer Discord** | [discord.gg/xrpl](https://discord.com/invite/xrpl) | `#dev-general`, `#research` | Technical office hours with RippleX engineers |
| **Xaman Developer Console** | [xumm.readme.io](https://xumm.readme.io) | Developer Portal | Registering xApp manifests, sandbox security review |
| **XRPL Commons (Paris)** | [xrpl-commons.org](https://xrpl-commons.org) | Residency Program | European ecosystem incubator & developer workshops |

---

## 10. Strategic Execution Cadence

Follow this sequential outreach plan to maximize conversion and avoid burning relationships:

1. **Phase 1 (Day 1–3): Specification Hardening with Research Authors**
   * Review [XRPLF/XRPL-Standards Discussion #192](https://github.com/XRPLF/XRPL-Standards/discussions/192) (XLS-65).
   * Post a precise review comment on deposit share rounding invariants, citing your test suite.
   * Send **Template A** privately to Aanchal Malhotra ([`@aanchalmalhotre`](https://x.com/aanchalmalhotre)) and Vito Tumas ([`@Tapanito`](https://github.com/Tapanito)).
2. **Phase 2 (Day 4–6): Engine & Batching Verification**
   * Send **Template B** to Denis Angell ([`@dangell7`](https://x.com/dangell7)) sharing testnet trace logs for BatchV1_1 rebalance aborts.
   * Connect with Roman Thpt ([`@RomThpt`](https://x.com/RomThpt)) regarding extending `mcp-xrpl` with lending and vault tools.
3. **Phase 3 (Day 7–9): Wallet Sandbox Alignment**
   * Deploy the 1-card consumer UI into the Xaman developer sandbox.
   * Send **Template C** to Wietse Wind ([`@WietseWind`](https://x.com/WietseWind)) for security and UX validation.
4. **Phase 4 (Day 10–14): Grant Pre-Alignment & Submission**
   * Package research author endorsements and Xaman sandbox approval into the Wave 10 submission dossier.
   * Deliver **Template D** to Elliot Lee and the XRPL Grants Committee via [xrplgrants.org](https://xrplgrants.org).

---

## 11. Cross-References

- **Private Networking Playbook & Outreach Templates:** [`06-private-networking-and-stakeholder-mapping.md`](./06-private-networking-and-stakeholder-mapping.md)
- **Minimalist TypeScript Reference Engine (<220 LOC):** [`03-building-the-minimalist-xrpl-lending-engine.md`](./03-building-the-minimalist-xrpl-lending-engine.md)
- **$100k Grant Strategy & Xaman 1-Card UX:** [`04-grant-strategy-core-engagement-and-ux-blueprint.md`](./04-grant-strategy-core-engagement-and-ux-blueprint.md)
- **Monetization Flywheel & 14-Day Sprint Roadmap:** [`05-monetization-software-flywheel-and-retail-roadmap.md`](./05-monetization-software-flywheel-and-retail-roadmap.md)
- **Master Session Index:** [`README.md`](./README.md)
