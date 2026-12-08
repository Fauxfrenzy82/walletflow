# Execution Core v0.2

This branch adds a deterministic execution decision core, not a claim of profitable live trading.

## Execution priority
The engine evaluates candidates in this order: deduplicate → normalize → check eligibility → obtain an executable quote → calculate net economics → simulate → enforce policy → approve. Execution requires a separate explicit authorization token, live adapter mode, and immediate revalidation.

## Economic model
Net value subtracts gas, protocol fees, slippage, bridge costs, capital costs, and a failure reserve. An uncertainty haircut is then applied. Values are represented internally as integer USD micro-units to avoid binary floating-point accumulation in the calculation.

## Multi-chain
One EVM key can sign for the same address across EVM chains. Chain-specific RPC endpoints, chain IDs, gas assets, contract allowlists, liquidity, and strategy adapters remain separate. Initial public RPC defaults cover Polygon (137), Ethereum (1), Arbitrum One (42161), and Base (8453); these endpoints are best-effort and can rate-limit.

## Current limits
- The ledger and dedupe set in this first core are in-memory and are not restart-safe.
- No production signer, nonce manager, durable queue, DEX integration, keeper/reward integration, or transaction receipt reconciler is included yet.
- No strategy is currently eligible for live execution by default.
- Tests use mock adapters; they do not establish mainnet profitability.
- A production release must add persistent accounting, adapter-specific fork simulation, chain-specific risk policies, reorg-aware receipt finality, and a kill switch before any funded execution.
