import { base64UrlToBytes, bytesToBase64Url, deflateBytes, inflateBytes } from "./hash.js";

function encodeJson(value) {
  return bytesToBase64Url(new TextEncoder().encode(JSON.stringify(value)));
}

function decodeJson(param) {
  const json = new TextDecoder().decode(base64UrlToBytes(param));
  return JSON.parse(json);
}

export function sanitizeShareState(state) {
  const settings = { ...(state.settings || {}) };
  delete settings.result;
  delete settings.history;
  delete settings.question;
  return {
    entries: state.entries ?? null,
    settings,
  };
}

export async function encodeShareHash(state) {
  const clean = sanitizeShareState(state);
  const plain = { v: 1, z: 0, entries: clean.entries, settings: clean.settings };
  let payload = plain;
  try {
    const packed = await deflateBytes(new TextEncoder().encode(JSON.stringify({ entries: clean.entries, settings: clean.settings })));
    if (packed) {
      const wrapped = { v: 1, z: 1, b: bytesToBase64Url(packed) };
      if (JSON.stringify(wrapped).length < JSON.stringify(plain).length) payload = wrapped;
    }
  } catch {
    payload = plain;
  }
  return `#d=${encodeJson(payload)}`;
}

export async function decodeShareHash(hash) {
  const raw = String(hash || "").replace(/^#/, "");
  if (!raw.startsWith("d=")) return null;
  try {
    const data = decodeJson(raw.slice(2));
    if (!data || typeof data !== "object") return null;
    if (data.z === 1) {
      const bytes = await inflateBytes(base64UrlToBytes(data.b));
      if (!bytes) return null;
      const inner = JSON.parse(new TextDecoder().decode(bytes));
      return sanitizeShareState(inner);
    }
    return sanitizeShareState(data);
  } catch {
    return null;
  }
}

export function shareUrlTooLong(url) {
  return String(url).length > 8000;
}
