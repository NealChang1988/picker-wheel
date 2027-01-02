import assert from "node:assert/strict";
import { test } from "node:test";
import { buildBracket, bracketLines } from "../src/core/bracket.js";
import { bracketPng, pngLooksValid } from "../src/core/bracket-png.js";
import { buildPdf, pdfLooksValid } from "../src/core/pdf.js";
import { candidateDates, DEFAULT_END, DEFAULT_START } from "../src/core/dates.js";
import { createSession, guardScript } from "./helpers/session.js";

const TEAMS_64 = Array.from({ length: 64 }, (_, index) => `Team${index + 1}`);

test("64-team bracket PNG and PDF include every round without truncation", () => {
  const bracket = buildBracket(TEAMS_64, { seeding: "manual", thirdPlace: true });
  assert.equal(bracket.rounds.length, 6);
  assert.equal(bracket.rounds.reduce((sum, round) => sum + round.length, 0), 63);
  const lines = bracketLines(bracket);
  const png = bracketPng(bracket);
  assert.equal(pngLooksValid(png), true);
  assert.equal(png.readUInt32BE(16), 1200);
  assert.ok(png.readUInt32BE(20) > 630, `png height ${png.readUInt32BE(20)}`);
  const pdf = buildPdf(lines, "Bracket Generator");
  assert.equal(pdfLooksValid(pdf), true);
  assert.match(pdf, /\/Count [2-9]/);
  assert.match(pdf, /\/Kids \[[^\]]+\]/);
  for (const round of ["Round 1", "Round 2", "Round 3", "Round 4", "Round 5", "Round 6"]) {
    assert.equal(pdf.includes(round), true, round);
  }
  assert.equal(pdf.includes("Final") || pdf.includes("Round 6"), true);
  assert.equal(pdf.includes("Champion") || pdf.includes("TBD"), true);
  assert.equal(pdf.includes("Third-place"), true);
  assert.equal(lines.some((line) => line.includes("Round 6")), true);
  assert.equal(pdf.includes(lines[lines.length - 1].trim()) || pdf.includes("Champion") || pdf.includes("Round 6"), true);
});

test("zero selected weekdays is an invalid date draw", () => {
  const pool = candidateDates({ start: DEFAULT_START, end: DEFAULT_END, weekdays: [] });
  assert.equal(Boolean(pool.error), true);
  assert.match(pool.error, /weekday/i);
});

const session = await createSession();

test("unchecking every weekday blocks the date draw", async () => {
  const opened = await session.open("/random-date-generator/", {
    width: 1280,
    height: 800,
    script: `${guardScript}; localStorage.clear();`,
  });
  await opened.eval(`document.querySelectorAll(".weekday").forEach((box) => { box.checked = false; })`);
  await opened.eval(`document.querySelector("#btn-draw-dates").click()`);
  const state = await opened.eval(`({
    error: document.querySelector("#form-error")?.innerText || "",
    result: document.querySelector("#result-value")?.innerText || "",
    status: document.querySelector("#result-status")?.innerText || "",
    copy: document.querySelector("#btn-copy-result")?.disabled,
    print: document.querySelector("#btn-print")?.disabled,
    errors: window.__errors || [],
  })`);
  assert.match(state.error, /Select at least one weekday/);
  assert.equal(state.result.trim(), "");
  assert.equal(/\d{2}\/\d{2}\/\d{4}/.test(state.result), false);
  assert.equal(state.copy, true);
  assert.equal(state.print, true);
  assert.deepEqual(state.errors, []);
  await opened.close();
});

