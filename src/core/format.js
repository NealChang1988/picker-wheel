const NBSP = "\u00A0";

export function roundTo(value, decimals) {
  const factor = 10 ** decimals;
  const nudged = value >= 0 ? value + 1e-12 : value - 1e-12;
  return Math.round(nudged * factor) / factor;
}

function decimalSep(locale) {
  return locale === "es" || locale === "fr" ? "," : ".";
}

function groupWhole(whole, locale) {
  if (locale === "es" || locale === "fr") {
    if (Number(whole) < 10000) return whole;
    return whole.replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
  }
  return whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

export function formatFixed(value, decimals, locale) {
  const negative = value < 0 || Object.is(value, -0);
  const rounded = roundTo(Math.abs(value), decimals);
  const fixed = rounded.toFixed(decimals);
  const [whole, frac = ""] = fixed.split(".");
  const body = decimals > 0 ? groupWhole(whole, locale) + decimalSep(locale) + frac : groupWhole(whole, locale);
  return negative ? `-${body}` : body;
}

export function formatPercent(value, locale, decimals = 1) {
  const body = formatFixed(value, decimals, locale);
  if (locale === "es" || locale === "fr") return `${body}${NBSP}%`;
  return `${body}%`;
}

export function formatPlain(value, decimals = 0) {
  const negative = value < 0 || Object.is(value, -0);
  const rounded = roundTo(Math.abs(value), decimals);
  const body = decimals > 0 ? rounded.toFixed(decimals) : String(Math.trunc(rounded));
  return negative ? `-${body}` : body;
}

export function formatScaled(k, decimals) {
  const negative = k < 0n;
  const abs = negative ? -k : k;
  if (decimals <= 0) return `${negative ? "-" : ""}${abs.toString()}`;
  const digits = abs.toString().padStart(decimals + 1, "0");
  const whole = digits.slice(0, -decimals);
  const frac = digits.slice(-decimals);
  return `${negative ? "-" : ""}${whole}.${frac}`;
}

export function localizePlainNumber(plain, locale, options = {}) {
  const grouping = options.grouping !== false;
  const negative = plain.startsWith("-");
  const rest = negative ? plain.slice(1) : plain;
  const [whole, frac] = rest.split(".");
  if (!grouping) {
    const body = frac != null ? `${whole}${decimalSep(locale)}${frac}` : whole;
    return negative ? `-${body}` : body;
  }
  let grouped = whole;
  if (locale === "es" || locale === "fr") {
    if (Number(whole) >= 10000) grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
    const body = frac != null ? `${grouped},${frac}` : grouped;
    return negative ? `-${body}` : body;
  }
  grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const body = frac != null ? `${grouped}.${frac}` : grouped;
  return negative ? `-${body}` : body;
}

export function formatTimestamp(date) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

export function slugify(text) {
  const replaced = String(text)
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
  return replaced || "result";
}

export function codePointLength(text) {
  return Array.from(String(text)).length;
}

export function shortenLabel(text, max = 18) {
  const chars = Array.from(String(text));
  if (chars.length <= max) return text;
  return `${chars.slice(0, Math.max(1, max - 1)).join("")}…`;
}
