import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdtemp, rm } from "node:fs/promises";
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { buildSite } from "../scripts/build.js";
import { ABOUT_LINE, COIN_NOTE, DISCLAIMER, INFO_PAGES, PAGES, RNG_SENTENCE, SITE_NAME, TD_NOTE, contentPages, navGroups, relatedTools } from "../src/site.config.js";
import { DECKS, DECK_KEYS } from "../src/data/decks.js";
import { BANNED, BRANDS, RISKY, stripAllowed } from "./helpers/banned.js";

const out = await mkdtemp(path.join(tmpdir(), "pw-site-"));
const built = buildSite({ outDir: out, siteUrl: "https://example.com", noindex: false });
const noindexDir = await mkdtemp(path.join(tmpdir(), "pw-noindex-"));
buildSite({ outDir: noindexDir, siteUrl: "https://example.com", noindex: true });

function walk(dir, outFiles = []) {
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) walk(full, outFiles);
    else outFiles.push(full);
  }
  return outFiles;
}
function read(file) { return readFileSync(file, "utf8"); }
function decode(value) {
  return value.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, "\"");
}
function attr(html, tag, key) {
  const match = html.match(new RegExp(`<${tag}[^>]*${key}="([^"]*)"`, "i"));
  return match ? decode(match[1]) : "";
}
function meta(html, name) {
  const tags = [...html.matchAll(/<meta\s+[^>]*>/gi)].map((item) => item[0]);
  const tag = tags.find((item) => item.includes(`name="${name}"`) || item.includes(`property="${name}"`));
  return tag ? decode(tag.match(/content="([^"]*)"/)?.[1] || "") : "";
}
function fileFor(pagePath) {
  if (pagePath === "/") return path.join(out, "index.html");
  if (pagePath.endsWith(".html")) return path.join(out, pagePath.slice(1));
  if (!pagePath.endsWith("/")) return path.join(out, `${pagePath.slice(1)}.html`);
  return path.join(out, pagePath.replace(/^\//, ""), "index.html");
}

test("package.json exposes only wrangler", () => {
  const pkg = JSON.parse(readFileSync("package.json", "utf8"));
  assert.deepEqual(Object.keys(pkg.dependencies || {}), []);
  assert.deepEqual(Object.keys(pkg.devDependencies), ["wrangler"]);
});

test("SITE_NAME is a single source constant", () => {
  const hits = [];
  for (const root of ["src", "scripts"]) {
    for (const file of walk(root)) {
      if (!/\.(js|css|md)$/.test(file)) continue;
      if (file.endsWith(`${path.sep}site.config.js`)) continue;
      if (read(file).includes("Random Pickers")) hits.push(file);
    }
  }
  assert.deepEqual(hits, []);
});

test("every listed page exists with the exact title, h1, and social tags", () => {
  const titles = new Set();
  const descriptions = new Set();
  for (const page of [...PAGES, ...INFO_PAGES, { ...built, path: "/404.html", title: "Page not found", description: read(fileFor("/404.html")).match(/name="description" content="([^"]*)"/)[1], lang: "en", tool: null }]) {
    const pagePath = page.path || "/404.html";
  }
  const pages = [...contentPages(), { path: "/404.html", lang: "en", tool: null, title: "Page not found" }];
  for (const page of pages) {
    const html = read(fileFor(page.path));
    const title = decode(html.match(/<title>([^<]*)<\/title>/)[1]);
    const h1 = decode(html.match(/<h1>([^<]*)<\/h1>/)[1]);
    assert.equal(title, page.title);
    assert.equal(h1, page.h1 || page.title);
    assert.equal(meta(html, "og:title"), page.title);
    assert.equal(attr(html, "html", "lang"), page.lang);
    assert.match(html, /name="viewport"/);
    assert.match(html, /rel="canonical"/);
    assert.ok(meta(html, "description").length >= 120 && meta(html, "description").length <= 160);
    assert.equal(meta(html, "og:type"), "website");
    assert.match(meta(html, "og:url"), /^https:\/\/example\.com/);
    assert.match(meta(html, "og:image"), /^https:\/\/example\.com\/og\/.+\.png$/);
    assert.equal(meta(html, "twitter:card"), "summary_large_image");
    assert.match(html, /rel="manifest"/);
    assert.match(html, /favicon\.svg/);
    assert.equal(titles.has(title), false);
    assert.equal(descriptions.has(meta(html, "description")), false);
    titles.add(title);
    descriptions.add(meta(html, "description"));
    assert.match(html, /mailto:alan\.chang198807@gmail\.com/);
    assert.equal(html.includes("<form"), false);
    assert.equal(/<script(?![^>]*\ssrc=)(?![^>]*type="application\/ld\+json")[^>]*>[\s\S]*?<\/script>/.test(html), false);
    assert.equal(/<script[^>]+src="https?:/.test(html), false);
    assert.equal(html.includes("aggregateRating"), false);
    assert.equal(html.includes("FAQPage"), false);
    assert.equal(html.includes("HowTo"), false);
    assert.match(html, /<script src="\/assets\/analytics\.js"><\/script>/);
    assert.equal(html.includes("gtag('event', 'page_view')"), false);
    assert.equal(html.includes('gtag("event", "page_view")'), false);
  }
});

test("hreflang sets, language switcher, sitemap, and robots", () => {
  for (const page of PAGES) {
    const html = read(fileFor(page.path));
    const set = PAGES.filter((item) => item.tool === page.tool);
    const switcher = html.match(/class="lang-switch"[\s\S]*?<\/nav>/)[0];
    if (page.englishOnly) {
      assert.match(html, /hreflang="en"/);
      assert.match(html, new RegExp(`hreflang="x-default" href="https://example.com${page.path}"`));
      assert.equal(html.includes('hreflang="es" href="https://example.com/online'), false);
      assert.match(switcher, /href="\/"/);
      assert.match(switcher, /href="\/es\/"/);
      assert.match(switcher, /href="\/fr\/"/);
      assert.match(switcher, /href="\/ja\/"/);
      assert.match(switcher, /aria-label="English homepage"/);
      assert.match(switcher, /EN home/);
      assert.match(switcher, /JA home/);
      assert.equal((switcher.match(/<a /g) || []).length, 4);
    } else {
      for (const item of set) {
        assert.match(html, new RegExp(`hreflang="${item.lang}" href="https://example.com${item.path === "/" ? "/" : item.path}"`));
      }
      assert.match(html, /hreflang="x-default" href="https:\/\/example\.com\//);
      for (const item of set) assert.match(switcher, new RegExp(`href="${item.path}"`));
      assert.equal((switcher.match(/<a /g) || []).length, set.length);
    }
  }
  const sitemap = read(path.join(out, "sitemap.xml"));
  assert.equal((sitemap.match(/<loc>/g) || []).length, 51);
  assert.match(sitemap, /https:\/\/example\.com\/sitemap\.xml|https:\/\/example\.com\//);
  assert.equal(sitemap.includes("noindex"), false);
  assert.equal(sitemap.includes('hreflang="de"'), false);
  assert.equal(sitemap.includes('hreflang="zh"'), false);
  const robots = read(path.join(out, "robots.txt"));
  assert.match(robots, /Allow: \//);
  assert.match(robots, /Sitemap: https:\/\/example\.com\/sitemap\.xml/);
  const hidden = read(path.join(noindexDir, "robots.txt"));
  assert.match(hidden, /Disallow: \//);
  assert.match(read(fileFor("/").replace(out, noindexDir)), /name="robots" content="noindex"/);
  assert.match(read(path.join(noindexDir, "_headers")), /X-Robots-Tag: noindex/);
  const headers = read(path.join(out, "_headers"));
  assert.match(headers, /Content-Security-Policy:/);
  assert.match(headers, /script-src 'self' https:\/\/www\.googletagmanager\.com/);
  assert.equal(headers.includes("'unsafe-inline'"), false);
  assert.match(headers, /connect-src https:\/\/www\.google-analytics\.com https:\/\/\*\.google-analytics\.com https:\/\/\*\.analytics\.google\.com https:\/\/www\.googletagmanager\.com https:\/\/www\.google\.com/);
  assert.match(headers, /img-src 'self' data: blob: https:\/\/www\.google-analytics\.com https:\/\/\*\.google-analytics\.com https:\/\/www\.google\.com https:\/\/www\.googletagmanager\.com/);
  assert.match(headers, /Referrer-Policy: strict-origin(?:\n|$)/);
  assert.equal(headers.includes("strict-origin-when-cross-origin"), false);
});

test("GA4 analytics script uses consent defaults and clean URLs", () => {
  const analytics = read(path.join(out, "assets", "analytics.js"));
  assert.match(analytics, /G-29FNDWH826/);
  assert.match(analytics, /gtag\("consent", "default"/);
  assert.match(analytics, /ad_storage: "denied"/);
  assert.match(analytics, /ad_user_data: "denied"/);
  assert.match(analytics, /ad_personalization: "denied"/);
  assert.match(analytics, /analytics_storage: "granted"/);
  assert.match(analytics, /allow_google_signals: false/);
  assert.match(analytics, /allow_ad_personalization_signals: false/);
  assert.match(analytics, /restricted_data_processing: true/);
  assert.match(analytics, /window\.location\.origin \+ window\.location\.pathname/);
  assert.match(analytics, /page_location: cleanUrl/);
  assert.match(analytics, /page_path: window\.location\.pathname/);
  assert.match(analytics, /page_referrer: cleanReferrer/);
  assert.match(analytics, /send_page_view: true/);
  assert.match(analytics, /gtag\("js", new Date\(\)\)/);
  assert.match(analytics, /googletagmanager\.com\/gtag\/js\?id=/);
  assert.equal((analytics.match(/send_page_view:\s*true/g) || []).length, 1);
  assert.equal(/gtag\(\s*["']event["']\s*,\s*["']page_view["']/.test(analytics), false);
  assert.equal((analytics.match(/gtag\(\s*["']config["']/g) || []).length, 1);
});

test("tool pages include WebApplication JSON-LD without ratings", () => {
  assert.equal(PAGES.length, 49);
  for (const page of PAGES) {
    const html = read(fileFor(page.path));
    const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
    assert.equal(blocks.length, page.extension ? 2 : 1, page.path);
    const data = JSON.parse(blocks[0][1]);
    assert.equal(data["@context"], "https://schema.org");
    assert.equal(data["@type"], "WebApplication");
    assert.equal(data.name, page.toolName);
    assert.equal(data.description, page.description);
    assert.equal(data.url, page.path === "/" ? "https://example.com/" : `https://example.com${page.path}`);
    assert.equal(data.inLanguage, page.lang);
    if (page.extension) {
      assert.equal(data.operatingSystem, "Any (web browser)");
      assert.equal(data.inLanguage, "en");
    } else {
      assert.equal(data.applicationCategory, "UtilitiesApplication");
      assert.equal(data.operatingSystem, "Any");
      assert.equal(data.browserRequirements, "Requires JavaScript. Runs locally in your browser.");
    }
    assert.equal(data.isAccessibleForFree, true);
    assert.deepEqual(data.offers, { "@type": "Offer", price: "0", priceCurrency: "USD" });
    assert.equal("aggregateRating" in data, false);
    assert.equal(html.includes("aggregateRating"), false);
  }
  for (const pagePath of ["/", "/es/", "/fr/", "/ja/"]) {
    const html = read(fileFor(pagePath));
    assert.match(html, /"@type":"WebApplication"/);
  }
  for (const file of walk(out).filter((item) => item.endsWith(".html"))) {
    const html = read(file);
    assert.equal(html.includes("aggregateRating"), false, file);
    assert.equal(html.includes("FAQPage"), false, file);
    assert.equal(/"@type"\s*:\s*"HowTo"/.test(html), false, file);
  }
  for (const pagePath of ["/about", "/privacy", "/404.html"]) {
    assert.equal(read(fileFor(pagePath)).includes("application/ld+json"), false, pagePath);
  }
  assert.equal(existsSync(path.join(out, "llms.txt")), false);
});

test("privacy page explains GA4 privacy settings", () => {
  const html = read(fileFor("/privacy"));
  assert.match(html, /Google Analytics 4/);
  assert.match(html, /Ad personalization is disabled/);
  assert.match(html, /does not collect query parameters/);
  assert.match(html, /lists and items you type/);
  assert.match(html, /All tool data stays in the browser/);
  assert.match(html, /aggregate traffic counts/);
});

test("navigation groups, related links, and no extra pages", () => {
  const htmlFiles = walk(out).filter((file) => file.endsWith(".html")).map((file) => path.relative(out, file).split(path.sep).join("/"));
  const expected = new Set(["index.html", "about.html", "privacy.html", "404.html", ...PAGES.filter((page) => page.path !== "/").map((page) => `${page.path.replace(/^\//, "").replace(/\/$/, "")}/index.html`)]);
  assert.deepEqual(htmlFiles.sort(), [...expected].sort());
  const inbound = new Map();
  for (const page of contentPages()) {
    const html = read(fileFor(page.path));
    const hrefs = [...html.matchAll(/href="(\/[^"]*)"/g)].map((item) => item[1]);
    for (const href of hrefs) inbound.set(href, (inbound.get(href) || 0) + (href === page.path ? 0 : 1));
    if (!page.tool) continue;
    const related = [...html.match(/class="related"[\s\S]*?<\/nav>/)[0].matchAll(/href="(\/[^"]*)"/g)].map((item) => item[1]);
    assert.ok(related.length >= 3 && related.length <= 5, page.path);
    assert.deepEqual(related, relatedTools(page.lang, page.tool).map((item) => item.path));
  }
  for (const page of contentPages()) assert.ok((inbound.get(page.path) || 0) > 0, page.path);
  for (const lang of ["en", "es", "fr", "ja"]) {
    const home = PAGES.find((page) => page.lang === lang && page.tool === "wheel");
    const html = read(fileFor(home.path));
    const nav = html.match(/class="desktop-nav"[\s\S]*?<\/nav>/)[0];
    for (const group of navGroups(lang)) {
      if (group.plain) assert.match(nav, new RegExp(`class="nav-direct" href="${group.tools[0].path}"`));
      else {
        const block = nav.match(new RegExp(`data-nav-group="${group.id}"[\\s\\S]*?<\\/div><\\/div>`))[0];
        assert.deepEqual([...block.matchAll(/href="(\/[^"]*)"/g)].map((item) => item[1]), group.tools.map((item) => item.path));
      }
    }
  }
});

test("required sentences, banned words, decks, icons, and og images", () => {
  const allowed = [ABOUT_LINE, ...Object.values(DISCLAIMER), ...Object.values(COIN_NOTE), ...Object.values(TD_NOTE)];
  for (const page of PAGES) {
    const html = read(fileFor(page.path));
    assert.match(html, new RegExp(RNG_SENTENCE[page.lang].replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
    assert.match(html, new RegExp(DISCLAIMER[page.lang].replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
    if (page.tool === "coin") assert.match(html, new RegExp(COIN_NOTE[page.lang].replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
    if (page.tool === "td") assert.match(html, new RegExp(TD_NOTE[page.lang].replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
    const text = stripAllowed(html.replace(/<script[\s\S]*?<\/script>/g, " ").replace(/\shref="[^"]*"/g, "").replace(/\scontent="https?:[^"]*"/g, "").replace(/<[^>]+>/g, " "), allowed);
    const banned = page.extension
      ? [...BANNED[page.lang].filter((pattern) => !/\\bwins?\\b|\\bwinners?\\b|\\bwinning\\b/.test(String(pattern))), ...BRANDS]
      : [...BANNED[page.lang], ...BRANDS];
    for (const pattern of banned) {
      pattern.lastIndex = 0;
      assert.equal(pattern.test(text), false, `${page.path} ${pattern}`);
    }
  }
  assert.match(read(fileFor("/about")), new RegExp(ABOUT_LINE.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  for (const [lang, levels] of Object.entries(DECKS)) {
    for (const [difficulty, kind] of DECK_KEYS) {
      const list = levels[difficulty][kind];
      assert.ok(list.length >= 40);
      assert.equal(new Set(list).size, list.length);
      for (const question of list) {
        assert.ok([...question].length <= 200 && question.trim());
        assert.equal(RISKY.test(question), false, question);
      }
    }
  }
  const manifest = JSON.parse(read(path.join(out, "manifest.webmanifest")));
  assert.equal(manifest.name, SITE_NAME);
  assert.equal(manifest.display, "standalone");
  for (const icon of manifest.icons) assert.ok(existsSync(path.join(out, icon.src)));
  for (const file of walk(out).filter((item) => item.includes(`${path.sep}og${path.sep}`))) {
    const buf = readFileSync(file);
    assert.equal(buf.readUInt32BE(16), 1200);
    assert.equal(buf.readUInt32BE(20), 630);
  }
  assert.equal(existsSync(path.join(out, "ads.txt")), false);
  const coin = read(path.join(out, "src", "ui", "instant-app.js")).split("function coinSvg")[1].split("function dieSvg")[0];
  for (const word of ["$", "€", "£", "¥", "USD", "EUR", "LIBERTY", "GOD", "TRUST"]) assert.equal(coin.includes(word), false);
});

test.after(async () => {
  await rm(out, { recursive: true, force: true });
  await rm(noindexDir, { recursive: true, force: true });
});
