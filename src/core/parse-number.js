export function foldWidth(value) {
  return String(value)
    .replace(/[\uFF01-\uFF5E]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xfee0))
    .replace(/\u3000/g, " ");
}

export function trimEnds(value) {
  return String(value).replace(/^[\s\u00A0\u3000\uFEFF]+|[\s\u00A0\u3000\uFEFF]+$/g, "");
}

function normalizeNumeric(raw, locale) {
  let text = foldWidth(raw).replace(/\u00A0/g, "").replace(/\s+/g, "").trim();
  if (!text) return null;
  const commaDecimal = locale === "es" || locale === "fr";
  if (commaDecimal) {
    if (text.includes(",")) text = text.replace(/\./g, "").replace(",", ".");
  } else if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(text)) {
    text = text.replace(/,/g, "");
  } else if ((text.match(/,/g) || []).length === 1 && !text.includes(".")) {
    const [head, tail] = text.split(",");
    if (/^-?\d+$/.test(head) && /^\d{3}$/.test(tail)) text = `${head}${tail}`;
    else text = text.replace(",", ".");
  } else if (text.includes(",")) {
    text = text.replace(/,/g, "");
  }
  if (!/^-?\d+(\.\d+)?$/.test(text)) return null;
  return text;
}

export function parseLocaleNumber(raw, locale = "en") {
  const text = normalizeNumeric(raw, locale);
  if (text == null) return null;
  const value = Number(text);
  return Number.isFinite(value) ? value : null;
}

export function decimalPlaces(raw, locale = "en") {
  const folded = foldWidth(raw).replace(/\u00A0/g, "").replace(/\s+/g, "").trim();
  if (!folded) return 0;
  const commaDecimal = locale === "es" || locale === "fr";
  if (commaDecimal && folded.includes(",")) {
    const stripped = folded.replace(/\./g, "");
    const index = stripped.indexOf(",");
    return index < 0 ? 0 : stripped.length - index - 1;
  }
  if (!commaDecimal && /^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(folded)) {
    const index = folded.indexOf(".");
    return index < 0 ? 0 : folded.length - index - 1;
  }
  if (!commaDecimal && folded.includes(",") && !folded.includes(".")) {
    const tail = folded.split(",")[1];
    return tail.length === 3 ? 0 : tail.length;
  }
  const index = folded.indexOf(".");
  return index < 0 ? 0 : folded.length - index - 1;
}

export function round2(value) {
  return Math.round((value + (value >= 0 ? 1e-9 : -1e-9)) * 100) / 100;
}
