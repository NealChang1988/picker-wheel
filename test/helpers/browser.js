import { spawn } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import net from "node:net";
import http from "node:http";
import fs from "node:fs";

function freePort() {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });
}

async function waitFor(url) {
  const started = Date.now();
  while (Date.now() - started < 10000) {
    try {
      const response = await fetch(url);
      if (response.ok) return response.json();
    } catch { /* chrome still starting */ }
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  throw new Error("Chrome did not open a debugging port");
}

export function chromePath() {
  if (process.env.CHROME_PATH && existsSync(process.env.CHROME_PATH)) return process.env.CHROME_PATH;
  return ["/usr/bin/google-chrome", "/usr/bin/google-chrome-stable"].find((item) => existsSync(item));
}

export class Cdp {
  constructor(ws) {
    this.ws = ws;
    this.next = 1;
    this.pending = new Map();
    this.waiters = [];
    ws.addEventListener("message", (event) => {
      const message = JSON.parse(event.data);
      if (message.id && this.pending.has(message.id)) {
        const { resolve, reject } = this.pending.get(message.id);
        this.pending.delete(message.id);
        if (message.error) reject(new Error(message.error.message || JSON.stringify(message.error)));
        else resolve(message.result);
      } else {
        for (const waiter of [...this.waiters]) {
          if (waiter.match(message)) {
            this.waiters = this.waiters.filter((item) => item !== waiter);
            waiter.resolve(message);
          }
        }
        for (const listener of this.listeners || []) {
          if (listener.match(message)) listener.handler(message);
        }
      }
    });
  }
  on(match, handler) {
    this.listeners = this.listeners || [];
    const listener = { match, handler };
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((item) => item !== listener);
    };
  }
  send(method, params = {}, sessionId) {
    const id = this.next++;
    const payload = { id, method, params };
    if (sessionId) payload.sessionId = sessionId;
    this.ws.send(JSON.stringify(payload));
    return new Promise((resolve, reject) => this.pending.set(id, { resolve, reject }));
  }
  wait(match, timeout = 15000) {
    return new Promise((resolve, reject) => {
      const waiter = { match };
      const timer = setTimeout(() => {
        this.waiters = this.waiters.filter((item) => item !== waiter);
        reject(new Error("CDP timeout"));
      }, timeout);
      waiter.resolve = (value) => { clearTimeout(timer); resolve(value); };
      this.waiters.push(waiter);
    });
  }
  close() { this.ws.close(); }
}

export async function launchChrome() {
  if (process.env.SKIP_BROWSER_TESTS === "1") return null;
  const binary = chromePath();
  if (!binary) throw new Error("Chrome not found. Set CHROME_PATH or install Google Chrome. Set SKIP_BROWSER_TESTS=1 to skip browser tests.");
  const port = await freePort();
  const userData = await mkdtemp(path.join(tmpdir(), "pw-chrome-"));
  const proc = spawn(binary, ["--headless=new", "--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage", `--remote-debugging-port=${port}`, `--user-data-dir=${userData}`, "about:blank"], { stdio: "ignore" });
  const version = await waitFor(`http://127.0.0.1:${port}/json/version`);
  const ws = new WebSocket(version.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.addEventListener("open", resolve);
    ws.addEventListener("error", reject);
  });
  const browser = new Cdp(ws);
  await browser.send("Target.setDiscoverTargets", { discover: true });
  return {
    browser,
    async close() {
      proc.kill();
      browser.close();
      await new Promise((resolve) => setTimeout(resolve, 200));
      await rm(userData, { recursive: true, force: true }).catch(() => {});
    },
  };
}

function sendBuffer(res, status, type, data) {
  const body = Buffer.isBuffer(data) ? data : Buffer.from(data);
  res.writeHead(status, {
    "content-type": type,
    "content-length": body.length,
    "cache-control": "no-store",
    connection: "close",
  });
  res.end(body);
}

