# TL;DR

## The three questions, answered directly

**1. How does Dream Cycle currently work?**
A 5-stage pipeline (preprocess → cluster → extract → consolidate → prune) that turns an
agent's raw episode logs into a small set of confidence-scored memories, gated by a per-run
USD budget and a preset (`frugal`/`balanced`/`thorough`) that controls cluster count and
per-cluster token spend. It is genuinely working — cost-attribution and observability bugs
found on 2026-08-10 are confirmed fixed in source (verified this session, not just claimed).
One bug remains genuinely unsolved: a specific agent's episodes can silently fail to be
picked up by a run (`episodes_in: 0` despite confirmed prior ingestion), and only a debug-flag
safety net exists, not a fix.

**2. How does FCC & Flare network integration currently work?**
Two genuinely different things share the word "confidential," and the codebase keeps them
honestly separate: (a) a Coston2 dev-only simulated TEE extension HyperMove runs itself
(`isHyperMoveTeeExtensionLive`), and (b) real Flare Confidential Compute on Songbird
(`isFccLiveOnNetwork`), which **is not live** — Flare's own on-chain contract registry has no
`FlareConfidentialCompute` entry yet. The code path for real FCC extraction is fully written,
including cryptographic attestation verification, but is unreachable in production because
(i) FCC itself isn't deployed and (ii) even on the dev extension, the task handler always
returns an honest refusal stub, by the extension's own documented design.

**3. Is RLUSD payment settlement via XRPL testnet + T54 facilitator complete?**
The **code** is complete, including a genuine gap-closing feature from 2026-08-10 (accepting
a payment the caller already submitted directly to the ledger, re-verified independently
on-chain, with replay protection). But **every real payment on every chain** — not just
XRPL — is gated behind two environment variables that this session's read confirms are still
the single unconditional switch (`isRealPaymentsConfigured()`), and no live credentials were
available this session to check whether they're set on the hosted deployment.

## What changed since the last sessions on this topic (2026-08-10)

The two 2026-08-10 sessions found 3 Dream-Cycle/FCC bugs and 3 settlement gaps, proposed
7 PRDs total, and one un-PRD'd registry fix. **None of those sessions confirmed the fixes
had actually been written** — they ended with proposals. This session read the current
source tree directly and confirms: all 3 Dream-Cycle findings have code-level fixes with
matching 2026-08-10-dated doc comments; both settlement-gap PRDs that proposed code changes
(clarify proof format, accept a self-submitted tx hash) are implemented; and the un-PRD'd
`xrpl-testnet` registry-allowlist gap is also fixed. This is new information — "the fix was
proposed" and "the fix is in the source tree" are different claims, and this session is the
first to verify the second one for this batch of PRDs.

## What's still genuinely open (not fixed by anything read this session)

1. Dream Cycle's `episodes_in: 0` root cause is not found — only debug instrumentation exists.
2. FCC is not live on Songbird — this is Flare's infrastructure timeline, not something
   hypermove-app's code can fix.
3. Protocol Managed Wallets' (PMW) third-party signing interface is still unpublished, so
   even once FCC ships, there's no way for HyperMove to get a TEE-signed settlement — the
   codebase's own attestation-verification code for this path is written but provably
   unreachable until Flare publishes that interface.
4. The `MCP_FACILITATOR_PRIVATE_KEY` / `PAY_TO_ADDRESS` gate is unverified as configured or
   not on the live hosted deployment — this session had no MCP bearer credentials to check
   live, and no version/build-hash endpoint exists to even confirm which commit is deployed.

## Locked sentence

> Dream Cycle's Aug-10 fixes and the XRPL settlement gap-closing work are both confirmed
> shipped in source — this is new, verified information beyond what any prior session
> established. What's real and what's not: the *code* for confidential extraction, XRPL
> testnet settlement, and self-submitted-payment redemption is done; the *infrastructure*
> underneath (Flare FCC on Songbird, PMW's signing interface, and the hosted deployment's
> payment env vars) is where every remaining gap actually lives.
