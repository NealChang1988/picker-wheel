import assert from "node:assert/strict";
import { test } from "node:test";
import { createSession } from "./helpers/session.js";

const session = await createSession();

async function paste(opened, text) {
  await opened.eval(`(() => {
    const area = document.querySelector("#entries");
    area.focus();
    area.setSelectionRange(0, area.value.length);
    const event = new Event("paste", { bubbles: true, cancelable: true });
    Object.defineProperty(event, "clipboardData", { value: { getData: () => ${JSON.stringify(text)} } });
    area.dispatchEvent(event);
  })()`);
}

test("paste splits lines, weights, blanks, and full-width digits", async () => {
  const en = await session.open("/", { width: 1280, height: 900 });
  await paste(en, "Alice\nBob\nCarol\nDave");
  assert.equal(await en.eval(`document.querySelectorAll("tbody tr").length`), 4);
  await paste(en, "Pizza\t3\nSushi\t1\n\n\nPizza");
  assert.match(await en.eval(`document.querySelector("#notes").innerText`), /Skipped 2 empty lines/);
  await en.eval(`document.querySelector("#combine-duplicates").click()`);
  assert.match(await en.eval(`document.body.innerText`), /Combined 2 rows named Pizza/);
  await en.close();
  const es = await session.open("/es/", { width: 1280, height: 900 });
  await paste(es, "Anna\t0,5\nBen\t1,5");
  assert.match(await es.eval(`document.body.innerText`), /25,0/);
  await es.close();
  const ja = await session.open("/ja/", { width: 1280, height: 900 });
  await paste(ja, "ピザ\t１");
  assert.match(await ja.eval(`document.querySelector("tbody").innerText`), /1/);
  await ja.close();
});

test("red limits name the next step", async () => {
  const wheel = await session.open("/", { width: 1280, height: 900 });
  await wheel.eval(`const box = document.querySelector("#entries"); box.value = Array.from({length: 201}, (_, i) => "N" + i).join("\\n"); box.dispatchEvent(new Event("input", { bubbles: true }));`);
  const over = await wheel.eval(`document.querySelector("#form-error").innerText`);
  assert.match(over, /200/);
  assert.match(over, /Random Name Picker/);
  assert.equal(over.includes("NaN") || over.includes("undefined"), false);
  await wheel.close();
  const names = await session.open("/random-name-picker/", { width: 1280, height: 800 });
  await names.eval(`const box = document.querySelector("#entries"); box.value = "A\\nB\\nC\\nD\\nE"; box.dispatchEvent(new Event("input", { bubbles: true })); document.querySelector("#how-many").value = "8"; document.querySelector("#how-many").dispatchEvent(new Event("input", { bubbles: true })); document.querySelector("#btn-pick").click();`);
  assert.match(await names.eval(`document.querySelector("#form-error").innerText`), /You asked for 8 names but the list has 5/);
  await names.close();
  const teams = await session.open("/random-team-generator/", { width: 1280, height: 800 });
  await teams.eval(`const box = document.querySelector("#entries"); box.value = "A\\nB"; box.dispatchEvent(new Event("input", { bubbles: true })); document.querySelector("#team-count").value = "3"; document.querySelector("#team-count").dispatchEvent(new Event("input", { bubbles: true }));`);
  assert.match(await teams.eval(`document.querySelector("#form-error").innerText`), /3 teams/);
  await teams.close();
  const dice = await session.open("/dice-roller/", { width: 1280, height: 800 });
  await dice.eval(`const box = document.querySelector("#notation"); box.value = "abc"; box.dispatchEvent(new Event("input", { bubbles: true })); document.querySelector("#btn-roll").click();`);
  assert.match(await dice.eval(`document.querySelector("#form-error").innerText`), /2d6\+3/);
  await dice.close();
  const letters = await session.open("/random-letter-generator/", { width: 1280, height: 800 });
  await letters.eval(`const box = document.querySelector("#letter-count"); box.value = "27"; box.dispatchEvent(new Event("input", { bubbles: true })); document.querySelector("#btn-pick").click();`);
  assert.match(await letters.eval(`document.querySelector("#form-error").innerText`), /Only 26 letters are available/);
  await letters.close();
  const numbers = await session.open("/random-number-generator/", { width: 1280, height: 800 });
  await numbers.eval(`const min = document.querySelector("#min"); const max = document.querySelector("#max"); min.value = "10"; max.value = "1"; min.dispatchEvent(new Event("input", { bubbles: true })); max.dispatchEvent(new Event("input", { bubbles: true })); document.querySelector("#btn-pick").click();`);
  assert.match(await numbers.eval(`document.querySelector("#form-error").innerText`), /Minimum is above maximum/);
  await numbers.close();
});

