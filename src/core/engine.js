import { createCandidate, transition } from "../domain/candidate.js";
import { calculateEconomics } from "../domain/economics.js";
import { evaluatePolicy } from "../domain/policy.js";

export class OpportunityEngine {
  constructor({ adapter, policy = {}, ledger, clock = () => new Date().toISOString() }) {
    if (!adapter || !ledger) throw new TypeError("adapter and ledger are required");
    this.adapter = adapter; this.policy = policy; this.ledger = ledger; this.clock = clock;
    this.seen = new Set();
    this.executionLocks = new Set();
    this.submitted = new Set();
  }
  async evaluate(input) {
    if (this.seen.has(input.id)) return { duplicate: true, candidate: null };
    this.seen.add(input.id);
    let candidate = createCandidate({ ...input, createdAt: this.clock() });
    candidate = transition(candidate, "normalized", this.clock());
    const eligibility = await this.adapter.checkEligibility(candidate);
    if (!eligibility?.eligible) return { candidate: transition(candidate, "rejected", this.clock()), rejected: eligibility?.reason ?? "ineligible" };
    candidate = transition(candidate, "eligible", this.clock());
    const quote = await this.adapter.quote(candidate);
    if (!quote || quote.executable !== true) return { candidate: transition(candidate, "rejected", this.clock()), rejected: "no_executable_quote" };
    candidate = transition(candidate, "quoted", this.clock());
    const economics = calculateEconomics(quote.economics);
    const simulation = await this.adapter.simulate(candidate, quote);
    if (!simulation?.success) return { candidate: transition(candidate, "rejected", this.clock()), rejected: simulation?.reason ?? "simulation_failed", economics };
    candidate = transition(candidate, "simulated", this.clock());
    const decision = evaluatePolicy(candidate, economics, this.policy);
    if (!decision.allowed) return { candidate: transition(candidate, "rejected", this.clock()), rejected: decision.reasons, economics, simulation };
    return { candidate: transition(candidate, "approved", this.clock()), approved: true, economics, simulation, quote };
  }
  async execute(evaluated, { liveAuthorization } = {}) {
    if (!evaluated?.approved || evaluated.candidate?.state !== "approved") throw new Error("Only approved candidates can execute");
    const id = evaluated.candidate.id;
    if (this.submitted.has(id) || this.executionLocks.has(id)) throw new Error("Candidate execution already attempted");
    if (liveAuthorization !== this.adapter.liveAuthorizationToken) throw new Error("Live execution authorization missing");
    if (this.adapter.mode !== "live") throw new Error("Adapter is not in live mode");
    // Lock synchronously before the first await to prevent concurrent duplicate sends.
    this.executionLocks.add(id);
    try {
      const fresh = await this.adapter.revalidate(evaluated.candidate, evaluated.quote);
      if (!fresh?.valid) throw new Error("Pre-execution revalidation failed");
      const result = await this.adapter.execute(evaluated.candidate, evaluated.quote);
      if (!result?.submitted || !result.txHash) throw new Error("Adapter did not return a submitted transaction hash");
      this.submitted.add(id);
      const candidate = transition(evaluated.candidate, "submitted", this.clock());
      return { candidate, txHash: result.txHash, submittedAt: this.clock() };
    } finally {
      this.executionLocks.delete(id);
    }
  }
}
