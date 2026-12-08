export function evaluatePolicy(candidate, economics, policy = {}) {
  const reasons = [];
  if (!candidate || !Number.isSafeInteger(candidate.chainId)) reasons.push("invalid_chain");
  if (policy.allowedChainIds && !policy.allowedChainIds.includes(candidate.chainId)) reasons.push("chain_not_allowed");
  if (policy.allowedStrategies && !policy.allowedStrategies.includes(candidate.strategy)) reasons.push("strategy_not_allowed");
  if (!economics?.profitable) reasons.push("not_net_profitable");
  if (economics?.netProfitUsd < (policy.minNetProfitUsd ?? 0.05)) reasons.push("below_minimum_profit");
  if (economics?.netProfitUsd > (policy.maxNetProfitUsd ?? 1_000_000)) reasons.push("profit_outlier_requires_review");
  if (candidate.expiresAt && Date.parse(candidate.expiresAt) <= Date.now()) reasons.push("expired");
  if (policy.maxGasCostUsd != null && economics?.breakdown?.gas > policy.maxGasCostUsd) reasons.push("gas_cap_exceeded");
  if (policy.maxSlippageUsd != null && economics?.breakdown?.slippage > policy.maxSlippageUsd) reasons.push("slippage_cap_exceeded");
  return { allowed: reasons.length === 0, reasons };
}