test("64-team browser PNG and PDF downloads are complete", async () => {
  const opened = await session.open("/bracket-generator/", {
    width: 1280,
    height: 900,
    script: `${guardScript}; localStorage.clear();`,
  });
  await opened.eval(`(() => {
    document.querySelector("#entries").value = Array.from({ length: 64 }, (_, i) => "Team" + (i + 1)).join(String.fromCharCode(10));
    document.querySelector("#seeding").value = "manual";
    document.querySelector("#third-place").checked = true;
    document.querySelector("#btn-generate-bracket").click();
    window.__blobs = [];
    const orig = URL.createObjectURL.bind(URL);
    URL.createObjectURL = (blob) => { window.__blobs.push(blob); return orig(blob); };
  })()`);
  await opened.eval(`document.querySelector("#btn-download-png").click()`);
  await new Promise((resolve) => setTimeout(resolve, 80));
  await opened.eval(`document.querySelector("#btn-download-pdf").click()`);
  await new Promise((resolve) => setTimeout(resolve, 40));
  const files = await opened.eval(`(async () => {
    const png = window.__blobs.find((blob) => blob.type === "image/png");
    const pdf = window.__blobs.find((blob) => blob.type === "application/pdf");
    const pngBuf = new Uint8Array(await png.arrayBuffer());
    const pdfText = await pdf.text();
    const height = (pngBuf[20] << 24) | (pngBuf[21] << 16) | (pngBuf[22] << 8) | pngBuf[23];
    return { height, pdfText, pages: (pdfText.match(/\\/Type \\/Page[^s]/g) || []).length };
  })()`);
  assert.ok(files.height > 630, `browser png height ${files.height}`);
  assert.ok(files.pages >= 2, `pdf pages ${files.pages}`);
  for (const round of ["Round 1", "Round 2", "Round 3", "Round 4", "Round 5", "Round 6"]) {
    assert.equal(files.pdfText.includes(round), true, round);
  }
  assert.equal(files.pdfText.includes("Third-place"), true);
  await opened.close();
});

const RESTORE = [
  {
    path: "/bracket-generator/",
    change: `(() => {
      document.querySelector("#entries").value = ["Ivy", "Jules", "Kai", "Lux"].join(String.fromCharCode(10));
      document.querySelector("#seeding").value = "manual";
      document.querySelector("#third-place").checked = true;
      document.querySelector("#btn-generate-bracket").click();
    })()`,
    read: `({
      text: document.querySelector("#entries").value,
      seeding: document.querySelector("#seeding").value,
      third: document.querySelector("#third-place").checked,
      result: document.querySelector("#result-value").innerText,
      store: localStorage.getItem("pw1:/bracket-generator/") || "",
    })`,
    expect: (state) => {
      assert.match(state.text, /Ivy/);
      assert.equal(state.seeding, "manual");
      assert.equal(state.third, true);
      assert.match(state.result, /4-slot|Ivy|Jules/);
      assert.ok(state.store.includes("Ivy"));
    },
    defaults: (state) => {
      assert.match(state.text, /Alex/);
      assert.equal(state.third, false);
    },
  },
  {
    path: "/random-date-generator/",
    change: `(() => {
      document.querySelector("#start-date").value = "03/01/2028";
      document.querySelector("#end-date").value = "03/10/2028";
      document.querySelector("#date-count").value = "2";
      document.querySelector("#btn-draw-dates").click();
    })()`,
    read: `({
      start: document.querySelector("#start-date").value,
      end: document.querySelector("#end-date").value,
      count: document.querySelector("#date-count").value,
      result: document.querySelector("#result-value").innerText,
      store: localStorage.getItem("pw1:/random-date-generator/") || "",
    })`,
    expect: (state) => {
      assert.equal(state.start, "03/01/2028");
      assert.equal(state.end, "03/10/2028");
      assert.equal(state.count, "2");
      assert.ok(state.store.includes("03/01/2028"));
    },
    defaults: (state) => {
      assert.equal(state.start, "02/01/2028");
      assert.equal(state.count, "3");
    },
  },
  {
    path: "/draft-order-generator/",
    change: `(() => {
      document.querySelector("#entries").value = ["Ivy", "Jules", "Kai"].join(String.fromCharCode(10));
      document.querySelector("#draft-rounds").value = "2";
      document.querySelector("#draft-style").value = "linear";
      window.confirm = () => true;
      document.querySelector("#btn-draw-order").click();
    })()`,
    read: `({
      text: document.querySelector("#entries").value,
      rounds: document.querySelector("#draft-rounds").value,
      style: document.querySelector("#draft-style").value,
      result: document.querySelector("#result-value").innerText,
      store: localStorage.getItem("pw1:/draft-order-generator/") || "",
    })`,
    expect: (state) => {
      assert.match(state.text, /Ivy/);
      assert.equal(state.rounds, "2");
      assert.equal(state.style, "linear");
      assert.ok(state.store.includes("Ivy"));
    },
    defaults: (state) => {
      assert.match(state.text, /^A/);
      assert.equal(state.rounds, "3");
      assert.equal(state.style, "snake");
    },
  },
  {
    path: "/random-pair-generator/",
    change: `(() => {
      document.querySelector("#entries").value = ["Ivy", "Jules", "Kai", "Lux"].join(String.fromCharCode(10));
      document.querySelector("#odd-mode").value = "solo";
      document.querySelector("#btn-generate-pairs").click();
    })()`,
    read: `({
      text: document.querySelector("#entries").value,
      odd: document.querySelector("#odd-mode").value,
      result: document.querySelector("#result-value").innerText,
      store: localStorage.getItem("pw1:/random-pair-generator/") || "",
    })`,
    expect: (state) => {
      assert.match(state.text, /Ivy/);
      assert.equal(state.odd, "solo");
      assert.ok(state.store.includes("Ivy"));
    },
    defaults: (state) => {
      assert.match(state.text, /Ana/);
      assert.equal(state.odd, "trio");
    },
  },
  {
    path: "/random-seat-generator/",
    change: `(() => {
      document.querySelector("#entries").value = ["Ivy", "Jules", "Kai"].join(String.fromCharCode(10));
      document.querySelector("#seat-count").value = "4";
      document.querySelector("#seat-disabled").value = "";
      document.querySelector("#btn-assign-seats").click();
    })()`,
    read: `({
      text: document.querySelector("#entries").value,
      seats: document.querySelector("#seat-count").value,
      result: document.querySelector("#result-value").innerText,
      store: localStorage.getItem("pw1:/random-seat-generator/") || "",
    })`,
    expect: (state) => {
      assert.match(state.text, /Ivy/);
      assert.equal(state.seats, "4");
      assert.ok(state.store.includes("Ivy"));
    },
    defaults: (state) => {
      assert.match(state.text, /Ava/);
      assert.equal(state.seats, "9");
    },
  },
  {
    path: "/random-state-generator/",
    change: `(() => {
      document.querySelector("#include-dc").checked = true;
      document.querySelector("#state-count").value = "2";
      document.querySelector("#btn-draw-states").click();
    })()`,
    read: `({
      dc: document.querySelector("#include-dc").checked,
      count: document.querySelector("#state-count").value,
      result: document.querySelector("#result-value").innerText,
      store: localStorage.getItem("pw1:/random-state-generator/") || "",
    })`,
    expect: (state) => {
      assert.equal(state.dc, true);
      assert.equal(state.count, "2");
      assert.ok(state.store.includes("includeDc") || state.store.includes("true"));
    },
    defaults: (state) => {
      assert.equal(state.dc, false);
      assert.equal(state.count, "1");
    },
  },
];

