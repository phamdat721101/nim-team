# Candidate XRPL ecosystem and open-source research prompt

Status: DRAFT FOR OWNER REVIEW. This is a candidate reusable research procedure. It does not replace the canonical daily prompt, activate a personal rule, authorize upstream writes or approve a product sprint.

Research intent: explain how XRPL products are implemented and which public components an independent builder can reuse or improve.

1. Identify the execution environment: native XRPL, XRPL EVM Sidechain, Xahau, Flare or another chain. Record the signing network separately from the execution network.
2. For each product, record customer/job, transaction flow, reusable native primitives, offchain services, SDK/facilitator interfaces, signing custody, issuer/operator dependencies and availability evidence. Treat UI counters and production/security claims as provider assertions until independently tested.
3. Separate source code, package release, service availability and Mainnet amendment activation. Query the current package registry/release and exact feature evidence rather than promoting a default-branch commit to a deployed feature.
4. Check the actual license of the component being reused. Use repository metadata as a lead, then inspect the relevant license/package; public visibility does not prove unrestricted reuse.
5. Sample current core/SDK/RPC-spec commits with SHA, date and branch; inspect contributing instructions and existing work before proposing an issue or PR. Do not count a draft PR as merged or a merged PR as deployed.
6. Compare against local product source and resolved dependencies. Distinguish inspected methods from full-system behavior. Produce one small contribution candidate with a reproducible input, expected result and appropriate tests.
7. Capture source URL, retrieval date, publication date when visible, exact scope and unresolved dependencies. Keep proposed product value and procedures provisional pending owner review.
8. Publish a four-state matrix, architectural map, source ledger, prioritized contribution candidates and changed-state handoff. Rebuild the local dashboard after approved/local research publication as required by repository workflow.

Start surfaces: xrpl.org/resources/contribute-code; amendments docs; XRPLF repositories; xrpl registry/release; XRPL AI tools; XRPL Commons/GLOW; primary product docs such as Xaman Swap, Ripple Mint and t54. Review funding eligibility at the time of application.

Do not execute downloaded skills, install software, connect a wallet, register an account, transmit agent traces or sign/broadcast transactions as part of source ingestion. User-approved operational work is a separate task.
