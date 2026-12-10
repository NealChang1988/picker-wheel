import assert from "node:assert/strict";
import { test } from "node:test";
import { decodeShareHash } from "../src/core/share.js";
import { createSession } from "./helpers/session.js";

const session = await createSession();
const shareScript = `
window.__shared = null;
window.__copied = [];
Object.defineProperty(navigator, "share", { configurable: true, writable: true, value: (data) => { window.__shared = data; return Promise.resolve(); } });
Object.defineProperty(navigator, "clipboard", { configurable: true, writable: true, value: { writeText: async (text) => { window.__copied.push(text); } } });
`;

async function readyResult(opened, tool) {
  if (tool === "wheel" || tool === "team") {
    const control = tool === "wheel" ? "#btn-spin" : "#btn-shuffle-again";
    assert.equal(await opened.eval(`document.documentElement.dataset.ready`), "true", tool);
    assert.equal(await opened.eval(`Boolean(document.querySelector(${JSON.stringify(control)}))`), true, `${tool} did not mount`);
    await opened.eval(`document.querySelector(${JSON.stringify(control)}).click()`);
    const started = Date.now();
    while (Date.now() - started < 5000) {
      const text = await opened.eval(`document.querySelector("#result-value").innerText`);
      if (text.trim()) return text;
      await new Promise((resolve) => setTimeout(resolve, 40));
    }
  }
  return opened.eval(`document.querySelector("#result-value").innerText`);
}

test("send result stays in the take group and share links are bare", async () => {
  const cases = [
    ["/", "wheel"],
    ["/es/sortear-nombres/", "name"],
    ["/fr/pile-ou-face/", "coin"],
    ["/ja/dice/", "dice"],
    ["/random-team-generator/", "team"],
  ];
  for (const [route, tool] of cases) {
    const opened = await session.open(route, { width: 390, height: 844, mobile: true, reduced: true, script: shareScript });
    const before = await opened.eval(`({ disabled: document.querySelector("#btn-send")?.disabled, reason: document.querySelector("#need-result")?.textContent || "" })`);
    if (tool === "wheel") assert.equal(before.disabled, true);
    const shown = await readyResult(opened, tool);
    await opened.eval(`document.querySelector("#btn-send").click()`);
    await new Promise((resolve) => setTimeout(resolve, 30));
    const payload = await opened.eval(`({ shared: window.__shared, inside: document.querySelector("#btn-send").closest("[data-group]").dataset.group, shareIds: [...document.querySelector("[data-group=share]").querySelectorAll("a, button")].map((el) => el.id) })`);
    assert.equal(payload.inside, "take");
    assert.deepEqual(payload.shareIds, ["btn-whatsapp", "btn-discord", "btn-x", "btn-copy-tool-link"]);
    assert.equal(payload.shared.url, await opened.eval(`location.origin + location.pathname`));
    assert.ok(payload.shared.text && shown.includes(payload.shared.text.split("\n")[0].slice(0, 8)) || payload.shared.text.length > 0);
    const hrefs = await opened.eval(`({ wa: document.querySelector("#btn-whatsapp").href, x: document.querySelector("#btn-x").href, discord: document.querySelector("#btn-discord").href })`);
    const bare = await opened.eval(`location.origin + location.pathname`);
    const wa = new URL(hrefs.wa).searchParams.get("text");
    const tweet = new URL(hrefs.x).searchParams.get("url");
    assert.equal(tweet, bare);
    assert.ok(wa.endsWith(bare));
    assert.equal(wa.includes("#"), false);
    assert.equal(hrefs.discord.includes("#"), false);
    await opened.eval(`document.querySelector("#btn-discord").click()`);
    assert.equal(await opened.eval(`window.__copied.at(-1)`), bare);
    await opened.close();
  }
});

test("copy link restores the list and omits the result", async () => {
  const opened = await session.open("/", { width: 1280, height: 800, reduced: true, script: shareScript });
  await opened.eval(`const box = document.querySelector("#entries"); box.value = "Nia\\nOmar\\nPriya"; box.dispatchEvent(new Event("input", { bubbles: true }));`);
  await opened.eval(`document.querySelector("#btn-spin").click()`);
  await new Promise((resolve) => setTimeout(resolve, 80));
  await opened.eval(`document.querySelector("#btn-copy-link").click()`);
  await new Promise((resolve) => setTimeout(resolve, 80));
  const copied = await opened.eval(`window.__copied.at(-1)`);
  assert.match(copied, /#d=/);
  const decoded = await decodeShareHash(copied.slice(copied.indexOf("#")));
  assert.equal(JSON.stringify(decoded).includes("Nia"), true);
  assert.equal(decoded.result, undefined);
  assert.equal(decoded.history, undefined);
  const fresh = await session.open(`/${copied.slice(copied.indexOf("#"))}`, { width: 1280, height: 800, script: shareScript });
  assert.equal(await fresh.eval(`document.querySelector("#entries").value`), "Nia\nOmar\nPriya");
  await fresh.close();
  await opened.close();
});

test("send result is absent without the share API", async () => {
  const opened = await session.open("/coin-flip/", { width: 1280, height: 800, script: "navigator.share = undefined;" });
  assert.equal(await opened.eval(`document.querySelector("#btn-send")`), null);
  await opened.close();
});

test.after(async () => { await session.close(); });
