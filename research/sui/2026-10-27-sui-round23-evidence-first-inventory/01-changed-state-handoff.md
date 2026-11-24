# Changed-state handoff — Sui

New evidence: two fresh inventory responses; corrected request returned 60 pool identities. The legacy requested USDC type was 0xdba34672e30cb065b1f93e3ab5522878407331aef58d9051922f8dda5a241e04::usdc::USDC; Circle mainnet uses 0xdba34672e30cb065b1f93e3ab55318768fd6fef66c15942c9f7cb846e2f900e7::usdc::USDC. Circle source: https://developers.circle.com/stablecoins/usdc-contract-addresses. Legacy requested-type result was zero; corrected requested-type provider result was 30. This demonstrates an identity mismatch in the prior input, not absence of Sui USDC liquidity.

Current registry: discovery enabled; native research disabled pending deployment verification; no reviewed Sui pool/lender deployments listed. Outcome COVERAGE_BLOCKED, plus missing approved economic inputs. Checkpoint, executable gap, depth, plans, PTB, net profit and transaction remain null/not attempted. Historical claimed balances and reverts were not adopted as current evidence.

Unresolved gates: verified native deployments/adapter, coherent state and identity/decimals, approved risk profile/cap, borrow asset, valuation/costs and sender. Next action: resolve native admission and capture new state before sizing. Watch duration remains zero.

Provisional reusable learning: historical token symbols and near-matching package strings are insufficient identity evidence; exact current primary-source type validation should precede future Sui inventory requests. Any procedure or rule adoption requires owner approval and successful verification evidence.

AS-SCP surfaced an untracked source and hydration failed; a bounded hash-verified local read was used. Durable query/BM25 ran after acquisition and before synthesis; this sequencing limitation is recorded rather than claimed as pre-discovery recall.