export function startStaticServer(root) {
  const rootResolved = path.resolve(root);
  const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".xml": "application/xml", ".txt": "text/plain; charset=utf-8" };
  const server = http.createServer((req, res) => {
    try {
      const url = new URL(req.url || "/", "http://127.0.0.1");
      let pathname = decodeURIComponent(url.pathname);
      let file = path.resolve(rootResolved, `.${pathname}`);
      if (pathname.endsWith("/")) file = path.join(file, "index.html");
      else if (!path.extname(file)) {
        if (fs.existsSync(`${file}.html`)) file = `${file}.html`;
        else if (fs.existsSync(path.join(file, "index.html"))) file = path.join(file, "index.html");
      }
      const inside = file === rootResolved || file.startsWith(`${rootResolved}${path.sep}`);
      if (!inside || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
        const missing = path.join(rootResolved, "404.html");
        sendBuffer(res, 404, "text/html; charset=utf-8", fs.existsSync(missing) ? fs.readFileSync(missing) : "Not found");
        return;
      }
      sendBuffer(res, 200, types[path.extname(file)] || "application/octet-stream", fs.readFileSync(file));
    } catch (error) {
      if (!res.headersSent) sendBuffer(res, 500, "text/plain; charset=utf-8", "Server error");
      else res.destroy();
      server.emit("static-error", error);
    }
  });
  server.on("clientError", (_error, socket) => socket.destroy());
  server.keepAliveTimeout = 1;
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      resolve({
        origin: `http://127.0.0.1:${port}`,
        close: () => new Promise((done) => server.close(done)),
      });
    });
  });
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function navigateAndBoot(browser, send, sessionId, url) {
  await send("Page.setLifecycleEventsEnabled", { enabled: true });
  const loaded = browser.wait((message) => message.method === "Page.loadEventFired" && message.sessionId === sessionId);
  const idle = browser.wait((message) => message.method === "Page.lifecycleEvent" && message.sessionId === sessionId && message.params?.name === "networkIdle", 8000).catch(() => {});
  await send("Page.navigate", { url });
  await loaded;
  const started = Date.now();
  while (Date.now() - started < 8000) {
    const ready = await evaluate(send, "document.documentElement.dataset.ready || ''");
    if (ready === "true") return "";
    await sleep(30);
  }
  await idle;
  const detail = await evaluate(send, `JSON.stringify({ readyState: document.readyState, unfinished: performance.getEntriesByType("resource").filter((entry) => entry.responseEnd === 0).map((entry) => entry.name) })`);
  return detail || "not ready";
}

export async function openPage(browser, url, { width = 1280, height = 800, mobile = false, reduced = false, script = "" } = {}) {
  const { targetId } = await browser.send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await browser.send("Target.attachToTarget", { targetId, flatten: true });
  const send = (method, params) => browser.send(method, params, sessionId);
  await send("Page.enable");
  await send("Runtime.enable");
  await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile });
  if (reduced) await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  if (script) await send("Page.addScriptToEvaluateOnNewDocument", { source: script });
  let failure = await navigateAndBoot(browser, send, sessionId, url);
  if (failure) {
    console.error(`picker-wheel test: reloading ${url} after a cancelled boot (${failure})`);
    failure = await navigateAndBoot(browser, send, sessionId, url);
  }
  if (failure) {
    const destroyed = browser.wait((message) => message.method === "Target.targetDestroyed" && message.params?.targetId === targetId);
    await browser.send("Target.closeTarget", { targetId }).catch(() => {});
    await destroyed.catch(() => {});
    throw new Error(`Page did not boot: ${url}\n${failure}`);
  }
  return {
    send,
    async eval(expression) { return evaluate(send, expression); },
    async close() {
      const destroyed = browser.wait((message) => message.method === "Target.targetDestroyed" && message.params?.targetId === targetId, 3000).catch(() => {});
      await browser.send("Target.closeTarget", { targetId }).catch(() => {});
      await destroyed;
    },
  };
}

async function evaluate(send, expression) {
  const result = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
  if (result.exceptionDetails) {
    const detail = result.exceptionDetails;
    throw new Error(detail.exception?.description || detail.text || "eval failed");
  }
  return result.result?.value;
}
