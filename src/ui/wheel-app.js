import { createRng, toWeightUnits } from "../core/rng.js";
import { parseEntries } from "../core/parse-list.js";
import { buildSlices, paletteColor } from "../core/wheel.js";
import { planSpin } from "../core/spin.js";
import { createHistory } from "../core/history.js";
import { message } from "../core/messages.js";
import { formatPercent } from "../core/format.js";
import { parseLocaleNumber } from "../core/parse-number.js";
import { pageByTool } from "../site.config.js";
import { WHEEL_EXAMPLES, FOOD, MEAL_ORDER, YES_LABELS } from "../data/examples.js";
import { DECKS } from "../data/decks.js";
import { labels } from "../data/labels.js";
import { createQuestionDeck } from "../core/truth-dare.js";
import { el, field, bindPaste, live, readStorage, writeStorage, clearStorage, reducedMotion } from "./dom.js";
import { animateRotation, createWheelSvg, paintWheel, setRotation } from "./wheel-view.js";
import { mountActions } from "./actions.js";

function linesToText(entries) {
  return entries.map((entry) => (entry.weight === 1 ? entry.text : `${entry.text}\t${entry.weight}`)).join("\n");
}

function clampEntryText(entries) {
  let shortened = false;
  const next = entries.map((entry) => {
    const chars = [...entry.text];
    if (chars.length <= 60) return entry;
    shortened = true;
    return { ...entry, text: `${chars.slice(0, 59).join("")}…` };
  });
  return { entries: next, shortened };
}

function numberList(from, to, step, skip) {
  if (!(to >= from) || !(step > 0)) return { error: true, values: [] };
  const values = [];
  const skipped = new Set(skip);
  for (let value = from; value <= to + 1e-9; value += step) {
    const rounded = Math.round(value * 1e6) / 1e6;
    if (skipped.has(rounded)) continue;
    values.push(String(rounded));
    if (values.length > 500) break;
  }
  return { error: false, values };
}

