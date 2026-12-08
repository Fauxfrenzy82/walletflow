export const STATES = Object.freeze([
  "discovered", "normalized", "eligible", "quoted", "simulated",
  "approved", "submitted", "confirmed", "reconciled", "rejected", "failed"
]);

const NEXT = {
  discovered: ["normalized", "rejected"],
  normalized: ["eligible", "rejected"],
  eligible: ["quoted", "rejected"],
  quoted: ["simulated", "rejected"],
  simulated: ["approved", "rejected"],
  approved: ["submitted", "rejected"],
  submitted: ["confirmed", "failed"],
  confirmed: ["reconciled", "failed"],
  reconciled: [], rejected: [], failed: []
};

export function transition(candidate, nextState, at = new Date().toISOString()) {
  if (!candidate || !STATES.includes(candidate.state)) throw new TypeError("Invalid candidate state");
  if (!NEXT[candidate.state].includes(nextState)) {
    throw new Error(`Illegal candidate transition: ${candidate.state} -> ${nextState}`);
  }
  return { ...candidate, state: nextState, updatedAt: at, history: [...(candidate.history ?? []), { state: nextState, at }] };
}

export function createCandidate(input) {
  if (!input?.id || !input?.chainId || !input?.strategy || !input?.source) {
    throw new TypeError("Candidate requires id, chainId, strategy and source");
  }
  return {
    id: String(input.id), chainId: Number(input.chainId), strategy: String(input.strategy),
    source: String(input.source), state: "discovered",
    createdAt: input.createdAt ?? new Date().toISOString(),
    updatedAt: input.createdAt ?? new Date().toISOString(),
    expiresAt: input.expiresAt ?? null, payload: input.payload ?? {},
    history: [{ state: "discovered", at: input.createdAt ?? new Date().toISOString() }]
  };
}
