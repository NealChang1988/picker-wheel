import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ABOUT_LINE, BACKLINKS, COIN_NOTE, DISCLAIMER, FEATURED, INFO_PAGES, LASTMOD, NOT_FOUND, PAGES, RNG_SENTENCE, SITE_NAME, TD_NOTE, absoluteUrl, contentPages, featuredPages, moreToolGroups, navGroups, ogImagePath, pageByTool, relatedTools, translationSet } from "../src/site.config.js";
import { round46ArticleHtml } from "../src/ui/round46-html.js";
import { round46Copy } from "../src/data/round46.js";
import { getCopy } from "../src/data/copy.js";
import { labels } from "../src/data/labels.js";
import { message } from "../src/core/messages.js";
import { LIST_TOOLS } from "../src/site.config.js";
import { encodePng, paintIcon, paintOg } from "./png.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function esc(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function resolveSiteUrl(input) {
  if (!input) {
    console.warn("SITE_URL is not set; using http://127.0.0.1:8787");
    return "http://127.0.0.1:8787";
  }
  let url;
  try {
    url = new URL(input);
  } catch {
    throw new Error("SITE_URL is not a valid absolute URL");
  }
  if (url.username || url.password) throw new Error("SITE_URL must not contain credentials");
  if (url.pathname !== "/" && url.pathname !== "") throw new Error("SITE_URL must not contain a path");
  if (url.search || url.hash) throw new Error("SITE_URL must not contain a query or hash");
  if (url.protocol !== "http:" && url.protocol !== "https:") throw new Error("SITE_URL must be http or https");
  return url.origin;
}

