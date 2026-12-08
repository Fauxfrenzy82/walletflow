const DEFAULTS = Object.freeze({
  137: "https://polygon-rpc.com",
  1: "https://ethereum-rpc.publicnode.com",
  42161: "https://arb1.arbitrum.io/rpc",
  8453: "https://mainnet.base.org"
});
export class EvmRpc {
  constructor({ chainId = 137, url = DEFAULTS[chainId], fetchImpl = fetch, timeoutMs = 8000 } = {}) {
    if (!url) throw new Error(`No RPC URL configured for chain ${chainId}`);
    this.chainId = Number(chainId); this.url = url; this.fetchImpl = fetchImpl; this.timeoutMs = timeoutMs; this.id = 0;
  }
  async request(method, params = []) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.timeoutMs);
    try {
      const response = await this.fetchImpl(this.url, {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ jsonrpc: "2.0", id: ++this.id, method, params }), signal: controller.signal
      });
      if (!response.ok) throw new Error(`RPC HTTP ${response.status}`);
      const body = await response.json();
      if (body.error) throw new Error(`RPC ${body.error.code}: ${body.error.message}`);
      return body.result;
    } finally { clearTimeout(timeout); }
  }
  async verifyChain() {
    const actual = Number(BigInt(await this.request("eth_chainId")));
    if (actual !== this.chainId) throw new Error(`RPC chain mismatch: expected ${this.chainId}, got ${actual}`);
    return actual;
  }
  async getBalance(address) { return BigInt(await this.request("eth_getBalance", [address, "latest"])); }
  async getBlockNumber() { return Number(BigInt(await this.request("eth_blockNumber"))); }
  static supportedChains() { return Object.keys(DEFAULTS).map(Number); }
}
