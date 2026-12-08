# WalletFlow

Autonomous crypto opportunity research, execution, accounting, reinvestment, and settlement engine.

## Engineering doctrine

WalletFlow is an experimental system, not a promise of yield. It must distinguish discovered opportunities, simulated opportunities, submitted transactions, confirmed transactions, and realized net profit. No strategy is promoted to live execution without reproducible evidence, cost accounting, bounded permissions, and rollback controls.

## Initial state

This repository is being bootstrapped. The first milestone is a secure, observable execution and research core. The long-term research scope is intentionally open: cross-venue pricing, incentives, market-making, solver/intent flows, public bounties, compute/resource markets, and other lawful mechanisms will be evaluated independently rather than assumed profitable.

## Security

Never commit private keys, seed phrases, RPC credentials, or deployment secrets. Configure `EXECUTION_PRIVATE_KEY` only in the backend secret environment. The key controls the engine's execution wallet; the configured destination address is separate. Live execution remains disabled until network, signer, policy, simulation, and payout tests pass.

## Evidence standard

A candidate counts as an opportunity only after its source, executable path, required capital, fees, slippage, gas, failure probability, and expected net value are recorded. A profit counts only after on-chain settlement and reconciliation.
