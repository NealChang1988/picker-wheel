import assert from "node:assert/strict";
import { test } from "node:test";
import { PAGES } from "../src/site.config.js";
import { createSession, guardScript } from "./helpers/session.js";

const session = await createSession();
const info = [
  { path: "/about" },
  { path: "/privacy" },
  { path: "/404.html" },
];

function probe() {
  const view = document.documentElement.clientWidth;
  const wide = [...document.querySelectorAll("body *")].filter((el) => {
    if (el.closest("[hidden]")) return false;
    const style = getComputedStyle(el);
    if (style.display === "none" || style.visibility === "hidden") return false;
    const rect = el.getBoundingClientRect();
    return rect.width > view + 1;
  }).slice(0, 5).map((el) => el.tagName + "." + el.className);
  const spin = document.querySelector("#btn-spin");
  const wheel = document.querySelector("[data-wheel]");
  const box = document.querySelector("#entries");
  return {
    scroll: document.documentElement.scrollWidth,
    view,
    wide,
    slices: document.querySelectorAll("[data-slice-index]").length,
    result: document.querySelector("#result-value")?.innerText || "",
    lines: (document.querySelector("#shuffled-output")?.innerText || "").split("\n").filter(Boolean).length,
    dice: document.querySelectorAll(".die").length,
    cards: document.querySelectorAll(".card-face").length,
    coins: document.querySelectorAll(".coin-face").length,
    teams: [...document.querySelectorAll("[data-size]")].map((el) => el.dataset.size).join(","),
    status: document.querySelector("#result-status")?.textContent || "",
    spin: spin ? Math.round(spin.getBoundingClientRect().bottom + scrollY) : null,
    boxTop: box ? Math.round(box.getBoundingClientRect().top + scrollY) : null,
    wheelTop: wheel ? Math.round(wheel.getBoundingClientRect().top + scrollY) : null,
    errors: window.__errors || [],
    headerH: Math.round(document.querySelector(".site-header").getBoundingClientRect().height),
    menu: getComputedStyle(document.querySelector(".menu-toggle")).display,
    langTop: Math.round(document.querySelector(".lang-switch").getBoundingClientRect().top),
    brandTop: Math.round(document.querySelector(".brand").getBoundingClientRect().top),
  };
}

test("pages fit 320, 375, and 1280 and open with the example", async () => {
  const pages = [...PAGES, ...info];
  for (const width of [320, 375, 1280]) {
    for (const page of pages) {
      const route = page.path === "/404.html" ? "/missing-page" : page.path;
      const opened = await session.open(route, { width, height: width === 1280 ? 800 : width === 320 ? 700 : 812, mobile: width < 900, script: guardScript });
      const data = await opened.eval(`(${probe})()`);
      assert.ok(data.scroll <= width + 1, `${route} ${width} scroll ${data.scroll} ${data.wide}`);
      assert.deepEqual(data.wide, [], `${route} ${width}`);
      assert.deepEqual(data.errors, [], `${route} ${data.errors}`);
      if (width < 900 && page.tool) {
        const small = await opened.eval(`(() => {
          const nodes = [...document.querySelectorAll("body, button, input, select, textarea, .lang-switch a, .menu-row")];
          return nodes.filter((el) => {
            if (el.closest("[hidden]")) return false;
            const style = getComputedStyle(el);
            if (style.display === "none" || style.visibility === "hidden") return false;
            const rect = el.getBoundingClientRect();
            if (rect.height === 0) return false;
            const font = parseFloat(style.fontSize);
            const short = el !== document.body && rect.height < 44;
            return font < 16 || short;
          }).slice(0, 6).map((el) => el.tagName + "#" + el.id + "." + el.className + ":" + getComputedStyle(el).fontSize + "/" + Math.round(el.getBoundingClientRect().height));
        })()`);
        assert.deepEqual(small, [], `${route} ${width} ${small}`);
        if (["wheel", "yesno", "numwheel", "food", "td"].includes(page.tool)) {
          assert.ok(data.spin <= 812, `${route} spin ${data.spin}`);
          if (data.boxTop != null) assert.ok(data.boxTop <= 812 * 1.6, `${route} box ${data.boxTop}`);
        }
      }
      if (width === 1280 && page.tool) {
        const counts = { wheel: 4, food: 12, numwheel: 10, yesno: 2, td: 2 };
        if (counts[page.tool]) assert.equal(data.slices, counts[page.tool], route);
        if (page.tool === "name") assert.equal((data.result.match(/\d+\./g) || []).length, 2, route);
        if (page.tool === "list") assert.equal(data.lines, 6, route);
        if (page.tool === "coin") assert.equal(data.coins, 1, route);
        if (page.tool === "letter") assert.match(data.result, /[A-Za-z]/);
        if (page.tool === "rng") assert.ok(data.result.split(/\s+/).filter((part) => /^-?\d/.test(part)).length >= 5);
        if (page.tool === "dice") assert.equal(data.dice, 2);
        if (page.tool === "card") assert.equal(data.cards, 1);
        if (page.tool === "card") assert.match(data.status, /51/);
        if (page.tool === "team") assert.equal(data.teams, "4,3,3");
        if (page.tool === "wheel" || page.tool === "food") {
          const side = await opened.eval(`(() => {
            const wheel = document.querySelector(".wheel-col").getBoundingClientRect();
            const box = document.querySelector(".entries-col").getBoundingClientRect();
            return wheel.right <= box.left + 2 && wheel.top < box.bottom && box.top < wheel.bottom;
          })()`);
          assert.equal(side, true, route);
        }
      }
      await opened.close();
    }
  }
});

