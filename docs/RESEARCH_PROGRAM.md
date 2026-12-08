# WalletFlow research program

The research program is open-ended. It is not limited to familiar arbitrage bots or a single chain. Every proposed mechanism must be expressed as a falsifiable economic hypothesis and pass the same evidence gates.

## Research tracks

### A. Cross-venue price and liquidity dislocations
- DEX-to-DEX and DEX-to-CEX price differences where access is authorized.
- Multi-hop and triangular routing.
- Stablecoin, wrapped-asset, and cross-chain basis dislocations.
- Concentrated-liquidity range changes and fragmented liquidity.
- Atomic and non-atomic execution, including bridge delay and inventory risk.

### B. Protocol incentives and permissionless operations
- Claimable rewards, keeper jobs, liquidation incentives, fee collection, and protocol maintenance bounties.
- Verify actual permissionless caller rights, eligibility, reward formula, and whether the engine controls the required position.
- Separate rewards requiring prior capital or user activity from genuinely no-capital actions.

### C. Solver, intent, and order-flow mechanisms
- Intent fulfillment, auction solving, RFQ/solver networks, batch auctions, and order routing.
- Model competition, inclusion probability, adverse selection, bond requirements, and settlement guarantees.
- Do not assume that public order flow is profitable or accessible.

### D. Market making and inventory provision
- Evaluate fee capture against adverse selection, inventory drift, rebalancing, and impermanent loss.
- Start with offline replay and paper trading; live capital only after robust out-of-sample evidence.

### E. Lending, collateral, and liquidation mechanics
- Liquidation and refinancing opportunities, debt/collateral swaps, rate differentials, and vault inefficiencies.
- Include oracle latency, liquidation competition, bad debt, and capital-at-risk.

### F. Public bounties and security work
- Index public, authorized bounty programs and technical tasks.
- Distinguish automated triage from work requiring human judgment, proof, disclosure, or identity verification.
- Never probe or exploit systems outside explicit authorization.

### G. Compute, storage, bandwidth, and resource markets
- Assess decentralized compute/storage/resource networks.
- Include hardware, electricity, bandwidth, uptime, collateral, provider onboarding, and payout thresholds.
- These are not automatically address-only or capital-free.

### H. New mechanism synthesis
- Combine primitives across tracks only when the causal path to value is explicit.
- Search for under-served interfaces, latency mismatches, fragmented incentives, stale state, and operational inefficiencies.
- A novel mechanism is a hypothesis until independently reproduced.

## Candidate scorecard

Every opportunity record must contain:
- source and evidence URL / contract / event;
- discovery time and source block/time;
- action and caller eligibility;
- required assets, capital, approvals, credentials, hardware, or human intervention;
- gross reward and denomination;
- gas, fees, slippage, funding, bridge, and unwind costs;
- expected execution latency and expiry;
- probability of execution and probability of settlement;
- expected net value and uncertainty interval;
- simulation/replay evidence;
- failure modes and maximum loss;
- reproducibility and confidence grade.

## Evidence grades

- **E0 — idea:** unverified hypothesis.
- **E1 — source verified:** primary source and rules confirmed.
- **E2 — executable path verified:** contracts/API and eligibility tested.
- **E3 — simulation verified:** repeatable simulation/replay, with full cost model.
- **E4 — paper/live shadow verified:** observed in real conditions without risking capital.
- **E5 — controlled live verified:** small capped execution reconciled on-chain.
- **E6 — robust:** repeated net-positive results across time, conditions, and independent runs.

No E0-E4 strategy may move funds. E5 remains capped. Scaling requires E6 evidence and risk review.

## Experiment discipline

- Maintain a hypothesis register with owner, assumptions, falsification criteria, and status.
- Keep raw observations immutable.
- Record negative results; do not delete losing experiments.
- Use historical replay and shadow mode before live execution.
- Prevent look-ahead bias, survivorship bias, stale quotes, and double counting.
- Track opportunity density and realized return separately.
- Report confidence intervals and worst-case drawdown, not only averages.
