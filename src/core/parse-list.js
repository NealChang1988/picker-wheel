import { decimalPlaces, foldWidth, parseLocaleNumber, round2, trimEnds } from "./parse-number.js";
import { message } from "./messages.js";

function looksNumeric(raw, locale) {
  const folded = foldWidth(raw).replace(/\u00A0/g, "").replace(/\s+/g, "");
  if (!folded) return false;
  if (parseLocaleNumber(folded, locale) == null) return false;
  return /^-?[\d.,]+$/.test(folded);
}

export function parseEntries(text, options = {}) {
  const locale = options.locale || "en";
  const combineDuplicates = Boolean(options.combineDuplicates);
  const source = String(text ?? "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  if (source === "") {
    return { entries: [], skippedEmpty: 0, notes: [], errors: [], rounded: false, combined: [] };
  }
  const rawLines = source.split("\n");
  const parsed = [];
  let skippedEmpty = 0;
  let rounded = false;
  const errors = [];

  rawLines.forEach((line, index) => {
    const trimmed = trimEnds(foldWidth(line));
    if (!trimmed) {
      skippedEmpty += 1;
      return;
    }
    const tab = trimmed.indexOf("\t");
    if (tab === -1) {
      parsed.push({ text: trimmed, weight: 1, line: index + 1 });
      return;
    }
    const left = trimEnds(trimmed.slice(0, tab));
    const right = trimEnds(trimmed.slice(tab + 1));
    if (right && looksNumeric(right, locale)) {
      let weight = parseLocaleNumber(right, locale);
      if (decimalPlaces(right, locale) > 2) {
        weight = round2(weight);
        rounded = true;
      }
      const name = left || trimmed.replace(/\t/g, " ");
      if (weight > 1000) {
        errors.push({
          line: index + 1,
          name,
          weight,
          message: message(locale, "weightHigh", { line: index + 1, name }),
        });
      } else if (weight < 0) {
        errors.push({
          line: index + 1,
          name,
          weight,
          message: message(locale, "weightLow", { line: index + 1, name }),
        });
      }
      parsed.push({ text: name, weight, line: index + 1 });
      return;
    }
    parsed.push({ text: trimEnds(trimmed.replace(/\t/g, " ")), weight: 1, line: index + 1 });
  });

  let entries = parsed.map(({ text: label, weight }) => ({ text: label, weight }));
  const combined = [];
  if (combineDuplicates) {
    const groups = new Map();
    const order = [];
    for (const entry of entries) {
      const key = entry.text.toLowerCase();
      if (!groups.has(key)) {
        groups.set(key, { text: entry.text, weight: entry.weight, rows: 1 });
        order.push(key);
      } else {
        const group = groups.get(key);
        group.weight = round2(group.weight + entry.weight);
        group.rows += 1;
      }
    }
    entries = order.map((key) => {
      const group = groups.get(key);
      if (group.rows > 1) combined.push({ name: group.text, count: group.rows });
      if (group.weight > 1000) {
        errors.push({
          line: 0,
          name: group.text,
          weight: group.weight,
          message: message(locale, "weightHigh", { line: group.text, name: group.text }),
        });
      }
      return { text: group.text, weight: group.weight };
    });
  }

  const notes = [];
  if (skippedEmpty === 1) notes.push(message(locale, "skipped1"));
  else if (skippedEmpty > 1) notes.push(message(locale, "skippedN", { n: skippedEmpty }));
  for (const group of combined) notes.push(message(locale, "combined", { n: group.count, name: group.name }));
  if (rounded) notes.push(message(locale, "rounded"));

  return { entries, skippedEmpty, notes, errors, rounded, combined };
}
