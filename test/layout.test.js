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
    wheelW: wheel ? Math.round(wheel.getBoundingClientRect().width) : null,
    wheelBottom: wheel ? Math.round(wheel.getBoundingClientRect().bottom + scrollY) : null,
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
            const box = el.matches("input[type=checkbox]") ? (el.closest("label") || el) : el;
            const short = el !== document.body && box.getBoundingClientRect().height < 44;
            return font < 16 || short;
          }).slice(0, 6).map((el) => el.tagName + "#" + el.id + "." + el.className + ":" + getComputedStyle(el).fontSize + "/" + Math.round(el.getBoundingClientRect().height));
        })()`);
        assert.deepEqual(small, [], `${route} ${width} ${small}`);
        if (["wheel", "yesno", "numwheel", "food", "td"].includes(page.tool)) {
          assert.ok(data.spin <= 812, `${route} spin ${data.spin}`);
          assert.ok(data.wheelW >= 200, `${route} ${width} wheel ${data.wheelW}`);
          if (width === 375) assert.ok(data.wheelW >= 220, `${route} wheel ${data.wheelW}`);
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
        if (["wheel", "yesno", "numwheel", "food", "td"].includes(page.tool)) {
          assert.ok(data.spin <= 800, `${route} desktop spin ${data.spin}`);
          assert.ok(data.wheelBottom <= 800, `${route} desktop wheel ${data.wheelBottom}`);
        }
        if (page.tool === "wheel" || page.tool === "food") {
          const side = await opened.eval(`(() => {
            const wheel = document.querySelector(".wheel-col").getBoundingClientRect();
            const box = document.querySelector(".entries-col").getBoundingClientRect();
            return wheel.right <= box.left + 2 && wheel.top < box.bottom && box.top < wheel.bottom;
          })()`);
          assert.equal(side, true, route);
        }
        if (page.tool === "wheel") {
          const home = await opened.eval(`(() => {
            const spin = document.querySelector("#btn-spin").getBoundingClientRect();
            const more = document.querySelector(".more-tools").getBoundingClientRect();
            const featured = document.querySelector(".featured").getBoundingClientRect();
            const wheel = document.querySelector("[data-wheel]").getBoundingClientRect();
            return { spin: Math.round(spin.bottom), more: Math.round(more.top), featured: Math.round(featured.bottom), wheel: Math.round(wheel.top) };
          })()`);
          assert.ok(home.spin <= 800, `${route} desktop spin ${home.spin}`);
          assert.ok(home.more > home.spin, `${route} more tools ${home.more} vs spin ${home.spin}`);
          assert.ok(home.featured <= home.wheel + 1, `${route} featured ${home.featured} wheel ${home.wheel}`);
        }
      }
      await opened.close();
    }
  }
});

function headerAlignProbe() {
  const header = document.querySelector(".site-header");
  const nodes = [...header.querySelectorAll(".brand, .nav-group-btn, .nav-direct, .lang-switch a")].filter((el) => {
    const style = getComputedStyle(el);
    return style.display !== "none" && style.visibility !== "hidden" && el.getBoundingClientRect().height > 0;
  });
  const items = nodes.map((el) => {
    const range = document.createRange();
    range.selectNodeContents(el);
    const text = range.getBoundingClientRect();
    const box = el.getBoundingClientRect();
    const style = getComputedStyle(el);
    return {
      label: (el.textContent || "").trim().replace(/\s+/g, " "),
      mid: (text.top + text.bottom) / 2,
      top: box.top,
      whiteSpace: style.whiteSpace,
      wrap: text.height > parseFloat(style.lineHeight) + 2,
    };
  });
  const mids = items.map((item) => item.mid);
  const tops = items.map((item) => item.top);
  return {
    headerH: header.getBoundingClientRect().height,
    scroll: document.documentElement.scrollWidth,
    view: document.documentElement.clientWidth,
    headerScroll: header.scrollWidth,
    headerClient: header.clientWidth,
    midDelta: mids.length ? Math.max(...mids) - Math.min(...mids) : 0,
    topDelta: tops.length ? Math.max(...tops) - Math.min(...tops) : 0,
    wrapped: items.filter((item) => item.wrap || item.whiteSpace !== "nowrap").map((item) => item.label),
    items,
  };
}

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

test("header labels stay on one line and share a vertical center", async () => {
  const pages = [
    ...PAGES.filter((page) => page.tool === "wheel" || page.lang === "fr"),
    { path: "/about" },
    { path: "/privacy" },
  ];
  for (const width of [1280, 1366, 1440]) {
    for (const page of pages) {
      const opened = await session.open(page.path, { width, height: 800, script: guardScript });
      const data = await opened.eval(`(${headerAlignProbe})()`);
      assert.ok(data.headerH < 80, `${page.path} ${width} header ${data.headerH}`);
      assert.ok(data.scroll <= width + 1, `${page.path} ${width} scroll ${data.scroll}`);
      assert.ok(data.headerScroll <= data.headerClient + 1, `${page.path} ${width} header overflow ${data.headerScroll}`);
      assert.ok(data.midDelta <= 3, `${page.path} ${width} midDelta ${data.midDelta} ${JSON.stringify(data.items)}`);
      assert.ok(data.topDelta <= 3, `${page.path} ${width} topDelta ${data.topDelta}`);
      assert.deepEqual(data.wrapped, [], `${page.path} ${width} wrapped ${data.wrapped}`);
      await opened.close();
    }
  }
  for (const page of pages) {
    const opened = await session.open(page.path, { width: 375, height: 812, mobile: true, script: guardScript });
    const data = await opened.eval(`(${headerAlignProbe})()`);
    assert.ok(data.scroll <= 376, `${page.path} 375 scroll ${data.scroll}`);
    const visible = await opened.eval(`(() => {
      const brand = document.querySelector(".brand").getBoundingClientRect();
      const toggle = document.querySelector(".menu-toggle").getBoundingClientRect();
      const langs = [...document.querySelectorAll(".lang-switch a")].map((el) => el.getBoundingClientRect());
      return {
        brandTop: brand.top,
        toggleTop: toggle.top,
        langTop: langs[0]?.top || 0,
        overflow: document.documentElement.scrollWidth,
        toggleWrap: getComputedStyle(document.querySelector(".menu-toggle")).whiteSpace,
      };
    })()`);
    assert.ok(Math.abs(visible.brandTop - visible.toggleTop) <= 3, `${page.path} 375 brand/menu`);
    assert.ok(visible.langTop > visible.brandTop, `${page.path} 375 language row`);
    await opened.close();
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

test("the result sits under the spin button on wheel pages", async () => {
  const pages = ["/", "/yes-or-no-wheel/", "/number-wheel/", "/food-wheel/", "/truth-or-dare-wheel/"];
  for (const width of [375, 1280]) {
    for (const route of pages) {
      const opened = await session.open(route, { width, height: width === 1280 ? 800 : 812, mobile: width < 900, reduced: true, script: "localStorage.clear();" });
      await opened.eval(`document.querySelector("#btn-spin").click()`);
      const landed = await opened.eval(`new Promise((resolve) => {
        const started = performance.now();
        const timer = setInterval(() => {
          const state = document.querySelector("[data-wheel]").dataset.state;
          const text = document.querySelector("#result-value").textContent.trim();
          if (state === "idle" && text && performance.now() - started > 40) { clearInterval(timer); resolve(text); }
          if (performance.now() - started > 4000) { clearInterval(timer); resolve(""); }
        }, 20);
      })`);
      assert.ok(landed, `${route} ${width} result`);
      const gap = await opened.eval(`(() => {
        const spin = document.querySelector("#btn-spin").getBoundingClientRect();
        const value = document.querySelector("#result-value").getBoundingClientRect();
        const wheel = document.querySelector("[data-wheel]").getBoundingClientRect();
        return { gap: value.top - spin.bottom, wheel: wheel.width, wheelBottom: wheel.bottom + scrollY, spin: spin.bottom + scrollY, result: value.bottom + scrollY };
      })()`);
      assert.ok(gap.gap <= 40 && gap.gap > -8, `${route} ${width} gap ${gap.gap}`);
      if (width === 375) {
        assert.ok(gap.wheel >= 220, `${route} wheel ${gap.wheel}`);
        assert.ok(gap.spin <= 812, `${route} spin ${gap.spin}`);
        assert.ok(gap.result <= 812, `${route} result ${gap.result}`);
      }
      if (width === 1280) {
        assert.ok(gap.spin <= 800, `${route} spin ${gap.spin}`);
        assert.ok(gap.wheelBottom <= 800, `${route} wheel ${gap.wheelBottom}`);
      }
      await opened.close();
    }
    const letters = await session.open("/random-letter-generator/", { width, height: width === 1280 ? 800 : 812, mobile: width < 900, reduced: true, script: "localStorage.clear();" });
    await letters.eval(`document.querySelector("#show-as").value = "wheel"; document.querySelector("#show-as").dispatchEvent(new Event("change", { bubbles: true })); document.querySelector("#btn-spin").click();`);
    const letterLanded = await letters.eval(`new Promise((resolve) => {
      const started = performance.now();
      const timer = setInterval(() => {
        const state = document.querySelector("[data-wheel]").dataset.state;
        const text = document.querySelector("#result-value").textContent.trim();
        if (state === "idle" && text && performance.now() - started > 40) { clearInterval(timer); resolve(text); }
        if (performance.now() - started > 4000) { clearInterval(timer); resolve(""); }
      }, 20);
    })`);
    assert.ok(letterLanded, `letter wheel ${width}`);
    const letterGap = await letters.eval(`(() => {
      const spin = document.querySelector("#btn-spin").getBoundingClientRect();
      const value = document.querySelector("#result-value").getBoundingClientRect();
      return value.top - spin.bottom;
    })()`);
    assert.ok(letterGap <= 40 && letterGap > -8, `letter wheel ${width} gap ${letterGap}`);
    assert.equal(await letters.eval(`document.querySelector("#letter-count").disabled`), true);
    assert.equal(await letters.eval(`document.querySelector("#letter-count").value`), "1");
    await letters.close();
  }
});

test("reduced motion has no long animation", async () => {
  const opened = await session.open("/", { width: 1280, height: 800, reduced: true, script: guardScript });
  await opened.eval(`document.querySelector("#btn-spin").click()`);
  const durations = await opened.eval(`document.getAnimations().map((item) => item.effect?.getTiming?.().duration || 0)`);
  assert.ok(durations.every((duration) => duration <= 200), JSON.stringify(durations));
  await opened.close();
});

test.after(async () => { await session.close(); });
