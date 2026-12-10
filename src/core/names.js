import { message } from "./messages.js";

export function pickNames(names, count, { repeats = false, rng, locale = "en" } = {}) {
  if (!Array.isArray(names) || names.length === 0) {
    return { error: message(locale, "namesCount", { count, total: 0 }) };
  }
  if (!repeats && count > names.length) {
    return { error: message(locale, "namesCount", { count, total: names.length }) };
  }
  if (repeats) {
    const picked = [];
    for (let i = 0; i < count; i += 1) picked.push(names[rng.int(names.length)]);
    return { names: picked };
  }
  return { names: rng.shuffle(names).slice(0, count) };
}
