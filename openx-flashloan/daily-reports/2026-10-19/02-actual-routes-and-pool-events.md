# Actual Sui execution routes, R21

Source: canonical router-leg events in the saved native raw responses. Coin identity uses the full type string, not symbol alone. Confirmation events are wrappers and are not additional pool swaps.

Router pool IDs are supplied metadata. FLOWX_AMM reuses an identifier for unrelated pairs; physical pool identity remains unresolved. Unknown protocol event pool IDs below are UNVERIFIED, not invented from wrapper metadata.

## SUI-R21

| Path / hops | Assets | Venues | Raw input → output |
|---|---|---|---|
| 1 / 3 | SUI → USDC → DEEP → ETH | AFTERMATH → CETUS → AFTERMATH | 10000000 → 420 |
| 2 / 3 | ETH → USDC → DEEP → SUI | FLOWX_AMM → CETUS → AFTERMATH | 420 → 10703328 |
| 3 / 3 | SUI → TRUMP → USDC → STSUI | CETUS → FLOWX_AMM → BLUEFIN | 10000000 → 9748642 |
| 4 / 3 | STSUI → USDC → BLUE → SUI | CETUS → CETUS → BLUEFIN | 9748642 → 10242016 |
| 5 / 3 | SUI → SCUBA → FREEBIES → COIN@b7844e28 | CETUS → FLOWX_AMM → FLOWX_AMM | 10000000 → 9720 |
| 6 / 3 | COIN@b7844e28 → FREEBIES → AAA → SUI | FLOWX_AMM → FLOWX_AMM → TURBOS | 9720 → 10374715 |

