import { foldWidth } from "./parse-number.js";
import { message } from "./messages.js";

export const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
export const VOWELS = ["A", "E", "I", "O", "U"];

export function letterPool({ set = "all", exclude = "" } = {}) {
  let pool = ALPHABET.slice();
  if (set === "vowels") pool = VOWELS.slice();
  else if (set === "consonants") pool = ALPHABET.filter((letter) => !VOWELS.includes(letter));
  const dropped = new Set((foldWidth(exclude).toUpperCase().match(/[A-Z]/g) || []));
  return pool.filter((letter) => !dropped.has(letter));
}

export function pickLetters(pool, count, { repeats = false, rng, locale = "en" } = {}) {
  if (pool.length === 0) return { error: message(locale, "lettersNone") };
  if (!repeats && count > pool.length) return { error: message(locale, "lettersOnly", { n: pool.length }) };
  if (repeats) {
    const letters = [];
    for (let i = 0; i < count; i += 1) letters.push(pool[rng.int(pool.length)]);
    return { letters };
  }
  return { letters: rng.shuffle(pool).slice(0, count) };
}
