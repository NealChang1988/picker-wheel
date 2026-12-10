import { mkdtempSync } from "node:fs";
import { rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { buildSite } from "../../scripts/build.js";
import { launchChrome, openPage, startStaticServer } from "./browser.js";

export async function createSession() {
  const outDir = mkdtempSync(path.join(tmpdir(), "pw-session-"));
  buildSite({ outDir, siteUrl: "https://example.com", noindex: false });
  const server = await startStaticServer(outDir);
  const chrome = await launchChrome();
  return {
    origin: server.origin,
    browser: chrome.browser,
    open(url, options) { return openPage(chrome.browser, server.origin + url, options); },
    async close() {
      await chrome.close();
      await server.close();
      await rm(outDir, { recursive: true, force: true });
    },
  };
}

export const guardScript = `
window.__errors = [];
window.__copied = [];
window.addEventListener("error", (event) => window.__errors.push(String(event.message || event.error || "error")));
document.addEventListener("securitypolicyviolation", (event) => window.__errors.push(event.violatedDirective + " " + event.blockedURI));
`;
