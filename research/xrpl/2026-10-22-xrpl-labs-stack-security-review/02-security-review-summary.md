# Gstack security review summary

Review mode: daily-confidence `/cso`, current public source, read-only. Findings below describe code behavior with stated preconditions. Production ingress rules, registered OAuth clients, private platform APIs, log permissions and outbound firewalls were unavailable.

## What was established

Two OAuth-service source issues passed independent verification: redirect-destination validation does not enforce the intended boundary in some client configurations, and authentication handling emits sensitive values to logs. Confidential client authentication and PKCE still provide meaningful controls; neither issue proves universal login takeover or wallet signing bypass. The local detailed report records exact source locations, evidence and remediation.

A webhook URL validator also fails isolated destination-boundary tests. Its validation defect is reproducible, but the public repository does not establish the full upstream callback-registration-to-queue path or useful reachable internal services. External exploitation remains below the daily report confidence gate and is tracked as a conditional candidate.

Detailed findings and local-only synthetic evidence: [security report](../../../.nim/xrpl-labs-security-review/security-report.md), [OAuth verification](../../../.nim/xrpl-labs-security-review/verification-oauth/findings.md), [webhook verification](../../../.nim/xrpl-labs-security-review/verification-webhook/assessment.md).

## Dependency assessment

The app's locked dependency scan (`npm audit --omit=dev --json`) returned **72 affected package entries: 7 critical, 20 high, 32 moderate, 13 low**. Counts refer to package entries, not distinct advisories or confirmed exploits. The scan includes tooling/transitive packages pulled through runtime dependency trees.

Critical entries include pbkdf2, cipher-base, sha.js, protobufjs, fast-xml-parser, shell-quote and websocket-driver. The [primary pbkdf2 advisory](https://github.com/advisories/GHSA-h7cp-r72f-jxh6) requires particular algorithm/input conditions; its fix begins at 3.1.3. The installed package is 3.1.2, reachable through crypto-browserify and parse-asn1. Babel aliases `crypto` to crypto-browserify, so transitive usage needs investigation. The native vault implementation uses native PBKDF2/AES-GCM; that package advisory does not establish broken vault encryption. No triggering vulnerable algorithm call from the app was demonstrated.

Proposed work: inspect the actual production bundles/call sites, distinguish native-vault and JS-library crypto, test compatible overrides/upgrades, and assess whether previously derived values need migration only if vulnerable usage is established. Do not run `npm audit fix --force` blindly against a patched React Native wallet.

## Threat model

| Boundary | Attacker capability to assess | Existing control / remaining uncertainty |
|---|---|---|
| OAuth browser → provider → callback | Influence authorization parameters and convince victim to sign in | Registered-client policy, PKCE/client-secret checks; production client configuration unknown |
| Auth service → log system | Read operational logs | Log permissions/retention unavailable; source has raw logging paths |
| Developer webhook → worker → network | Supply callback URL through permitted registration/event flow | URL validator exists but fails local controls; queue producer and egress policy unavailable |
| DeFi web app → wallet | Supply a transaction request or bridge event | Native review and signing remain separate; no bypass demonstrated |
| Dependencies/build → signed mobile app | Influence vulnerable package inputs or build supply chain | Lockfiles present; runtime reachability and binary provenance require further work |

Spoofing/tampering risks concentrate around OAuth and message boundaries; information disclosure around auth logs/callback responses; elevated signing requires crossing the native vault boundary and was not shown. Repudiation/log-retention and DoS behavior were not promoted as vulnerabilities. Source-pattern absence is not proof of security.

## Coverage and limits

- Organization census: all 79 public repositories, default-branch revisions pinned; 131 root files acquired; 76 repositories with selected files and 3 with root-tree-only coverage.
- Focused scans: 18 checked-out repositories including the issue-policy repo, 12 CI workflow files, 29 action references (none SHA-pinned), one Docker config. These counts are for the focused set, not the entire organization.
- No `pull_request_target`, listed high-risk event interpolation, explicit disabled TLS verification, selected HTML escape hatches, high-confidence credential prefixes, or LLM integration patterns were found by the focused literal-pattern pass. This narrow result is not a comprehensive negative assurance.
- CI references use mutable version tags; treat that as a supply-chain hardening concern. No observed action compromise or untrusted-trigger credential theft was established.
- No repo-local agent skills were present in the focused set. Global user skills were not scanned.
- History archaeology is limited to shallow current snapshots; full historical secret scanning was not performed. Private backends, cloud policy, mobile binaries, native/device penetration tests and live API behavior were not assessed.
- Previous SDK/app correctness PRs remain draft; this security-only review does not mark them ready or change their scope.

## Proposed follow-up

1. Owner/maintainer privately reviews the two OAuth findings and validates deployment configuration; prepare targeted fixes with regression tests.
2. Verify callback registration and queue provenance, then replace fragile destination parsing with a consistent URL/address policy and test redirect/DNS behavior in an isolated environment.
3. Triage dependency advisories by actual runtime inputs and bundle reachability.
4. Add native/device testing and build-provenance review before making broader wallet-security claims.

These are proposed remediation priorities. They are not owner-approved rules or procedures, and no external disclosure was sent.
