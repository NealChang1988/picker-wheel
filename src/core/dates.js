const DAY_MS = 86400000;

export function parseUsDate(text) {
  const match = String(text ?? "").trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!match) return null;
  const month = Number(match[1]);
  const day = Number(match[2]);
  const year = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31 || year < 1) return null;
  const utc = Date.UTC(year, month - 1, day);
  const check = new Date(utc);
  if (check.getUTCFullYear() !== year || check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day) return null;
  return { year, month, day, utc, stamp: utc / DAY_MS };
}

export function formatUsDate(stamp) {
  const date = new Date(stamp * DAY_MS);
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${month}/${day}/${date.getUTCFullYear()}`;
}

export function weekdayOf(stamp) {
  return new Date(stamp * DAY_MS).getUTCDay();
}

export function eachDay(startStamp, endStamp) {
  const days = [];
  for (let stamp = startStamp; stamp <= endStamp; stamp += 1) days.push(stamp);
  return days;
}

export function candidateDates({ start, end, weekdays, excluded = [] }) {
  const from = parseUsDate(start);
  const to = parseUsDate(end);
  if (!from) return { error: "Enter the start date as MM/DD/YYYY." };
  if (!to) return { error: "Enter the end date as MM/DD/YYYY." };
  if (to.stamp < from.stamp) return { error: "The end date is before the start date. Move the end date later." };
  if (!weekdays || weekdays.length === 0) return { error: "Select at least one weekday to draw dates." };
  const allowed = new Set(weekdays.map(Number));
  const blocked = new Set();
  for (const item of excluded) {
    const parsed = typeof item === "number" ? { stamp: item } : parseUsDate(item);
    if (parsed) blocked.add(parsed.stamp);
  }
  if (blocked.size > 100) return { error: "You can exclude up to 100 dates." };
  const dates = eachDay(from.stamp, to.stamp)
    .filter((stamp) => allowed.has(weekdayOf(stamp)) && !blocked.has(stamp))
    .map((stamp) => ({ stamp, label: formatUsDate(stamp), weekday: weekdayOf(stamp) }));
  return { dates, start: from, end: to };
}

export function drawDates(dates, { count = 1, allowDuplicates = false, sort = false, rng }) {
  const n = Number(count);
  if (!Number.isInteger(n) || n < 1 || n > 30) return { error: "Draw between 1 and 30 dates." };
  if (!dates.length) return { error: "No dates are left after the weekday and exclusion filters." };
  if (!allowDuplicates && n > dates.length) {
    return { error: `You asked for ${n} dates, but only ${dates.length} candidate date${dates.length === 1 ? "" : "s"} remain.` };
  }
  const picked = [];
  if (allowDuplicates) {
    for (let i = 0; i < n; i += 1) picked.push(dates[rng.int(dates.length)]);
  } else {
    const pool = rng.shuffle(dates);
    picked.push(...pool.slice(0, n));
  }
  if (sort) picked.sort((a, b) => a.stamp - b.stamp);
  return { picked, labels: picked.map((item) => item.label) };
}

export const DEFAULT_START = "02/01/2028";
export const DEFAULT_END = "02/29/2028";
export const WEEKDAY_INDEXES = [1, 2, 3, 4, 5];
export const WEEKEND_INDEXES = [0, 6];
