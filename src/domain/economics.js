const MICRO = 1_000_000n;
function micros(value, label) {
  if (typeof value === "bigint") return value;
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) throw new TypeError(`${label} must be a finite non-negative number or bigint`);
  return BigInt(Math.round(value * Number(MICRO)));
}
export function calculateEconomics(x) {
  const gross = micros(x.grossRevenueUsd, "grossRevenueUsd");
  const gas = micros(x.gasCostUsd, "gasCostUsd");
  const protocol = micros(x.protocolFeesUsd ?? 0, "protocolFeesUsd");
  const slippage = micros(x.slippageUsd ?? 0, "slippageUsd");
  const bridge = micros(x.bridgeCostUsd ?? 0, "bridgeCostUsd");
  const capital = micros(x.capitalCostUsd ?? 0, "capitalCostUsd");
  const failure = micros(x.failureReserveUsd ?? 0, "failureReserveUsd");
  const uncertaintyBps = BigInt(x.uncertaintyBps ?? 0);
  if (uncertaintyBps < 0n || uncertaintyBps > 10000n) throw new RangeError("uncertaintyBps must be 0..10000");
  const costs = gas + protocol + slippage + bridge + capital + failure;
  const grossAfterCosts = gross - costs;
  const uncertaintyHaircut = grossAfterCosts > 0n ? (grossAfterCosts * uncertaintyBps) / 10000n : 0n;
  const net = grossAfterCosts - uncertaintyHaircut;
  const toUsd = n => Number(n) / Number(MICRO);
  return {
    grossRevenueUsd: toUsd(gross), totalCostsUsd: toUsd(costs),
    uncertaintyHaircutUsd: toUsd(uncertaintyHaircut), netProfitUsd: toUsd(net),
    profitable: net > 0n, netProfitMicros: net.toString(),
    breakdown: Object.fromEntries(Object.entries({ gas, protocol, slippage, bridge, capital, failure }).map(([k,v]) => [k, toUsd(v)]))
  };
}
