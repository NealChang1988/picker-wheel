import { parseRoster } from "./roster.js";

export function parseDraftNames(text) {
  return parseRoster(text, { min: 2, max: 40, maxChars: 60 });
}

export function parseLocks(lockMap, names, slotCount) {
  const usedSlots = new Map();
  const errors = [];
  const locks = {};
  for (const [name, slotRaw] of Object.entries(lockMap || {})) {
    if (!names.includes(name)) {
      errors.push(`"${name}" is not in the participant list. Check spelling or add them to the list.`);
      continue;
    }
    if (slotRaw === "" || slotRaw == null) continue;
    const slot = Number(slotRaw);
    if (!Number.isInteger(slot) || slot < 1 || slot > slotCount) {
      errors.push(`${name} needs a draft slot from 1 to ${slotCount}.`);
      continue;
    }
    if (usedSlots.has(slot)) errors.push(`Slot ${slot} is locked twice (${usedSlots.get(slot)} and ${name}).`);
    usedSlots.set(slot, name);
    locks[name] = slot;
  }
  return { locks, errors, ok: errors.length === 0 };
}

export function drawDraftOrder(names, { rounds = 3, style = "snake", locks = {}, rng }) {
  const n = names.length;
  const roundCount = Number(rounds);
  if (!Number.isInteger(roundCount) || roundCount < 1 || roundCount > 20) {
    return { error: "Rounds must be a whole number from 1 to 20." };
  }
  const lockCheck = parseLocks(locks, names, n);
  if (!lockCheck.ok) return { error: lockCheck.errors[0], errors: lockCheck.errors };
  const order = Array(n).fill(null);
  for (const [name, slot] of Object.entries(lockCheck.locks)) order[slot - 1] = name;
  const free = rng.shuffle(names.filter((name) => !Object.prototype.hasOwnProperty.call(lockCheck.locks, name)));
  for (let i = 0; i < n; i += 1) {
    if (!order[i]) order[i] = free.shift();
  }
  const table = [];
  let pick = 1;
  for (let round = 1; round <= roundCount; round += 1) {
    const sequence = style === "linear" || round % 2 === 1 ? order : order.slice().reverse();
    table.push({
      round,
      picks: sequence.map((name) => ({ pick: pick++, name })),
    });
  }
  return { order, rounds: roundCount, style: style === "linear" ? "linear" : "snake", table, totalPicks: n * roundCount };
}

export const EXAMPLE_DRAFT = ["A", "B", "C", "D"];

export function exampleSnakeDraft() {
  return drawDraftOrder(EXAMPLE_DRAFT, {
    rounds: 3,
    style: "snake",
    rng: { shuffle: (list) => list.slice(), int: () => 0 },
  });
}

export function draftLines(result) {
  const lines = [`Order: ${result.order.join(", ")}`, `${result.totalPicks} picks`];
  result.table.forEach((round) => {
    lines.push(`Round ${round.round}: ${round.picks.map((item) => item.name).join(" ")}`);
  });
  return lines;
}
