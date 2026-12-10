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
