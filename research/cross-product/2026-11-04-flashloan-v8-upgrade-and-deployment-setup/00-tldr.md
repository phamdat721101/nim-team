# Flashloan v8 upgrade: changed state

Updated the shared runtime from cf410cf64ae6f189c312699ee3240ea849962cd9 to fcd0c8bb6e83ccf22cc07cf04c2157e600ccfd1f and refreshed 57 discovered skill paths (56 physical directories). Every installed file matches the installer payload, including six public deployment records. Discovery was bounded to six directory levels under /Users/phamdat, excluding caches, backups, source clones and knowledge projections.

Build, pinned Rust release build and tests passed: Node 311 passed / 5 skipped; Rust 24 passed; Solidity 49 passed / 9 skipped. Optional fork-dependent tests remain skipped. Tests used upstream default integrationV7=false temporarily and restored the owner setting afterward. Owner integrationV7=true, all five v8 flags=false, local package changes, untracked scripts, symlink and shared .env were preserved.

At 2026-11-04T06:00:30.003Z, read-only RPC checks verified these five executor runtime hashes, owner bindings, deployment receipts and selected trust roots. Deployment blocks were finalized at the checked heads. New NativeV4 runtime also matches current compiler artifacts with validated immutable owner and wrapper bindings. Portable contracts were checked against recorded runtime hashes; historical artifact rebuild equality was not asserted.

| Chain ID | Contract | Address | Checked block | Deployment finality |
|---|---|---|---|---|
| 8453 | PortableMultiSplitFlashExecutor | `0x0cd3a077aec94f51d32e8d55120cf90d5db7841c` | 53491331 | finalized |
| 8453 | NativeV4FlashExecutor | `0xfeba729feb4b090f56b8ec8f9ca7f8478eb58157` | 53491331 | finalized |
| 4663 | PortableMultiSplitFlashExecutor | `0xba1bb00447cd75b941b14aecd09e37f9ab461e38` | 105674567 | finalized |
| 4663 | NativeV4FlashExecutor | `0xc3e836ff1b18dd11048ac5ada9d43a5f5c16b73e` | 105674567 | finalized |
| 42161 | PortableMultiSplitFlashExecutor | `0x1df55df59413e823d2bbd926ee76c9a3fd63c478` | 521092159 | finalized |

Sources: [live RPC evidence](evidence/live-verification.json), [installation parity](evidence/verification.json), [source upgrade](evidence/upgrade.json), [build checks](evidence/harness-build.json), [test checks](evidence/harness-tests.json). No transaction was signed or sent.

Dashboard bundle regenerated and relative report links validated. Visual dashboard inspection remains unverified: gstack could not start its missing Playwright browser; the installed-Chrome override did not resolve the bundled executable lookup. Memory observation and provisional learning committed after schema validation; lifecycle episode and query/hydrate proof saved locally.
