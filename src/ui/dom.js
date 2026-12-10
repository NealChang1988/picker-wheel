export function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value == null || value === false) continue;
    if (key === "class") node.className = value;
    else if (key === "text") node.textContent = String(value);
    else if (key === "html") node.innerHTML = value;
    else if (key.startsWith("on") && typeof value === "function") node.addEventListener(key.slice(2).toLowerCase(), value);
    else node.setAttribute(key, value === true ? "" : String(value));
  }
  for (const child of [].concat(children)) {
    if (child == null || child === false) continue;
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return node;
}

export function clear(node) {
  node.replaceChildren();
}

export function field(label, control, extra = {}) {
  return el("label", { class: "field", ...extra }, [el("span", { text: label }), control]);
}

export function live(text) {
  const region = document.getElementById("live");
  if (region) region.textContent = text || "";
}

export function readStorage(path) {
  try {
    const raw = localStorage.getItem(`pw1:${path}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function writeStorage(path, data) {
  try {
    localStorage.setItem(`pw1:${path}`, JSON.stringify(data));
  } catch {
    /* Private mode can reject storage. The page still works. */
  }
}

export function clearStorage(path) {
  try {
    localStorage.removeItem(`pw1:${path}`);
  } catch {
    /* ignore */
  }
}

export function bareUrl() {
  return `${location.origin}${location.pathname}`;
}

export function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const area = el("textarea", { value: text });
  document.body.append(area);
  area.select();
  document.execCommand("copy");
  area.remove();
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = el("a", { href: url, download: filename });
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function bindPaste(area) {
  area.addEventListener("paste", (event) => {
    const text = event.clipboardData?.getData("text/plain");
    if (text == null) return;
    event.preventDefault();
    const start = area.selectionStart ?? area.value.length;
    const end = area.selectionEnd ?? area.value.length;
    area.value = area.value.slice(0, start) + text + area.value.slice(end);
    area.dispatchEvent(new Event("input", { bubbles: true }));
  });
}
