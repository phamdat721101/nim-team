# Repository map and coverage

All revisions were fetched directly from public upstream on 2026-10-22. Unrelated workspace changes were present before this session and were left intact.

| Repository | Pinned upstream commit | Role | Inspection depth |
|---|---|---|---|
| [Xaman-App](https://github.com/XRPL-Labs/Xaman-App/tree/01e2538b08efa2c960233911fad02633f31ce6cd) | `01e2538b08efa2c960233911fad02633f31ce6cd` | React Native wallet, custom native modules, Realm persistence | Layout, contribution policy, transaction classes and parsing, deep links, WebView settings and message dispatch, authentication paths; focused fix and unit tests |
| [XUMM-SDK](https://github.com/XRPL-Labs/XUMM-SDK/tree/36be2a6c9d7ba06e8291b2ce1a967d986f7fea1e) | `36be2a6c9d7ba06e8291b2ce1a967d986f7fea1e` | Developer API HTTP client, JWT auth and payload WebSockets | Source inventory; detailed payload, HTTP/auth, deferred promise and test review; complete SDK tests/lint/typecheck |
| [Xumm-Universal-SDK](https://github.com/XRPL-Labs/Xumm-Universal-SDK/tree/9968619ed050914269d4146944a99c4f4e01ba64) | `9968619ed050914269d4146944a99c4f4e01ba64` | Browser/backend/xApp facade | Manifest, runtime state, payload proxy and auth wiring; no full test run |
| [xApp-SDK](https://github.com/XRPL-Labs/xApp-SDK/tree/bb67d43c3c64f537c8fc23c7afd1ec12ca95c9d3) | `bb67d43c3c64f537c8fc23c7afd1ec12ca95c9d3` | WebView/proxy messaging bridge | Main bridge implementation and event/action flow; no exploit verification or full tests |
| [xumm-string-decode](https://github.com/XRPL-Labs/xumm-string-decode/tree/ae7ab9f1642b4a30c75da0f9b301130a69382488) | `ae7ab9f1642b4a30c75da0f9b301130a69382488` | Link/QR classification and decoding | Destination parsing/tag normalization dependency inspection; no full tests |
| [Xaman-Issue-Tracker](https://github.com/XRPL-Labs/Xaman-Issue-Tracker/tree/a6ec1dd7fab403bcd3f7bb1c3324657f106fb41b) | `a6ec1dd7fab403bcd3f7bb1c3324657f106fb41b` | Central bug reports and disclosure policy | Policy and duplicate-report checks |

## Dependency and trust boundaries

```mermaid
flowchart LR
  Link[Link or QR input] --> Decode[xumm-string-decode]
  Decode --> Wallet[Xaman-App review and signing]
  Client[Universal SDK] --> SDK[XUMM-SDK]
  SDK --> HTTP[Xaman platform API]
  SDK --> WS[Payload status WebSocket]
  WebApp[xApp] --> Bridge[xApp-SDK message bridge]
  Bridge --> Wallet
  Wallet --> Ledger[XRPL or Xahau ledger]
```

The Universal SDK manifest declares `xumm-sdk: ^1.11.2`; its `payload` proxy delegates to that package. Fixing legacy SDK subscription behavior is therefore relevant to Universal consumers, but deployment requires a released compatible SDK version. The mobile wallet is a separate signing boundary; SDK bugs do not by themselves imply private-key compromise.

## Organization inventory and next review targets

[The complete inventory](04-org-inventory.json) retains all 79 public repository names, default branches, fork flags and push timestamps returned by the organization API. Inventory is metadata coverage, not code-audit coverage.

Next targets, proposed rather than approved procedure: `verify-xrpl-signature` and `xrpl-sign-keypairs` for signature assumptions; `XummPkce` and `XUMM-OAuth2-OpenID-Provider` for OAuth state/redirect handling; `XUMM-Developer-Console` and `xapp-proxy-for-xumm-api` for platform boundaries. Each needs its own revision pin, tests, duplicate check and disclosure assessment. Archived/unrelated language ports and forks were not automatically cloned or certified safe.

## Disclosure and contribution boundaries

The [app README](https://github.com/XRPL-Labs/Xaman-App/blob/01e2538b08efa2c960233911fad02633f31ce6cd/README.md) welcomes contributions and directs bugs to the central issue tracker. Its [license](https://github.com/XRPL-Labs/Xaman-App/blob/01e2538b08efa2c960233911fad02633f31ce6cd/LICENSE) is custom/dual; the SDK is MIT. No license change or distribution of a wallet binary is part of this work.

The [disclosure policy](https://github.com/XRPL-Labs/Xaman-Issue-Tracker/blob/a6ec1dd7fab403bcd3f7bb1c3324657f106fb41b/RESPONSIBLE-DISCLOSURE.md) requests confidential security reports to support at xaman.app and explicitly does not authorize active scanning of production applications or networks. Review here used public source and local mocks. No live wallet, credentials, user funds or backend security scans were used.
