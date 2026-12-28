import assert from "node:assert/strict";
import { test } from "node:test";
import { createSession, guardScript } from "./helpers/session.js";

const session = await createSession();

function dataLayerDump() {
  return [...(window.dataLayer || [])].map((entry) => Array.from(entry));
}

test("GA4 dataLayer records consent and one clean page_view config", async () => {
  const opened = await session.open("/fr/?list=secret&utm_source=test#frag", { width: 1280, height: 800, script: guardScript });
  const layer = await opened.eval(`(${dataLayerDump})()`);
  const consent = layer.find((entry) => entry[0] === "consent" && entry[1] === "default");
  const set = layer.find((entry) => entry[0] === "set");
  const configs = layer.filter((entry) => entry[0] === "config");
  const pageViews = layer.filter((entry) => entry[0] === "event" && entry[1] === "page_view");
  assert.ok(consent, JSON.stringify(layer));
  assert.deepEqual(consent[2], {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "granted",
  });
  assert.equal(set[1].allow_google_signals, false);
  assert.equal(set[1].allow_ad_personalization_signals, false);
  assert.equal(set[1].restricted_data_processing, true);
  assert.equal(configs.length, 1);
  assert.equal(configs[0][1], "G-29FNDWH826");
  assert.equal(configs[0][2].send_page_view, true);
  assert.equal(configs[0][2].page_location.includes("?"), false);
  assert.equal(configs[0][2].page_location.includes("#"), false);
  assert.match(configs[0][2].page_location, /\/fr\/$/);
  assert.equal(configs[0][2].page_path, "/fr/");
  assert.equal(String(configs[0][2].page_referrer).includes("?"), false);
  assert.equal(String(configs[0][2].page_referrer).includes("#"), false);
  assert.equal(pageViews.length, 0);
  const setPages = layer.find((entry) => entry[0] === "set" && entry[1] && entry[1].page_location);
  assert.equal(setPages[1].page_location.includes("?"), false);
  assert.equal(setPages[1].page_location.includes("#"), false);
  const scripts = await opened.eval(`[...document.scripts].map((script) => script.getAttribute("src") || "")`);
  assert.ok(scripts.includes("/assets/analytics.js"));
  assert.equal(scripts.some((src) => src.includes("googletagmanager.com/gtag/js?id=G-29FNDWH826")), true);
  await opened.close();
});

test("GA4 strips query and hash from the document referrer", async () => {
  const start = await session.open("/coin-flip/?from=list#frag", { width: 1280, height: 800 });
  await start.eval(`(() => {
    const link = document.createElement("a");
    link.href = "/dice-roller/?keep=out#nope";
    link.id = "ga-ref-link";
    link.textContent = "next";
    document.body.appendChild(link);
    link.click();
  })()`);
  const ready = Date.now();
  let layer = [];
  let pathName = "";
  while (Date.now() - ready < 5000) {
    pathName = await start.eval(`location.pathname`);
    layer = await start.eval(`[...(window.dataLayer || [])].map((entry) => Array.from(entry))`);
    if (pathName === "/dice-roller/" && layer.some((entry) => entry[0] === "config")) break;
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  const config = layer.find((entry) => entry[0] === "config");
  assert.equal(pathName, "/dice-roller/");
  assert.ok(config, JSON.stringify(layer));
  assert.equal(config[2].page_location.includes("?"), false);
  assert.equal(config[2].page_location.includes("#"), false);
  assert.match(config[2].page_location, /\/dice-roller\/$/);
  assert.ok(config[2].page_referrer, "expected a referrer from the previous page");
  assert.equal(config[2].page_referrer.includes("?"), false);
  assert.equal(config[2].page_referrer.includes("#"), false);
  assert.match(config[2].page_referrer, /\/coin-flip\/$/);
  await start.close();
});

test.after(async () => { await session.close(); });
