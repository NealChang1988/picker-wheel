import { el, live, copyText, downloadBlob, bareUrl } from "./dom.js";
import { encodeShareHash, shareUrlTooLong } from "../core/share.js";
import { toCsv } from "../core/csv.js";
import { formatTimestamp, slugify } from "../core/format.js";
import { message } from "../core/messages.js";

const TAKE = {
  wheel: ["result", "link", "csv", "image", "send"],
  food: ["result", "link", "csv", "image", "send"],
  numwheel: ["result", "link", "csv", "image", "send"],
  name: ["result", "link", "csv", "print", "send"],
  list: ["result", "link", "csv", "txt", "print", "send"],
  coin: ["result", "send"],
  yesno: ["result", "send"],
  letter: ["result", "send"],
  rng: ["result", "csv", "send"],
  dice: ["result", "send"],
  card: ["result", "send"],
  team: ["result", "link", "csv", "image", "print", "send"],
  td: ["result", "send"],
};

function needsResult(kind) {
  return kind === "result" || kind === "csv" || kind === "image" || kind === "print" || kind === "send";
}

export function resultCardBlob(title, result) {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 630;
  const pen = canvas.getContext("2d");
  pen.fillStyle = "#f6f4ef";
  pen.fillRect(0, 0, 1200, 630);
  pen.fillStyle = "#0f5c59";
  pen.beginPath();
  pen.arc(210, 315, 150, 0, Math.PI * 2);
  pen.fill();
  pen.fillStyle = "#c45c3e";
  pen.fillRect(400, 70, 18, 490);
  pen.fillStyle = "#1c2430";
  pen.font = "600 42px sans-serif";
  pen.fillText(title, 450, 140);
  pen.font = "700 64px sans-serif";
  const lines = String(result || "").split("\n").slice(0, 6);
  lines.forEach((line, index) => pen.fillText(line.slice(0, 42), 450, 240 + index * 72));
  return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob), "image/png"));
}

export function teamsImageBlob(title, teams) {
  const width = 1200;
  const height = Math.max(320, 120 + teams.reduce((sum, team) => sum + 56 + team.names.length * 36, 0));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const pen = canvas.getContext("2d");
  pen.fillStyle = "#f6f4ef";
  pen.fillRect(0, 0, width, height);
  pen.fillStyle = "#0f5c59";
  pen.fillRect(0, 0, 16, height);
  pen.fillStyle = "#1c2430";
  pen.font = "700 42px sans-serif";
  pen.fillText(title, 48, 64);
  let y = 120;
  teams.forEach((team) => {
    pen.font = "700 32px sans-serif";
    pen.fillText(`${team.name} (${team.names.length})`, 48, y);
    y += 40;
    pen.font = "28px sans-serif";
    team.names.forEach((name) => {
      pen.fillText(name, 72, y);
      y += 36;
    });
    y += 16;
  });
  return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob), "image/png"));
}

