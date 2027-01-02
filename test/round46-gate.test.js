import assert from "node:assert/strict";
import { test } from "node:test";
import { createSession, guardScript } from "./helpers/session.js";

const session = await createSession();

const PAGES = [
  { path: "/rock-paper-scissors/", primary: "#btn-rock" },
  { path: "/bracket-generator/", primary: "#btn-generate-bracket" },
  { path: "/online-decision-ball/", primary: "#btn-reveal" },
  { path: "/random-date-generator/", primary: "#btn-draw-dates" },
  { path: "/random-state-generator/", primary: "#btn-draw-states" },
  { path: "/random-pair-generator/", primary: "#btn-generate-pairs" },
  { path: "/draft-order-generator/", primary: "#btn-draw-order" },
  { path: "/random-seat-generator/", primary: "#btn-assign-seats" },
];

const INVALID = {
  "/bracket-generator/": `(() => { const box = document.querySelector("#entries"); box.value = ""; })()`,
  "/online-decision-ball/": `(() => { document.querySelector("#answer-mode").value = "custom"; document.querySelector("#answer-mode").dispatchEvent(new Event("change", { bubbles: true })); document.querySelector("#custom-answers").value = "Only one"; })()`,
  "/random-date-generator/": `(() => { document.querySelector("#end-date").value = "01/01/2028"; })()`,
  "/random-state-generator/": `(() => { document.querySelector("#state-count").value = ""; })()`,
  "/random-pair-generator/": `(() => { document.querySelector("#entries").value = "Solo"; })()`,
  "/draft-order-generator/": `(() => { document.querySelector("#entries").value = "Only"; })()`,
  "/random-seat-generator/": `(() => { document.querySelector("#entries").value = "Solo"; })()`,
  "/rock-paper-scissors/": null,
};

function snapshot() {
  return `(() => {
    const ids = ["entries", "question", "start-date", "end-date", "date-count", "state-count", "seat-count", "seat-disabled", "match-length", "seeding", "answer-mode", "odd-mode", "draft-rounds", "draft-style"];
    const fields = {};
    for (const id of ids) {
      const el = document.querySelector("#" + id);
      if (el) fields[id] = el.value;
    }
    return {
      fields,
      result: document.querySelector("#result-value")?.innerText || "",
      error: document.querySelector("#form-error")?.innerText || "",
      third: document.querySelector("#third-place")?.checked ?? null,
      dc: document.querySelector("#include-dc")?.checked ?? null,
    };
  })()`;
}

function viewportCheck() {
  return `(() => {
    const value = document.querySelector("#result-value");
    const panel = document.querySelector("#result-panel");
    const valueTop = value.getBoundingClientRect().top;
    const panelTop = panel.getBoundingClientRect().top;
    return { valueTop, panelTop, height: window.innerHeight };
  })()`;
}

test("primary actions keep the result inside the viewport", async () => {
  for (const page of PAGES) {
    for (const width of [375, 1280]) {
      const opened = await session.open(page.path, {
        width,
        height: width === 375 ? 812 : 800,
        mobile: width === 375,
        script: `${guardScript}; window.confirm = () => true; localStorage.clear();`,
      });
      await opened.eval(`document.querySelector(${JSON.stringify(page.primary)}).click()`);
      await new Promise((resolve) => setTimeout(resolve, 40));
      const box = await opened.eval(viewportCheck());
      const errors = await opened.eval(`window.__errors || []`);
      assert.deepEqual(errors, [], `${page.path} ${width} ${errors}`);
      if (width === 375) {
        assert.ok(box.valueTop >= -1 && box.valueTop < 812, `${page.path} 375 result-value ${box.valueTop}`);
        assert.ok(box.panelTop >= -1 && box.panelTop < 812, `${page.path} 375 result-panel ${box.panelTop}`);
      } else {
        assert.ok(box.valueTop >= -480, `${page.path} 1280 result-value ${box.valueTop}`);
        assert.ok(box.panelTop >= -480, `${page.path} 1280 result-panel ${box.panelTop}`);
        assert.ok(box.valueTop < box.height, `${page.path} 1280 result-value below ${box.valueTop}`);
      }
      await opened.close();
    }
  }
});

