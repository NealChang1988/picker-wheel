import { pageByPath } from "../site.config.js";
import { labels } from "../data/labels.js";
import { message } from "../core/messages.js";
import { decodeShareHash } from "../core/share.js";
import { live } from "./dom.js";
import { mountWheelFamily } from "./wheel-app.js";
import { mountInstant } from "./instant-app.js";
import { mountRound46 } from "./round46-app.js";

const WHEELS = new Set(["wheel", "food", "yesno", "numwheel", "td"]);
const ROUND46 = new Set(["rps", "bracket", "decision", "date", "state", "pair", "draft", "seat"]);

function initNav() {
  const groups = [...document.querySelectorAll(".nav-group")];
  const closeGroups = () => {
    groups.forEach((group) => {
      group.classList.remove("is-open");
      group.querySelector(".nav-group-btn")?.setAttribute("aria-expanded", "false");
    });
  };
  groups.forEach((group) => {
    const button = group.querySelector(".nav-group-btn");
    button?.addEventListener("click", (event) => {
      event.stopPropagation();
      const open = button.getAttribute("aria-expanded") === "true";
      closeGroups();
      if (!open) {
        button.setAttribute("aria-expanded", "true");
        group.classList.add("is-open");
      }
    });
    group.addEventListener("focusout", (event) => {
      if (!group.contains(event.relatedTarget)) {
        button?.setAttribute("aria-expanded", "false");
        group.classList.remove("is-open");
      }
    });
  });
  document.addEventListener("click", (event) => {
    if (!event.target.closest(".nav-group")) closeGroups();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeGroups();
      closeMenu(true);
    }
  });
  const toggle = document.getElementById("menu-toggle");
  const panel = document.getElementById("menu-panel");
  const backdrop = document.getElementById("menu-backdrop");
  const closeBtn = document.getElementById("menu-close");
  function closeMenu(restore) {
    if (!panel || panel.hidden) return;
    panel.hidden = true;
    if (backdrop) backdrop.hidden = true;
    toggle?.setAttribute("aria-expanded", "false");
    if (restore) toggle?.focus();
  }
  toggle?.addEventListener("click", () => {
    const opening = panel.hidden;
    panel.hidden = !opening;
    if (backdrop) backdrop.hidden = !opening;
    toggle.setAttribute("aria-expanded", opening ? "true" : "false");
    if (opening) closeBtn?.focus();
  });
  closeBtn?.addEventListener("click", () => closeMenu(true));
  backdrop?.addEventListener("click", () => closeMenu(true));
}

async function start() {
  initNav();
  const tool = document.body.dataset.tool || "";
  const root = document.getElementById("tool");
  if (!tool || !root) {
    document.documentElement.dataset.ready = "true";
    return;
  }
  const lang = document.body.dataset.lang || "en";
  const path = document.body.dataset.path || location.pathname;
  const page = pageByPath(path);
  let loaded = null;
  let linkNote = "";
  if (location.hash.startsWith("#d=")) {
    loaded = await decodeShareHash(location.hash);
    if (!loaded) linkNote = message(lang, "linkBad");
  }
  const ctx = {
    lang,
    tool,
    path,
    title: page?.title || document.title,
    toolName: page?.toolName || document.title,
    labels: labels(lang),
    loaded: loaded || null,
    linkNote,
  };
  try {
    if (WHEELS.has(tool)) mountWheelFamily(root, ctx);
    else if (ROUND46.has(tool)) mountRound46(root, ctx);
    else mountInstant(root, ctx);
  } catch (error) {
    live(error?.message || "Something went wrong.");
  }
  document.documentElement.dataset.ready = "true";
}

start();
