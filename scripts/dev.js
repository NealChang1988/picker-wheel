import { createServer } from "node:http";
import { createReadStream, existsSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildSite } from "./build.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "dist");
buildSite({ outDir, siteUrl: process.env.SITE_URL || "http://127.0.0.1:8787", noindex: false });
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".xml": "application/xml", ".txt": "text/plain; charset=utf-8" };

createServer((req, res) => {
  const url = new URL(req.url, "http://127.0.0.1");
  let pathname = decodeURIComponent(url.pathname);
  let file = path.join(outDir, pathname);
  if (pathname.endsWith("/")) file = path.join(file, "index.html");
  else if (!path.extname(file)) {
    if (existsSync(`${file}.html`)) file = `${file}.html`;
    else if (existsSync(path.join(file, "index.html"))) file = path.join(file, "index.html");
  }
  if (!file.startsWith(outDir) || !existsSync(file) || statSync(file).isDirectory()) {
    res.writeHead(404, { "content-type": "text/html; charset=utf-8" });
    createReadStream(path.join(outDir, "404.html")).pipe(res);
    return;
  }
  res.writeHead(200, { "content-type": types[path.extname(file)] || "application/octet-stream" });
  createReadStream(file).pipe(res);
}).listen(8787, "127.0.0.1", () => {
  console.log("http://127.0.0.1:8787");
});
