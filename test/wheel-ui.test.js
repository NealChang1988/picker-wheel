import assert from "node:assert/strict";
import { test } from "node:test";
import { createSession } from "./helpers/session.js";

const session = await createSession();

function readPointer() {
  const wheel = document.querySelector("[data-wheel]");
  const rect = wheel.getBoundingClientRect();
  const hit = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height * 0.08);
  const slice = hit && hit.closest ? hit.closest("[data-slice-index]") : null;
  return { state: wheel.dataset.state, last: wheel.dataset.lastIndex, hit: slice ? slice.getAttribute("data-slice-index") : "", result: document.querySelector("#result-value").textContent };
}

async function waitIdle(opened) {
  const started = Date.now();
  while (Date.now() - started < 8000) {
    const done = await opened.eval(`(${readPointer})()`);
    if (done.state === "idle" && done.result) return done;
    await new Promise((resolve) => setTimeout(resolve, 40));
  }
  return opened.eval(`(${readPointer})()`);
}

test("the pointer slice matches the result across modes", async () => {
  const opened = await session.open("/", { width: 1280, height: 900 });
  await opened.eval(`document.querySelector("#spin-seconds").value = "2"; document.querySelector("#spin-seconds").dispatchEvent(new Event("input", { bubbles: true }));`);
  for (let i = 0; i < 3; i += 1) {
    const click = opened.eval(`document.querySelector("#btn-spin").click()`);
    await new Promise((resolve) => setTimeout(resolve, 30));
    const mid = await opened.eval(`({ state: document.querySelector("[data-wheel]").dataset.state, result: document.querySelector("#result-value").textContent, disabled: document.querySelector("#btn-spin").disabled && document.querySelector("#entries").disabled })`);
    assert.equal(mid.state, "spinning");
    assert.equal(mid.result, "");
    assert.equal(mid.disabled, true);
    await click;
    const done = await waitIdle(opened);
    assert.equal(done.hit, done.last);
  }
  await opened.close();
  const reduced = await session.open("/", { width: 1280, height: 900, reduced: true });
  for (const setup of ["Alice\nBob\nCarol\nDave", "Pizza\t3\nSushi\t1", "A\t1\nB\t0\nC\t1"]) {
    await reduced.eval(`(() => { const box = document.querySelector("#entries"); box.value = ${JSON.stringify(setup)}; box.dispatchEvent(new Event("input", { bubbles: true })); })()`);
    for (let i = 0; i < 4; i += 1) {
      await reduced.eval(`document.querySelector("#btn-spin").click()`);
      const done = await waitIdle(reduced);
      assert.equal(done.state, "idle");
      assert.equal(done.hit, done.last);
    }
  }
  await reduced.eval(`document.querySelector("#mode").value = "remove"; document.querySelector("#mode").dispatchEvent(new Event("change", { bubbles: true })); const box = document.querySelector("#entries"); box.value = ${JSON.stringify("A\nB\nC\nD")}; box.dispatchEvent(new Event("input", { bubbles: true }));`);
  const seen = [];
  for (let i = 0; i < 4; i += 1) {
    await reduced.eval(`document.querySelector("#btn-spin").click()`);
    const done = await waitIdle(reduced);
    seen.push(done.result);
    assert.equal(done.hit, done.last);
  }
  assert.deepEqual(seen.map((item) => item.replace("Picked: ", "")).sort(), ["A", "B", "C", "D"]);
  await reduced.eval(`document.querySelector("#btn-spin").click()`);
  const empty = await reduced.eval(`document.body.innerText`);
  assert.match(empty, /Nothing left/);
  await reduced.close();
});

test("remove mode counts what is left and announces the last entry before it is recorded", async () => {
  const opened = await session.open("/", { width: 1280, height: 900, reduced: true, script: "localStorage.clear();" });
  await opened.eval(`document.querySelector("#mode").value = "remove"; document.querySelector("#mode").dispatchEvent(new Event("change", { bubbles: true })); const box = document.querySelector("#entries"); box.value = "Ann\\nBo\\nCy\\nDee"; box.dispatchEvent(new Event("input", { bubbles: true }));`);
  const expected = [/3 left/, /2 left/, /Last one: /];
  let announced = "";
  for (let i = 0; i < 3; i += 1) {
    await opened.eval(`document.querySelector("#btn-spin").click()`);
    const status = await opened.eval(`document.querySelector("#result-status").textContent`);
    assert.match(status, expected[i], status);
    if (i === 2) announced = status.replace("Last one: ", "");
  }
  await opened.eval(`document.querySelector("#btn-spin").click()`);
  const fourth = await opened.eval(`({ result: document.querySelector("#result-value").textContent, status: document.querySelector("#result-status").textContent })`);
  assert.equal(fourth.result, announced);
  assert.match(fourth.status, /0 left/);
  assert.doesNotMatch(fourth.status, /Last one/);
  await opened.eval(`document.querySelector("#btn-spin").click()`);
  assert.match(await opened.eval(`document.body.innerText`), /Nothing left/);
  await opened.eval(`(() => { const box = document.querySelector("#entries"); box.value = "Ann\\nBo"; box.dispatchEvent(new Event("input", { bubbles: true })); })()`);
  await opened.eval(`document.querySelector("#btn-spin").click()`);
  assert.match(await opened.eval(`document.querySelector("#result-status").textContent`), /Last one: /);
  await opened.close();
});

test("wheel centre and keyboard spin, and tap text is present", async () => {
  const opened = await session.open("/", { width: 1280, height: 900, reduced: true });
  assert.match(await opened.eval(`document.querySelector("[data-hub]").textContent`), /Tap to spin/);
  await opened.eval(`document.querySelector("#wheel-hub").dispatchEvent(new MouseEvent("click", { bubbles: true }))`);
  assert.ok(await opened.eval(`document.querySelector("#result-value").textContent`));
  await opened.eval(`document.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", ctrlKey: true, bubbles: true }))`);
  assert.match(await opened.eval(`document.querySelector("#result-value").textContent`), /\S/);
  const full = await opened.eval(`({ api: Boolean(document.fullscreenEnabled), button: Boolean(document.querySelector("#btn-fullscreen")) })`);
  assert.equal(full.button, full.api);
  await opened.close();
});

test.after(async () => { await session.close(); });
