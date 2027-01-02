import { parseRoster } from "./roster.js";

export function parseSeatNames(text) {
  return parseRoster(text, { min: 2, max: 100, maxChars: 60 });
}

export function seatNumbers(count, start = 1) {
  return Array.from({ length: count }, (_, index) => start + index);
}

export function assignSeats(names, { seatCount, start = 1, pins = {}, disabled = [], rng }) {
  const count = Number(seatCount);
  const first = Number(start);
  if (!Number.isInteger(count) || count < 1 || count > 120) return { error: "Seat count must be from 1 to 120." };
  if (!Number.isInteger(first) || first < 1) return { error: "Starting seat number must be 1 or higher." };
  const seats = seatNumbers(count, first);
  const disabledSet = new Set(disabled.map(Number));
  for (const seat of disabledSet) {
    if (!seats.includes(seat)) return { error: `Seat ${seat} is outside the numbered range.` };
  }
  const pinEntries = Object.entries(pins).filter(([, seat]) => seat !== "" && seat != null);
  const usedPins = new Map();
  for (const [name, seatRaw] of pinEntries) {
    if (!names.includes(name)) return { error: `${name} is pinned but not on the name list.` };
    const seat = Number(seatRaw);
    if (!seats.includes(seat)) return { error: `${name} is pinned to seat ${seat}, which is not in range.` };
    if (disabledSet.has(seat)) return { error: `${name} is pinned to seat ${seat}, but that seat is disabled.` };
    if (usedPins.has(seat)) return { error: `Seat ${seat} is pinned twice.` };
    usedPins.set(seat, name);
  }
  const available = seats.filter((seat) => !disabledSet.has(seat));
  if (names.length > available.length) {
    return { error: `There are ${names.length} people and only ${available.length} available seats.` };
  }
  const assignment = new Map();
  for (const seat of seats) assignment.set(seat, disabledSet.has(seat) ? "Disabled" : "Open");
  for (const [seat, name] of usedPins) assignment.set(seat, name);
  const pinnedNames = new Set(usedPins.values());
  const freePeople = rng.shuffle(names.filter((name) => !pinnedNames.has(name)));
  const freeSeats = rng.shuffle(available.filter((seat) => !usedPins.has(seat)));
  freePeople.forEach((name, index) => assignment.set(freeSeats[index], name));
  const rows = seats.map((seat) => ({ seat, occupant: assignment.get(seat) }));
  return {
    rows,
    available: available.length,
    open: rows.filter((row) => row.occupant === "Open").length,
    disabled: [...disabledSet],
  };
}

export const EXAMPLE_SEAT_NAMES = ["Ava", "Ben", "Cara", "Drew", "Eden", "Finn", "Gia", "Hugo"];

export function seatLines(result) {
  return result.rows.map((row) => `Seat ${row.seat}: ${row.occupant}`);
}
