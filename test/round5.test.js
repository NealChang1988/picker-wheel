import assert from "node:assert/strict";
import { test } from "node:test";
import { PAGES } from "../src/site.config.js";
import { createSession } from "./helpers/session.js";

const session = await createSession();
const INSTANT = {
  name: "#btn-pick",
  letter: "#btn-pick",
  rng: "#btn-pick",
  dice: "#btn-roll",
  list: "#btn-shuffle-again",
  team: "#btn-shuffle-again",
  coin: "#btn-flip",
  card: "#btn-draw",
};

function names(count) {
  return Array.from({ length: count }, (_, index) => `Student ${index + 1}`);
}

test("instant results stay under the main button at 375", async () => {
  const pages = PAGES.filter((page) => INSTANT[page.tool]);
  assert.ok(pages.length >= 21, String(pages.length));
  for (const page of pages) {
    const opened = await session.open(page.path, { width: 375, height: 812, mobile: true, reduced: true, script: "localStorage.clear();" });
    const button = INSTANT[page.tool];
    await opened.eval(`document.querySelector(${JSON.stringify(button)}).click()`);
    await new Promise((resolve) => setTimeout(resolve, 50));
    const box = await opened.eval(`(() => {
      const btn = document.querySelector(${JSON.stringify(button)}).getBoundingClientRect();
      const value = document.querySelector("#result-value").getBoundingClientRect();
      return { gap: value.top - btn.bottom, top: value.top, bottom: value.bottom, height: value.height, text: document.querySelector("#result-value").innerText };
    })()`);
    assert.ok(box.height > 0 && box.text.trim(), `${page.path} empty result`);
    assert.ok(box.gap <= 40 && box.gap >= -4, `${page.path} gap ${box.gap}`);
    assert.ok(box.top >= 0 && box.bottom <= 812, `${page.path} result ${box.top}-${box.bottom}`);
    await opened.close();
  }
  for (const path of ["/random-name-picker/", "/es/sortear-nombres/", "/fr/tirage-au-sort/", "/ja/chusen/"]) {
    const opened = await session.open(path, { width: 375, height: 812, mobile: true, reduced: true, script: "localStorage.clear();" });
    await opened.eval(`document.querySelector("#how-many").value = "3"; document.querySelector("#how-many").dispatchEvent(new Event("input", { bubbles: true })); document.querySelector("#reveal-mode").value = "one"; document.querySelector("#reveal-mode").dispatchEvent(new Event("change", { bubbles: true })); document.querySelector("#btn-pick").click()`);
    const first = await opened.eval(`document.querySelector("#result-value").textContent`);
    await opened.eval(`document.querySelector("#btn-reveal-next").click()`);
    await new Promise((resolve) => setTimeout(resolve, 40));
    const next = await opened.eval(`(() => {
      const value = document.querySelector("#result-value").getBoundingClientRect();
      return { text: document.querySelector("#result-value").textContent, top: value.top, bottom: value.bottom };
    })()`);
    assert.notEqual(next.text.trim(), first.trim(), path);
    assert.ok(next.top >= 0 && next.bottom <= 812, `${path} reveal ${next.top}-${next.bottom}`);
    await opened.close();
  }
});

function labelProbe() {
  const wheel = document.querySelector(".wheel-svg").getBoundingClientRect();
  const cx = wheel.left + wheel.width / 2;
  const cy = wheel.top + wheel.height / 2;
  const radius = wheel.width / 2;
  const labels = [...document.querySelectorAll(".slice-label")].map((node) => {
    const rect = node.getBoundingClientRect();
    const corners = [[rect.left, rect.top], [rect.right, rect.top], [rect.left, rect.bottom], [rect.right, rect.bottom]];
    const outside = corners.some(([x, y]) => Math.hypot(x - cx, y - cy) > radius + 2);
    return { text: node.textContent, left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom, outside, transform: node.getAttribute("transform") || "" };
  });
  let overlaps = 0;
  for (let i = 0; i < labels.length; i += 1) {
    for (let j = i + 1; j < labels.length; j += 1) {
      const a = labels[i];
      const b = labels[j];
      const width = Math.min(a.right, b.right) - Math.max(a.left, b.left);
      const height = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (width > 0.6 && height > 0.6) overlaps += 1;
    }
  }
  return {
    count: labels.length,
    overlaps,
    outside: labels.filter((label) => label.outside).map((label) => label.text),
    radial: labels.every((label) => label.transform.includes("rotate")),
  };
}

