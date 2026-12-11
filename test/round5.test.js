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

const CLASS_NAMES = ["Liam", "Emma", "Olivia", "Noah", "Ava", "Mia", "Lucas", "Sofia", "Ethan", "Amelia", "James", "Charlotte", "Benjamin", "Evelyn", "Henry", "Harper", "Jack", "Ella", "Leo", "Scarlett", "Owen", "Grace", "Wyatt", "Chloe", "Isaac", "Nora", "Caleb", "Hannah", "Ryan", "Zoe"];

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
      const button = document.querySelector("#btn-reveal-next").getBoundingClientRect();
      return { text: document.querySelector("#result-value").textContent, top: value.top, bottom: value.bottom, buttonTop: button.top, buttonBottom: button.bottom };
    })()`);
    assert.notEqual(next.text.trim(), first.trim(), path);
    assert.ok(next.top >= 0 && next.bottom <= 812, `${path} reveal ${next.top}-${next.bottom}`);
    assert.ok(next.buttonTop >= 0 && next.buttonBottom <= 812, `${path} reveal button ${next.buttonTop}-${next.buttonBottom}`);
    await opened.close();
  }
});

function labelProbe() {
  const wheel = document.querySelector(".wheel-svg").getBoundingClientRect();
  const cx = wheel.left + wheel.width / 2;
  const cy = wheel.top + wheel.height / 2;
  const rim = (wheel.width / 2) * 0.96;
  function cornersOf(node) {
    const box = node.getBBox();
    const matrix = node.getScreenCTM();
    return [[box.x, box.y], [box.x + box.width, box.y], [box.x, box.y + box.height], [box.x + box.width, box.y + box.height]].map(([x, y]) => {
      const point = new DOMPoint(x, y).matrixTransform(matrix);
      return [point.x, point.y];
    });
  }
  function overlaps(a, b) {
    const axes = [];
    for (const poly of [a, b]) {
      for (let i = 0; i < poly.length; i += 1) {
        const next = poly[(i + 1) % poly.length];
        axes.push([-(next[1] - poly[i][1]), next[0] - poly[i][0]]);
      }
    }
    return axes.every(([ax, ay]) => {
      const len = Math.hypot(ax, ay) || 1;
      const nx = ax / len;
      const ny = ay / len;
      let aMin = Infinity;
      let aMax = -Infinity;
      let bMin = Infinity;
      let bMax = -Infinity;
      for (const [x, y] of a) {
        const p = x * nx + y * ny;
        aMin = Math.min(aMin, p);
        aMax = Math.max(aMax, p);
      }
      for (const [x, y] of b) {
        const p = x * nx + y * ny;
        bMin = Math.min(bMin, p);
        bMax = Math.max(bMax, p);
      }
      return aMax >= bMin - 0.4 && bMax >= aMin - 0.4;
    });
  }
  const labels = [...document.querySelectorAll(".slice-label")].map((node) => {
    const corners = cornersOf(node);
    return {
      text: node.textContent,
      corners,
      outside: corners.some(([x, y]) => Math.hypot(x - cx, y - cy) > rim + 1.5),
      font: parseFloat(node.getAttribute("font-size")) * (wheel.width / 200),
      transform: node.getAttribute("transform") || "",
    };
  });
  let hits = 0;
  for (let i = 0; i < labels.length; i += 1) {
    for (let j = i + 1; j < labels.length; j += 1) {
      if (overlaps(labels[i].corners, labels[j].corners)) hits += 1;
    }
  }
  return {
    count: labels.length,
    overlaps: hits,
    outside: labels.filter((label) => label.outside).map((label) => label.text),
    radial: labels.every((label) => label.transform.includes("rotate")),
    minFont: labels.reduce((min, label) => Math.min(min, label.font), 99),
    texts: labels.map((label) => label.text),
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
    assert.ok(foodLabels.texts.includes("Paella"), foodLabels.texts.join(","));
    assert.ok(foodLabels.texts.every((label) => !label.endsWith("…") || [...label].length >= 8), foodLabels.texts.join(","));
    assert.ok(foodLabels.minFont >= 7, `food font ${foodLabels.minFont}`);
    await food.close();
    for (const count of [24, 30]) {
      const opened = await session.open("/", { width, height: width === 375 ? 812 : 800, mobile: width < 900, script: "localStorage.clear();" });
      await opened.eval(`(() => { const box = document.querySelector("#entries"); box.value = ${JSON.stringify(CLASS_NAMES.slice(0, count).join("\n"))}; box.dispatchEvent(new Event("input", { bubbles: true })); })()`);
      const report = await opened.eval(`(${labelProbe})()`);
      assert.equal(report.count, count, `${count} ${width}`);
      assert.equal(report.overlaps, 0, `${count} overlaps ${width}`);
      assert.deepEqual(report.outside, [], `${count} clip ${width} ${report.outside}`);
      assert.ok(report.texts.includes("Liam") && report.texts.includes("Emma") && report.texts.includes("Olivia"), `${count} ${width} ${report.texts.join(",")}`);
      assert.ok(report.texts.every((label) => CLASS_NAMES.includes(label) || [...label].length >= 6), `${count} ${width} short ${report.texts.join(",")}`);
      assert.ok(!report.texts.some((label) => /^.{1,2}…$/.test(label)), `${count} ${width} ${report.texts.join(",")}`);
      assert.ok(report.minFont >= 7, `${count} ${width} font ${report.minFont}`);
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
  assert.ok([...afterLong.result].length <= 60, afterLong.result);
  const stored = await long.eval(`document.querySelector("#entries").value.split("\\n")[0]`);
  assert.equal([...stored].length, 60, stored);
  assert.ok(stored.endsWith("…"));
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
  const opened = await session.open("/", { width: 1280, height: 800, reduced: true, script: "localStorage.clear();" });
  await opened.eval(`document.querySelector("#btn-spin").click()`);
  await new Promise((resolve) => setTimeout(resolve, 40));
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
  const fitted = await opened.eval(`(() => {
    const boxes = {
      exit: document.querySelector("#btn-exit-fullscreen").getBoundingClientRect(),
      pointer: document.querySelector(".pointer").getBoundingClientRect(),
      wheel: document.querySelector(".wheel-wrap").getBoundingClientRect(),
      spin: document.querySelector("#btn-spin").getBoundingClientRect(),
      result: document.querySelector("#result-value").getBoundingClientRect(),
    };
    return Object.fromEntries(Object.entries(boxes).map(([key, rect]) => [key, { top: rect.top, bottom: rect.bottom, height: rect.height }]));
  })()`);
  for (const [key, rect] of Object.entries(fitted)) {
    assert.ok(rect.height > 0 && rect.top >= 0 && rect.bottom <= 800, `${key} ${rect.top}-${rect.bottom}`);
  }
  assert.equal(view.share, "none");
  assert.ok(view.spin >= 44);
  assert.notEqual(view.exit, "none");
  assert.ok(!/0,\s*0,\s*0/.test(view.bg), view.bg);
  assert.ok(/28,\s*36,\s*48|1c2430/i.test(view.color) || view.color.includes("28"), view.color);
  await opened.close();
  const fallback = await session.open("/", { width: 1280, height: 800, reduced: true, script: "localStorage.clear();" });
  await fallback.eval(`document.querySelector("#btn-spin").click()`);
  await fallback.eval(`(() => { const stage = document.querySelector(".wheel-col"); stage.requestFullscreen = () => Promise.reject(new Error("unavailable")); })()`);
  await fallback.eval(`document.querySelector("#btn-fullscreen").click()`);
  await new Promise((resolve) => setTimeout(resolve, 80));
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
  const fittedFallback = await fallback.eval(`(() => {
    const boxes = {
      exit: document.querySelector("#btn-exit-fullscreen").getBoundingClientRect(),
      pointer: document.querySelector(".pointer").getBoundingClientRect(),
      wheel: document.querySelector(".wheel-wrap").getBoundingClientRect(),
      spin: document.querySelector("#btn-spin").getBoundingClientRect(),
      result: document.querySelector("#result-value").getBoundingClientRect(),
    };
    return Object.fromEntries(Object.entries(boxes).map(([key, rect]) => [key, { top: rect.top, bottom: rect.bottom, height: rect.height }]));
  })()`);
  for (const [key, rect] of Object.entries(fittedFallback)) {
    assert.ok(rect.height > 0 && rect.top >= 0 && rect.bottom <= 800, `fallback ${key} ${rect.top}-${rect.bottom}`);
  }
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
