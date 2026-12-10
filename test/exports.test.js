import assert from "node:assert/strict";
import { test } from "node:test";
import { parseCsv } from "../src/core/csv.js";
import { createSession } from "./helpers/session.js";

const session = await createSession();
const script = `
window.__blobs = [];
window.__downloads = [];
const original = URL.createObjectURL;
URL.createObjectURL = (blob) => { window.__blobs.push(blob); return original.call(URL, blob); };
document.addEventListener("click", (event) => {
  const link = event.target.closest ? event.target.closest("a[download]") : null;
  if (link) window.__downloads.push(link.download);
}, true);
navigator.clipboard = { writeText: async () => {} };
`;

test("csv, text, image, and print exports", async () => {
  const wheel = await session.open("/", { width: 1280, height: 900, reduced: true, script });
  await wheel.eval(`const box = document.querySelector("#entries"); box.value = ${JSON.stringify('=1+1\n田中\nAna "N" Smith, Jr')}; box.dispatchEvent(new Event("input", { bubbles: true })); document.querySelector("#btn-spin").click();`);
  await new Promise((resolve) => setTimeout(resolve, 100));
  await wheel.eval(`document.querySelector("#btn-csv").click()`);
  await new Promise((resolve) => setTimeout(resolve, 50));
  const csvBytes = await wheel.eval(`(async () => Array.from(new Uint8Array(await window.__blobs.at(-1).arrayBuffer()).slice(0, 3)))()`);
  assert.deepEqual(csvBytes, [0xef, 0xbb, 0xbf]);
  let csv = await wheel.eval(`(async () => new TextDecoder().decode(await window.__blobs.at(-1).arrayBuffer()))()`);
  if (csv.charCodeAt(0) === 0xfeff) csv = csv.slice(1);
  assert.match(csv, /\r\n/);
  assert.match(await wheel.eval(`window.__downloads.at(-1)`), /picker-wheel-history\.csv/);
  const rows = parseCsv(csv);
  assert.deepEqual(rows[0], ["Time", "Result"]);
  await wheel.eval(`document.querySelector("#btn-image").click()`);
  await new Promise((resolve) => setTimeout(resolve, 80));
  const png = await wheel.eval(`(async () => { const buf = new Uint8Array(await window.__blobs.at(-1).arrayBuffer()); const blob = window.__blobs.at(-1); const bitmap = await createImageBitmap(blob); return { sig: Array.from(buf.slice(0, 8)), w: bitmap.width, h: bitmap.height, varied: new Set(buf).size > 20 }; })()`);
  assert.deepEqual(png.sig, [137, 80, 78, 71, 13, 10, 26, 10]);
  assert.deepEqual([png.w, png.h], [1200, 630]);
  assert.equal(png.varied, true);
  await wheel.close();

  const list = await session.open("/list-randomizer/", { width: 1280, height: 800, script });
  await list.eval(`document.querySelector("#btn-txt").click()`);
  await new Promise((resolve) => setTimeout(resolve, 40));
  const txt = await list.eval(`window.__blobs.at(-1).text()`);
  assert.equal(txt.includes("\r"), false);
  assert.match(await list.eval(`window.__downloads.at(-1)`), /\.txt$/);
  await list.close();

  const team = await session.open("/random-team-generator/", { width: 1280, height: 800, script });
  await team.eval(`document.querySelector("#btn-image").click()`);
  await new Promise((resolve) => setTimeout(resolve, 80));
  const image = await team.eval(`(async () => { const bitmap = await createImageBitmap(window.__blobs.at(-1)); return { w: bitmap.width, h: bitmap.height }; })()`);
  assert.ok(image.w >= 1200);
  await team.eval(`document.querySelector("#btn-csv").click()`);
  await new Promise((resolve) => setTimeout(resolve, 40));
  const teamCsv = parseCsv(await team.eval(`window.__blobs.at(-1).text()`));
  assert.deepEqual(teamCsv[0], ["Team", "Name"]);
  await team.close();

  const printable = await session.open("/random-name-picker/", { width: 1280, height: 800, script });
  await printable.send("Emulation.setEmulatedMedia", { media: "print" });
  const visible = await printable.eval(`({
    h1: getComputedStyle(document.querySelector("h1")).visibility,
    result: getComputedStyle(document.querySelector("#result-value")).visibility,
    header: getComputedStyle(document.querySelector("header")).visibility,
    faq: getComputedStyle(document.querySelector(".faq")).visibility
  })`);
  assert.equal(visible.h1, "visible");
  assert.equal(visible.result, "visible");
  assert.equal(visible.header, "hidden");
  assert.equal(visible.faq, "hidden");
  await printable.close();

  const paper = await session.open("/list-randomizer/", { width: 1280, height: 800, script: "localStorage.clear();" });
  await paper.eval(`const box = document.querySelector("#entries"); box.value = "one\\ntwo\\nthree"; box.dispatchEvent(new Event("input", { bubbles: true }));`);
  await new Promise((resolve) => setTimeout(resolve, 200));
  await paper.send("Emulation.setEmulatedMedia", { media: "print" });
  const pdf = await paper.send("Page.printToPDF", { printBackground: false, paperWidth: 8.5, paperHeight: 11 });
  const raw = Buffer.from(pdf.data, "base64").toString("latin1");
  const pages = (raw.match(/\/Type\s*\/Page(?!s)/g) || []).length;
  assert.equal(pages, 1, raw.slice(0, 200));
  const printed = await paper.eval(`(() => {
    const result = document.querySelector("#result-value").getBoundingClientRect();
    return { width: result.width, header: getComputedStyle(document.querySelector("header")).display, result: getComputedStyle(document.querySelector("#result-value")).display };
  })()`);
  assert.equal(printed.header, "none");
  assert.equal(printed.result, "block");
  assert.ok(printed.width > 700, String(printed.width));
  await paper.close();
});

test.after(async () => { await session.close(); });