test("saved settings restore after reload and Reset defaults returns the example", async () => {
  for (const page of RESTORE) {
    const first = await session.open(page.path, { width: 1280, height: 900, script: `${guardScript}; localStorage.clear();` });
    await first.eval(page.change);
    await new Promise((resolve) => setTimeout(resolve, 40));
    const saved = await first.eval(page.read);
    page.expect(saved);
    await first.close();
    const second = await session.open(page.path, { width: 1280, height: 900, script: guardScript });
    const restored = await second.eval(page.read);
    page.expect(restored);
    await second.eval(`document.querySelector("#btn-reset").click()`);
    const reset = await second.eval(page.read);
    page.defaults(reset);
    assert.equal(await second.eval(`localStorage.getItem("pw1:${page.path}")`), null);
    await second.close();
  }
});

test("rock paper scissors and decision ball restore saved options", async () => {
  const rps = await session.open("/rock-paper-scissors/", { width: 1280, height: 800, script: `${guardScript}; localStorage.clear();` });
  await rps.eval(`document.querySelector("#match-length").value = "Best of 5"; document.querySelector("#match-length").dispatchEvent(new Event("change", { bubbles: true }));`);
  await rps.close();
  const rpsAgain = await session.open("/rock-paper-scissors/", { width: 1280, height: 800, script: guardScript });
  assert.equal(await rpsAgain.eval(`document.querySelector("#match-length").value`), "Best of 5");
  await rpsAgain.close();

  const ball = await session.open("/online-decision-ball/", { width: 1280, height: 800, script: `${guardScript}; localStorage.clear();` });
  await ball.eval(`document.querySelector("#answer-mode").value = "yesno"; document.querySelector("#answer-mode").dispatchEvent(new Event("change", { bubbles: true }));`);
  await ball.close();
  const ballAgain = await session.open("/online-decision-ball/", { width: 1280, height: 800, script: guardScript });
  assert.equal(await ballAgain.eval(`document.querySelector("#answer-mode").value`), "yesno");
  await ballAgain.close();
});

test.after(async () => { await session.close(); });