export function mountActions(parent, ctx) {
  const L = ctx.labels;
  const kinds = TAKE[ctx.tool];
  const take = el("div", { "data-group": "take", class: "stack" }, [el("h2", { text: L.take })]);
  const reason = el("p", { id: "need-result", class: "note" });
  take.append(reason);
  const buttons = {};
  const add = (id, text, className = "") => {
    const button = el("button", { type: "button", id, class: className, "data-control": id, text });
    buttons[id] = button;
    return button;
  };
  const row = el("div", { class: "row" });
  if (kinds.includes("result")) row.append(add("btn-copy-result", L.copyResult));
  if (kinds.includes("link")) row.append(add("btn-copy-link", L.copyLink, "secondary"));
  if (kinds.includes("csv")) row.append(add("btn-csv", L.csv, "secondary"));
  if (kinds.includes("txt")) row.append(add("btn-txt", L.txt, "secondary"));
  if (kinds.includes("image")) row.append(add("btn-image", L.image, "secondary"));
  if (kinds.includes("print")) row.append(add("btn-print", L.print, "secondary"));
  if (kinds.includes("send") && typeof navigator.share === "function") row.append(add("btn-send", L.send, "secondary"));
  take.append(row, el("p", { class: "note", text: message(ctx.lang, "filesLocal") }));

  const share = el("div", { "data-group": "share", class: "stack" }, [el("h2", { text: L.share })]);
  const shareRow = el("div", { class: "row" });
  const wa = el("a", { id: "btn-whatsapp", class: "btn", "data-control": "btn-whatsapp", target: "_blank", rel: "noopener noreferrer", text: L.whatsapp });
  const discord = el("a", { id: "btn-discord", class: "btn secondary", "data-control": "btn-discord", href: "https://discord.com/channels/@me", target: "_blank", rel: "noopener noreferrer", text: L.discord });
  const x = el("a", { id: "btn-x", class: "btn secondary", "data-control": "btn-x", target: "_blank", rel: "noopener noreferrer", text: L.x });
  const toolLink = add("btn-copy-tool-link", L.toolLink, "secondary");
  shareRow.append(wa, discord, x, toolLink);
  share.append(shareRow);
  parent.append(take, share);

  function paintLinks() {
    const url = bareUrl();
    wa.href = `https://wa.me/?text=${encodeURIComponent(`${ctx.toolName} ${url}`)}`;
    x.href = `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(ctx.title)}`;
  }
  paintLinks();

  async function guard(button, work, done) {
    const label = button.dataset.label || button.textContent;
    button.dataset.label = label;
    button.textContent = message(ctx.lang, "preparing");
    button.disabled = true;
    try {
      await work();
      live(done);
    } catch {
      live(done);
    } finally {
      button.textContent = label;
      refresh();
    }
  }

  buttons["btn-copy-result"]?.addEventListener("click", () => guard(buttons["btn-copy-result"], async () => {
    await copyText(`${ctx.resultLines().join("\n")}\n${bareUrl()}`);
  }, message(ctx.lang, "resultCopied")));

  buttons["btn-copy-link"]?.addEventListener("click", () => guard(buttons["btn-copy-link"], async () => {
    const hash = await encodeShareHash(ctx.shareState());
    await copyText(bareUrl() + hash);
  }, message(ctx.lang, "linkCopied")));

  buttons["btn-csv"]?.addEventListener("click", () => guard(buttons["btn-csv"], async () => {
    const csv = toCsv(ctx.csvRows());
    downloadBlob(new Blob([csv], { type: "text/csv;charset=utf-8" }), `${slugify(ctx.toolName)}-${ctx.csvName || "history"}.csv`);
  }, message(ctx.lang, "csvDownloaded")));

  buttons["btn-txt"]?.addEventListener("click", () => guard(buttons["btn-txt"], async () => {
    downloadBlob(new Blob([ctx.plainText()], { type: "text/plain;charset=utf-8" }), `${slugify(ctx.toolName)}-list.txt`);
  }, message(ctx.lang, "txtDownloaded")));

  buttons["btn-image"]?.addEventListener("click", () => guard(buttons["btn-image"], async () => {
    const blob = ctx.tool === "team" ? await teamsImageBlob(ctx.toolName, ctx.imageTeams()) : await resultCardBlob(ctx.toolName, ctx.resultLines().join("\n"));
    downloadBlob(blob, `${slugify(ctx.toolName)}-${ctx.tool === "team" ? "teams" : "result"}.png`);
  }, message(ctx.lang, "imageDownloaded")));

  buttons["btn-print"]?.addEventListener("click", () => {
    const button = buttons["btn-print"];
    button.textContent = message(ctx.lang, "preparing");
    button.disabled = true;
    window.print();
    button.textContent = L.print;
    refresh();
    live(L.print);
  });

  buttons["btn-send"]?.addEventListener("click", () => guard(buttons["btn-send"], async () => {
    await navigator.share({ title: ctx.toolName, text: ctx.resultLines().join("\n"), url: bareUrl() });
  }, message(ctx.lang, "resultCopied")));

  wa.addEventListener("click", () => live(L.whatsapp));
  x.addEventListener("click", () => live(L.x));
  discord.addEventListener("click", () => {
    copyText(bareUrl()).finally(() => live(message(ctx.lang, "discordCopied")));
  });
  toolLink.addEventListener("click", () => guard(toolLink, async () => {
    await copyText(bareUrl());
  }, message(ctx.lang, "toolCopied")));

  function refresh() {
    const ready = Boolean(ctx.hasResult());
    const first = ctx.wheelLike ? message(ctx.lang, "spinFirst") : message(ctx.lang, "pickFirst");
    reason.textContent = ready ? "" : first;
    for (const kind of kinds) {
      const id = kind === "result" ? "btn-copy-result" : kind === "link" ? "btn-copy-link" : kind === "csv" ? "btn-csv" : kind === "txt" ? "btn-txt" : kind === "image" ? "btn-image" : kind === "print" ? "btn-print" : "btn-send";
      const button = buttons[id];
      if (!button) continue;
      if (kind === "link") {
        const tooBig = ctx.linkTooBig?.() || false;
        button.disabled = tooBig;
        continue;
      }
      if (needsResult(kind)) button.disabled = !ready;
    }
    paintLinks();
  }

  ctx.refreshActions = refresh;
  ctx.linkTooBig = ctx.linkTooBig || (() => false);
  refresh();
  return { refresh, setLinkDisabled(disabled, note) {
    if (!buttons["btn-copy-link"]) return;
    buttons["btn-copy-link"].disabled = disabled;
    if (disabled && note) reason.textContent = note;
  }, async checkLinkSize() {
    if (!buttons["btn-copy-link"]) return;
    const hash = await encodeShareHash(ctx.shareState());
    const tooBig = shareUrlTooLong(bareUrl() + hash);
    buttons["btn-copy-link"].disabled = tooBig;
    if (tooBig) reason.textContent = message(ctx.lang, "linkBig");
    else if (!ctx.hasResult()) reason.textContent = ctx.wheelLike ? message(ctx.lang, "spinFirst") : message(ctx.lang, "pickFirst");
    else if (reason.textContent === message(ctx.lang, "linkBig")) reason.textContent = "";
  } };
}