test("wheel errors appear while typing and an over-long list does not draw", async () => {
  const wheel = await session.open("/", { width: 1280, height: 900, script: "localStorage.clear();" });
  await wheel.eval(`(() => { const box = document.querySelector("#entries"); box.value = "Only one"; box.dispatchEvent(new Event("input", { bubbles: true })); })()`);
  assert.match(await wheel.eval(`document.querySelector("#form-error").innerText`), /at least two/);
  await wheel.eval(`(() => { const box = document.querySelector("#entries"); box.value = "A\\t0\\nB\\t0"; box.dispatchEvent(new Event("input", { bubbles: true })); })()`);
  assert.match(await wheel.eval(`document.querySelector("#form-error").innerText`), /at least two/);
  assert.equal(await wheel.eval(`document.querySelectorAll("[data-slice-index]").length`), 0);
  await wheel.eval(`(() => { const entries = document.querySelector("#entries"); entries.value = Array.from({length: 201}, (_, i) => "N" + i).join("\\n"); entries.dispatchEvent(new Event("input", { bubbles: true })); })()`);
  const slices = await wheel.eval(`document.querySelectorAll("[data-slice-index]").length`);
  assert.ok(slices <= 200 && slices !== 201, String(slices));
  const colors = await wheel.eval(`(() => { const box = document.querySelector("#entries"); box.value = "Pizza\\nSushi\\nTacos\\nBurgers"; box.dispatchEvent(new Event("input", { bubbles: true })); return { inputs: [...document.querySelectorAll("#weight-editor input[type=color]")].map((el) => el.value.toLowerCase()), fills: [...document.querySelectorAll("[data-slice-index]")].map((el) => el.getAttribute("fill").toLowerCase()) }; })()`);
  assert.ok(new Set(colors.inputs).size > 1, colors.inputs.join(","));
  assert.equal(colors.inputs[0], colors.fills[0]);
  assert.equal(colors.inputs[1], colors.fills[1]);
  await wheel.close();
  const food = await session.open("/food-wheel/", { width: 1280, height: 800, script: "localStorage.clear();" });
  const foodColors = await food.eval(`({ inputs: [...document.querySelectorAll("#weight-editor input[type=color]")].map((el) => el.value.toLowerCase()), fills: [...document.querySelectorAll("[data-slice-index]")].map((el) => el.getAttribute("fill").toLowerCase()) })`);
  assert.ok(new Set(foodColors.inputs).size > 1);
  assert.equal(foodColors.inputs[0], foodColors.fills[0]);
  await food.close();
});