| Path | Hop | Pool ID | Full coin type in → out |
|---|---|---|---|
| 1 | 1 | `0xa03ead868f31931963382eb8d22fa73826addc56abdb0405a3abd1a89298ee61` | `0000000000000000000000000000000000000000000000000000000000000002::sui::SUI` → `dba34672e30cb065b1f93e3ab55318768fd6fef66c15942c9f7cb846e2f900e7::usdc::USDC` |
| 1 | 2 | `0xa2f4e24dc234cf024bae1bd5b1275ab5bdc7c28dd1ec84dd98c2d012bbd315f0` | `dba34672e30cb065b1f93e3ab55318768fd6fef66c15942c9f7cb846e2f900e7::usdc::USDC` → `deeb7a4662eec9f2f3def03fb937a663dddaa2e215b8078a284d026b7946c270::deep::DEEP` |
| 1 | 3 | `0xca270fff911f03bcab1428eb2b678ad458099f1507b52327013b5985670a7e25` | `deeb7a4662eec9f2f3def03fb937a663dddaa2e215b8078a284d026b7946c270::deep::DEEP` → `d0e89b2af5e4910726fbcd8b8dd37bb79b29e5f83f7491bca830e94f7f226d29::eth::ETH` |
| 2 | 1 | `0xb65dcbf63fd3ad5d0ebfbf334780dc9f785eff38a4459e37ab08fa79576ee511` | `d0e89b2af5e4910726fbcd8b8dd37bb79b29e5f83f7491bca830e94f7f226d29::eth::ETH` → `dba34672e30cb065b1f93e3ab55318768fd6fef66c15942c9f7cb846e2f900e7::usdc::USDC` |
| 2 | 2 | `0xa2f4e24dc234cf024bae1bd5b1275ab5bdc7c28dd1ec84dd98c2d012bbd315f0` | `dba34672e30cb065b1f93e3ab55318768fd6fef66c15942c9f7cb846e2f900e7::usdc::USDC` → `deeb7a4662eec9f2f3def03fb937a663dddaa2e215b8078a284d026b7946c270::deep::DEEP` |
| 2 | 3 | `0xb9bac0cbb13a267277ab5a06057c0172f8ebc5f9bbdde7da3b5c778a7f8cbe66` | `deeb7a4662eec9f2f3def03fb937a663dddaa2e215b8078a284d026b7946c270::deep::DEEP` → `0000000000000000000000000000000000000000000000000000000000000002::sui::SUI` |
| 3 | 1 | `0x7ae152f3dce6ab68c8c1a59e5980e17e4b642db5987ce840ef922f6cff031e0f` | `0000000000000000000000000000000000000000000000000000000000000002::sui::SUI` → `51fe8ebd6e31a2b3c832a089b91b64c37e1bafb66bba26fb4f468ae2d647c06c::trump::TRUMP` |
| 3 | 2 | `0xb65dcbf63fd3ad5d0ebfbf334780dc9f785eff38a4459e37ab08fa79576ee511` | `51fe8ebd6e31a2b3c832a089b91b64c37e1bafb66bba26fb4f468ae2d647c06c::trump::TRUMP` → `dba34672e30cb065b1f93e3ab55318768fd6fef66c15942c9f7cb846e2f900e7::usdc::USDC` |
| 3 | 3 | `0x11dbeb991fea4b2c7efcba4b6b21cbecd3f94be99ec8c9205839eaf03356d358` | `dba34672e30cb065b1f93e3ab55318768fd6fef66c15942c9f7cb846e2f900e7::usdc::USDC` → `d1b72982e40348d069bb1ff701e634c117bb5f741f44dff91e472d3b01461e55::stsui::STSUI` |
| 4 | 1 | `0x94bba65b79df597d954ff8357f3180d95371d3049c4b953c5d3f7b79c4c5b6c5` | `d1b72982e40348d069bb1ff701e634c117bb5f741f44dff91e472d3b01461e55::stsui::STSUI` → `dba34672e30cb065b1f93e3ab55318768fd6fef66c15942c9f7cb846e2f900e7::usdc::USDC` |
| 4 | 2 | `0xab9806a212de1355936cd88314d0539769baab27dc08f3169f35adbf9a188764` | `dba34672e30cb065b1f93e3ab55318768fd6fef66c15942c9f7cb846e2f900e7::usdc::USDC` → `e1b45a0e641b9955a20aa0ad1c1f4ad86aad8afb07296d4085e349a50e90bdca::blue::BLUE` |
| 4 | 3 | `0xd0d64d266b6a55e3972677f6cfd6854c50ae94e76750c56a3e7c3050d641a760` | `e1b45a0e641b9955a20aa0ad1c1f4ad86aad8afb07296d4085e349a50e90bdca::blue::BLUE` → `0000000000000000000000000000000000000000000000000000000000000002::sui::SUI` |
| 5 | 1 | `0xa8593858a7dfb15abd4c995ed7f2ab2ffc4f18a6d953e982361bd0c7fa595463` | `0000000000000000000000000000000000000000000000000000000000000002::sui::SUI` → `9e6d6124287360cc110044d1f1d7d04a0954eb317c76cf7927244bef0706b113::SCUBA::SCUBA` |
| 5 | 2 | `0xb65dcbf63fd3ad5d0ebfbf334780dc9f785eff38a4459e37ab08fa79576ee511` | `9e6d6124287360cc110044d1f1d7d04a0954eb317c76cf7927244bef0706b113::SCUBA::SCUBA` → `c7b89bcc2bbebe7786527d91c83551e08bffa1178dd2440a90784d1bedd604b4::freebies::FREEBIES` |
| 5 | 3 | `0xb65dcbf63fd3ad5d0ebfbf334780dc9f785eff38a4459e37ab08fa79576ee511` | `c7b89bcc2bbebe7786527d91c83551e08bffa1178dd2440a90784d1bedd604b4::freebies::FREEBIES` → `b7844e289a8410e50fb3ca48d69eb9cf29e27d223ef90353fe1bd8e27ff8f3f8::coin::COIN` |
| 6 | 1 | `0xb65dcbf63fd3ad5d0ebfbf334780dc9f785eff38a4459e37ab08fa79576ee511` | `b7844e289a8410e50fb3ca48d69eb9cf29e27d223ef90353fe1bd8e27ff8f3f8::coin::COIN` → `c7b89bcc2bbebe7786527d91c83551e08bffa1178dd2440a90784d1bedd604b4::freebies::FREEBIES` |
| 6 | 2 | `0xb65dcbf63fd3ad5d0ebfbf334780dc9f785eff38a4459e37ab08fa79576ee511` | `c7b89bcc2bbebe7786527d91c83551e08bffa1178dd2440a90784d1bedd604b4::freebies::FREEBIES` → `d976fda9a9786cda1a36dee360013d775a5e5f206f8e20f84fad3385e99eeb2d::aaa::AAA` |
| 6 | 3 | `0xbf38bbb156ba5ecac291eecf0c6ef8f5df515a41ef36136765d4c00fbd6caabd` | `d976fda9a9786cda1a36dee360013d775a5e5f206f8e20f84fad3385e99eeb2d::aaa::AAA` → `0000000000000000000000000000000000000000000000000000000000000002::sui::SUI` |


