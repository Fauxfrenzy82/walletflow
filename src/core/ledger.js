export class Ledger {
  #entries = new Map();
  record(entry) {
    if (!entry?.id || !entry?.candidateId || !entry?.kind || !Number.isFinite(entry.amountUsd)) throw new TypeError("Invalid ledger entry");
    if (this.#entries.has(entry.id)) return { inserted: false, entry: this.#entries.get(entry.id) };
    const normalized = Object.freeze({
      id: String(entry.id), candidateId: String(entry.candidateId), kind: String(entry.kind),
      amountUsd: entry.amountUsd, asset: entry.asset ?? "USD",
      txHash: entry.txHash ?? null, chainId: entry.chainId ?? null,
      occurredAt: entry.occurredAt ?? new Date().toISOString()
    });
    this.#entries.set(normalized.id, normalized);
    return { inserted: true, entry: normalized };
  }
  entries() { return [...this.#entries.values()]; }
  totals() {
    const totals = {};
    for (const e of this.#entries.values()) totals[e.kind] = (totals[e.kind] ?? 0) + e.amountUsd;
    return totals;
  }
  realizedNetUsd() {
    const t = this.totals();
    return (t.revenue ?? 0) - (t.gas ?? 0) - (t.fees ?? 0) - (t.slippage ?? 0) - (t.loss ?? 0);
  }
}
