# WalletFlow: system architecture

## Objective

Build an autonomous, evidence-driven engine that discovers, evaluates, executes, accounts for, and compounds legitimate crypto-denominated economic opportunities, then settles distributable proceeds to a user-configured destination address.

The system is not defined by a particular protocol, chain, bot category, or strategy. Strategy families are replaceable modules behind common contracts.

## Core pipeline

1. **Universe discovery** — enumerate chains, venues, protocols, contracts, incentives, public task markets, and other permitted sources.
2. **Candidate normalization** — convert observations into a common opportunity schema.
3. **Eligibility and rights** — establish that the engine is legally and technically entitled to perform the action; reject spoofed, permissioned, expired, or unclaimable opportunities.
4. **Economic model** — estimate gross proceeds, capital lockup, gas, protocol fees, slippage, financing, latency, failure probability, adverse selection, and unwind costs.
5. **Simulation** — quote, fork-simulate, callStatic/eth_call, or use venue-native simulation where available.
6. **Portfolio and risk policy** — allocate only available capital within per-strategy, per-chain, per-asset, and aggregate limits.
7. **Execution** — submit idempotent, nonce-safe, bounded transactions through chain-specific executors.
8. **Settlement verification** — confirm receipts, token deltas, event logs, and realized net proceeds.
9. **Accounting** — maintain a double-entry-style ledger for capital, liabilities, fees, gas, rewards, losses, and payouts.
10. **Compounding and payout** — allocate realized net profit between reserve, reinvestment, and destination settlement according to explicit policy.
11. **Learning loop** — compare predicted outcomes to realized outcomes; recalibrate or disable strategies when evidence deteriorates.

## Opportunity state machine

`discovered -> normalized -> eligible -> quoted -> simulated -> approved -> submitted -> confirmed -> reconciled`

Terminal or side states include `rejected`, `expired`, `simulation_failed`, `execution_failed`, `reverted`, `unprofitable`, and `quarantined`.

A scan result is not a trade. A quote is not a simulation. A submitted transaction is not profit. Only reconciled asset deltas after all attributable costs count as realized net proceeds.

## Execution wallet and key boundary

- `EXECUTION_PRIVATE_KEY` is read only by the backend signer module.
- It must never be sent to the frontend, included in JSON responses, audit payloads, traces, crash reports, or source control.
- Production should prefer a KMS/HSM or remote signer with policy enforcement. An environment variable is an initial deployment mechanism, not the ideal long-term custody architecture.
- The engine's execution wallet is distinct from the user's destination wallet.
- The engine must never request the destination wallet's private key.
- Live signing is disabled by default and requires explicit backend gates, a supported chain, an allowlisted strategy, simulation success, policy approval, and sufficient reserve.
- Every transaction must have chain ID, target, calldata hash, value cap, gas cap, nonce policy, deadline, and strategy attribution checked before signing.
- Arbitrary contract calls and arbitrary token approvals are prohibited. Approvals are exact or tightly capped and revocable.
- Emergency pause must stop new execution without preventing reconciliation or safe withdrawal.

## Capital and compounding

The ledger separates:
- principal / working capital;
- gas reserve;
- realized gross proceeds;
- realized execution costs;
- realized net profit;
- reinvestment allocation;
- payout allocation;
- pending and disputed balances.

Reinvestment is based only on reconciled net profit, never on projected or unconfirmed gains. Strategy capital cannot consume payout liabilities or the minimum operating reserve. Compounding is bounded by strategy-specific drawdown and exposure limits.

## Throughput design

The engine should optimize useful throughput, not raw request count:
- event-driven ingestion where possible, polling only where necessary;
- per-source rate limits and adaptive backoff;
- shared market snapshots and block-consistent reads;
- deduplicated candidate keys;
- parallel independent evaluation with bounded concurrency;
- chain-specific queues and nonce managers;
- local caching with block-height freshness;
- batch RPC and multicall where semantically safe;
- separate discovery, simulation, and execution worker pools.

Metrics must report candidates/sec, unique candidates/hour, eligible/hour, simulated/hour, execution attempts/hour, confirmations/hour, realized net profit/hour, RPC cost, and false-positive rate. High candidate throughput with zero executable net value is not success.

## Observability

Every candidate and execution receives stable IDs and trace correlation. Persist raw source evidence, timestamps, block numbers, quote inputs, simulation outputs, policy decisions, transaction hashes, receipts, and reconciled balance changes. Secrets and sensitive signing material are categorically excluded.

## Deployment model

Separate:
- API/dashboard service;
- durable database and event store;
- discovery workers;
- simulation workers;
- execution workers;
- scheduler/queue;
- signer boundary.

A single-process deployment may be used for early tests, but worker roles and interfaces should permit horizontal scaling. Durable queues and database leases prevent duplicate execution after restarts.

## Non-goals

- No promise of continuous or guaranteed income.
- No treating unverified webhooks or manually entered evidence as realized earnings.
- No strategy whose apparent profit depends on ignoring gas, slippage, capital costs, taxes, or failure.
- No circumventing KYC, sanctions, access controls, rate limits, or protocol restrictions.
- No custody of the user's destination-wallet private key.