function iconSvg() {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <rect width="32" height="32" rx="6" fill="#f6f4ef"/>
  <circle cx="16" cy="16" r="12" fill="#0f5c59"/>
  <path d="M16 4 A12 12 0 0 1 28 16 L16 16 Z" fill="#f2c14e"/>
  <path d="M16 16 L28 16 A12 12 0 0 1 16 28 Z" fill="#c45c3e"/>
  <circle cx="16" cy="16" r="3" fill="#ffffff"/>
</svg>`;
}

function howIcon(index) {
  const paths = [
    `<circle cx="12" cy="12" r="8" fill="none" stroke="#0f5c59" stroke-width="2"/><path d="M12 6 v6 l4 2" fill="none" stroke="#0f5c59" stroke-width="2"/>`,
    `<rect x="4" y="4" width="16" height="16" rx="2" fill="none" stroke="#0f5c59" stroke-width="2"/><path d="M8 12 h8" stroke="#c45c3e" stroke-width="2"/>`,
    `<path d="M6 16 l4 4 8-10" fill="none" stroke="#0f5c59" stroke-width="2"/>`,
  ];
  return `<svg class="how-icon" viewBox="0 0 24 24" width="32" height="32" aria-hidden="true">${paths[index]}</svg>`;
}

function navHtml(page) {
  const L = labels(page.lang);
  const groups = navGroups(page.lang);
  const desktop = groups.map((group) => {
    if (group.plain) {
      const only = group.tools[0];
      const current = only.path === page.path ? ` aria-current="page"` : "";
      return `<a class="nav-direct" href="${esc(only.path)}"${current}>${esc(only.toolName)}</a>`;
    }
    const current = group.tools.some((item) => item.path === page.path) ? " is-current" : "";
    const links = group.tools.map((item) => `<a class="menu-row" href="${esc(item.path)}"${item.path === page.path ? ` aria-current="page"` : ""}>${esc(item.toolName)}</a>`).join("");
    return `<div class="nav-group${current}" data-nav-group="${esc(group.id)}"><button type="button" class="nav-group-btn" aria-expanded="false" aria-controls="desk-${esc(group.id)}">${esc(group.label)}</button><div class="nav-panel" id="desk-${esc(group.id)}">${links}</div></div>`;
  }).join("");
  const mobile = groups.map((group) => {
    const links = group.tools.map((item) => `<a class="menu-row" href="${esc(item.path)}"${item.path === page.path ? ` aria-current="page"` : ""}>${esc(item.toolName)}</a>`).join("");
    const label = group.plain ? "" : `<p class="group-label">${esc(group.label)}</p>`;
    return `${label}${links}`;
  }).join("");
  const langs = page.englishOnly
    ? [
      `<a href="/" hreflang="en" aria-current="true" aria-label="English homepage">EN home</a>`,
      `<a href="/es/" hreflang="es" aria-label="Spanish homepage">ES home</a>`,
      `<a href="/fr/" hreflang="fr" aria-label="French homepage">FR home</a>`,
      `<a href="/ja/" hreflang="ja" aria-label="Japanese homepage">JA home</a>`,
    ].join("")
    : (page.tool ? translationSet(page.tool) : [{ lang: "en", path: page.path }]).map((item) => {
      const code = item.lang === "ja" ? "日本語" : item.lang.toUpperCase();
      const current = item.lang === page.lang ? ` aria-current="true"` : "";
      return `<a href="${esc(item.path)}" hreflang="${esc(item.lang)}"${current}>${esc(code)}</a>`;
    }).join("");
  const home = pageByTool(page.lang, "wheel")?.path || "/";
  return `<header class="site-header">
    <a class="brand" href="${esc(home)}">${esc(SITE_NAME)}</a>
    <button type="button" class="menu-toggle" id="menu-toggle" aria-expanded="false" aria-controls="menu-panel"><span aria-hidden="true">☰</span> ${esc(L.menu)}</button>
    <nav class="desktop-nav" aria-label="${esc(L.tools)}">${desktop}</nav>
    <nav class="lang-switch" aria-label="${esc(L.languages)}">${langs}</nav>
  </header>
  <div class="menu-backdrop" id="menu-backdrop" hidden></div>
  <nav class="mobile-panel" id="menu-panel" hidden aria-label="${esc(L.menu)}">
    <div class="mobile-head"><button type="button" id="menu-close" aria-label="${esc(L.close)}">X</button></div>
    ${mobile}
  </nav>`;
}

function footerHtml(lang) {
  const L = labels(lang);
  return `<footer>
    <a href="mailto:alan.chang198807@gmail.com">${esc(L.feedback)}</a>
    <a href="/about">${esc(L.about)}</a>
    <a href="/privacy">${esc(L.privacy)}</a>
    <p class="tip">${esc(L.tip)}</p>
  </footer>`;
}

function toolJsonLd(page, siteUrl) {
  if (!page.tool) return "";
  const data = page.extension ? {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: page.toolName,
    description: page.description,
    url: absoluteUrl(siteUrl, page.path),
    inLanguage: "en",
    applicationCategory: ["rps", "bracket", "draft"].includes(page.tool) ? "GameApplication" : "UtilitiesApplication",
    operatingSystem: "Any (web browser)",
    isAccessibleForFree: true,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  } : {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: page.toolName,
    description: page.description,
    url: absoluteUrl(siteUrl, page.path),
    inLanguage: page.lang,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any",
    browserRequirements: "Requires JavaScript. Runs locally in your browser.",
    isAccessibleForFree: true,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  };
  const crumbs = page.extension ? {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl(siteUrl, "/") },
      { "@type": "ListItem", position: 2, name: page.toolName, item: absoluteUrl(siteUrl, page.path) },
    ],
  } : null;
  return `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>${crumbs ? `<script type="application/ld+json">${JSON.stringify(crumbs).replace(/</g, "\\u003c")}</script>` : ""}`;
}

function headHtml(page, siteUrl, noindex) {
  const url = absoluteUrl(siteUrl, page.path === "/404.html" ? "/404.html" : page.path);
  const image = absoluteUrl(siteUrl, ogImagePath(page.tool));
  const alternates = page.englishOnly
    ? `<link rel="alternate" hreflang="en" href="${esc(absoluteUrl(siteUrl, page.path))}"><link rel="alternate" hreflang="x-default" href="${esc(absoluteUrl(siteUrl, page.path))}">`
    : page.tool ? translationSet(page.tool).map((item) => `<link rel="alternate" hreflang="${esc(item.lang)}" href="${esc(absoluteUrl(siteUrl, item.path))}">`).join("") + `<link rel="alternate" hreflang="x-default" href="${esc(absoluteUrl(siteUrl, translationSet(page.tool)[0].path))}">` : "";
  return `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(page.title)}</title>
