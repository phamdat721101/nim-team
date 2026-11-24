# How XRPL develops open-source infrastructure

| Repository | Responsibility | Main language | License evidence | Default branch | Repository pushed_at (UTC) |
|---|---|---|---|---|---|
| [XRPLF/rippled](https://github.com/XRPLF/rippled) | Consensus and native transaction engine | C++ | ISC | develop | 2026-11-06T18:41:34Z |
| [XRPLF/clio](https://github.com/XRPLF/clio) | Read/API serving | C++ | ISC | develop | 2026-11-06T08:32:04Z |
| [XRPLF/rpc-spec](https://github.com/XRPLF/rpc-spec) | Shared RPC parameter specification | C++ | ISC | develop | 2026-11-07T00:42:26Z |
| [XRPLF/xrpl.js](https://github.com/XRPLF/xrpl.js) | JS/TS serialization, clients and transaction models | TypeScript | ISC declared by published xrpl package; root detector returned null | main | 2026-11-06T22:50:30Z |
| [XRPLF/xrpl-py](https://github.com/XRPLF/xrpl-py) | Python client and models | Python | ISC | main | 2026-11-05T15:38:21Z |
| [XRPLF/xrpl-dev-portal](https://github.com/XRPLF/xrpl-dev-portal) | Docs, examples and site | JavaScript | MIT original content/code; bundled resources have additional licenses | master | 2026-11-06T17:29:33Z |
| [XRPLF/XRPL-Standards](https://github.com/XRPLF/XRPL-Standards) | XLS specifications/discussion | Python | MIT | master | 2026-11-06T08:54:33Z |
| [XRPL-Labs/Xaman-App](https://github.com/XRPL-Labs/Xaman-App) | React Native wallet source | TypeScript | Custom dual license; public/commercial/beta reuse requires permission | main | 2026-10-24T23:27:47Z |

These dates are API repository metadata, not release dates, independent contributor counts or proof of sustained community health. The sampled core repositories were not marked archived. GitHub's issue count includes pull requests, so it is not presented as an open-bug count.

## The development and activation pipeline

The contribution guide describes discussion in XRPL-Standards, an XLS draft/candidate, implementation, tests, maintainer review and release work. Changes to transaction processing then need network activation. Bug fixes do not always require an XLS; fixes that change ledger outcomes can still require an amendment. [Contribution guide](https://xrpl.org/resources/contribute-code).

Conceptual stages: community discussion → specification candidate → reviewed implementation and tests → server release → validator voting where required → Mainnet enablement. These are separate evidence states. A merged SDK model can support a feature still unavailable on Mainnet; a released server may contain code for a not-yet-enabled amendment.

The amendment docs describe more than 80% support from trusted validators maintained for two weeks. Voting is not proportional to XRP token holdings. Each server interprets trusted-validator votes; an individual API server cannot unilaterally enable an amendment. Losing the threshold can reset the period. Servers lacking code for an enabled amendment become amendment-blocked. Clio also needs compatible libxrpl field support. [Amendment mechanics](https://xrpl.org/docs/concepts/networks-and-servers/amendments).

## A new infrastructure direction: shared RPC contracts

The current `rpc-spec` README describes a header-only C++ `consteval` DSL shared by xrpld and Clio. A handler declares parameter types, requirements, defaults and modifiers, and validation happens before it runs. It has backend-specific wrappers, API-version selection, typed parsing, schema dumping and separate tests for xrpld/Clio branches. Conan/CMake expose the library to consumers. [Design and build reference](https://github.com/XRPLF/rpc-spec/blob/develop/README.md).

This is evidence of an effort to reduce duplicated validation and server/API drift. It does not establish that every production endpoint has migrated. A useful contribution would be a small handler validation fixture, error-semantic comparison or generated-schema example agreed with maintainers.

## What recent code work actually looks like

The reviewed rippled default-branch commits include additional `strUnHex` tests and clean failure on rejected configuration values on November 6, plus cleanup and build-infrastructure maintenance. The SDK branch includes transaction hex validation, non-UTF-8 handling, connection error handling and a November 5 precision change: `dropsToXrp` and `Client.getXrpBalance` move to BigNumber. [Pinned core commit sample](https://api.github.com/repos/XRPLF/rippled/commits?per_page=5), [Pinned SDK commit sample](https://api.github.com/repos/XRPLF/xrpl.js/commits?per_page=5).

The latest published xrpl release observed was 5.3.0, published September 16 with Lending Protocol V1_1 model support. npm also returned 5.3.0. The later default-branch BigNumber commit is a compatibility watch item, not a certified feature of that release. Support in a library is separate from ledger activation. [Release](https://github.com/XRPLF/xrpl.js/releases/tag/xrpl%405.3.0), [Registry metadata](https://registry.npmjs.org/xrpl/latest).

## Open tooling and product-license boundaries

XRPL's AI tools page documents `https://mcp.xrpledger.ai` for multiple documentation sources, `https://xrpl.org/mcp` as a site-only backup, Markdown/llms.txt access and specialized wallet/payment/trading skills. XRPL Commons publishes MIT developer skills; t54 publishes an Apache-2.0 x402-secure SDK/proxy. This supports reusable documentation, examples and adapters. It does not establish that every hosted product/backend is open source. [AI tooling documentation](https://xrpl.org/resources/dev-tools/ai-tools), [Commons repository](https://github.com/XRPL-Commons/xrpl-dev-skills), [t54 repository](https://github.com/t54-labs/x402-secure).

The actual Xaman app license has a personal/noncommercial allowance and requires permission for public/commercial/beta use. Classify that app as publicly inspectable source with a custom license; inspect each SDK separately. The dev portal's actual license says MIT for original content/code plus other resource licenses, despite GitHub's NOASSERTION detector. The published `xrpl` package declares ISC even though the repository-root license endpoint returned 404. These examples show why repository visibility and auto-detection alone are insufficient. [Xaman license file](https://github.com/XRPL-Labs/Xaman-App/blob/main/LICENSE), [Portal license file](https://github.com/XRPLF/xrpl-dev-portal/blob/master/LICENSE), [SDK package declaration](https://github.com/XRPLF/xrpl.js/blob/main/packages/xrpl/package.json).

## How independent builders participate

Start with a bounded docs/example, SDK fixture or API compatibility contribution; use current repository contribution rules and CI. Protocol changes involve additional invariants, deterministic processing and amendment considerations. Avoid inventing a new standard before checking existing XLS and maintainer interest. No PR acceptance or merge is guaranteed.

The developer funding page lists RippleX programs, UBRI/UDAX, XRPL Commons education/residency and GLOW. GLOW's current page shows Wave 5 open and describes technical-debt, core, standards, documentation, tools and infrastructure categories, with community input and final curation. Eligibility and rewards must be verified at application time; no award amount or funding probability was established. [Funding overview](https://xrpl.org/community/developer-funding), [GLOW process](https://glow.xrpl-commons.org/).
