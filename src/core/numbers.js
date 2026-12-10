import { formatScaled, localizePlainNumber } from "./format.js";
import { message } from "./messages.js";

const MIN_BOUND = -1_000_000_000;
const MAX_BOUND = 1_000_000_000;
const MAX_SPAN = 9007199254740992n;

function drawIndex(span, rng) {
  if (span <= 4294967296n) return BigInt(rng.int(Number(span)));
  if (span > MAX_SPAN) throw new Error("range too large");
  return BigInt(rng.int(Number(span)));
}

function sampleWithoutReplacement(lo, hi, count, rng) {
  const span = hi - lo + 1n;
  const used = new Map();
  const out = [];
  for (let i = 0; i < count; i += 1) {
    const remain = span - BigInt(i);
    const roll = drawIndex(remain, rng);
    const key = roll.toString();
    const pick = used.has(key) ? used.get(key) : roll;
    const last = remain - 1n;
    const lastKey = last.toString();
    const lastVal = used.has(lastKey) ? used.get(lastKey) : last;
    used.set(key, lastVal);
    out.push(lo + pick);
  }
  return out;
}

function formatEndpoint(value, locale) {
  return localizePlainNumber(String(value), locale);
}

export function pickNumbers(options, rng) {
  const {
    min, max, count, repeats = false, sort = false, decimals = 0, locale = "en",
  } = options;
  if (!Number.isInteger(min) || !Number.isInteger(max)) return { error: message(locale, "wholeNumbers") };
  if (min < MIN_BOUND || max > MAX_BOUND || min > MAX_BOUND || max < MIN_BOUND) {
    return { error: message(locale, "rangeLimit") };
  }
  if (min > max) return { error: message(locale, "rangeOrder") };
  const scale = 10 ** decimals;
  const lo = BigInt(min) * BigInt(scale);
  const hi = BigInt(max) * BigInt(scale);
  const span = hi - lo + 1n;
  if (!repeats && BigInt(count) > span) {
    return {
      error: message(locale, "rangeCount", {
        min: formatEndpoint(min, locale),
        max: formatEndpoint(max, locale),
        available: span.toString(),
        count,
      }),
    };
  }
  let ks;
  if (repeats || count <= 1) {
    ks = [];
    for (let i = 0; i < count; i += 1) ks.push(lo + drawIndex(span, rng));
  } else {
    ks = sampleWithoutReplacement(lo, hi, count, rng);
  }
  if (sort) ks.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  const values = ks.map((k) => formatScaled(k, decimals));
  const sum = ks.reduce((total, k) => total + k, 0n);
  return { values, sum: formatScaled(sum, decimals), count: values.length };
}
