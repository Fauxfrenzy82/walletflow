import test from "node:test";
import assert from "node:assert/strict";
import { createCandidate, transition } from "../src/domain/candidate.js";
import { calculateEconomics } from "../src/domain/economics.js";
import { evaluatePolicy } from "../src/domain/policy.js";
import { Ledger } from "../src/core/ledger.js";
import { OpportunityEngine } from "../src/core/engine.js";

const sample = () => createCandidate({ id: "c1", chainId: 137, strategy: "dex-arb", source: "test" });

test("candidate follows the valid state path", () => {
  let c = sample();
  for (const s of ["normalized", "eligible", "quoted", "simulated", "approved", "submitted", "confirmed", "reconciled"]) c = transition(c, s);
  assert.equal(c.state, "reconciled");
  assert.equal(c.history.length, 9);
});
test("candidate rejects illegal transitions", () => assert.throws(() => transition(sample(), "submitted"), /Illegal/));
test("candidate input requires identity and source", () => assert.throws(() => createCandidate({ id: "x" }), /requires/));
test("economics subtract every cost and uncertainty haircut", () => {
  const e = calculateEconomics({ grossRevenueUsd: 2, gasCostUsd: .2, protocolFeesUsd: .1, slippageUsd: .1, bridgeCostUsd: .1, capitalCostUsd: .1, failureReserveUsd: .1, uncertaintyBps: 1000 });
  assert.equal(e.netProfitUsd, 1.17);
  assert.equal(e.profitable, true);
});
test("economics correctly rejects negative net value", () => {
  assert.equal(calculateEconomics({ grossRevenueUsd: .1, gasCostUsd: .2 }).profitable, false);
});
test("economics rejects NaN and negative costs", () => {
  assert.throws(() => calculateEconomics({ grossRevenueUsd: NaN, gasCostUsd: 0 }));
  assert.throws(() => calculateEconomics({ grossRevenueUsd: 1, gasCostUsd: -1 }));
});
test("policy rejects unprofitable and disallowed strategies", () => {
  const e = calculateEconomics({ grossRevenueUsd: .01, gasCostUsd: .02 });
  const d = evaluatePolicy(sample(), e, { allowedChainIds: [137], allowedStrategies: ["keeper"] });
  assert.equal(d.allowed, false);
  assert.ok(d.reasons.includes("not_net_profitable"));
  assert.ok(d.reasons.includes("strategy_not_allowed"));
});
test("policy enforces minimum profit and gas cap", () => {
  const e = calculateEconomics({ grossRevenueUsd: 1, gasCostUsd: .3 });
  const d = evaluatePolicy(sample(), e, { minNetProfitUsd: .8, maxGasCostUsd: .1 });
  assert.ok(d.reasons.includes("below_minimum_profit"));
  assert.ok(d.reasons.includes("gas_cap_exceeded"));
});
test("ledger is idempotent by entry id", () => {
  const l = new Ledger(); const e = { id: "tx1:revenue", candidateId: "c1", kind: "revenue", amountUsd: 3 };
  assert.equal(l.record(e).inserted, true);
  assert.equal(l.record(e).inserted, false);
  assert.equal(l.entries().length, 1);
});
test("ledger computes realized net from settled entries", () => {
  const l = new Ledger();
  l.record({ id: "1", candidateId: "c", kind: "revenue", amountUsd: 4 });
  l.record({ id: "2", candidateId: "c", kind: "gas", amountUsd: .2 });
  l.record({ id: "3", candidateId: "c", kind: "fees", amountUsd: .1 });
  assert.equal(l.realizedNetUsd(), 3.7);
});
test("engine rejects duplicate candidates", async () => {
  const adapter = { checkEligibility: async () => ({ eligible: false }), quote: async () => null, simulate: async () => ({ success: false }) };
  const engine = new OpportunityEngine({ adapter, ledger: new Ledger() });
  await engine.evaluate({ id: "same", chainId: 137, strategy: "x", source: "s" });
  assert.equal((await engine.evaluate({ id: "same", chainId: 137, strategy: "x", source: "s" })).duplicate, true);
});
test("engine approves only positive, simulated, policy-compliant quote", async () => {
  const adapter = {
    checkEligibility: async () => ({ eligible: true }),
    quote: async () => ({ executable: true, economics: { grossRevenueUsd: 2, gasCostUsd: .2 } }),
    simulate: async () => ({ success: true, gasUsed: "100000" })
  };
  const engine = new OpportunityEngine({ adapter, ledger: new Ledger(), policy: { minNetProfitUsd: .1 } });
  const r = await engine.evaluate({ id: "ok", chainId: 137, strategy: "keeper", source: "adapter" });
  assert.equal(r.approved, true);
  assert.equal(r.candidate.state, "approved");
});
test("engine refuses to execute without explicit adapter authorization", async () => {
  const adapter = {
    mode: "live", liveAuthorizationToken: "explicit-token",
    checkEligibility: async () => ({ eligible: true }),
    quote: async () => ({ executable: true, economics: { grossRevenueUsd: 2, gasCostUsd: .2 } }),
    simulate: async () => ({ success: true }),
    revalidate: async () => ({ valid: true }),
    execute: async () => ({ submitted: true, txHash: "0xabc" })
  };
  const engine = new OpportunityEngine({ adapter, ledger: new Ledger() });
  const r = await engine.evaluate({ id: "live", chainId: 137, strategy: "keeper", source: "test" });
  await assert.rejects(engine.execute(r), /authorization missing/);
  const sent = await engine.execute(r, { liveAuthorization: "explicit-token" });
  assert.equal(sent.txHash, "0xabc");
});

test("engine prevents duplicate concurrent execution attempts", async () => {
  let executeCalls = 0;
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  const adapter = {
    mode: "live", liveAuthorizationToken: "token",
    checkEligibility: async () => ({ eligible: true }),
    quote: async () => ({ executable: true, economics: { grossRevenueUsd: 2, gasCostUsd: .2 } }),
    simulate: async () => ({ success: true }),
    revalidate: async () => ({ valid: true }),
    execute: async () => { executeCalls++; await gate; return { submitted: true, txHash: "0xonce" }; }
  };
  const engine = new OpportunityEngine({ adapter, ledger: new Ledger() });
  const evaluated = await engine.evaluate({ id: "once", chainId: 137, strategy: "keeper", source: "test" });
  const first = engine.execute(evaluated, { liveAuthorization: "token" });
  await assert.rejects(engine.execute(evaluated, { liveAuthorization: "token" }), /already attempted/);
  release();
  await first;
  assert.equal(executeCalls, 1);
  await assert.rejects(engine.execute(evaluated, { liveAuthorization: "token" }), /already attempted/);
});

test("ledger rejects negative amounts instead of allowing profit inflation", () => {
  const l = new Ledger();
  assert.throws(() => l.record({ id: "bad", candidateId: "c", kind: "revenue", amountUsd: -5 }), /non-negative/);
});