<meta name="description" content="${esc(page.description)}">
<link rel="canonical" href="${esc(url)}">
${noindex ? `<meta name="robots" content="noindex">` : ""}
<meta property="og:title" content="${esc(page.title)}">
<meta property="og:description" content="${esc(page.description)}">
<meta property="og:type" content="website">
<meta property="og:url" content="${esc(url)}">
<meta property="og:image" content="${esc(image)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon-32.png" type="image/png" sizes="32x32">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="stylesheet" href="/styles.css">
<script src="/assets/analytics.js"></script>
${toolJsonLd(page, siteUrl)}
${alternates}`;
}

function backlinkHtml(page) {
  const links = BACKLINKS[page.path];
  if (!links) return "";
  const bits = links.map(([href, name]) => `<a href="${esc(href)}">${esc(name)} (English)</a>`).join(", ");
  return `<p class="backlink-note">Also useful in English: ${bits}.</p>`;
}

function toolMain(page) {
  if (page.extension) {
    const copy = round46Copy(page.tool);
    const related = relatedTools(page.lang, page.tool);
    const relatedLinks = related.map((item) => `<a href="${esc(item.path)}">${esc(item.toolName)}</a>`).join("");
    return `<main class="extension-page">
    <h1>${esc(page.h1)}</h1>
    <p class="intro">${esc(copy.intro)}</p>
    <div id="tool" class="tool-slot">${round46ArticleHtml(page.tool, relatedLinks)}</div>
    <p class="disclaimer">${esc(DISCLAIMER.en)}</p>
    <p class="secure">${esc(RNG_SENTENCE.en)}</p>
  </main>`;
  }
  const copy = getCopy(page.lang, page.tool);
  const L = labels(page.lang);
  const home = page.tool === "wheel";
  const featured = home ? `<nav class="featured" aria-label="${esc(L.moreTools)}">${featuredPages(page.lang).map((item) => `<a href="${esc(item.path)}">${esc(item.toolName)}</a>`).join("")}</nav>` : "";
  const more = home ? `<section class="more-tools"><h2>${esc(L.moreTools)}</h2>${moreToolGroups(page.lang).map((group) => `<div><h3>${esc(group.label)}</h3><div class="more-links">${group.tools.map((item) => `<a href="${esc(item.path)}">${esc(item.toolName)}</a>`).join("")}</div></div>`).join("")}</section>` : "";
  const related = relatedTools(page.lang, page.tool);
  const storageKey = LIST_TOOLS.has(page.tool) ? "listSaved" : "settingsSaved";
  const extra = page.tool === "coin" ? `<p class="coin-note">${esc(COIN_NOTE[page.lang])}</p>` : page.tool === "td" ? `<p class="td-note">${esc(TD_NOTE[page.lang])}</p>` : "";
  const hint = page.tool === "wheel" || page.tool === "food" || page.tool === "yesno" || page.tool === "numwheel" || page.tool === "td" ? `<p class="spin-hint">${esc(message(page.lang, "howToSpin"))}</p>` : "";
  const homeBlock = home ? `<div class="home-and-tool"><div id="tool" class="tool-slot"></div>${featured}${more}</div>` : `<div id="tool" class="tool-slot"></div>`;
  return `<main>
    <h1>${esc(page.title)}</h1>
    <p class="intro">${esc(copy.intro)}</p>
    ${homeBlock}
    <div class="preamble">
      <p class="secure">${esc(RNG_SENTENCE[page.lang])}</p>
      <p class="storage">${esc(message(page.lang, storageKey))}</p>
      <p class="limits">${esc(copy.limit)}</p>
      ${extra}
      ${hint}
      ${backlinkHtml(page)}
    </div>
    <section class="how"><h2>${esc(L.how)}</h2><div class="how-grid">${copy.how.map((sentence, index) => `<div class="how-cell">${howIcon(index)}<p>${esc(sentence)}</p></div>`).join("")}</div></section>
    <section class="example"><h2>${esc(L.before)} / ${esc(L.after)}</h2><div class="example-grid"><div class="example-card"><h3>${esc(L.before)}</h3><pre>${esc(copy.example.before)}</pre></div><div class="example-card"><h3>${esc(L.after)}</h3><pre>${esc(copy.example.after)}</pre></div></div></section>
    <section class="faq"><h2>${esc(L.faq)}</h2>${copy.faq.map((item) => `<details><summary>${esc(item.q)}</summary><p>${esc(item.a)}</p></details>`).join("")}</section>
    <p class="disclaimer">${esc(DISCLAIMER[page.lang])}</p>
    <nav class="related" aria-label="${esc(L.related)}"><h2>${esc(L.related)}</h2><div class="related-links">${related.map((item) => `<a href="${esc(item.path)}">${esc(item.toolName)}</a>`).join("")}</div></nav>
  </main>`;
}

function infoMain(page) {
  if (page.path === "/about") {
    return `<main><h1>About</h1>
      <p>${esc(SITE_NAME)} is free. The lists you type and the settings you choose stay in this browser.</p>
      <p>A small independent project made this site. The way to get in touch is email.</p>
      <p>${esc(ABOUT_LINE)}</p>
    </main>`;
  }
  if (page.path === "/privacy") {
    return `<main><h1>Privacy</h1>
      <p>Lists and settings are saved only in this browser's local storage and are never sent to a server.</p>
      <p>The share link keeps the list after #, which browsers do not send to servers. Links never contain a result.</p>
      <p>The result history lives only while the page is open.</p>
      <p>This site uses privacy-focused Google Analytics 4 for aggregate traffic counts. Ad personalization is disabled. Analytics does not collect query parameters or the lists and items you type. All tool data stays in the browser.</p>
      <p>Google Analytics may set cookies used only for those aggregate counts.</p>
      <p>The site may show third-party ads (for example Google AdSense) in the future, which would use cookies, and this page will be updated before that happens.</p>
      <p>The newer English game and generator pages also save lists and settings in this browser under the same local storage keys. Nothing typed on those pages is uploaded.</p>
      <p>You can contact the project by email.</p>
    </main>`;
  }
  return `<main><h1>${esc(page.title)}</h1><p>This address is not a tool on this site.</p><p><a class="btn" href="/">${esc(labels("en").home)}</a></p></main>`;
}

function pageHtml(page, siteUrl, noindex) {
  const body = page.tool ? toolMain(page) : infoMain(page);
  const attrs = `lang="${esc(page.lang)}" data-lang="${esc(page.lang)}" data-path="${esc(page.path)}"${page.tool ? ` data-tool="${esc(page.tool)}"` : ""}`;
  return `<!DOCTYPE html>
