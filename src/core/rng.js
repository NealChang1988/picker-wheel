const MAX_UINT32 = 4294967296;
const MAX_SAFE_SPAN = 9007199254740992;

function defaultSource() {
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return buf[0];
}

export function toWeightUnits(weight) {
  const n = Number(weight);
  if (!Number.isFinite(n)) return 0;
  const nudged = n >= 0 ? n + 1e-9 : n - 1e-9;
  return Math.round(nudged * 100);
}

export function createRng(source) {
  const next = typeof source === "function" ? source : defaultSource;

  function uint32() {
    return next() >>> 0;
  }

  function int(n) {
    if (typeof n !== "number" || !Number.isFinite(n) || n < 1 || n > MAX_SAFE_SPAN) {
      throw new Error("n must be an integer from 1 to 2^53");
    }
    if (n <= MAX_UINT32) {
      const limit = MAX_UINT32 - (MAX_UINT32 % n);
      let x = uint32();
      while (x >= limit) x = uint32();
      return x % n;
    }
    const span = BigInt(n);
    const two64 = 1n << 64n;
    const limit = two64 - (two64 % span);
    while (true) {
      const x = (BigInt(uint32()) << 32n) | BigInt(uint32());
      if (x < limit) return Number(x % span);
    }
  }

  function shuffle(array) {
    const copy = array.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = int(i + 1);
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function weighted(weights) {
    const units = weights.map((weight) => toWeightUnits(weight));
    let total = 0;
    for (const unit of units) total += unit;
    if (total <= 0) return -1;
    const r = int(total);
    let cumulative = 0;
    for (let i = 0; i < units.length; i += 1) {
      cumulative += units[i];
      if (cumulative > r) return i;
    }
    return -1;
  }

  return { int, shuffle, weighted, uint32 };
}
