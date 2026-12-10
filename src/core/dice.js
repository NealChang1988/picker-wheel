import { message } from "./messages.js";

export function parseNotation(input, locale = "en") {
  const error = message(locale, "diceNotation");
  if (input == null || String(input).trim() === "") return { error };
  const compact = String(input).trim().toLowerCase().replace(/\s+/g, "");
  const match = compact.match(/^(\d*)d(%|\d+)([+-]\d+)?$/);
  if (!match) return { error };
  const count = match[1] === "" ? 1 : Number(match[1]);
  const percent = match[2] === "%";
  const sides = percent ? 100 : Number(match[2]);
  const modifier = match[3] ? Number(match[3]) : 0;
  if (!Number.isInteger(count) || count < 1 || count > 100) return { error };
  if (!Number.isInteger(sides) || sides < 2 || sides > 1000) return { error };
  if (!Number.isInteger(modifier) || modifier < -1000 || modifier > 1000) return { error };
  return { count, sides, modifier, percent };
}

export function formatNotation({ count, sides, modifier = 0, percent = false }) {
  const die = percent && sides === 100 ? (count === 1 ? "d%" : `${count}d%`) : (count === 1 ? `d${sides}` : `${count}d${sides}`);
  if (modifier > 0) return `${die}+${modifier}`;
  if (modifier < 0) return `${die}${modifier}`;
  return die;
}

export function formatRollExpression(faces, modifier = 0) {
  const body = faces.join(" + ");
  if (!modifier) return body;
  if (modifier < 0) return `${body} − ${Math.abs(modifier)}`;
  return `${body} + ${modifier}`;
}

export function rollDice(spec, rng) {
  const dice = [];
  for (let i = 0; i < spec.count; i += 1) dice.push(1 + rng.int(spec.sides));
  const subtotal = dice.reduce((sum, face) => sum + face, 0);
  return {
    dice,
    modifier: spec.modifier || 0,
    total: subtotal + (spec.modifier || 0),
    notation: formatNotation(spec),
  };
}

export function diceTotalRange(spec) {
  return {
    min: spec.count + (spec.modifier || 0),
    max: spec.count * spec.sides + (spec.modifier || 0),
  };
}