test("wheel labels stay radial, separate, and inside the disc", async () => {
  for (const width of [375, 1280]) {
    const food = await session.open("/es/ruleta-de-comida/", { width, height: width === 375 ? 812 : 800, mobile: width < 900, script: "localStorage.clear();" });
    const foodLabels = await food.eval(`(${labelProbe})()`);
    assert.equal(foodLabels.count, 12, `food ${width}`);
    assert.equal(foodLabels.overlaps, 0, `food overlaps ${width}`);
    assert.deepEqual(foodLabels.outside, [], `food clip ${width} ${foodLabels.outside}`);
    assert.equal(foodLabels.radial, true);
    await food.close();
    for (const count of [24, 30]) {
      const opened = await session.open("/", { width, height: width === 375 ? 812 : 800, mobile: width < 900, script: "localStorage.clear();" });
      await opened.eval(`(() => { const box = document.querySelector("#entries"); box.value = ${JSON.stringify(names(count).join("\n"))}; box.dispatchEvent(new Event("input", { bubbles: true })); })()`);
      const report = await opened.eval(`(${labelProbe})()`);
      assert.equal(report.count, count, `${count} ${width}`);
      assert.equal(report.overlaps, 0, `${count} overlaps ${width}`);
      assert.deepEqual(report.outside, [], `${count} clip ${width} ${report.outside}`);
      await opened.close();
    }
  }
  const many = await session.open("/", { width: 375, height: 812, mobile: true, reduced: true, script: "localStorage.clear();" });
  await many.eval(`(() => { const box = document.querySelector("#entries"); box.value = ${JSON.stringify(names(50).join("\n"))}; box.dispatchEvent(new Event("input", { bubbles: true })); })()`);
  const before = await many.eval(`(${labelProbe})()`);
  assert.ok(before.count >= 40, String(before.count));
  await many.eval(`document.querySelector("#btn-spin").click()`);
  const landed = await many.eval(`document.querySelector("#result-value").textContent`);
  assert.match(landed, /Student /);
  const crowded = await session.open("/", { width: 375, height: 812, mobile: true, script: "localStorage.clear();" });
  await crowded.eval(`(() => { const box = document.querySelector("#entries"); box.value = ${JSON.stringify(names(200).join("\n"))}; box.dispatchEvent(new Event("input", { bubbles: true })); })()`);
  const thin = await crowded.eval(`(${labelProbe})()`);
  assert.equal(thin.count, 0, "narrow slices keep their names off the wheel");
  assert.equal(thin.overlaps, 0);
  await many.close();
  await crowded.close();
});

test("a long line and 201 lines answer next to Spin", async () => {
  const long = await session.open("/", { width: 375, height: 812, mobile: true, reduced: true, script: "localStorage.clear();" });
  const line = `${"A".repeat(68)}\nSam`;
  await long.eval(`(() => { const box = document.querySelector("#entries"); box.value = ${JSON.stringify(line)}; box.dispatchEvent(new Event("input", { bubbles: true })); document.querySelector("#btn-spin").click(); })()`);
  await new Promise((resolve) => setTimeout(resolve, 80));
  const afterLong = await long.eval(`(() => {
    const spin = document.querySelector("#btn-spin").getBoundingClientRect();
    const note = document.querySelector("#spin-note").getBoundingClientRect();
    const value = document.querySelector("#result-value").getBoundingClientRect();
    return { note: document.querySelector("#spin-note").textContent, result: document.querySelector("#result-value").textContent, noteTop: note.top, noteBottom: note.bottom, gap: note.top - spin.bottom, resultTop: value.top, resultText: value.height };
  })()`);
  assert.match(afterLong.note, /60/);
  assert.ok(afterLong.result.trim(), "long line produced no result");
  assert.ok(afterLong.gap <= 40 && afterLong.noteTop >= 0 && afterLong.noteBottom <= 812, JSON.stringify(afterLong));
  await long.close();
  const over = await session.open("/", { width: 375, height: 812, mobile: true, reduced: true, script: "localStorage.clear();" });
  await over.eval(`(() => { const box = document.querySelector("#entries"); box.value = Array.from({length: 201}, (_, i) => "N" + i).join("\\n"); box.dispatchEvent(new Event("input", { bubbles: true })); document.querySelector("#btn-spin").click(); })()`);
  const limited = await over.eval(`(() => {
    const spin = document.querySelector("#btn-spin").getBoundingClientRect();
    const note = document.querySelector("#spin-note").getBoundingClientRect();
    return { text: document.querySelector("#spin-note").textContent, top: note.top, bottom: note.bottom, gap: note.top - spin.bottom };
  })()`);
  assert.match(limited.text, /200/);
  assert.ok(limited.gap <= 80 && limited.top >= 0 && limited.bottom <= 812, JSON.stringify(limited));
  await over.close();
});

