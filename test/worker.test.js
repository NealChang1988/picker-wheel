import assert from "node:assert/strict";
import { test } from "node:test";
import worker from "../src/worker.js";

test("preview noindex rewrites robots and asset headers", async () => {
  const asset = new Response("asset-body", { status: 200, headers: { "content-type": "text/plain" } });
  const env = { NOINDEX: "true", ASSETS: { fetch: async () => asset } };
  const robots = await worker.fetch(new Request("https://preview.example/robots.txt"), env);
  assert.equal(await robots.text(), "User-agent: *\nDisallow: /\n");
  assert.equal(robots.headers.get("X-Robots-Tag"), "noindex");
  const page = await worker.fetch(new Request("https://preview.example/"), env);
  assert.equal(page.headers.get("X-Robots-Tag"), "noindex");
  assert.notEqual(page, asset);
  assert.equal(await page.text(), "asset-body");
});

test("production returns asset responses unchanged", async () => {
  const asset = new Response("plain", { status: 200 });
  const env = { NOINDEX: "false", ASSETS: { fetch: async () => asset } };
  const response = await worker.fetch(new Request("https://example.com/"), env);
  assert.equal(response, asset);
  assert.equal(response.headers.get("X-Robots-Tag"), null);
});

test("missing assets return a 500 text response", async () => {
  const response = await worker.fetch(new Request("https://example.com/"), {});
  assert.equal(response.status, 500);
  assert.match(response.headers.get("content-type"), /text\/plain/);
  assert.match(await response.text(), /not available/);
});
