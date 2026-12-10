import assert from "node:assert/strict";
import { test } from "node:test";
import { PAGES } from "../src/site.config.js";
import { createSession } from "./helpers/session.js";

const session = await createSession();
const script = `
navigator.clipboard = { writeText: async () => {} };
window.signature = (id) => JSON.stringify({
  text: document.body.innerText.replace(/\\s+/g, " ").slice(0, 4000),
  store: localStorage.getItem("pw1:" + location.pathname) || "",
  live: document.querySelector("#live")?.textContent || "",
  duration: document.querySelector("[data-wheel]")?.dataset.duration || "",
  fills: [...document.querySelectorAll("[data-slice-index]")].map((el) => el.getAttribute("fill") + (el.getAttribute("d") || "").slice(0, 24)).join(""),
  checked: [...document.querySelectorAll("[aria-checked], [aria-selected]")].map((el) => (el.id || el.textContent) + (el.getAttribute("aria-checked") || "") + (el.getAttribute("aria-selected") || "")).join(""),
  others: [...document.querySelectorAll("input, select, textarea")].filter((el) => el.getAttribute("data-control") !== id).map((el) => (el.id || el.getAttribute("data-control")) + ":" + (el.type === "checkbox" ? el.checked : el.value)).join("|")
});
window.tweak = (id) => {
  const el = document.querySelector('[data-control="' + id + '"]');
  if (!el) return;
  if (id === "btn-example" || id === "btn-reset") {
    const box = document.querySelector("#entries");
    if (box) { box.value = "Temp line\\nAnother"; box.dispatchEvent(new Event("input", { bubbles: true })); }
  }
  if (el.tagName === "TEXTAREA" || (el.tagName === "INPUT" && el.type !== "checkbox" && el.type !== "range" && el.type !== "color")) {
    el.value = el.value === "9" ? "8" : "9";
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return;
  }
  if (el.tagName === "A" || el.type === "checkbox" || el.getAttribute("role") === "switch" || el.tagName === "BUTTON") { el.click(); return; }
  if (el.tagName === "SELECT") {
    const next = [...el.options].find((option) => option.value !== el.value) || el.options[0];
    el.value = next.value;
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return;
  }
  if (el.type === "range" || el.type === "color") {
    el.value = el.type === "color" ? "#112233" : (el.value === "2" ? "9" : "2");
    el.dispatchEvent(new Event("input", { bubbles: true }));
  }
};
`;

test("every setting control changes the page or the saved state", async () => {
  for (const page of PAGES) {
    const opened = await session.open(page.path, { width: 1280, height: 900, reduced: true, script });
    if (await opened.eval(`document.querySelector("#btn-spin")`)) {
      await opened.eval(`document.querySelector("#btn-spin").click()`);
      await new Promise((resolve) => setTimeout(resolve, 60));
    }
    const ids = await opened.eval(`[...document.querySelectorAll("[data-control]")].map((el) => el.getAttribute("data-control"))`);
    for (const id of ids) {
      if (id === "btn-send") continue;
      if (!await opened.eval(`!!document.querySelector(${JSON.stringify(`[data-control="${id}"]`)} )`)) continue;
      await opened.eval(`(() => { const el = document.querySelector('[data-control="${id}"]'); if (el && el.disabled) document.querySelector("#btn-spin, #btn-pick, #btn-flip, #btn-roll, #btn-draw, #btn-shuffle-again")?.click(); })()`);
      await new Promise((resolve) => setTimeout(resolve, 50));
      const before = await opened.eval(`signature(${JSON.stringify(id)})`);
      await opened.eval(`tweak(${JSON.stringify(id)})`);
      await new Promise((resolve) => setTimeout(resolve, 40));
      const after = await opened.eval(`signature(${JSON.stringify(id)})`);
      assert.notEqual(after, before, `${page.path} ${id}`);
    }
    await opened.close();
  }
});

test("named controls have the effects in the brief", async () => {
  const yes = await session.open("/yes-or-no-wheel/", { width: 1280, height: 800, script: "localStorage.clear();" });
  await yes.eval(`const el = document.querySelector("#yes-chance"); el.value = "70"; el.dispatchEvent(new Event("input", { bubbles: true }));`);
  assert.match(await yes.eval(`document.body.innerText`), /252°/);
  await yes.eval(`document.querySelector("#add-maybe").click()`);
  assert.equal(await yes.eval(`document.querySelectorAll("[data-slice-index]").length`), 3);
  await yes.close();
  const cards = await session.open("/random-card-generator/", { width: 1280, height: 800, script: "localStorage.clear();" });
  await cards.eval(`document.querySelector("#jokers").click()`);
  assert.match(await cards.eval(`document.querySelector("#result-status").textContent`), /54/);
  await cards.close();
  const letters = await session.open("/random-letter-generator/", { width: 1280, height: 800, script: "localStorage.clear();" });
  await letters.eval(`document.querySelector("#letter-set").value = "vowels"; document.querySelector("#letter-set").dispatchEvent(new Event("change", { bubbles: true }));`);
  assert.match(await letters.eval(`document.querySelector("#result-status").textContent`), /5/);
  await letters.eval(`document.querySelector("#show-as").value = "wheel"; document.querySelector("#show-as").dispatchEvent(new Event("change", { bubbles: true }));`);
  assert.ok(await letters.eval(`document.querySelector("[data-wheel]")`));
  await letters.close();
  const wheel = await session.open("/", { width: 1280, height: 800, script: "localStorage.clear();" });
  await wheel.eval(`document.querySelector("#spin-seconds").value = "2"; document.querySelector("#spin-seconds").dispatchEvent(new Event("input", { bubbles: true }));`);
  assert.equal(await wheel.eval(`document.querySelector("[data-wheel]").dataset.duration`), "2");
  const soundBefore = await wheel.eval(`document.querySelector("#sound").getAttribute("aria-checked")`);
  await wheel.eval(`document.querySelector("#sound").click()`);
  assert.notEqual(await wheel.eval(`document.querySelector("#sound").getAttribute("aria-checked")`), soundBefore);
  const before = await wheel.eval(`document.querySelector("[data-slice-index]").getAttribute("fill")`);
  await wheel.eval(`document.querySelector("#palette").value = "bright"; document.querySelector("#palette").dispatchEvent(new Event("change", { bubbles: true }));`);
  assert.notEqual(await wheel.eval(`document.querySelector("[data-slice-index]").getAttribute("fill")`), before);
  await wheel.close();
});

test.before(() => {
  // Functions are installed by the session script below.
});

test.after(async () => { await session.close(); });