test("invalid input disables copy and download with no script errors", async () => {
  for (const page of PAGES) {
    if (!INVALID[page.path]) continue;
    const opened = await session.open(page.path, {
      width: 1280,
      height: 800,
      script: `${guardScript}; localStorage.clear();`,
    });
    await opened.eval(INVALID[page.path]);
    await opened.eval(`document.querySelector(${JSON.stringify(page.primary)}).click()`);
    await new Promise((resolve) => setTimeout(resolve, 40));
    const state = await opened.eval(`(() => ({
      error: document.querySelector("#form-error")?.innerText || "",
      result: document.querySelector("#result-value")?.innerText || "",
      copy: document.querySelector("#btn-copy-result")?.disabled,
      print: document.querySelector("#btn-print")?.disabled,
      pdf: document.querySelector("#btn-download-pdf")?.disabled ?? true,
      png: document.querySelector("#btn-download-png")?.disabled ?? true,
      errors: window.__errors || [],
    }))()`);
    assert.ok(state.error.trim(), `${page.path} missing error`);
    assert.equal(state.result.trim(), "", `${page.path} stale result`);
    assert.equal(state.copy, true, `${page.path} copy still enabled`);
    assert.equal(state.print, true, `${page.path} print still enabled`);
    if (page.path === "/bracket-generator/") {
      assert.equal(state.pdf, true);
      assert.equal(state.png, true);
      await opened.eval(`document.querySelector("#btn-copy-result").click(); document.querySelector("#btn-download-pdf").click(); document.querySelector("#btn-download-png").click();`);
    }
    const after = await opened.eval(`window.__errors || []`);
    assert.deepEqual(after, [], `${page.path} ${after}`);
    await opened.close();
  }
});

test("blank state count shows an inline error and does not draw", async () => {
  const opened = await session.open("/random-state-generator/", { width: 1280, height: 800, script: `${guardScript}; localStorage.clear();` });
  await opened.eval(`document.querySelector("#state-count").value = ""`);
  await opened.eval(`document.querySelector("#btn-draw-states").click()`);
  const error = await opened.eval(`document.querySelector("#form-error").innerText`);
  assert.match(error, /How many states/);
  assert.equal(await opened.eval(`document.querySelector("#result-value").innerText.trim()`), "");
  await opened.close();
});

test("Reset defaults restores the initial example and clears errors", async () => {
  for (const page of PAGES) {
    const opened = await session.open(page.path, { width: 1280, height: 900, script: `${guardScript}; localStorage.clear();` });
    const initial = await opened.eval(snapshot());
    if (INVALID[page.path]) {
      await opened.eval(INVALID[page.path]);
      await opened.eval(`document.querySelector(${JSON.stringify(page.primary)}).click()`);
    } else {
      await opened.eval(`document.querySelector("#btn-new-match").click()`);
    }
    await opened.eval(`document.querySelector("#btn-reset").click()`);
    await new Promise((resolve) => setTimeout(resolve, 40));
    const reset = await opened.eval(snapshot());
    assert.equal(reset.error.trim(), "", `${page.path} leftover error`);
    assert.deepEqual(reset.fields, initial.fields, `${page.path} fields`);
    assert.equal(reset.result, initial.result, `${page.path} result`);
    assert.equal(reset.third, initial.third, `${page.path} third`);
    assert.equal(reset.dc, initial.dc, `${page.path} dc`);
    await opened.close();
  }
});

test("Rock on the preloaded finished match starts a new round and fires play_round", async () => {
  const opened = await session.open("/rock-paper-scissors/", {
    width: 1280,
    height: 800,
    script: `${guardScript}; localStorage.clear();`,
  });
  const before = await opened.eval(`document.querySelector("#result-value").innerText`);
  assert.match(before, /Match over/);
  await opened.eval(`document.querySelector("#btn-rock").click()`);
  const after = await opened.eval(`({
    result: document.querySelector("#result-value").innerText,
    status: document.querySelector("#result-status").innerText,
    error: document.querySelector("#form-error").innerText,
    events: [...(window.dataLayer || [])].map((entry) => Array.from(entry)),
  })`);
  assert.equal(after.error.trim(), "");
  assert.equal(after.result.includes("Match over"), false);
  assert.match(after.status, /Player 1 [01], Computer [01], ties [01]/);
  assert.equal(after.events.some((entry) => entry[0] === "event" && entry[1] === "play_round" && entry[2]?.tool_page === "/rock-paper-scissors/" && entry[2]?.site_language === "en"), true, JSON.stringify(after.events));
  await opened.close();
});

test("live status stays visually hidden and homepage language links stay on one row", async () => {
  const opened = await session.open("/bracket-generator/", { width: 375, height: 812, mobile: true, script: guardScript });
  await opened.eval(`document.querySelector("#btn-clear").click()`);
  const live = await opened.eval(`(() => {
    const el = document.querySelector("#live");
    const style = getComputedStyle(el);
    const links = [...document.querySelectorAll(".lang-switch a")].map((a) => a.getBoundingClientRect());
    const tops = links.map((box) => Math.round(box.top));
    return {
      text: el.textContent,
      hidden: style.clip !== "auto" || style.width === "1px" || el.classList.contains("visually-hidden"),
      sameRow: Math.max(...tops) - Math.min(...tops) <= 2,
      checkbox: Math.round(document.querySelector("#third-place").getBoundingClientRect().width),
      label: Math.round(document.querySelector("#third-place").closest("label").getBoundingClientRect().height),
    };
  })()`);
  assert.equal(live.text, "Clear and start over");
  assert.equal(live.hidden, true);
  assert.equal(live.sameRow, true);
  assert.ok(live.checkbox <= 24, String(live.checkbox));
  assert.ok(live.label >= 44, String(live.label));
  await opened.close();
});

test.after(async () => { await session.close(); });