test("fullscreen is light, large, and hides the share group", async () => {
  const opened = await session.open("/", { width: 1280, height: 800, script: "localStorage.clear();" });
  await opened.eval(`document.querySelector("#btn-fullscreen").click()`);
  await new Promise((resolve) => setTimeout(resolve, 80));
  const view = await opened.eval(`(() => {
    const stage = document.querySelector(".wheel-col");
    const style = getComputedStyle(stage);
    const wheel = document.querySelector(".wheel-wrap").getBoundingClientRect();
    const result = getComputedStyle(document.querySelector("#result-value"));
    const share = getComputedStyle(document.querySelector("[data-group=share]"));
    return {
      full: document.fullscreenElement === stage || stage.classList.contains("is-fullscreen"),
      bg: style.backgroundColor,
      color: result.color,
      wheel: wheel.width,
      share: share.display,
      spin: document.querySelector("#btn-spin").getBoundingClientRect().height,
      exit: getComputedStyle(document.querySelector("#btn-exit-fullscreen")).display,
    };
  })()`);
  assert.equal(view.full, true);
  assert.ok(view.wheel >= 450, String(view.wheel));
  assert.equal(view.share, "none");
  assert.ok(view.spin >= 44);
  assert.notEqual(view.exit, "none");
  assert.ok(!/0,\s*0,\s*0/.test(view.bg), view.bg);
  assert.ok(/28,\s*36,\s*48|1c2430/i.test(view.color) || view.color.includes("28"), view.color);
  await opened.close();
  const fallback = await session.open("/", { width: 1280, height: 800, script: "localStorage.clear();" });
  await fallback.eval(`(() => { const stage = document.querySelector(".wheel-col"); stage.requestFullscreen = () => Promise.reject(new Error("unavailable")); })()`);
  await fallback.eval(`document.querySelector("#btn-fullscreen").click()`);
  const overlay = await fallback.eval(`(() => {
    const stage = document.querySelector(".wheel-col");
    const style = getComputedStyle(stage);
    const wheel = document.querySelector(".wheel-wrap").getBoundingClientRect();
    return { on: stage.classList.contains("is-fullscreen"), position: style.position, width: stage.getBoundingClientRect().width, height: stage.getBoundingClientRect().height, wheel: wheel.width };
  })()`);
  assert.equal(overlay.on, true);
  assert.equal(overlay.position, "fixed");
  assert.ok(overlay.width >= 1200, String(overlay.width));
  assert.ok(overlay.height >= 700, String(overlay.height));
  assert.ok(overlay.wheel >= 450, String(overlay.wheel));
  await fallback.eval(`document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }))`);
  assert.equal(await fallback.eval(`document.querySelector(".wheel-col").classList.contains("is-fullscreen")`), false);
  await fallback.close();
});

test("team pages rebuild from the pasted list", async () => {
  for (const path of ["/random-team-generator/", "/es/formar-grupos-aleatorios/", "/ja/team-wake/"]) {
    const opened = await session.open(path, { width: 1280, height: 800, script: "localStorage.clear();" });
    const before = await opened.eval(`document.querySelector("#result-value").innerText`);
    await opened.eval(`(() => { const box = document.querySelector("#entries"); box.value = "Nia\\nOmar\\nPriya\\nJules\\nKei\\nNoa"; box.dispatchEvent(new Event("input", { bubbles: true })); })()`);
    await new Promise((resolve) => setTimeout(resolve, 300));
    const after = await opened.eval(`document.querySelector("#result-value").innerText`);
    assert.match(after, /Nia/);
    assert.match(after, /Noa/);
    assert.equal(after.includes("Ava"), false, path);
    assert.equal(after.includes("Ian"), false, path);
    assert.notEqual(after, before, path);
    await opened.eval(`document.querySelector("#btn-shuffle-again").click()`);
    const shuffled = await opened.eval(`document.querySelector("#result-value").innerText`);
    assert.match(shuffled, /Nia/);
    assert.equal(shuffled.includes("Ava"), false);
    await opened.close();
  }
});

test.after(async () => { await session.close(); });
