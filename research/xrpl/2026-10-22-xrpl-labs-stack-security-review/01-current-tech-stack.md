# Current public-source technology stack

Snapshot date: 2026-10-22. Exact versions below come from pinned public source or a live primary release record; they do not certify the software installed on every user's device or deployed private server.

## Ledger, wallet and application layers

| Layer | Observed technology | Source |
|---|---|---|
| Canonical XRPL node | `rippled`, C++ ledger implementation; latest stable release record is **3.4.1**, published 2026-10-10 | [Canonical release](https://github.com/XRPLF/rippled/releases/tag/3.4.1); XRPL-Labs' older C++ forks are separately pinned in the census |
| Xaman UI/runtime | React Native **0.74.2**, React **18.2.0**, TypeScript **5.4.3**, Metro/Babel, react-native-navigation **7.40.1** | [App manifest](https://github.com/XRPL-Labs/Xaman-App/blob/01e2538b08efa2c960233911fad02633f31ce6cd/package.json) |
| Wallet persistence | Realm **12.13.0**, model schemas/repositories; native vault storage separate from ordinary app data | [Manifest](https://github.com/XRPL-Labs/Xaman-App/blob/01e2538b08efa2c960233911fad02633f31ce6cd/package.json); `src/store/`, native security sources |
| Ledger/signing integration | `xrpl-accountlib` **9.3.2**, transaction parser/classes, per-transaction review, native vault overlay, Tangem SDK **2.3.1** | [Manifest](https://github.com/XRPL-Labs/Xaman-App/blob/01e2538b08efa2c960233911fad02633f31ce6cd/package.json); [signing mixin](https://github.com/XRPL-Labs/Xaman-App/blob/01e2538b08efa2c960233911fad02633f31ce6cd/src/common/libs/ledger/mixin/Sign.mixin.ts) |
| Wallet embedded apps | react-native-webview **13.17.0**, JSON command bridge, Xaman payload review/sign flow | [WebView wrapper](https://github.com/XRPL-Labs/Xaman-App/blob/01e2538b08efa2c960233911fad02633f31ce6cd/src/components/General/WebView/WebView.tsx) |
| Native iOS | Objective-C/Swift, CocoaPods, minimum iOS **15.0**, Apple Keychain/LocalAuthentication | [Podfile](https://github.com/XRPL-Labs/Xaman-App/blob/01e2538b08efa2c960233911fad02633f31ce6cd/ios/Podfile); native `ios/Xaman/Libs/Security/` |
| Native Android | Java/Kotlin **1.9.24**, Android Keystore/Biometric, Gradle plugin **8.6.1**, SDK min **26** / compile and target **36** | [Android build config](https://github.com/XRPL-Labs/Xaman-App/blob/01e2538b08efa2c960233911fad02633f31ce6cd/android/build.gradle) |
| Other mobile integrations | Firebase analytics/crash reporting/messaging **20.4.0**, camera and Veriff KYC SDK | [Manifest](https://github.com/XRPL-Labs/Xaman-App/blob/01e2538b08efa2c960233911fad02633f31ce6cd/package.json) |
| JS developer API | `xumm-sdk` **1.11.2**, fetch/WebSockets, API credentials or JWT/OTT flow | [SDK manifest](https://github.com/XRPL-Labs/XUMM-SDK/blob/36be2a6c9d7ba06e8291b2ce1a967d986f7fea1e/package.json) |
| Universal client | `xumm` **1.8.1**, underlying SDK, OAuth PKCE and xApp bridge | [Universal manifest](https://github.com/XRPL-Labs/Xumm-Universal-SDK/blob/9968619ed050914269d4146944a99c4f4e01ba64/package.json) |
| Browser auth | `xumm-oauth2-pkce` **2.8.7**, browser event messaging and PKCE | [Manifest](https://github.com/XRPL-Labs/XummPkce/blob/28b45861e54914edb7a22fe2ffb3bc27ecc3b284/package.json) |
| OAuth backend | Node/Express, JWT RS256, PKCE, MySQL2, encrypted authorization-code representation, PM2 | [Manifest](https://github.com/XRPL-Labs/XUMM-OAuth2-OpenID-Provider/blob/56cbac7c79814016e92ea1609964c90e9ad5a409/package.json); `index.js`, `datastore.js`, `fn/` |
| Webhook worker | Node ES modules, Redis queue, MySQL call history, node-fetch **3.3.0** locked, HMAC-signed callbacks | [Source](https://github.com/XRPL-Labs/XummAPI-Webhook-Proxy/blob/ce58f3f12bfb8229003bc7364e7a595624b76636/send.mjs); manifest/lockfile |
| Developer Console | Vue **2.6.12** range, Ant Design Vue, Auth0 SPA SDK, axios, Vue Router, Vue CLI | [Nested manifest](https://github.com/XRPL-Labs/XUMM-Developer-Console/blob/8d7498eb5334f71e8bc8cfd884dfe9fd666b8b2c/npm/package.json) |

## DeFi apps actually inspected

| App | Stack declared in source | Financial behavior traced |
|---|---|---|
| [net-worth-xapp](https://github.com/XRPL-Labs/net-worth-xapp/tree/8d05e4d10b6cbf271d2eed999b45efcebaeb0f9e) | Vue **^3.0.0**, Vue CLI, `xrpl-client` **^1.5.0**, `xrpl-orderbook-reader` **^0.3.3**, transaction parser | Reads account balances/order books to estimate account worth; requests wallet interactions through bridge |
| [path-find-xapp](https://github.com/XRPL-Labs/path-find-xapp/tree/4f285eaa45e9df1414a8ce6dc75dbf76b3222025) | Vue **^3.0.0**, `xrpl-client` **^1.9.1**, order-book reader **^0.3.3**, redaxios | Builds Payment requests with `SendMax`, `Amount` and computed `Paths`, then opens a Xaman sign request |
| [account-merge](https://github.com/XRPL-Labs/account-merge/tree/2b2224d2e587e834aab97f9a034567eaaeb0e543) | Vue **^3.0.0**, redaxios, Vue I18n/SweetAlert | Requests an AccountDelete transaction; a sensitive user-approved action, not a server-owned signing key |
| [XRPL-Orderbook-Reader](https://github.com/XRPL-Labs/XRPL-Orderbook-Reader/tree/b58f65f7edef06df7c8c12d80ee5709ff3e049a9) | TypeScript, BigNumber **^9.0.0**, parser library | Converts XRPL order books into effective prices/liquidity; math outputs are separate from validated ledger settlement |

These apps exercise native ledger transaction types through SDK/WebSocket interfaces. They are not evidence that Xaman is an EVM/Solidity wallet. Transaction templates for a ledger feature also do not prove that its amendment is enabled on mainnet. No amendment-activation claim is made here.

## Security boundaries and data classification

```mermaid
flowchart LR
  User[User and external link] --> Wallet[Native wallet review]
  DeFi[Vue DeFi xApp] --> Platform[Payload API and authentication]
  Platform --> Wallet
  Wallet --> Vault[Native vault and signing]
  Vault --> Ledger[Signed transaction to ledger]
  OAuth[OAuth/PKCE service] --> DeFi
  Platform --> Queue[Webhook queue and worker]
  Queue --> Callback[Registered developer callback]
```

Restricted: wallet seeds/private keys and passcodes, handled by the native vault/signing path; OAuth passwords/client secrets/access credentials, handled by backend auth. Confidential: issued app/user tokens, payload metadata, KYC/device/account linkage, analytics context. Public: ledger addresses/transactions and source code. The fact that a ledger address is public does not make its associated device/KYC data public.

Observed controls include V2 AES-GCM vault encryption with random salts/device binding, Apple Keychain `WhenUnlockedThisDeviceOnly`, Android Keystore/biometric controls, locked-state handling, HTTPS-only WebViews with mixed content/file access disabled, and explicit transaction review/vault signing. These are source observations, not a full cryptographic audit or an assertion that every migration/device path is safe.

The public repo's `REPO-FINDINGS.md` contains older environment/version notes. Actual `Podfile`, Gradle and package manifests take precedence. In particular, the inspected source uses iOS 15.0 and Android compile SDK 36; older narrative notes mention lower versions.
