# Pulse Completion Plan

## Phase 1: Demo Stabilization

- Configure at least one live quote provider key.
- Add Prettier config.
- Expand unit tests for route scoring, env validation, and API response states.
- Add a basic Playwright happy path for landing page, wallet disconnected dashboard, and quote config-required state.
- Add CI for env check, typecheck, tests, and production build.
- Add deployment docs for Vercel or the chosen host.

## Phase 2: Testnet Execution Completeness

- Persist executions and CCTP stages server-side instead of only in localStorage.
- Resume CCTP flows after refresh from stored tx hashes.
- Validate CCTP request amounts, recipients, source chains, and attestation payloads more strictly.
- Replace proof-transfer autopsy with wallet balance-delta checks where possible.
- Add structured logging for quote requests, execution prep, attestation polling, and transaction failures.
- Add rate limits on API routes that call external quote/attestation services.

## Phase 3: Production Execution Design

- Define the execution architecture: user-signed transactions, account abstraction, guarded executor, or smart contract vault.
- Add approval, swap, bridge/settlement, and receive transaction planning.
- Add preflight simulation for every transaction path.
- Add slippage limits, deadlines, gas ceilings, route invalidation, and nonce/race handling.
- Add real P&L reconciliation from on-chain balance changes and transaction costs.
- Add kill switches and explicit user consent for each production-risk action.

## Phase 4: Production Readiness

- Complete security review and dependency audit.
- Add monitoring, alerting, error tracking, and operational dashboards.
- Add Terms, Privacy, risk disclosures, and support/contact routes.
- Add staged environments: local, preview, testnet, production.
- Add secret rotation and deployment runbooks.
- Run a full end-to-end testnet campaign before enabling production routes.
