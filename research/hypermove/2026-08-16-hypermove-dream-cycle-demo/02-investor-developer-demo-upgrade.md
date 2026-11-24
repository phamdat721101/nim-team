# Investor + developer demo upgrade proposal

## Outcome

Replace the current proof-oriented terminal clip with a 75–90 second evidence-led walkthrough. It must show the agent learning a payment-safety rule, Dream Cycle promoting it, and the exact x402 hand-off—without claiming a settlement that the gateway cannot currently price or route.

## Storyboard

| Time | Audience takeaway | On-screen evidence |
|---|---|---|
| 0–10s | **HyperMove is the MCP execution layer.** | `HyperMove MCP → submit episode → Dream Cycle → query lesson` |
| 10–25s | **nim-skill makes agent behavior dependable.** | Blue `nim-skill` lane: guard input, enforce output, local memory, compact trace. Green `HyperMove` lane: one MCP endpoint. |
| 25–45s | **The agent genuinely learns.** | Real `ingested_count: 1`, then Dream stats: one episode, three promoted memories, followed by the synthesized rule: “Verify payment proof before settlement.” |
| 45–65s | **x402 makes the action payable, not opaque.** | `payments.settle` preflight; visibly require `merchant`, `amount`, `asset`, `destination`, and signed `PAYMENT-SIGNATURE` proof. |
| 65–80s | **The system is safe by construction.** | “No terms → no signature → no spend.” Then show the returned rule queried from Dream Cycle. |
| 80–90s | **Clear call to action.** | “Connect your MCP tool, publish payment terms, let agents learn safely.” |

## Terminal treatment

Use labels rather than a wall of JSON:

```text
[nim-skill] guard → memory → enforce → compact trace
[HyperMove MCP] submit_episode_log ✓
[Dream Cycle] 1 episode → 3 promoted memories ✓
[Lesson] Verify merchant, amount, asset, and destination before signing.
[x402] Awaiting signed proof after a quote is published.
```

Color conventions: cyan for nim-skill, green for verified MCP/Dream Cycle output, amber for a payment precondition, and red only for an actual rejection. Keep raw JSON available behind a `--verbose` section, not in the primary clip.

## Live settlement success gate

The current gateway asks for a signed XRPL `PAYMENT-SIGNATURE` envelope but does not publish the payment quote needed to create one. Its status response also reports the supplied wallet as its treasury. A real successful-payment shot is ready only when the gateway returns a quote containing:

```json
{
  "merchant": "<different XRPL destination>",
  "amount": "<RLUSD issued-currency amount>",
  "issuer": "<RLUSD issuer>",
  "network": "xrpl-testnet",
  "docsUrl": "<canonical envelope-format documentation URL>"
}
```

Then the demo signs locally, sends the base64 envelope as `proof`, receives `{ "ok": true, "session_id": "..." }`, and re-checks `payments.status` before `start_dream`. The actual URL returned in `docsUrl` should be rendered as a clickable terminal hyperlink; do not hard-code an unverified Leo Book link.

## Acceptance criteria

- Every highlighted Dream Cycle number comes from the live response.
- The lesson appears both as a summary card and as a `query_dream` result.
- A payment is labelled **successful** only after the live MCP returns `ok: true` and an active session ID.
- The terminal visually identifies nim-skill as the reliability/memory layer and HyperMove as the MCP/payment endpoint.
- No wallet secret, signature, or payment proof appears in the cast, MP4, or repository.
