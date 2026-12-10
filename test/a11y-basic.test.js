import assert from "node:assert/strict";
import { test } from "node:test";
import { PAGES } from "../src/site.config.js";
import { createSession } from "./helpers/session.js";

const session = await createSession();

test("tool pages expose one heading, a live region, and labelled wheels", async () => {
  for (const page of PAGES) {
    const opened = await session.open(page.path, { width: 1280, height: 800 });
    const data = await opened.eval(`({
      h1: document.querySelectorAll("h1").length,
      live: document.querySelectorAll("[aria-live]").length,
      wheel: document.querySelector("[data-wheel]") ? { role: document.querySelector("[data-wheel]").getAttribute("role"), label: document.querySelector("[data-wheel]").getAttribute("aria-label") } : null,
      tables: [...document.querySelectorAll("table")].map((table) => ({ caption: Boolean(table.querySelector("caption")), scope: Boolean(table.querySelector("[scope]")) }))
    })`);
    assert.equal(data.h1, 1, page.path);
    assert.equal(data.live, 1, page.path);
    if (data.wheel) {
      assert.equal(data.wheel.role, "img");
      assert.ok(data.wheel.label);
    }
    for (const table of data.tables) {
      assert.equal(table.caption, true, page.path);
      assert.equal(table.scope, true, page.path);
    }
    if (page.lang === "en" && page.tool === "wheel") {
      await opened.eval(`document.querySelector(".nav-group-btn").click()`);
      assert.equal(await opened.eval(`document.querySelector(".nav-group-btn").getAttribute("aria-expanded")`), "true");
      await opened.eval(`document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }))`);
      assert.equal(await opened.eval(`document.querySelector(".nav-group-btn").getAttribute("aria-expanded")`), "false");
    }
    await opened.close();
  }
});

test.after(async () => { await session.close(); });
