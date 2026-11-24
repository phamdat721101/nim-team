# Decision brief

The public Flashloan MCP supports XRPL liquidity, unsigned payment previews and RLUSD receipts on mainnet. The local authenticated Finance checkout has `LoanPay` preview and receipt tools that passed fixture tests. The next step is to verify both operations through an authenticated devnet deployment. [Retest results](./04-hosted-agent-retest.md).

| Release slice | User value | Evidence required |
| --- | --- | --- |
| Mainnet today | Reconcile an issuer-qualified RLUSD transfer and inspect XRP/RLUSD exit depth. Useful for treasury or an external lender's payments workflow. | Existing hosted market and receipt tools. An external lender still needs a provider-specific mapping from receipt to loan. |
| Devnet first | Give a borrower agent an unsigned repayment preview and validated loan receipt verification through the existing authenticated Finance surface. | Local fixtures and direct devnet RPC simulation passed. Hosted authenticated discovery, preview and reconciliation still need verification. |
| Mainnet after activation | Offer native credit statements and later wallet-authorized repayment workflows. | Confirm activation and version on a validated mainnet node, pass end-to-end fixtures, and scope each capability independently. |

**Best first agent** is a repayment copilot for a borrower or treasury operator. It can monitor validated due dates, explain a pending installment, simulate an authorized request, and reconcile a receipt. The wallet or a separately authorized service holds signing authority. Origination requires underwriting and borrower/broker agreement. Default and impairment remain broker decisions.
