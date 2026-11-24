# Evidence, methods and verification boundaries

## Evidence priority

The new receipt checks are [onchain-verify.jsonl](./evidence/onchain-verify.jsonl). Earlier receipt files remain unchanged. [all-verified-rounds.jsonl](./evidence/all-verified-rounds.jsonl) deduplicates those sources by `(chain, tx)` and keeps original file/line references. [source-manifest.json](./evidence/source-manifest.json) hashes the local logs, scan artifacts, findings and code used for this report; a manifest entry alone does not mean every log line has been independently verified.

The working-log census finds 18 unique full EVM transaction-shaped hashes in the root support log. Three had no previous receipt audit; all three were checked here. R18 was discovered separately in its findings and also checked. Arbitrary 32-byte identifiers can match a hash pattern, and Sui base58 digests require separate attribution; the census is not a complete chain history. Earlier Sui round coverage comes from the eight existing receipt records and later R16/R17 narrative findings. No narrative-only simulation is promoted to an on-chain fill.

## Explicit host adapters and recovery

- Local reads and BM25: installed nim-skill CLI, with bounded query/hydration.
- Chain verification: existing Python stdlib read-only verifier using HTTPS RPC; no signer, private key, swaps or broadcasts.
- Network access initially failed under sandbox DNS restrictions; the read-only command was rerun through the required permission flow and succeeded.
- AS-SCP overview returned file nodes whose hydrate operation failed because hydrate accepts AST symbol nodes. The actual symbol was resolved and hydrated separately. Empty graph edges are retained as empty; no relationships are invented.
- Strict verification uses the installed nim-skill harness with configured error recovery, verification memory, knowledge, prefix assembly and errors-only log compaction. No provider usage was supplied; provider cache-token savings are unmeasured.
- Spreadsheet authoring runtime and its dependency-loader tool were unavailable. Deliverables are Markdown report sheets, JSON templates and JSONL evidence; no `.xlsx` is claimed.
- Memory ingestion rejected the raw receipt JSON because financial fields named `token` match its secret-field filter. The guard was preserved; the cited, source-linked daily performance sheet was ingested instead. Thus memory citations attest to that immutable report summary, while the report links back to receipt evidence.
- Episode validation required a committed memory receipt rather than an arbitrary file hash. Source coverage also required an explicit complete-unit declaration. Both validation requirements were satisfied before committing the observation and lesson records.
- Graph and advisory learning capabilities were disabled in shared `nim.json`. The explicit task adapter enabled these capabilities for this invocation without editing shared configuration. Eleven records were committed: three observations, one provisional inference, one provisional lesson, one draft procedure and five evidence relationships. Draft procedure loading was checked and correctly rejected without owner approval. [Memory receipt](./evidence/memory-receipts.json)

## Important verifier limitations

The prefund search covers 2,000 blocks before each transaction. It may miss older inventory, other funding paths or flows outside the inspected executor. Consequently, this report does not certify complete lifetime treasury P&L. It also excludes deployment, setup and separate prefund transaction gas from per-trade totals.

The verifier values WETH and gas using its collection-time WETH/USDC mark. Historical files use their original marks. Adding those USD values is useful for audit comparison but does not produce execution-time marked P&L. Native token amounts are preserved. The lack of an adverse flag is not proof that every possible funding path has been ruled out.

Pool reads use sequential latest calls. Their unpinned gap rows are descriptive, not same-block executable opportunities. These calls do not capture bitmap words or initialized tick ranges. Raw L is not a dollar reserve. Historical round reports sometimes use incorrect fee labels; this report explicitly corrects standard v3 units and does not treat a formula or an AST-compiled spec as verified economic performance.

## Reproduction and review

Fresh receipt checks use the existing `verify_round.py arb <hash>` mode. Summaries are derived from preserved raw JSONL, not typed from a wallet's ending balance. The report-local verification artifact records JSON parsing, unique receipt counts, native-unit R18 calculations, new-row flags, required worksheet fields, source hashes and relative-link checks.

The compiled report specification checks that referenced TypeScript symbols exist. It verifies dependencies only; it does not turn research hypotheses or proposed controls into approved procedures. Existing trading scripts are not modified by this reporting task.

## Locked sentence

Every reported result has an evidence class, every unknown remains explicit, and verification scope is narrower than complete wallet profitability.
