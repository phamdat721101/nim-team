# How to manage the X announcement

## Account options

| Route | When it fits | Verified scope |
| --- | --- | --- |
| X composer | First announcement, particularly the three-post thread | The owner chooses the account and publishes in X. Codex can verify claims, draft and preserve exact reviewed copy, then record public permalinks supplied after publication. |
| Metricool connector | Recurring, owner-approved single posts and analytics | The plugin catalog listed Metricool as available to install. Its X integration requires a Starter-or-higher plan and the X add-on. The documented MCP scheduling path creates a single X post. Confirm the installed connector’s exact action before committing to a format. [Access](https://help.metricool.com/x-twitter-access-in-metricool-2bt66) · [MCP formats](https://help.metricool.com/how-to-schedule-a-post-at-different-times-on-each-network-using-metricools-mcp-8tmhd) |
| Official X API | A connected publishing app with owner-authorized user access | An app can confirm the identity through GET /2/users/me and create an approved post through POST /2/tweets. Use the OAuth consent flow and minimum required scopes. Account access and the posting operation are prerequisites for a live run. [Get My User](https://docs.x.com/x-api/users/get-my-user) · [Create Post](https://docs.x.com/x-api/posts/create-post) · [OAuth PKCE](https://docs.x.com/fundamentals/authentication/oauth-2-0/authorization-code) |

The connector search saw no installed X publishing capability. For automated posting, use a compliant API or connected platform. X’s published automation rules prohibit website scripting. [X automation rules](https://help.x.com/en/rules-and-policies/x-automation)

## Proposed approval and delivery workflow

1. **Verify the claim.** Recheck public MCP tool discovery and replay one narrow proof. Describe estimates as estimates. A validated issuer-qualified Payment has a different receipt scope from native LoanPay. Tie any native repayment claim to its environment and observed result. [MCP evidence](evidence/current-observations.json) · [Lending tool coverage](../2026-11-22-lending-devtools-contribution/02-flashloan-mcp.md)
2. **Preview the exact package.** Confirm the X handle, account identity, post or thread format, all links and attachments, and intended publication time with timezone when scheduling. Get owner approval for that preview. For a connected account, read the identity from the connector or X before relying on it. [Communications rule](../../../.claude/rules/communications.md)
3. **Publish and reconcile.** For an approved connected action, record each post ID and its thread relationship. If delivery is ambiguous, inspect the intended account’s recent posts for the reviewed text and expected parent before retrying. Use public permalinks to confirm delivery and keep credentials in the authorization provider.
4. **Measure what the account exposes.** Capture replies, reposts, and impressions if available. Track reproducible developer feedback separately, such as a linked test case or a reference-app discussion. Treat those as engagement evidence with its own timestamp. [X metrics](https://docs.x.com/x-api/fundamentals/metrics) · [Metricool X metrics](https://help.metricool.com/x-twitter-metrics-g4v9t)

## Editorial choice

Publish the standalone post first if the goal is to give builders a copyable connection command. Use the full thread when the goal includes Devnet evidence and maintainers’ feedback on reference-app history replay. A subsequent post can report a newly verified hosted LoanPay capability, a shareable fixture, or an upstream review outcome when one is observed. [Announcement drafts](01-post-drafts.md)
