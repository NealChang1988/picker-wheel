import assert from "node:assert/strict";
import { test } from "node:test";
import { drawDraftOrder } from "../src/core/draft.js";
import { assignSeats } from "../src/core/seats.js";
import { createRng } from "../src/core/rng.js";
import { xoshiro128ss } from "./helpers/seeded.js";
import { createSession, guardScript } from "./helpers/session.js";

test("unknown locked draft names are rejected", () => {
  const result = drawDraftOrder(["A", "B", "C", "D"], {
    rounds: 3,
    style: "snake",
    locks: { Zephyr: "2" },
    rng: createRng(xoshiro128ss(4)),
  });
  assert.equal(Boolean(result.error), true);
  assert.match(result.error, /"Zephyr" is not in the participant list/);
  assert.equal(result.order, undefined);
});

test("non-numeric disabled seats never mention NaN", () => {
  const result = assignSeats(["Ava", "Ben"], {
    seatCount: 3,
    start: 1,
    pins: {},
    disabled: ["abc"],
    rng: createRng(xoshiro128ss(4)),
  });
  assert.equal(Boolean(result.error), true);
  assert.match(result.error, /"abc" is not a valid seat number/);
  assert.equal(result.error.includes("NaN"), false);
  assert.equal(result.rows, undefined);
});

const session = await createSession();

test("draft locked slot with an unknown name blocks the draw", async () => {
  const opened = await session.open("/draft-order-generator/", {
    width: 1280,
    height: 900,
    script: `${guardScript}; window.confirm = () => true; localStorage.clear();`,
  });
  const before = await opened.eval(`document.querySelector("#result-value").innerText`);
  await opened.eval(`document.querySelector("#draft-locks").value = "Zephyr = 2"`);
  await opened.eval(`document.querySelector("#btn-draw-order").click()`);
  const state = await opened.eval(`({
    error: document.querySelector("#form-error")?.innerText || "",
    result: document.querySelector("#result-value")?.innerText || "",
    copy: document.querySelector("#btn-copy-result")?.disabled,
    errors: window.__errors || [],
  })`);
  assert.match(state.error, /"Zephyr" is not in the participant list/);
  assert.match(state.error, /Check spelling or add them to the list/);
  assert.equal(state.result.trim(), "");
  assert.equal(state.copy, true);
  assert.notEqual(state.result, before);
  assert.deepEqual(state.errors, []);
  await opened.close();
});

test("disabled seat text abc shows a plain error with no NaN", async () => {
  const opened = await session.open("/random-seat-generator/", {
    width: 1280,
    height: 900,
    script: `${guardScript}; localStorage.clear();`,
  });
  await opened.eval(`document.querySelector("#seat-disabled").value = "abc"`);
  await opened.eval(`document.querySelector("#btn-assign-seats").click()`);
  const state = await opened.eval(`({
    error: document.querySelector("#form-error")?.innerText || "",
    result: document.querySelector("#result-value")?.innerText || "",
    copy: document.querySelector("#btn-copy-result")?.disabled,
    errors: window.__errors || [],
  })`);
  assert.match(state.error, /"abc" is not a valid seat number/);
  assert.equal(state.error.includes("NaN"), false);
  assert.equal(state.result.trim(), "");
  assert.equal(state.copy, true);
  assert.deepEqual(state.errors, []);
  await opened.close();
});

test.after(async () => { await session.close(); });
