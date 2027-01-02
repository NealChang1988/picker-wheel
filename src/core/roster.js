export const NAME_MAX = 60;

export function splitLines(text) {
  return String(text ?? "").replace(/\r\n/g, "\n").replace(/\r/g, "\n").split("\n");
}

export function uniquifyNames(names) {
  const seen = new Map();
  return names.map((name) => {
    const key = name.toLowerCase();
    const count = (seen.get(key) || 0) + 1;
    seen.set(key, count);
    return count === 1 ? name : `${name} (${count})`;
  });
}

export function parseRoster(text, { min = 2, max = 100, maxChars = NAME_MAX } = {}) {
  const raw = [];
  const errors = [];
  splitLines(text).forEach((line, index) => {
    const name = line.trim();
    if (!name) return;
    if ([...name].length > maxChars) {
      errors.push(`Line ${index + 1} is longer than ${maxChars} characters.`);
    }
    raw.push(name);
  });
  if (raw.length < min) errors.push(`Add at least ${min} names, one per line.`);
  if (raw.length > max) errors.push(`This list holds up to ${max} names. Remove some lines.`);
  return {
    names: uniquifyNames(raw),
    raw,
    errors,
    ok: errors.length === 0,
  };
}

export function formatUsDateParts(year, month, day) {
  return `${String(month).padStart(2, "0")}/${String(day).padStart(2, "0")}/${year}`;
}

export function formatClock(date = new Date()) {
  let hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const suffix = hours >= 12 ? "PM" : "AM";
  hours = hours % 12 || 12;
  return `${hours}:${minutes} ${suffix}`;
}