<html ${attrs}>
<head>
${headHtml(page, siteUrl, noindex)}
</head>
<body data-lang="${esc(page.lang)}" data-path="${esc(page.path)}"${page.tool ? ` data-tool="${esc(page.tool)}"` : ""}>
${navHtml(page)}
<div id="live" class="visually-hidden" aria-live="polite"></div>
${body}
${footerHtml(page.lang)}
<script type="module" src="/src/ui/boot.js"></script>
</body>
</html>`;
}

function writePage(outDir, page, html) {
  if (page.path === "/") writeFileSync(path.join(outDir, "index.html"), html);
  else if (page.path.endsWith(".html")) writeFileSync(path.join(outDir, page.path.slice(1)), html);
  else if (!page.path.endsWith("/")) writeFileSync(path.join(outDir, `${page.path.slice(1)}.html`), html);
  else {
    const dir = path.join(outDir, page.path.replace(/^\//, "").replace(/\/$/, ""));
    mkdirSync(dir, { recursive: true });
    writeFileSync(path.join(dir, "index.html"), html);
  }
}

function sitemap(siteUrl) {
  const urls = contentPages().map((page) => {
    const loc = absoluteUrl(siteUrl, page.path);
    const lastmod = LASTMOD[page.path] ? `\n    <lastmod>${LASTMOD[page.path]}</lastmod>` : "";
    const links = page.englishOnly
      ? `    <xhtml:link rel="alternate" hreflang="en" href="${loc}"/>\n    <xhtml:link rel="alternate" hreflang="x-default" href="${loc}"/>`
      : page.tool ? translationSet(page.tool).map((item) => `    <xhtml:link rel="alternate" hreflang="${item.lang}" href="${absoluteUrl(siteUrl, item.path)}"/>`).join("\n") + `\n    <xhtml:link rel="alternate" hreflang="x-default" href="${absoluteUrl(siteUrl, translationSet(page.tool)[0].path)}"/>` : "";
    return `  <url>\n    <loc>${loc}</loc>${lastmod}\n${links}\n  </url>`;
  }).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`;
}

