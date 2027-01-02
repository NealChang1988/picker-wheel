import { parseRoster } from "./roster.js";

export function parsePairNames(text) {
  return parseRoster(text, { min: 2, max: 100, maxChars: 60 });
}

export function parseLocks(lockLines, names) {
  const locks = [];
  const errors = [];
  const used = new Map();
  const lines = String(lockLines ?? "").split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  if (lines.length > 10) errors.push("You can lock up to 10 pairs.");
  lines.slice(0, 10).forEach((line, index) => {
    const parts = line.split(/\s*[+,&]\s*|\s+and\s+/i).map((part) => part.trim()).filter(Boolean);
    if (parts.length !== 2) {
      errors.push(`Lock line ${index + 1} needs two names, such as Ana + Ben.`);
      return;
    }
    const resolved = parts.map((part) => names.find((name) => name.toLowerCase() === part.toLowerCase()) || part);
    for (const person of resolved) {
      if (!names.includes(person)) errors.push(`Lock line ${index + 1} names ${person}, who is not on the list.`);
      if (used.has(person)) errors.push(`${person} is locked into two pairs. Keep each person in only one lock.`);
      used.set(person, index + 1);
    }
    if (resolved[0] === resolved[1]) errors.push(`Lock line ${index + 1} repeats the same person.`);
    locks.push(resolved);
  });
  return { locks, errors, ok: errors.length === 0 };
}

export function generatePairs(names, { oddMode = "trio", locks = [], rng }) {
  const lockedPeople = new Set(locks.flat());
  const free = rng.shuffle(names.filter((name) => !lockedPeople.has(name)));
  const groups = locks.map((pair) => ({ kind: "pair", names: pair.slice() }));
  while (free.length >= 2) {
    groups.push({ kind: "pair", names: [free.shift(), free.shift()] });
  }
  if (free.length === 1) {
    if (oddMode === "solo") groups.push({ kind: "solo", names: [free[0]] });
    else if (groups.length) {
      const last = groups[groups.length - 1];
      last.names.push(free[0]);
      last.kind = last.names.length === 3 ? "trio" : last.kind;
    } else groups.push({ kind: "solo", names: [free[0]] });
  }
  return groups;
}

export const EXAMPLE_PAIR_NAMES = ["Ana", "Ben", "Cleo", "Dan", "Eva", "Finn", "Gus"];

export function pairLines(groups) {
  return groups.map((group, index) => {
    const label = group.kind === "trio" ? "Trio" : group.kind === "solo" ? "Solo" : "Pair";
    return `${label} ${index + 1}: ${group.names.join(", ")}`;
  });
}