test("desktop header is one row and the phone menu reaches every tool", async () => {
  for (const page of PAGES) {
    for (const width of [1024, 1280]) {
      const opened = await session.open(page.path, { width, height: 768, script: guardScript });
      const data = await opened.eval(`(${probe})()`);
      assert.ok(data.headerH < 80, `${page.path} ${width} header ${data.headerH}`);
      assert.equal(data.menu, "none");
      assert.ok(Math.abs(data.langTop - data.brandTop) < 8, page.path);
      await opened.close();
    }
    const phone = await session.open(page.path, { width: 375, height: 812, mobile: true, script: guardScript });
    const before = await phone.eval(`({ h: document.documentElement.scrollHeight, y: document.querySelector("h1").getBoundingClientRect().top })`);
    await phone.eval(`document.querySelector("#menu-toggle").click()`);
    const opened = await phone.eval(`({ h: document.documentElement.scrollHeight, y: document.querySelector("h1").getBoundingClientRect().top, hidden: document.querySelector("#menu-panel").hidden, links: [...document.querySelectorAll("#menu-panel a")].map((a) => a.getAttribute("href")) })`);
    assert.equal(opened.h, before.h, page.path);
    assert.equal(opened.y, before.y, page.path);
    assert.equal(opened.hidden, false);
    const siblings = PAGES.filter((item) => item.lang === page.lang).map((item) => item.path);
    for (const href of siblings) assert.ok(opened.links.includes(href), `${page.path} -> ${href}`);
    await phone.eval(`document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }))`);
    assert.equal(await phone.eval(`document.querySelector("#menu-panel").hidden`), true);
    await phone.close();
  }
});

test("200 entries do not widen the wheel page", async () => {
  const opened = await session.open("/", { width: 375, height: 812, mobile: true, script: guardScript });
  const data = await opened.eval(`(() => {
    const lines = Array.from({ length: 200 }, (_, i) => "Name " + i + " extra words");
    const box = document.querySelector("#entries");
    box.value = lines.join("\\n");
    box.dispatchEvent(new Event("input", { bubbles: true }));
    return document.documentElement.scrollWidth;
  })()`);
  assert.ok(data <= 376, String(data));
  await opened.close();
});

test("reduced motion has no long animation", async () => {
  const opened = await session.open("/", { width: 1280, height: 800, reduced: true, script: guardScript });
  await opened.eval(`document.querySelector("#btn-spin").click()`);
  const durations = await opened.eval(`document.getAnimations().map((item) => item.effect?.getTiming?.().duration || 0)`);
  assert.ok(durations.every((duration) => duration <= 200), JSON.stringify(durations));
  await opened.close();
});

test.after(async () => { await session.close(); });