## Executed pool-state sheet

These values are execution-event observations, not a current entry map. Unknown fields remain unverified. Full native sqrt integers and sources are retained in [pool-event JSON](./evidence/sui-round21-pool-events.json).

| Round | Pool | Signed tick before → after | Active L raw | Raw fee | Boundary coverage |
|---|---|---|---|---|---|
| SUI-R21 | `0xa03ead868f31931963382eb8d22fa73826addc56abdb0405a3abd1a89298ee61` | UNVERIFIED → UNVERIFIED | UNVERIFIED | UNVERIFIED | Execution events only |
| SUI-R21 | `0xa2f4e24dc234cf024bae1bd5b1275ab5bdc7c28dd1ec84dd98c2d012bbd315f0` | UNVERIFIED → UNVERIFIED | UNVERIFIED | 5 | Execution events only |
| SUI-R21 | `0xca270fff911f03bcab1428eb2b678ad458099f1507b52327013b5985670a7e25` | UNVERIFIED → UNVERIFIED | UNVERIFIED | UNVERIFIED | Execution events only |
| SUI-R21 | `UNVERIFIED` | UNVERIFIED → UNVERIFIED | UNVERIFIED | UNVERIFIED | Execution events only |
| SUI-R21 | `0xa2f4e24dc234cf024bae1bd5b1275ab5bdc7c28dd1ec84dd98c2d012bbd315f0` | UNVERIFIED → UNVERIFIED | UNVERIFIED | 5 | Execution events only |
| SUI-R21 | `0xb9bac0cbb13a267277ab5a06057c0172f8ebc5f9bbdde7da3b5c778a7f8cbe66` | UNVERIFIED → UNVERIFIED | UNVERIFIED | UNVERIFIED | Execution events only |
| SUI-R21 | `0x7ae152f3dce6ab68c8c1a59e5980e17e4b642db5987ce840ef922f6cff031e0f` | UNVERIFIED → UNVERIFIED | UNVERIFIED | 10000 | Execution events only |
| SUI-R21 | `UNVERIFIED` | UNVERIFIED → UNVERIFIED | UNVERIFIED | UNVERIFIED | Execution events only |
| SUI-R21 | `0x11dbeb991fea4b2c7efcba4b6b21cbecd3f94be99ec8c9205839eaf03356d358` | UNVERIFIED → -69134 | 1648534328907 | 1 | Execution events only |
| SUI-R21 | `0x94bba65b79df597d954ff8357f3180d95371d3049c4b953c5d3f7b79c4c5b6c5` | UNVERIFIED → UNVERIFIED | UNVERIFIED | 975 | Execution events only |
| SUI-R21 | `0xab9806a212de1355936cd88314d0539769baab27dc08f3169f35adbf9a188764` | UNVERIFIED → UNVERIFIED | UNVERIFIED | 98 | Execution events only |
| SUI-R21 | `0xd0d64d266b6a55e3972677f6cfd6854c50ae94e76750c56a3e7c3050d641a760` | UNVERIFIED → -46673 | 133817382691253 | 2730801 | Execution events only |
| SUI-R21 | `0xa8593858a7dfb15abd4c995ed7f2ab2ffc4f18a6d953e982361bd0c7fa595463` | UNVERIFIED → UNVERIFIED | UNVERIFIED | 1000 | Execution events only |
| SUI-R21 | `UNVERIFIED` | UNVERIFIED → UNVERIFIED | UNVERIFIED | UNVERIFIED | Execution events only |
| SUI-R21 | `UNVERIFIED` | UNVERIFIED → UNVERIFIED | UNVERIFIED | UNVERIFIED | Execution events only |
| SUI-R21 | `UNVERIFIED` | UNVERIFIED → UNVERIFIED | UNVERIFIED | UNVERIFIED | Execution events only |
| SUI-R21 | `UNVERIFIED` | UNVERIFIED → UNVERIFIED | UNVERIFIED | UNVERIFIED | Execution events only |
| SUI-R21 | `0xbf38bbb156ba5ecac291eecf0c6ef8f5df515a41ef36136765d4c00fbd6caabd` | -43800 → -43801 | 3578201458745 | 8364861 | Execution events only |