export function mountWheelFamily(root, ctx) {
  const L = labels(ctx.lang);
  const rng = createRng();
  const history = createHistory(100);
  const saved = readStorage(ctx.path);
  const fromHash = ctx.loaded;
  let picked = new Set();
  let pendingRemove = null;
  let rotation = 0;
  let result = null;
  let spinning = false;
  let text = "";
  let meals = null;
  let meal = "dinner";
  let settings = { mode: "keep", seconds: 5, palette: "calm", sound: false, combine: false, colors: {} };
  let yes = { chance: 50, maybe: false, labels: (YES_LABELS[ctx.lang] || YES_LABELS.en).slice(), weights: [1, 1, 1], question: "" };
  let numbers = { from: 1, to: 10, step: 1, skip: "" };
  let td = { difficulty: "easy", custom: { truth: { easy: [], party: [] }, dare: { easy: [], party: [] } }, deleted: [] };
  const decks = {
    truth: { easy: null, party: null },
    dare: { easy: null, party: null },
  };

  if (ctx.tool === "food") {
    meals = Object.fromEntries(MEAL_ORDER.map((key) => [key, (FOOD[ctx.lang] || FOOD.en)[key].join("\n")]));
    if (fromHash?.entries?.meals) meals = { ...meals, ...fromHash.entries.meals };
    else if (!fromHash && saved?.meals) meals = { ...meals, ...saved.meals };
    meal = fromHash?.settings?.meal || saved?.settings?.meal || "dinner";
    text = meals[meal];
  } else if (ctx.tool === "wheel") {
    text = (WHEEL_EXAMPLES[ctx.lang] || WHEEL_EXAMPLES.en).join("\n");
    if (fromHash?.entries?.text != null) text = fromHash.entries.text;
    else if (!fromHash && saved?.text != null) text = saved.text;
  }
  if (fromHash?.settings) settings = { ...settings, ...fromHash.settings, colors: { ...settings.colors, ...(fromHash.settings.colors || {}) } };
  else if (!fromHash && saved?.settings) settings = { ...settings, ...saved.settings, colors: { ...settings.colors, ...(saved.settings.colors || {}) } };
  if (ctx.tool === "yesno") {
    if (fromHash?.settings) yes = { ...yes, ...fromHash.settings, question: "" };
    else if (saved?.settings) yes = { ...yes, ...saved.settings, question: "" };
    yes.question = "";
    yes.labels = (yes.labels || YES_LABELS[ctx.lang] || YES_LABELS.en).slice(0, 3);
    while (yes.labels.length < 3) yes.labels.push((YES_LABELS[ctx.lang] || YES_LABELS.en)[yes.labels.length]);
    yes.weights = Array.isArray(yes.weights) && yes.weights.length === 3 ? yes.weights.map((value) => Number(value) || 0) : [1, 1, 1];
  }
  if (ctx.tool === "numwheel") {
    const source = fromHash?.settings || (!fromHash && saved?.settings) || {};
    numbers = { ...numbers, ...source };
  }
  if (ctx.tool === "td" && (fromHash?.settings || saved?.settings)) {
    td = { ...td, ...(fromHash?.settings || saved.settings) };
  }

  function persist() {
    if (ctx.holdSave) return;
    const payload = { settings: { ...settings } };
    if (ctx.tool === "wheel") payload.text = text;
    if (ctx.tool === "food") payload.meals = meals;
    if (ctx.tool === "yesno") payload.settings = { chance: yes.chance, maybe: yes.maybe, labels: yes.labels };
    if (ctx.tool === "numwheel") payload.settings = { ...settings, ...numbers };
    if (ctx.tool === "td") payload.settings = { ...settings, difficulty: td.difficulty, custom: td.custom, deleted: td.deleted };
    if (ctx.tool === "food") payload.settings = { ...settings, meal };
    writeStorage(ctx.path, payload);
  }

  const grid = el("div", { class: ctx.tool === "yesno" || ctx.tool === "numwheel" || ctx.tool === "td" ? "tool-grid side" : "tool-grid side" });
  const wheelCol = el("div", { class: "wheel-col stack" });
  const resultCol = el("div", { class: "result-col stack", id: "result-panel" });
  const entriesCol = el("div", { class: "entries-col stack" });
  const wrap = el("div", { class: "wheel-wrap" });
  const svg = createWheelSvg();
  const pointer = el("div", { class: "pointer", "aria-hidden": "true" });
  wrap.append(pointer, svg);
  const spinBtn = el("button", { type: "button", id: "btn-spin", "data-control": "spin", text: L.spin });
  const spinNote = el("p", { id: "spin-note", class: "note" });
  const placeholder = el("p", { id: "result-placeholder", class: "note", text: message(ctx.lang, "tapOrSpin") });
  const resultValue = el("p", { id: "result-value", class: "result-value" });
  const status = el("p", { id: "result-status", class: "note" });
  const again = el("button", { type: "button", id: "btn-spin-again", class: "secondary", "data-control": "spin-again", text: L.spinAgain });
  const removeOne = el("button", { type: "button", id: "btn-remove-one", class: "secondary", "data-control": "remove-one", text: L.removeOne });
  const restore = el("button", { type: "button", id: "btn-restore", class: "secondary", "data-control": "restore", text: L.restore });
  resultCol.append(spinNote, resultValue, placeholder, status, el("div", { class: "row" }, [again, removeOne, restore]));
  const exitFull = el("button", { type: "button", id: "btn-exit-fullscreen", class: "secondary wheel-exit", text: L.close });
  exitFull.addEventListener("click", () => {
    if (document.fullscreenElement) document.exitFullscreen();
    wheelCol.classList.remove("is-fullscreen");
  });
  wheelCol.append(exitFull, wrap, spinBtn, resultCol);
  document.addEventListener("fullscreenchange", () => {
    wheelCol.classList.toggle("is-fullscreen", document.fullscreenElement === wheelCol);
  });
  grid.append(wheelCol);

  let area = null;
  let shortenedNotice = false;
  let noticeFor = "";
  const notes = el("div", { id: "notes" });
  const errorBox = el("div", { id: "form-error" });
  if (ctx.tool === "wheel" || ctx.tool === "food") {
    area = el("textarea", { id: "entries", "data-control": "entries" });
    bindPaste(area);
    area.value = text;
    const bar = el("div", { class: "row" }, [
      el("button", { type: "button", id: "btn-clear", class: "secondary", "data-control": "clear", text: L.clear, onclick: () => { area.value = ""; area.dispatchEvent(new Event("input", { bubbles: true })); } }),
      el("button", { type: "button", id: "btn-example", class: "secondary", "data-control": "load-example", text: L.loadExample, onclick: () => { area.value = ctx.tool === "food" ? (FOOD[ctx.lang] || FOOD.en)[meal].join("\n") : (WHEEL_EXAMPLES[ctx.lang] || WHEEL_EXAMPLES.en).join("\n"); picked = new Set(); live(L.loadExample); area.dispatchEvent(new Event("input", { bubbles: true })); } }),
      el("button", { type: "button", id: "btn-shuffle", class: "secondary", "data-control": "shuffle", text: L.shuffle, onclick: () => shuffleLines() }),
      el("button", { type: "button", id: "btn-reset", class: "secondary", "data-control": "reset", text: L.reset, onclick: () => { clearStorage(ctx.path); area.value = ctx.tool === "food" ? (FOOD[ctx.lang] || FOOD.en)[meal].join("\n") : (WHEEL_EXAMPLES[ctx.lang] || WHEEL_EXAMPLES.en).join("\n"); text = area.value; if (ctx.tool === "food") meals[meal] = text; picked = new Set(); settings = { ...settings, mode: "keep", seconds: 5, palette: "calm", sound: false, combine: false }; live(L.reset); render(); } }),
    ]);
    entriesCol.append(area, bar, notes, errorBox, moreOptions());
    area.addEventListener("input", () => {
      text = area.value;
      if (ctx.tool === "food") meals[meal] = text;
      picked = new Set();
      pendingRemove = null;
      persist();
      render();
    });
  } else if (ctx.tool === "yesno") {
    entriesCol.append(yesFields(), notes, errorBox, moreOptions());
  } else if (ctx.tool === "numwheel") {
    entriesCol.append(numberFields(), notes, errorBox, moreOptions());
  } else {
    entriesCol.append(tdFields(), notes, errorBox, moreOptions());
  }
  grid.append(entriesCol);
  root.append(grid);
  const actions = el("div", { id: "actions" });
  resultCol.append(actions);

  function currentEntries() {
    if (ctx.tool === "yesno") {
      const names = yes.labels;
      if (yes.maybe) return { entries: names.slice(0, 3).map((name, index) => ({ text: name, weight: Number(yes.weights[index]) || 0 })) };
      return { entries: [{ text: names[0], weight: yes.chance }, { text: names[1], weight: 100 - yes.chance }] };
    }
    if (ctx.tool === "numwheel") {
      const skip = String(numbers.skip || "").split(/[\s,]+/).map((part) => Number(part)).filter((value) => Number.isFinite(value));
      const built = numberList(Number(numbers.from), Number(numbers.to), Number(numbers.step), skip);
      if (built.error) return { error: "order", entries: [] };
      return { entries: built.values.map((value) => ({ text: value, weight: 1 })) };
    }
    if (ctx.tool === "td") {
      return { entries: [{ text: L.truth, weight: 1 }, { text: L.dare, weight: 1 }] };
    }
    const parsed = parseEntries(text, { locale: ctx.lang, combineDuplicates: settings.combine });
    return parsed;
  }

  function activeIndexes(entries) {
    return entries.map((entry, index) => (picked.has(index) || toWeightUnits(entry.weight) <= 0 ? -1 : index)).filter((index) => index >= 0);
  }

  function remainingAfterPending(entries) {
    return entries.map((entry, index) => {
      if (picked.has(index) || index === pendingRemove || toWeightUnits(entry.weight) <= 0) return -1;
      return index;
    }).filter((index) => index >= 0);
  }

  function render() {
    const parsed = currentEntries();
    let entries = parsed.entries || [];
    let shortened = false;
    if (ctx.tool === "wheel" || ctx.tool === "food") {
      const clamped = clampEntryText(entries);
      entries = clamped.entries;
      shortened = clamped.shortened;
      if (shortened && area) {
        const nextText = linesToText(entries);
        if (text !== nextText) {
          text = nextText;
          area.value = nextText;
          if (ctx.tool === "food") meals[meal] = text;
          persist();
        }
        shortenedNotice = true;
        noticeFor = text;
      } else if (text !== noticeFor) shortenedNotice = false;
    }
    notes.replaceChildren();
    errorBox.replaceChildren();
    (parsed.notes || []).forEach((note) => notes.append(el("p", { class: "note", text: note })));
    if (ctx.linkNote) notes.append(el("p", { class: "error", text: ctx.linkNote }));
    if (ctx.tool === "wheel" || ctx.tool === "food") {
      if (entries.length > 200) {
        const link = pageByTool(ctx.lang, "name");
        errorBox.append(el("p", { class: "error" }, [message(ctx.lang, "wheelLimit"), " ", el("a", { href: link.path, text: link.toolName })]));
      }
      (parsed.errors || []).forEach((item) => errorBox.append(el("p", { class: "error", text: item.message })));
    }
    if (ctx.tool === "numwheel") {
      const backwards = Number(numbers.from) > Number(numbers.to);
      const badStep = !(Number(numbers.step) > 0);
      if (backwards) errorBox.append(el("p", { class: "error", text: message(ctx.lang, "fromTo") }));
      if (badStep) errorBox.append(el("p", { class: "error", text: message(ctx.lang, "step") }));
      if (entries.length > 200) {
        const link = pageByTool(ctx.lang, "rng");
        errorBox.append(el("p", { class: "error" }, [message(ctx.lang, "numberWheelLimit"), " ", el("a", { href: link.path, text: link.toolName })]));
      } else if (!backwards && !badStep && entries.length < 2) {
        errorBox.append(el("p", { class: "error", text: message(ctx.lang, "needTwoNumbers") }));
      }
    }
    if ((ctx.tool === "wheel" || ctx.tool === "food" || ctx.tool === "yesno") && entries.length <= 200) {
      const positive = entries.filter((entry) => toWeightUnits(entry.weight) > 0).length;
      if (positive < 2) errorBox.append(el("p", { class: "error", text: message(ctx.lang, "needTwo") }));
    }
    const weights = entries.map((entry, index) => (picked.has(index) ? 0 : entry.weight));
    const slices = entries.length ? buildSlices(weights) : [];
    const shownLeft = remainingAfterPending(entries);
    const tooMany = entries.length > 200 && (ctx.tool === "wheel" || ctx.tool === "food" || ctx.tool === "numwheel");
    if (!tooMany) {
      paintWheel(svg, {
        slices, names: entries.map((entry) => entry.text), palette: settings.palette, colors: settings.colors,
        locale: ctx.lang, rotation,
        hub: settings.mode === "remove" && shownLeft.length === 1 ? message(ctx.lang, "lastOne", { name: entries[shownLeft[0]].text }) : L.tap,
      });
      svg.dataset.keptWheel = "1";
    } else if (svg.dataset.keptWheel !== "1") {
      paintWheel(svg, { slices: [], names: [], palette: settings.palette, colors: {}, locale: ctx.lang, rotation: 0, hub: L.tap });
    }
    svg.dataset.duration = String(settings.seconds);
    const table = el("table", {}, [
      el("caption", { text: L.chance }),
      el("thead", {}, [el("tr", {}, [el("th", { scope: "col", text: L.entry }), el("th", { scope: "col", text: L.weight }), el("th", { scope: "col", text: L.chance })])]),
      el("tbody", {}, entries.map((entry, index) => el("tr", { class: picked.has(index) || entry.weight === 0 ? "is-zero" : "" }, [
        el("td", { text: entry.text }),
        el("td", { text: String(entry.weight) }),
        el("td", { text: `${formatPercent(slices[index]?.percent || 0, ctx.lang)} (${Math.round(slices[index]?.sweep || 0)}°)` }),
      ]))),
    ]);
    const old = entriesCol.querySelector("table");
    if (old) old.replaceWith(table);
    else entriesCol.append(table);
    const bits = [];
    if (settings.mode === "remove" && entries.length) {
      if (shownLeft.length === 1) bits.push(message(ctx.lang, "lastOne", { name: entries[shownLeft[0]].text }));
      else bits.push(message(ctx.lang, "left", { n: shownLeft.length }));
    }
    if (ctx.tool === "td") {
      const kind = result?.kind || "truth";
      const deck = ensureDeck(kind);
      bits.push(message(ctx.lang, "used", { used: deck.used(), total: deck.total() }));
    }
    status.textContent = bits.filter(Boolean).join(" · ");
    const nearSpin = [];
    if (shortened || shortenedNotice) nearSpin.push(message(ctx.lang, "shortened"));
    if (entries.length > 200) {
      const limit = [...errorBox.querySelectorAll(".error")].map((node) => node.textContent.trim()).find((line) => line.includes("200"));
      if (limit) nearSpin.push(limit);
    }
    spinNote.textContent = nearSpin.join(" ");
    removeOne.hidden = settings.mode === "remove" || !result;
    ctx.refreshActions?.();
    weightEditor();
  }

  function ensureDeck(kind) {
    const diff = td.difficulty;
    if (!decks[kind][diff]) {
      const base = (DECKS[ctx.lang] || DECKS.en)[diff][kind].filter((item) => !td.deleted.includes(`${diff}:${kind}:${item}`));
      decks[kind][diff] = createQuestionDeck(base.concat(td.custom[kind][diff] || []));
    }
    return decks[kind][diff];
  }

  async function spin() {
    if (spinning) return;
    if (pendingRemove != null) {
      picked.add(pendingRemove);
      pendingRemove = null;
      rotation = 0;
      render();
    }
    if (errorBox.querySelector(".error") && ctx.tool !== "td") return;
    const parsed = currentEntries();
    const entries = parsed.entries || [];
    const weights = entries.map((entry, index) => (picked.has(index) ? 0 : entry.weight));
    const alive = activeIndexes(entries);
    if (alive.length === 0) {
      resultValue.textContent = "";
      placeholder.textContent = message(ctx.lang, "nothingLeft");
      status.textContent = message(ctx.lang, "nothingLeft");
      return;
    }
    if (alive.length < 2 && !(settings.mode === "remove" && alive.length === 1)) {
      errorBox.append(el("p", { class: "error", text: message(ctx.lang, ctx.tool === "numwheel" ? "needTwoNumbers" : "needTwo") }));
      return;
    }
    const slices = buildSlices(weights);
    let index = alive[0];
    let animated = true;
    if (alive.length === 1) animated = false;
    else index = rng.weighted(weights);
    const slice = slices[index];
    spinning = true;
    svg.dataset.state = "spinning";
    resultValue.textContent = "";
    placeholder.textContent = "";
    spinBtn.disabled = true;
    spinBtn.textContent = L.spinning;
    if (area) area.disabled = true;
    if (animated) {
      const plan = planSpin({ rng, start: slice.start, sweep: slice.sweep, oldRotation: rotation });
      const ms = reducedMotion() ? 0 : settings.seconds * 1000;
      await animateRotation(svg, 0, plan.rotation - rotation, ms);
      rotation = ((plan.rotation % 360) + 360) % 360;
      if (settings.sound) blip();
    }
    svg.dataset.state = "idle";
    svg.dataset.lastIndex = String(index);
    const label = entries[index].text;
    result = { label, index, kind: ctx.tool === "td" ? (index === 0 ? "truth" : "dare") : null };
    if (ctx.tool === "td") {
      const deck = ensureDeck(result.kind);
      const draw = deck.draw(rng);
      result.question = draw.question;
      resultValue.textContent = `${label}: ${draw.question}`;
      status.textContent = message(ctx.lang, "used", { used: draw.used, total: draw.total });
    } else resultValue.textContent = label;
    placeholder.textContent = "";
    history.add({ time: new Date(), label: resultValue.textContent });
    if (settings.mode === "remove") pendingRemove = index;
    spinning = false;
    spinBtn.disabled = false;
    spinBtn.textContent = L.spin;
    if (area) area.disabled = false;
    render();
  }

  function blip() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const audio = new Ctx();
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.frequency.value = 720;
    gain.gain.value = 0.04;
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start();
    osc.stop(audio.currentTime + 0.04);
    osc.onended = () => audio.close();
  }

  function shuffleLines() {
    const parsed = parseEntries(area.value, { locale: ctx.lang, combineDuplicates: false });
    area.value = linesToText(rng.shuffle(parsed.entries));
    text = area.value;
    picked = new Set();
    persist();
    live(message(ctx.lang, "shuffled"));
    render();
  }

  function moreOptions() {
    const box = el("div", { id: "more-options", class: "panel stack" });
    box.append(el("h2", { text: L.more }));
    const combine = el("input", { type: "checkbox", id: "combine-duplicates", "data-control": "combine" });
    combine.checked = settings.combine;
    combine.addEventListener("change", () => { settings.combine = combine.checked; persist(); render(); });
    if (ctx.tool === "wheel" || ctx.tool === "food") box.append(field(L.combine, combine, { class: "field inline" }));
    const mode = el("select", { id: "mode", "data-control": "mode" }, [el("option", { value: "keep", text: L.keep }), el("option", { value: "remove", text: L.removeMode })]);
    mode.value = settings.mode;
    mode.addEventListener("change", () => { settings.mode = mode.value; if (mode.value === "keep") { picked = new Set(); pendingRemove = null; } persist(); render(); });
    box.append(field(L.mode, mode));
    const seconds = el("input", { type: "range", id: "spin-seconds", "data-control": "seconds", min: "2", max: "10", step: "1", value: String(settings.seconds) });
    seconds.addEventListener("input", () => { settings.seconds = Number(seconds.value); svg.dataset.duration = String(settings.seconds); persist(); });
    box.append(field(L.seconds, seconds));
    const palette = el("select", { id: "palette", "data-control": "palette" }, [el("option", { value: "calm", text: L.paletteCalm }), el("option", { value: "bright", text: L.paletteBright })]);
    palette.value = settings.palette;
    palette.addEventListener("change", () => { settings.palette = palette.value; persist(); render(); });
    box.append(field(L.palette, palette));
    const sound = el("button", { type: "button", id: "sound", "data-control": "sound", role: "switch", "aria-checked": settings.sound ? "true" : "false", class: "secondary", text: L.sound });
    sound.addEventListener("click", () => { settings.sound = !settings.sound; sound.setAttribute("aria-checked", settings.sound ? "true" : "false"); persist(); });
    box.append(sound);
    if (document.fullscreenEnabled) {
      const full = el("button", { type: "button", id: "btn-fullscreen", class: "secondary", "data-control": "fullscreen", text: L.fullscreen });
      full.addEventListener("click", () => {
        live(L.fullscreen);
        const stage = wheelCol;
        if (document.fullscreenElement) {
          document.exitFullscreen();
          return;
        }
        if (stage.classList.contains("is-fullscreen")) {
          stage.classList.remove("is-fullscreen");
          return;
        }
        const request = stage.requestFullscreen?.();
        if (request && request.catch) request.catch(() => stage.classList.add("is-fullscreen"));
        else stage.classList.add("is-fullscreen");
      });
      box.append(full);
    }
    box.append(el("div", { id: "weight-editor", class: "stack" }));
    return box;
  }

  function weightEditor() {
    const host = root.querySelector("#weight-editor");
    if (!host || (ctx.tool !== "wheel" && ctx.tool !== "food")) return;
    const parsed = parseEntries(text, { locale: ctx.lang, combineDuplicates: settings.combine });
    host.replaceChildren();
    let colorSlot = 0;
    parsed.entries.forEach((entry, index) => {
      const drawn = toWeightUnits(entry.weight) > 0;
      const fill = settings.colors[entry.text] || (drawn ? paletteColor(settings.palette, colorSlot) : "#d5dde8");
      if (drawn) colorSlot += 1;
      const weight = el("input", { type: "number", min: "0", max: "1000", step: "0.01", value: String(entry.weight), "data-control": index === 0 ? "weight-0" : `weight-${index}` });
      const color = el("input", { type: "color", value: fill, "data-control": index === 0 ? "color-0" : `color-${index}` });
      weight.addEventListener("change", () => {
        const parsedNow = parseEntries(area.value, { locale: ctx.lang, combineDuplicates: false });
        if (parsedNow.entries[index]) parsedNow.entries[index].weight = Number(weight.value);
        area.value = linesToText(parsedNow.entries);
        text = area.value;
        persist();
        render();
      });
      color.addEventListener("input", () => { settings.colors[entry.text] = color.value; persist(); render(); });
      host.append(el("div", { class: "row" }, [el("span", { text: entry.text }), weight, color]));
    });
  }

  function yesFields() {
    const defaults = YES_LABELS[ctx.lang] || YES_LABELS.en;
    const question = el("input", { id: "question", type: "text", "data-control": "question", maxlength: "120" });
    const chance = el("input", { id: "yes-chance", type: "number", "data-control": "yes-chance", min: "1", max: "99", value: String(yes.chance) });
    const maybe = el("input", { id: "add-maybe", type: "checkbox", "data-control": "add-maybe" });
    maybe.checked = yes.maybe;
    const labelInputs = yes.labels.map((name, index) => el("input", { type: "text", "data-control": `label-${index}`, value: name, maxlength: "20" }));
    const asked = el("p", { id: "asked", class: "note" });
    const chanceWrap = field(L.yesChance, chance);
    chanceWrap.id = "yes-chance-field";
    const weightWraps = [0, 1, 2].map((index) => {
      const input = el("input", {
        id: `yes-weight-${index}`,
        type: "number",
        min: "0",
        max: "1000",
        step: "0.01",
        value: String(yes.weights[index] ?? 1),
        "data-control": `yes-weight-${index}`,
      });
      input.addEventListener("input", () => {
        const next = Number(input.value);
        yes.weights[index] = Number.isFinite(next) && next > 0 ? next : 0;
        persistYes();
        render();
      });
      return field(`${yes.labels[index]} ${L.weight}`, input);
    });
    const weightRow = el("div", { id: "yes-weights", class: "stack" }, weightWraps);
    function syncMaybe() {
      chanceWrap.hidden = Boolean(yes.maybe);
      weightRow.hidden = !yes.maybe;
      chance.disabled = Boolean(yes.maybe);
    }
    question.addEventListener("input", () => { yes.question = question.value; asked.textContent = question.value; });
    chance.addEventListener("input", () => {
      yes.chance = Math.min(99, Math.max(1, Number(chance.value) || 50));
      persistYes();
      render();
    });
    maybe.addEventListener("change", () => { yes.maybe = maybe.checked; syncMaybe(); persistYes(); render(); });
    labelInputs.forEach((input, index) => input.addEventListener("input", () => {
      yes.labels[index] = input.value.slice(0, 20) || defaults[index];
      const span = weightWraps[index].querySelector("span");
      if (span) span.textContent = `${yes.labels[index]} ${L.weight}`;
      persistYes();
      render();
    }));
    syncMaybe();
    return el("div", { class: "stack" }, [field(L.question, question), asked, chanceWrap, field(L.addMaybe, maybe, { class: "field inline" }), weightRow, ...labelInputs.map((input, index) => field(yes.labels[index], input))]);
  }

  function persistYes() {
    writeStorage(ctx.path, { settings: { chance: yes.chance, maybe: yes.maybe, labels: yes.labels, weights: yes.weights, mode: settings.mode, seconds: settings.seconds, palette: settings.palette, sound: settings.sound } });
  }

  function numberFields() {
    const from = el("input", { id: "from", "data-control": "from", type: "text", value: String(numbers.from) });
    const to = el("input", { id: "to", "data-control": "to", type: "text", value: String(numbers.to) });
    const step = el("input", { id: "step", "data-control": "step", type: "text", value: String(numbers.step) });
    const skip = el("input", { id: "skip", "data-control": "skip", type: "text", value: numbers.skip });
    const update = () => {
      numbers = {
        from: parseLocaleNumber(from.value, ctx.lang) ?? Number(from.value),
        to: parseLocaleNumber(to.value, ctx.lang) ?? Number(to.value),
        step: parseLocaleNumber(step.value, ctx.lang) ?? Number(step.value),
        skip: skip.value,
      };
      picked = new Set();
      persist();
      render();
    };
    [from, to, step, skip].forEach((input) => input.addEventListener("input", update));
    return el("div", { class: "stack" }, [field(L.from, from), field(L.to, to), field(L.step, step), field(L.skip, skip)]);
  }

  function tdFields() {
    const easy = el("button", { type: "button", "data-control": "difficulty-easy", role: "tab", "aria-selected": td.difficulty === "easy" ? "true" : "false", class: "secondary", text: L.easy });
    const party = el("button", { type: "button", "data-control": "difficulty-party", role: "tab", "aria-selected": td.difficulty === "party" ? "true" : "false", class: "secondary", text: L.party });
    const setDiff = (value) => {
      td.difficulty = value;
      easy.setAttribute("aria-selected", value === "easy" ? "true" : "false");
      party.setAttribute("aria-selected", value === "party" ? "true" : "false");
      live(value === "easy" ? L.easy : L.party);
      persist();
      render();
    };
    easy.addEventListener("click", () => setDiff("easy"));
    party.addEventListener("click", () => setDiff("party"));
    const kind = el("select", { id: "td-kind", "data-control": "td-kind" }, [el("option", { value: "truth", text: L.truth }), el("option", { value: "dare", text: L.dare })]);
    const question = el("textarea", { id: "td-question", "data-control": "td-question" });
    const draft = el("p", { id: "question-draft", class: "note" });
    question.addEventListener("input", () => { draft.textContent = question.value; });
    const add = el("button", { type: "button", id: "btn-add-question", class: "secondary", "data-control": "add-question", text: L.addQuestion });
    const list = el("select", { id: "td-question-list", "data-control": "td-question-list" });
    const del = el("button", { type: "button", id: "btn-delete-question", class: "secondary", "data-control": "delete-question", text: L.deleteQuestion });
    function refill() {
      const key = kind.value;
      const items = ensureDeck(key).questions();
      list.replaceChildren(...items.map((item) => el("option", { value: item, text: item })));
    }
    add.addEventListener("click", () => {
      const value = question.value.trim();
      if (!value || [...value].length > 200) return;
      td.custom[kind.value][td.difficulty].push(value);
      decks[kind.value][td.difficulty] = null;
      question.value = "";
      persist();
      refill();
      render();
    });
    del.addEventListener("click", () => {
      const value = list.value;
      if (!value) return;
      td.deleted.push(`${td.difficulty}:${kind.value}:${value}`);
      td.custom[kind.value][td.difficulty] = td.custom[kind.value][td.difficulty].filter((item) => item !== value);
      decks[kind.value][td.difficulty] = null;
      persist();
      refill();
      render();
    });
    kind.addEventListener("change", refill);
    list.addEventListener("change", () => { draft.textContent = list.value; });
    setTimeout(refill, 0);
    return el("div", { class: "stack" }, [el("div", { class: "row", role: "tablist" }, [easy, party]), field(L.whichDeck, kind), question, draft, add, list, del]);
  }

  if (ctx.tool === "food") {
    const tabs = el("div", { class: "row", role: "tablist" });
    MEAL_ORDER.forEach((key) => {
      const button = el("button", { type: "button", role: "tab", "data-control": `meal-${key}`, "aria-selected": key === meal ? "true" : "false", class: "secondary", text: L[key] });
      button.addEventListener("click", () => {
        meals[meal] = area.value;
        meal = key;
        text = meals[key];
        area.value = text;
        picked = new Set();
        tabs.querySelectorAll("[role=tab]").forEach((tab) => tab.setAttribute("aria-selected", tab === button ? "true" : "false"));
        live(L[key]);
        persist();
        render();
      });
      tabs.append(button);
    });
    area.after(tabs);
  }

  ctx.wheelLike = true;
  ctx.hasResult = () => Boolean(result);
  ctx.resultLines = () => {
    if (!result) return [];
    if (ctx.tool === "td") return [`${result.label}: ${result.question}`];
    if (ctx.tool === "yesno") return [`${L.answer}: ${result.label}`];
    return [`${L.picked}: ${result.label}`];
  };
  ctx.shareState = () => {
    if (ctx.tool === "food") return { entries: { meals }, settings: { ...settings, meal } };
    if (ctx.tool === "yesno") return { entries: null, settings: { chance: yes.chance, maybe: yes.maybe, labels: yes.labels, weights: yes.weights, mode: settings.mode, seconds: settings.seconds, palette: settings.palette, sound: settings.sound } };
    if (ctx.tool === "numwheel") return { entries: null, settings: { ...settings, ...numbers } };
    if (ctx.tool === "td") return { entries: null, settings: { difficulty: td.difficulty, custom: td.custom, deleted: td.deleted, mode: settings.mode, seconds: settings.seconds, palette: settings.palette, sound: settings.sound } };
    return { entries: { text }, settings };
  };
  ctx.csvRows = () => [["Time", "Result"], ...history.all().map((item) => [formatStamp(item.time), item.label])];
  ctx.csvName = "history";
  mountActions(actions, ctx);
  spinBtn.addEventListener("click", () => { spin(); });
  again.addEventListener("click", () => { spin(); });
  svg.querySelector("#wheel-hub").addEventListener("click", () => { spin(); });
  removeOne.addEventListener("click", () => {
    if (result == null) return;
    if (!area) {
      picked.add(result.index);
      live(L.removeOne);
      render();
      return;
    }
    const parsed = parseEntries(area.value, { locale: ctx.lang, combineDuplicates: false });
    parsed.entries.splice(result.index, 1);
    area.value = linesToText(parsed.entries);
    text = area.value;
    if (ctx.tool === "food") meals[meal] = text;
    picked = new Set();
    result = null;
    persist();
    render();
  });
  restore.addEventListener("click", () => { picked = new Set(); pendingRemove = null; result = null; live(L.restore); render(); });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && wheelCol.classList.contains("is-fullscreen") && document.fullscreenElement !== wheelCol) {
      wheelCol.classList.remove("is-fullscreen");
    }
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      spin();
    }
  });
  if (ctx.linkNote) notes.append(el("p", { class: "error", text: ctx.linkNote }));
  render();
  if (ctx.tool === "td") status.textContent = message(ctx.lang, "used", { used: 0, total: ensureDeck("truth").total() });
}

function formatStamp(date) {
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}