export function buildSite({ outDir, siteUrl, noindex }) {
  const origin = resolveSiteUrl(siteUrl);
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });
  for (const page of [...PAGES, ...INFO_PAGES, NOT_FOUND]) writePage(outDir, page, pageHtml(page, origin, Boolean(noindex)));
  cpSync(path.join(ROOT, "src", "core"), path.join(outDir, "src", "core"), { recursive: true });
  cpSync(path.join(ROOT, "src", "data"), path.join(outDir, "src", "data"), { recursive: true });
  cpSync(path.join(ROOT, "src", "ui"), path.join(outDir, "src", "ui"), { recursive: true });
  cpSync(path.join(ROOT, "src", "site.config.js"), path.join(outDir, "src", "site.config.js"));
  cpSync(path.join(ROOT, "src", "styles.css"), path.join(outDir, "styles.css"));
  mkdirSync(path.join(outDir, "assets"), { recursive: true });
  cpSync(path.join(ROOT, "src", "analytics.js"), path.join(outDir, "assets", "analytics.js"));
  writeFileSync(path.join(outDir, "favicon.svg"), iconSvg());
  writeFileSync(path.join(outDir, "favicon-32.png"), paintIcon(32));
  writeFileSync(path.join(outDir, "apple-touch-icon.png"), paintIcon(180));
  mkdirSync(path.join(outDir, "icons"), { recursive: true });
  writeFileSync(path.join(outDir, "icons", "icon-192.png"), paintIcon(192));
  writeFileSync(path.join(outDir, "icons", "icon-512.png"), paintIcon(512));
  writeFileSync(path.join(outDir, "icons", "icon-512-maskable.png"), paintIcon(512, true));
  mkdirSync(path.join(outDir, "og"), { recursive: true });
  for (const tool of new Set(PAGES.map((page) => page.tool))) writeFileSync(path.join(outDir, "og", `${tool}.png`), paintOg(tool));
  writeFileSync(path.join(outDir, "og", "default.png"), paintOg("default"));
  writeFileSync(path.join(outDir, "manifest.webmanifest"), JSON.stringify({
    name: SITE_NAME,
    short_name: SITE_NAME,
    start_url: "/",
    display: "standalone",
    background_color: "#f6f4ef",
    theme_color: "#0f5c59",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-512-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  }, null, 2));
  const robots = noindex
    ? "User-agent: *\nDisallow: /\n"
    : `User-agent: *\nAllow: /\n\nUser-agent: Googlebot\nAllow: /\n\nUser-agent: Bingbot\nAllow: /\n\nUser-agent: OAI-SearchBot\nAllow: /\n\nUser-agent: ChatGPT-User\nAllow: /\n\nUser-agent: PerplexityBot\nAllow: /\n\nUser-agent: Claude-SearchBot\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`;
  writeFileSync(path.join(outDir, "robots.txt"), robots);
  writeFileSync(path.join(outDir, "sitemap.xml"), sitemap(origin));
  const headers = [
    "/*",
    "  Content-Security-Policy: default-src 'self'; script-src 'self' https://www.googletagmanager.com; style-src 'self'; img-src 'self' data: blob: https://www.google-analytics.com https://*.google-analytics.com https://www.google.com https://www.googletagmanager.com; font-src 'self'; connect-src https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com https://www.google.com; form-action 'none'; base-uri 'self'; frame-ancestors 'none'; object-src 'none'",
    "  X-Content-Type-Options: nosniff",
    "  Referrer-Policy: strict-origin",
    noindex ? "  X-Robots-Tag: noindex" : "",
  ].filter(Boolean).join("\n") + "\n";
  writeFileSync(path.join(outDir, "_headers"), headers);
  return { outDir, siteUrl: origin, noindex: Boolean(noindex) };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const noindex = ["1", "true", "TRUE"].includes(process.env.NOINDEX || "");
  buildSite({ outDir: path.join(ROOT, "dist"), siteUrl: process.env.SITE_URL || "", noindex });
}
