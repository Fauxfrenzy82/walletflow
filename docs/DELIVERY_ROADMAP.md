# Delivery roadmap

## Stage 0 — repository and threat-model baseline
- Establish module boundaries, environment schema, secret-handling rules, migrations, logging policy, and deployment contract.
- Add lint, type checking, unit tests, integration tests, dependency audit, and CI.
- Define supported chain IDs and token metadata sources.

**Exit gate:** clean install, reproducible tests, no secrets in repo/logs, health and readiness endpoints pass.

## Stage 1 — deterministic core
- Opportunity schema and state machine.
- Durable candidate/event store and idempotency keys.
- Ledger with asset-level reconciliation.
- Policy engine and transaction intent schema.
- Signer interface with local test signer and mock signer.
- Read-only chain adapters.

**Exit gate:** deterministic replay; duplicate events do not double count; restart recovery passes.

## Stage 2 — research and simulation fabric
- Multi-source discovery adapters.
- RPC abstraction, multicall, caching, rate limiting, block consistency.
- Quote adapters and fork simulation.
- Candidate ranking and cost/uncertainty model.
- Historical replay and shadow mode.

**Exit gate:** benchmarked candidate throughput and false-positive rates; no live signing.

## Stage 3 — controlled execution
- Chain-specific nonce manager and transaction queue.
- Strict contract/selector allowlists.
- Per-strategy, per-token, per-chain, daily and aggregate exposure limits.
- Gas reserve and circuit breakers.
- Receipt, event, and balance-delta reconciliation.
- Kill switch and safe withdrawal.

**Exit gate:** testnet and fork tests pass; controlled mainnet canary only after explicit authorization.

## Stage 4 — compounding and settlement
- Net-profit allocation policy.
- Reserve floor and strategy-specific reinvestment caps.
- Payout batching, fee-aware settlement, destination validation.
- Ledger reconciliation after payout.

**Exit gate:** payout accounting reconciles exactly; no principal or pending funds are misclassified as profit.

## Stage 5 — strategy expansion and optimization
- Promote strategies only through evidence grades.
- Parallel worker pools and durable queues.
- Adaptive scheduling and resource allocation.
- Online model calibration with bounded, auditable changes.

**Exit gate:** strategy-level net performance, drawdown, operational cost, and failure rates are measurable over a meaningful sample.

## Non-negotiable release gates
- No mainnet transaction during initial implementation/testing.
- No live mode because an environment variable alone is set.
- No unbounded token approvals or arbitrary call execution.
- No payout based on unverified external events.
- No reinvestment of unconfirmed or unrealized balances.
- Every release has a rollback path and a reproducible test report.