test("name restore, reveal next, list typing, and labelled results", async () => {
  const names = await session.open("/random-name-picker/", { width: 1280, height: 800, script: "localStorage.clear(); navigator.clipboard = { writeText: async () => {} };" });
  await names.eval(`const box = document.querySelector("#entries"); box.value = "Zoe\\nYan\\nXia\\nWes\\nVal"; box.dispatchEvent(new Event("input", { bubbles: true })); document.querySelector("#remove-picked").click(); document.querySelector("#btn-pick").click();`);
  assert.equal(await names.eval(`document.querySelector("#entries").value.split("\\n").filter(Boolean).length`), 3);
  await names.eval(`document.querySelector("#btn-restore-names").click()`);
  assert.equal(await names.eval(`document.querySelector("#entries").value`), "Zoe\nYan\nXia\nWes\nVal");
  await names.eval(`document.querySelector("#how-many").value = "3"; document.querySelector("#how-many").dispatchEvent(new Event("input", { bubbles: true })); document.querySelector("#reveal-mode").value = "one"; document.querySelector("#reveal-mode").dispatchEvent(new Event("change", { bubbles: true })); document.querySelector("#remove-picked").click(); document.querySelector("#btn-pick").click();`);
  const first = await names.eval(`({ text: document.querySelector("#result-value").textContent, history: document.querySelector("#result-value").dataset.historyCount })`);
  assert.equal(first.text.trim().split("\n").length, 1);
  await names.eval(`document.querySelector("#btn-reveal-next").click()`);
  const second = await names.eval(`({ text: document.querySelector("#result-value").textContent, history: document.querySelector("#result-value").dataset.historyCount })`);
  assert.ok(second.text.startsWith(first.text.trim()), second.text);
  assert.equal(second.text.trim().split("\n").length, 2);
  assert.equal(second.history, first.history);
  await names.eval(`document.querySelector("#btn-reveal-next").click()`);
  const third = await names.eval(`({ text: document.querySelector("#result-value").textContent, history: document.querySelector("#result-value").dataset.historyCount })`);
  assert.equal(third.text.trim().split("\n").length, 3);
  assert.equal(third.history, first.history);
  assert.ok(third.text.startsWith(second.text.trim()));
  const revealed = await names.eval(`({ disabled: document.querySelector("#btn-reveal-next").disabled, label: document.querySelector("#btn-reveal-next").textContent, text: document.querySelector("#result-value").textContent })`);
  assert.equal(revealed.disabled, true);
  assert.equal(revealed.label, "All shown");
  await names.eval(`document.querySelector("#btn-reveal-next").click()`);
  assert.equal(await names.eval(`document.querySelector("#result-value").textContent`), revealed.text);
  await names.close();

  const list = await session.open("/list-randomizer/", { width: 1280, height: 800, script: "localStorage.clear();" });
  await list.eval(`const box = document.querySelector("#entries"); box.value = "one\\ntwo\\nthree"; box.dispatchEvent(new Event("input", { bubbles: true }));`);
  await new Promise((resolve) => setTimeout(resolve, 200));
  const shuffled = await list.eval(`document.querySelector("#shuffled-output").innerText`);
  assert.match(shuffled, /one/);
  assert.match(shuffled, /two/);
  assert.match(shuffled, /three/);
  assert.equal(shuffled.includes("Read the chapter"), false);
  await list.eval(`const keep = document.querySelector("#keep-first"); keep.value = "1"; keep.dispatchEvent(new Event("input", { bubbles: true }));`);
  await new Promise((resolve) => setTimeout(resolve, 200));
  assert.equal((await list.eval(`document.querySelector("#shuffled-output").innerText`)).split("\n").filter(Boolean).length, 1);
  await list.close();

  const yes = await session.open("/yes-or-no-wheel/", { width: 1280, height: 800, reduced: true, script: "localStorage.clear(); window.__copied = []; Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (text) => { window.__copied.push(text); } } });" });
  const beforeMaybe = await yes.eval(`({ chance: getComputedStyle(document.querySelector("#yes-chance-field")).display, weights: getComputedStyle(document.querySelector("#yes-weights")).display })`);
  assert.equal(beforeMaybe.chance, "flex");
  assert.equal(beforeMaybe.weights, "none");
  await yes.eval(`document.querySelector("#add-maybe").click()`);
  const maybe = await yes.eval(`({ hidden: document.querySelector("#yes-chance-field").hidden, display: getComputedStyle(document.querySelector("#yes-chance-field")).display, offset: document.querySelector("#yes-chance-field").offsetParent, weights: [...document.querySelectorAll("[id^=yes-weight-]")].map((el) => el.value), weightDisplay: getComputedStyle(document.querySelector("#yes-weights")).display, slices: document.querySelectorAll("[data-slice-index]").length, sweep: document.querySelector("[data-slice-index]").getAttribute("data-sweep-deg") })`);
  assert.equal(maybe.hidden, true);
  assert.equal(maybe.display, "none");
  assert.equal(maybe.offset, null);
  assert.equal(maybe.weightDisplay, "flex");
  assert.deepEqual(maybe.weights, ["1", "1", "1"]);
  assert.equal(maybe.slices, 3);
  assert.ok(Math.abs(Number(maybe.sweep) - 120) < 0.2, maybe.sweep);
  await yes.eval(`document.querySelector("#btn-spin").click()`);
  const answer = await yes.eval(`new Promise((resolve) => {
    const started = performance.now();
    const timer = setInterval(() => {
      const text = document.querySelector("#result-value").textContent.trim();
      const disabled = document.querySelector("#btn-copy-result").disabled;
      if (text && !disabled) { clearInterval(timer); resolve(text); }
      if (performance.now() - started > 3000) { clearInterval(timer); resolve(""); }
    }, 20);
  })`);
  assert.ok(answer, "yes or no result");
  await yes.eval(`document.querySelector("#btn-copy-result").click()`);
  const copied = await yes.eval(`new Promise((resolve) => {
    const started = performance.now();
    const timer = setInterval(() => {
      if (window.__copied.length) { clearInterval(timer); resolve(window.__copied.at(-1)); }
      if (performance.now() - started > 2000) { clearInterval(timer); resolve(""); }
    }, 20);
  })`);
  assert.match(copied, /^Answer: /);
  await yes.close();

  const letters = await session.open("/random-letter-generator/", { width: 1280, height: 800, script: "localStorage.clear();" });
  await letters.eval(`document.querySelector("#exclude").value = "Q X Z"; document.querySelector("#exclude").dispatchEvent(new Event("input", { bubbles: true })); document.querySelector("#btn-pick").click();`);
  assert.match(await letters.eval(`document.querySelector("#result-status").textContent`), /23 letters to pick from/);
  await letters.close();

  const dice = await session.open("/dice-roller/", { width: 1280, height: 800, script: "localStorage.clear();" });
  await dice.eval(`const box = document.querySelector("#notation"); box.value = "d20-1"; box.dispatchEvent(new Event("input", { bubbles: true })); document.querySelector("#btn-roll").click();`);
  const roll = await dice.eval(`document.querySelector("#result-value").innerText`);
  assert.match(roll, / − 1 = /);
  assert.equal(roll.includes("+ -1"), false);
  assert.match(await dice.eval(`document.querySelector("#result-status").textContent`), /Rolls so far: /);
  await dice.close();

  const cards = await session.open("/random-card-generator/", { width: 375, height: 812, mobile: true, script: "localStorage.clear();" });
  await cards.eval(`(() => { const count = document.querySelector("#card-count"); count.value = "52"; count.dispatchEvent(new Event("input", { bubbles: true })); document.querySelector("#btn-draw").click(); })()`);
  assert.match(await cards.eval(`document.querySelector("#form-error").innerText`), /51/);
  assert.match(await cards.eval(`document.querySelector("#form-error").innerText`), /52/);
  await cards.eval(`(() => { const count = document.querySelector("#card-count"); count.value = "51"; count.dispatchEvent(new Event("input", { bubbles: true })); document.querySelector("#btn-draw").click(); })()`);
  const clubs = await cards.eval(`(() => { const card = [...document.querySelectorAll(".card-face")].find((el) => /Clubs/.test(el.getAttribute("aria-label") || "")); return card ? card.querySelectorAll("circle").length : 0; })()`);
  assert.ok(clubs >= 3, String(clubs));
  const marks = await cards.eval(`[...document.querySelectorAll(".card-face text")].map((node) => node.textContent)`);
  assert.equal(marks.some((mark) => ["Ki", "Qu", "Ja", "Ac"].includes(mark)), false);
  assert.ok(marks.includes("A") && marks.includes("K") && marks.includes("Q") && marks.includes("J"), marks.join(","));
  await cards.close();

  const numbers = await session.open("/random-number-generator/", { width: 1280, height: 800, script: "localStorage.clear();" });
  await numbers.eval(`document.querySelector("#min").value = "1000"; document.querySelector("#max").value = "1005"; document.querySelector("#rng-count").value = "3"; document.querySelector("#separator").value = "comma"; ["min","max","rng-count","separator"].forEach((id) => document.querySelector("#" + id).dispatchEvent(new Event(id === "separator" ? "change" : "input", { bubbles: true }))); document.querySelector("#rng-repeats").click(); document.querySelector("#btn-pick").click();`);
  const listed = await numbers.eval(`document.querySelector("#result-value").innerText.split("\\n")[0]`);
  assert.equal(/\d,\d{3}/.test(listed), false, listed);
  assert.match(listed, /100\d/);
  await numbers.close();
});

