const SCALE = 1_000_000n;
function toMicros(value) {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) throw new TypeError("Ledger amount must be finite and non-negative");
  return BigInt(Math.round(value * Number(SCALE)));
}
export class Ledger {
  #entries = new Map();
  record(entry) {
    if (!entry?.id || !entry?.candidateId || !entry?.kind) throw new TypeError("Invalid ledger entry");
    if (this.#entries.has(entry.id)) return { inserted: false, entry: this.#entries.get(entry.id) };
    const amountMicros = toMicros(entry.amountUsd);
    const normalized = Object.freeze({
      id: String(entry.id), candidateId: String(entry.candidateId), kind: String(entry.kind),
      amountUsd: Number(amountMicros) / Number(SCALE), amountMicros: amountMicros.toString(),
      asset: entry.asset ?? "USD", txHash: entry.txHash ?? null,
      chainId: entry.chainId ?? null, occurredAt: entry.occurredAt ?? new Date().toISOString()
    });
    this.#entries.set(normalized.id, normalized);
    return { inserted: true, entry: normalized };
  }
  entries() { return [...this.#entries.values()]; }
  totalsMicros() {
    const totals = {};
    for (const e of this.#entries.values()) totals[e.kind] = (totals[e.kind] ?? 0n) + BigInt(e.amountMicros);
    return totals;
  }
  totals() {
    return Object.fromEntries(Object.entries(this.totalsMicros()).map(([kind, amount]) => [kind, Number(amount) / Number(SCALE)]));
  }
  realizedNetUsd() {
    const t = this.totalsMicros();
    const net = (t.revenue ?? 0n) - (t.gas ?? 0n) - (t.fees ?? 0n) - (t.slippage ?? 0n) - (t.loss ?? 0n);
    return Number(net) / Number(SCALE);
  }
}