test("settings persist, reset, and a bad link shows the example", async () => {
  const opened = await session.open("/", { width: 1280, height: 800, script: "" });
  await opened.eval(`const box = document.querySelector("#entries"); box.value = "Nia\\nOmar"; box.dispatchEvent(new Event("input", { bubbles: true }));`);
  const again = await session.open("/", { width: 1280, height: 800 });
  assert.equal(await again.eval(`document.querySelector("#entries").value`), "Nia\nOmar");
  await again.eval(`document.querySelector("#btn-spin").click()`);
  await new Promise((resolve) => setTimeout(resolve, 50));
  const reloaded = await session.open("/", { width: 1280, height: 800 });
  assert.equal(await reloaded.eval(`document.querySelector("#result-value").textContent`), "");
  await reloaded.eval(`document.querySelector("#btn-reset").click()`);
  assert.match(await reloaded.eval(`document.querySelector("#entries").value`), /Pizza/);
  await reloaded.close();
  await again.close();
  await opened.close();
  const bad = await session.open("/#d=not-valid", { width: 1280, height: 800 });
  assert.match(await bad.eval(`document.body.innerText`), /could not be read/);
  assert.match(await bad.eval(`document.querySelector("#entries").value`), /Pizza/);
  await bad.close();
});

test.after(async () => { await session.close(); });
