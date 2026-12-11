import { createRng } from "../core/rng.js";
import { pickNames } from "../core/names.js";
import { prepareList, randomizeList } from "../core/lists.js";
import { message } from "../core/messages.js";
import { flipMany, summarizeCoin, longestRun } from "../core/coin.js";
import { letterPool, pickLetters } from "../core/letters.js";
import { pickNumbers } from "../core/numbers.js";
import { parseNotation, rollDice, formatNotation, formatRollExpression } from "../core/dice.js";
import { freshDeck, drawFromDeck, cardName } from "../core/cards.js";
import { planTeams, assignTeams } from "../core/teams.js";
import { parseLocaleNumber } from "../core/parse-number.js";
import { createHistory } from "../core/history.js";
import { formatPercent, localizePlainNumber } from "../core/format.js";
import { buildSlices } from "../core/wheel.js";
import { planSpin } from "../core/spin.js";
import { NAME_EXAMPLES, TEAM_EXAMPLES, LIST_EXAMPLES, COIN_SIDES } from "../data/examples.js";
import { labels } from "../data/labels.js";
import { el, field, bindPaste, live, readStorage, writeStorage, clearStorage, reducedMotion } from "./dom.js";
import { animateRotation, createWheelSvg, paintWheel } from "./wheel-view.js";
import { mountActions } from "./actions.js";

const SIDES = [4, 6, 8, 10, 12, 20, 100];

export function mountInstant(root, ctx) {
  const L = labels(ctx.lang);
  const rng = createRng();
  const history = createHistory(ctx.tool === "dice" ? 50 : 100);
  const flips = [];
  const saved = readStorage(ctx.path);
  const fromHash = ctx.loaded;
  let result = null;
  let deck = freshDeck(false);
  let drawn = [];
  let settings = defaultSettings(ctx);
  if (fromHash?.settings) settings = { ...settings, ...fromHash.settings };
  else if (!fromHash && saved?.settings) settings = { ...settings, ...saved.settings };
  let text = defaultText(ctx);
  let nameSource = null;
  let currentNames = null;
  let debounceTimer = 0;
  let teamTimer = 0;
  let armScroll = false;
  let updateReveal = () => {};
  if (fromHash?.entries?.text != null) text = fromHash.entries.text;
  else if (!fromHash && saved?.text != null) text = saved.text;

  const grid = el("div", { class: "tool-grid split" });
  const inputs = el("div", { class: "stack", id: "inputs" });
  const output = el("div", { class: "stack", id: "result-panel" });
  const resultValue = el("div", { id: "result-value", class: "result-value" });
  const status = el("p", { id: "result-status", class: "note" });
  const errorBox = el("div", { id: "form-error" });
  output.append(resultValue, status, errorBox);
  grid.append(inputs, output);
  root.append(grid);

  const area = el("textarea", { id: "entries", "data-control": "entries" });
  bindPaste(area);
  area.value = text;
  if (usesList(ctx.tool)) {
    inputs.append(area, el("div", { class: "row" }, [
      button("btn-clear", L.clear, () => {
        area.value = "";
        nameSource = null;
        currentNames = null;
        settings.removed = [];
        changed();
        if (ctx.tool === "list") schedule(runList);
        if (ctx.tool === "team") scheduleTeam();
      }),
      button("btn-example", L.loadExample, () => {
        area.value = defaultText(ctx);
        nameSource = null;
        currentNames = null;
        settings.removed = [];
        changed();
        if (ctx.tool === "list") schedule(runList);
        if (ctx.tool === "team") scheduleTeam();
        live(L.loadExample);
      }),
    ]));
    area.addEventListener("input", () => {
      if (ctx.tool === "name") {
        nameSource = null;
        currentNames = null;
        settings.removed = [];
      }
      changed();
      if (ctx.tool === "list") schedule(runList);
      if (ctx.tool === "team") scheduleTeam();
    });
  }

  if (ctx.tool === "name") inputs.append(nameFields());
  if (ctx.tool === "list") inputs.append(listFields());
  if (ctx.tool === "coin") inputs.append(coinFields());
  if (ctx.tool === "letter") inputs.append(letterFields());
  if (ctx.tool === "rng") inputs.append(rngFields());
  if (ctx.tool === "dice") inputs.append(diceFields());
  if (ctx.tool === "card") inputs.append(cardFields());
  if (ctx.tool === "team") inputs.append(teamFields());

  inputs.append(el("button", { type: "button", id: "btn-reset", class: "secondary", "data-control": "reset", text: L.reset, onclick: () => {
    clearStorage(ctx.path);
    settings = defaultSettings(ctx);
    if (usesList(ctx.tool)) { area.value = defaultText(ctx); text = area.value; }
    nameSource = null;
    currentNames = null;
    if (ctx.tool === "name") runName();
    if (ctx.tool === "list") runList();
    if (ctx.tool === "coin") { flips.length = 0; runCoin(); }
    if (ctx.tool === "letter") runLetter();
    if (ctx.tool === "rng") runRng();
    if (ctx.tool === "dice") { settings.notation = "2d6"; runDice(); }
    if (ctx.tool === "card") { deck = freshDeck(false); drawn = []; runCard(); }
    if (ctx.tool === "team") runTeam();
    live(L.reset);
  } }));
  const actions = el("div", { id: "actions" });
  output.append(actions);
  ctx.wheelLike = false;
  ctx.hasResult = () => Boolean(result);
  ctx.resultLines = () => result?.lines || [];
  ctx.shareState = () => ({ entries: usesList(ctx.tool) ? { text: area.value } : null, settings: shareSettings() });
  ctx.csvRows = () => ctx.tool === "team" ? teamCsv() : ctx.tool === "list" ? listCsv() : ctx.tool === "rng" ? [["Number"], ...(result?.values || []).map((value) => [value])] : [["Time", "Result"], ...history.all().map((item) => [stamp(item.time), item.label])];
  ctx.csvName = ctx.tool === "team" ? "teams" : ctx.tool === "list" ? "list" : ctx.tool === "rng" ? "numbers" : "history";
  ctx.plainText = () => (result?.values || result?.lines || []).join("\n");
  ctx.imageTeams = () => result?.teams || [];
  mountActions(actions, ctx);

  function changed() {
    text = area.value;
    writeStorage(ctx.path, { text, settings: shareSettings() });
  }
  function schedule(fn) {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(fn, 100);
  }
  function scheduleTeam() {
    clearTimeout(teamTimer);
    teamTimer = setTimeout(runTeam, 200);
  }
  function primaryButton() {
    if (ctx.tool === "letter" && settings.mode === "wheel") {
      const spin = root.querySelector("#btn-spin");
      if (spin) return spin;
    }
    const id = { dice: "btn-roll", coin: "btn-flip", card: "btn-draw", list: "btn-shuffle-again", team: "btn-shuffle-again" }[ctx.tool] || "btn-pick";
    return root.querySelector(`#${id}`);
  }
  function placeResult() {
    const spin = ctx.tool === "letter" && settings.mode === "wheel" ? root.querySelector("#btn-spin") : null;
    if (spin) {
      spin.after(output);
      return;
    }
    const mobile = window.matchMedia("(max-width: 899px)").matches;
    if (!mobile) {
      if (output.parentElement !== grid) grid.append(output);
      return;
    }
    const revealBtn = ctx.tool === "name" && settings.reveal === "one" ? root.querySelector("#btn-reveal-next") : null;
    if (revealBtn) {
      revealBtn.after(output);
      return;
    }
    const button = primaryButton();
    if (button) button.after(output);
  }
  function showNearAction() {
    placeResult();
    if (!window.matchMedia("(max-width: 899px)").matches) return;
    const revealBtn = ctx.tool === "name" && settings.reveal === "one" ? root.querySelector("#btn-reveal-next") : null;
    const anchor = revealBtn || primaryButton();
    if (!anchor) return;
    const btn = anchor.getBoundingClientRect();
    const box = resultValue.getBoundingClientRect();
    if (box.height <= 0) return;
    const top = Math.min(btn.top, box.top);
    const bottom = Math.max(btn.bottom, box.bottom);
    if (top < 8) window.scrollBy(0, top - 12);
    else if (bottom > window.innerHeight - 8) window.scrollBy(0, bottom - (window.innerHeight - 12));
  }
  function saveSettings() {
    writeStorage(ctx.path, { text: usesList(ctx.tool) ? area.value : undefined, settings: shareSettings() });
  }
  function shareSettings() {
    const copy = { ...settings };
    delete copy.question;
    return copy;
  }
  function showError(textValue) {
    errorBox.replaceChildren();
    if (textValue) errorBox.append(el("p", { class: "error", text: textValue }));
  }
  function setResult(next) {
    result = next;
    resultValue.replaceChildren();
    if (next?.node) resultValue.append(next.node);
    else resultValue.textContent = (next?.lines || []).join("\n");
    if (next?.history) history.add({ time: new Date(), label: next.history });
    status.textContent = next?.status || "";
    resultValue.dataset.historyCount = String(history.length);
    ctx.refreshActions?.();
    if (armScroll) showNearAction();
  }

  function runName(options = {}) {
    const fresh = options.fresh !== false;
    const applyRemove = options.applyRemove !== false;
    const prepared = prepareList(area.value, { trim: true });
    const count = clamp(settings.count, 1, 500);
    if (fresh || !currentNames) {
      const picked = pickNames(prepared.items, count, { repeats: !settings.repeats, rng, locale: ctx.lang });
      if (picked.error) { showError(picked.error); currentNames = null; setResult(null); return; }
      currentNames = picked.names.slice();
      settings.shown = settings.reveal === "one" ? 1 : currentNames.length;
    }
    showError("");
    const shownCount = settings.reveal === "one" ? Math.min(settings.shown || 1, currentNames.length) : currentNames.length;
    const names = currentNames.slice(0, shownCount);
    const lines = names.map((name, index) => `${index + 1}. ${name}`);
    if (applyRemove && fresh && settings.remove && settings.reveal !== "one") {
      if (nameSource == null) nameSource = area.value;
      const pool = prepared.items.slice();
      currentNames.forEach((name) => {
        const index = pool.indexOf(name);
        if (index >= 0) pool.splice(index, 1);
      });
      area.value = pool.join("\n");
      settings.removed = (settings.removed || []).concat(currentNames);
      changed();
    }
    const picks = history.length + (fresh ? 1 : 0);
    updateReveal();
    setResult({
      lines,
      status: `${message(ctx.lang, "namesLeft", { n: prepareList(area.value, { trim: true }).items.length })} · ${message(ctx.lang, "picksSoFar", { n: picks })}`,
      history: fresh ? lines.join(", ") : "",
      values: lines,
    });
  }

  function runList() {
    const prepared = prepareList(area.value, { trim: settings.trim !== false });
    const keep = settings.keep === "" || settings.keep == null ? null : Number(settings.keep);
    const items = randomizeList(prepared.items, { keep, rng });
    const lines = settings.numbers ? items.map((item, index) => `${index + 1}. ${item}`) : items;
    showError("");
    const pre = el("pre", { id: "shuffled-output", text: lines.join("\n") });
    setResult({
      lines, node: pre, values: lines,
      status: prepared.skippedEmpty ? message(ctx.lang, prepared.skippedEmpty === 1 ? "skipped1" : "skippedN", { n: prepared.skippedEmpty }) : "",
      history: lines.join(", "),
    });
  }

  function runCoin() {
    const count = clamp(settings.count, 1, 1000);
    const faces = flipMany(count, rng);
    faces.forEach((face) => flips.push(face));
    while (flips.length > 5000) flips.shift();
    const summary = summarizeCoin(faces);
    const kept = summarizeCoin(flips);
    const a = settings.sideA || COIN_SIDES[ctx.lang][0];
    const b = settings.sideB || COIN_SIDES[ctx.lang][1];
    const shown = faces.slice(0, 100).map((face) => coinSvg(face === 0 ? a : b));
    const row = el("div", { class: "coin-row" }, shown);
    const pctA = formatPercent(kept.total ? (kept.heads / kept.total) * 100 : 0, ctx.lang);
    const pctB = formatPercent(kept.total ? (kept.tails / kept.total) * 100 : 0, ctx.lang);
    const line = count === 1 ? (faces[0] === 0 ? a : b) : `${summary.heads} ${a}, ${summary.tails} ${b} (${count} )`;
    const lines = count === 1 ? [faces[0] === 0 ? a : b] : [`${summary.heads} ${a}, ${summary.tails} ${b} (${count} coins)`];
    if (ctx.lang !== "en") lines[0] = line;
    setResult({
      lines, node: el("div", { class: "stack" }, [row, el("p", { text: lines[0] })]),
      status: [flips.length >= 5000 ? message(ctx.lang, "keepingFlips") : ctx.starting ? message(ctx.lang, "startingFlip") : "", `${a} ${kept.heads} (${pctA}) · ${b} ${kept.tails} (${pctB})`, message(ctx.lang, "longestRun", { n: longestRun(flips).length })].filter(Boolean).join(" · "),
      history: lines[0],
    });
    ctx.starting = false;
  }

  function runLetter() {
    const pool = letterPool({ set: settings.set || "all", exclude: settings.exclude || "" });
    const count = settings.mode === "wheel" ? 1 : Math.max(1, Number(settings.count) || 1);
    if (settings.mode === "wheel") {
      showLetterWheel(pool);
      return;
    }
    clearLetterWheel();
    if (settings.allowRepeats && count > 100) {
      showError(message(ctx.lang, "lettersOnly", { n: pool.length }));
      setResult(null);
      return;
    }
    const actual = pickLetters(pool, count, { repeats: Boolean(settings.allowRepeats), rng, locale: ctx.lang });
    if (actual.error) { showError(actual.error); setResult(null); return; }
    showError("");
    const letters = actual.letters.map((letter) => (settings.lower ? letter.toLowerCase() : letter));
    const lines = [letters.length === 1 ? `${L.letter}: ${letters[0]}` : `${L.letters}: ${letters.join(", ")}`];
    setResult({ lines, status: message(ctx.lang, "lettersPool", { n: pool.length }), history: lines[0], values: letters });
  }

  function clearLetterWheel() {
    inputs.querySelector(".wheel-wrap")?.remove();
    inputs.querySelector("#btn-spin")?.remove();
    inputs.querySelector("#letter-wheel-note")?.remove();
    const count = inputs.querySelector("#letter-count");
    if (count) count.disabled = false;
    if (output.parentElement !== grid) grid.append(output);
    placeResult();
  }

  function showLetterWheel(pool) {
    inputs.querySelector(".wheel-wrap")?.remove();
    inputs.querySelector("#btn-spin")?.remove();
    inputs.querySelector("#letter-wheel-note")?.remove();
    const count = inputs.querySelector("#letter-count");
    if (count) {
      count.value = "1";
      count.disabled = true;
      settings.count = 1;
    }
    const svg = createWheelSvg();
    const wrap = el("div", { class: "wheel-wrap" }, [el("div", { class: "pointer", "aria-hidden": "true" }), svg]);
    const slices = buildSlices(pool.map(() => 1));
    paintWheel(svg, { slices, names: pool, palette: "calm", colors: {}, locale: ctx.lang, hub: L.tap });
    const spin = button("btn-spin", L.spin, async () => {
      const index = rng.int(pool.length);
      const plan = planSpin({ rng, start: slices[index].start, sweep: slices[index].sweep, oldRotation: 0 });
      svg.dataset.state = "spinning";
      resultValue.textContent = "";
      await animateRotation(svg, 0, plan.rotation, reducedMotion() ? 0 : 400);
      svg.dataset.state = "idle";
      svg.dataset.lastIndex = String(index);
      const letter = settings.lower ? pool[index].toLowerCase() : pool[index];
      setResult({ lines: [`${L.letter}: ${letter}`], status: message(ctx.lang, "lettersPool", { n: pool.length }), history: letter });
    });
    const note = el("p", { id: "letter-wheel-note", class: "note", text: message(ctx.lang, "letterWheelNote") });
    inputs.append(wrap, spin);
    spin.after(output);
    output.after(note);
    placeResult();
    status.textContent = message(ctx.lang, "lettersPool", { n: pool.length });
  }

  function runRng() {
    const min = parseLocaleNumber(settings.min, ctx.lang);
    const max = parseLocaleNumber(settings.max, ctx.lang);
    const picked = pickNumbers({
      min, max, count: clamp(settings.count, 1, 1000), repeats: !settings.repeats, sort: settings.sort, decimals: clamp(settings.decimals, 0, 6), locale: ctx.lang,
    }, rng);
    if (picked.error) { showError(picked.error); setResult(null); return; }
    showError("");
    const shown = picked.values.map((value) => localizePlainNumber(value, ctx.lang, { grouping: settings.separator !== "comma" }));
    const sep = settings.separator === "comma" ? ", " : settings.separator === "space" ? " " : "\n";
    const body = shown.join(sep);
    const lines = [body];
    if (picked.values.length > 1) lines.push(`${L.sum}: ${localizePlainNumber(picked.sum, ctx.lang)}`);
    const statusBits = [message(ctx.lang, "picksSoFar", { n: history.length + 1 })];
    if (settings.sort) statusBits.unshift(message(ctx.lang, "sorted"));
    setResult({ lines, values: picked.values, status: statusBits.join(" · "), history: body });
  }

  function runDice() {
    const spec = parseNotation(settings.notation || "", ctx.lang);
    if (spec.error) { showError(spec.error); setResult(null); return; }
    showError("");
    const roll = rollDice(spec, rng);
    const faces = el("div", { class: "dice-row" }, roll.dice.map((face) => dieSvg(face, spec.sides)));
    const expr = formatRollExpression(roll.dice, spec.modifier);
    const notation = formatNotation(spec);
    const lines = [`${notation}: ${expr} = ${roll.total}`];
    setResult({ lines, node: el("div", { class: "stack" }, [faces, el("p", { text: lines[0] })]), history: lines[0], status: message(ctx.lang, "rollsSoFar", { n: history.length + 1 }) });
  }

  function runCard() {
    if (deck.length === 0 && !settings.replace) {
      setResult({ lines: [], status: message(ctx.lang, "deckEmpty"), node: el("div", {}, [el("p", { class: "error", text: message(ctx.lang, "deckEmpty") }), button("btn-shuffle-deck", L.shuffleDeck, () => { deck = freshDeck(settings.jokers); drawn = []; runCard(); })]) });
      return;
    }
    const count = clamp(settings.count, 1, settings.jokers ? 54 : 52);
    const draw = drawFromDeck(deck, count, { replace: settings.replace, rng });
    if (draw.error === "short") { showError(message(ctx.lang, "cardsShort", { count, left: draw.left })); return; }
    if (draw.error) { showError(message(ctx.lang, "deckEmpty")); return; }
    showError("");
    if (!settings.replace) deck = draw.deck;
    drawn = drawn.concat(draw.drawn);
    const names = draw.drawn.map((card) => cardName(card, ctx.lang));
    const row = el("div", { class: "cards" }, draw.drawn.map((card) => cardSvg(card, ctx.lang)));
    const lines = [`${L.cardsWord}: ${names.join(", ")}`];
    setResult({ lines, node: el("div", { class: "stack" }, [row, el("p", { text: lines[0] })]), status: message(ctx.lang, "deck", { n: settings.replace ? freshDeck(settings.jokers).length : deck.length }), history: names.join(", ") });
  }

  function runTeam() {
    const prepared = prepareList(area.value, { trim: true });
    const plan = planTeams(prepared.items.length, { mode: settings.per ? "per" : "teams", teams: clamp(settings.teams, 2, 50), perTeam: clamp(settings.perTeam, 2, Math.max(2, prepared.items.length)), locale: ctx.lang });
    if (plan.error) { showError(plan.error); setResult(null); return; }
    showError("");
    const groups = assignTeams(prepared.items, plan.sizes, rng);
    const teams = groups.map((names, index) => ({ name: `${L.teamWord} ${index + 1}`, names }));
    const node = el("div", { class: "stack" }, teams.map((team) => el("section", { class: "team-block", "data-size": String(team.names.length) }, [el("h2", { text: `${team.name} (${team.names.length})` }), el("ul", {}, team.names.map((name) => el("li", { text: name })))])));
    const lines = teams.map((team) => `${team.name}: ${team.names.join(", ")}`);
    setResult({ lines, node, teams, status: message(ctx.lang, "teamsDiffer"), history: lines.join(" | ") });
  }

  function nameFields() {
    settings.count = settings.count || 2;
    settings.repeats = settings.repeats !== false;
    const count = numInput("how-many", settings.count, (value) => { settings.count = value; saveSettings(); });
    const repeats = check("no-repeats", settings.repeats, (value) => { settings.repeats = value; saveSettings(); });
    const remove = check("remove-picked", Boolean(settings.remove), (value) => { settings.remove = value; saveSettings(); });
    const reveal = el("select", { id: "reveal-mode", "data-control": "reveal-mode" }, [el("option", { value: "all", text: L.revealAll }), el("option", { value: "one", text: L.revealOne })]);
    reveal.value = settings.reveal || "all";
    reveal.addEventListener("change", () => {
      settings.reveal = reveal.value;
      settings.shown = reveal.value === "one" ? 1 : (currentNames?.length || settings.count);
      saveSettings();
      if (currentNames) runName({ fresh: false, applyRemove: false });
    });
    const next = button("btn-reveal-next", L.revealNext, () => {
      if (next.disabled) return;
      settings.reveal = "one";
      reveal.value = "one";
      if (!currentNames) { runName({ fresh: true, applyRemove: false }); return; }
      if ((settings.shown || 1) >= currentNames.length) return;
      settings.shown = Math.min(currentNames.length, (settings.shown || 1) + 1);
      runName({ fresh: false, applyRemove: false });
    });
    updateReveal = () => {
      const done = Boolean(currentNames) && settings.reveal === "one" && (settings.shown || 1) >= currentNames.length;
      next.disabled = done;
      next.textContent = done ? L.allShown : L.revealNext;
    };
    const restore = button("btn-restore-names", L.restoreNames, () => {
      if (nameSource != null) area.value = nameSource;
      nameSource = null;
      settings.removed = [];
      currentNames = null;
      changed();
      runName({ fresh: true, applyRemove: false });
    });
    inputs.append(button("btn-pick", L.pick, () => runName({ fresh: true })));
    return el("div", { class: "stack" }, [field(L.howMany, count), field(L.noRepeats, repeats, { class: "field inline" }), field(L.removePicked, remove, { class: "field inline" }), field(L.revealAll, reveal), next, restore]);
  }

  function listFields() {
    settings.trim = settings.trim !== false;
    const keep = el("input", { id: "keep-first", "data-control": "keep-first", type: "number", min: "1", value: settings.keep ?? "" });
    keep.addEventListener("input", () => { settings.keep = keep.value; saveSettings(); schedule(runList); });
    const numbers = check("add-numbers", Boolean(settings.numbers), (value) => { settings.numbers = value; saveSettings(); runList(); });
    const trim = check("trim-spaces", settings.trim !== false, (value) => { settings.trim = value; saveSettings(); runList(); });
    return el("div", { class: "stack" }, [field(L.keepFirst, keep), field(L.addNumbers, numbers, { class: "field inline" }), field(L.trim, trim, { class: "field inline" }), button("btn-shuffle-again", L.shuffleAgain, runList)]);
  }

  function coinFields() {
    settings.count = settings.count || 1;
    settings.sideA = settings.sideA || COIN_SIDES[ctx.lang][0];
    settings.sideB = settings.sideB || COIN_SIDES[ctx.lang][1];
    const count = numInput("coin-count", settings.count, (value) => { settings.count = value; saveSettings(); });
    const a = el("input", { id: "side-a", "data-control": "side-a", maxlength: "20", value: settings.sideA });
    const b = el("input", { id: "side-b", "data-control": "side-b", maxlength: "20", value: settings.sideB });
    a.addEventListener("input", () => { settings.sideA = a.value.slice(0, 20); saveSettings(); });
    b.addEventListener("input", () => { settings.sideB = b.value.slice(0, 20); saveSettings(); });
    return el("div", { class: "stack" }, [field(L.coins, count), field(L.sideA, a), field(L.sideB, b), button("btn-flip", L.flip, runCoin), button("btn-reset-counts", L.resetCounts, () => { flips.length = 0; runCoin(); })]);
  }

  function letterFields() {
    settings.count = settings.count || 1;
    settings.repeats = settings.count > 1;
    const count = numInput("letter-count", settings.count, (value) => {
      if (settings.mode === "wheel") { count.value = "1"; settings.count = 1; return; }
      settings.count = value;
      if (value > 1) settings.allowRepeats = settings.allowRepeats ?? false;
      saveSettings();
    });
    const set = el("select", { id: "letter-set", "data-control": "letter-set" }, [el("option", { value: "all", text: L.setAll }), el("option", { value: "vowels", text: L.vowels }), el("option", { value: "consonants", text: L.consonants })]);
    set.value = settings.set || "all";
    set.addEventListener("change", () => { settings.set = set.value; saveSettings(); runLetter(); });
    const exclude = el("input", { id: "exclude", "data-control": "exclude", value: settings.exclude || "" });
    exclude.addEventListener("input", () => { settings.exclude = exclude.value; saveSettings(); });
    const letterCase = el("select", { id: "letter-case", "data-control": "letter-case" }, [el("option", { value: "upper", text: L.upper }), el("option", { value: "lower", text: L.lower })]);
    letterCase.addEventListener("change", () => { settings.lower = letterCase.value === "lower"; saveSettings(); runLetter(); });
    const repeats = check("letter-repeats", !settings.allowRepeats, (value) => { settings.allowRepeats = !value; saveSettings(); runLetter(); });
    const show = el("select", { id: "show-as", "data-control": "show-as" }, [el("option", { value: "instant", text: L.showInstant }), el("option", { value: "wheel", text: L.showWheel })]);
    show.value = settings.mode === "wheel" ? "wheel" : "instant";
    show.addEventListener("change", () => { settings.mode = show.value; if (show.value === "wheel") settings.count = 1; saveSettings(); runLetter(); });
    return el("div", { class: "stack" }, [field(L.howMany, count), field(L.letterSet, set), field(L.exclude, exclude), field(L.caseLabel, letterCase), field(L.noRepeats, repeats, { class: "field inline" }), field(L.showAs, show), button("btn-pick", L.pick, () => {
      if (settings.mode === "wheel") { inputs.querySelector("#btn-spin")?.click(); return; }
      runLetter();
    })]);
  }

  function rngFields() {
    settings.min = settings.min ?? "1";
    settings.max = settings.max ?? "100";
    settings.count = settings.count || 5;
    settings.repeats = settings.repeats !== false;
    settings.sort = settings.sort !== false;
    const min = el("input", { id: "min", "data-control": "min", value: String(settings.min) });
    const max = el("input", { id: "max", "data-control": "max", value: String(settings.max) });
    const count = numInput("rng-count", settings.count, (value) => { settings.count = value; saveSettings(); });
    const repeats = check("rng-repeats", settings.repeats, (value) => { settings.repeats = value; saveSettings(); runRng(); });
    const sort = check("sort-results", settings.sort, (value) => { settings.sort = value; saveSettings(); runRng(); });
    const decimals = numInput("decimals", settings.decimals || 0, (value) => { settings.decimals = value; saveSettings(); });
    const separator = el("select", { id: "separator", "data-control": "separator" }, [el("option", { value: "line", text: L.sepLine }), el("option", { value: "comma", text: L.sepComma }), el("option", { value: "space", text: L.sepSpace })]);
    separator.value = settings.separator || "line";
    separator.addEventListener("change", () => { settings.separator = separator.value; saveSettings(); runRng(); });
    min.addEventListener("input", () => { settings.min = min.value; saveSettings(); });
    max.addEventListener("input", () => { settings.max = max.value; saveSettings(); });
    return el("div", { class: "stack" }, [field(L.min, min), field(L.max, max), field(L.howMany, count), field(L.noRepeats, repeats, { class: "field inline" }), field(L.sort, sort, { class: "field inline" }), field(L.decimals, decimals), field(L.separator, separator), button("btn-pick", L.pick, runRng)]);
  }

  function diceFields() {
    settings.notation = settings.notation || "2d6";
    const notation = el("input", { id: "notation", "data-control": "notation", value: settings.notation });
    const count = numInput("dice-count", 2, (value) => syncFromFields(value, sides.value, mod.value));
    const sides = el("select", { id: "dice-sides", "data-control": "dice-sides" }, [...SIDES.map((side) => el("option", { value: String(side), text: String(side) })), el("option", { value: "custom", text: L.custom })]);
    const custom = numInput("dice-custom", 6, (value) => { sides.value = "custom"; syncFromFields(count.value, value, mod.value); });
    const mod = el("input", { id: "modifier", "data-control": "modifier", type: "number", value: "0" });
    sides.value = "6";
    let lock = false;
    function syncFromFields(countValue, sideValue, modValue) {
      if (lock) return;
      const side = sides.value === "custom" ? Number(custom.value) : Number(sides.value);
      settings.notation = formatNotation({ count: Number(countValue), sides: side, modifier: Number(modValue) || 0 });
      notation.value = settings.notation;
      saveSettings();
    }
    notation.addEventListener("input", () => {
      const parsed = parseNotation(notation.value, ctx.lang);
      settings.notation = notation.value;
      if (!parsed.error) {
        lock = true;
        count.value = String(parsed.count);
        if (SIDES.includes(parsed.sides)) sides.value = String(parsed.sides);
        else { sides.value = "custom"; custom.value = String(parsed.sides); }
        mod.value = String(parsed.modifier);
        lock = false;
      }
      saveSettings();
    });
    sides.addEventListener("change", () => syncFromFields(count.value, sides.value, mod.value));
    mod.addEventListener("input", () => syncFromFields(count.value, sides.value, mod.value));
    return el("div", { class: "stack" }, [field(L.notation, notation), field(L.diceCount, count), field(L.sides, sides), field(L.custom, custom), field(L.modifier, mod), button("btn-roll", L.roll, runDice)]);
  }

  function cardFields() {
    const count = numInput("card-count", settings.count || 1, (value) => { settings.count = value; saveSettings(); });
    const jokers = check("jokers", Boolean(settings.jokers), (value) => {
      settings.jokers = value;
      deck = freshDeck(value);
      drawn = [];
      saveSettings();
      status.textContent = message(ctx.lang, "deck", { n: deck.length });
    });
    const back = check("put-back", Boolean(settings.replace), (value) => { settings.replace = value; saveSettings(); });
    return el("div", { class: "stack" }, [field(L.cards, count), field(L.jokers, jokers, { class: "field inline" }), field(L.putBack, back, { class: "field inline" }), button("btn-draw", L.draw, runCard), button("btn-shuffle-deck", L.shuffleDeck, () => { deck = freshDeck(settings.jokers); drawn = []; runCard(); })]);
  }

  function teamFields() {
    settings.teams = settings.teams || 3;
    settings.perTeam = settings.perTeam || 3;
    const mode = el("select", { id: "split-mode", "data-control": "split-mode" }, [el("option", { value: "teams", text: L.teamCount }), el("option", { value: "per", text: L.perTeam })]);
    const teams = numInput("team-count", settings.teams, (value) => { settings.teams = value; saveSettings(); runTeam(); });
    const per = numInput("per-team", settings.perTeam, (value) => { settings.perTeam = value; saveSettings(); runTeam(); });
    mode.addEventListener("change", () => { settings.per = mode.value === "per"; saveSettings(); runTeam(); });
    return el("div", { class: "stack" }, [field(L.splitBy, mode), field(L.teamCount, teams), field(L.perTeam, per), button("btn-shuffle-again", L.shuffleAgain, runTeam)]);
  }

  function teamCsv() {
    const rows = [["Team", "Name"]];
    (result?.teams || []).forEach((team) => team.names.forEach((name) => rows.push([team.name, name])));
    return rows;
  }
  function listCsv() {
    const items = result?.values || [];
    if (settings.numbers) return [["Position", "Item"], ...items.map((item, index) => [String(index + 1), item.replace(/^\d+\.\s/, "")])];
    return [["Item"], ...items.map((item) => [item])];
  }

  ctx.starting = true;
  if (ctx.tool === "name") runName();
  if (ctx.tool === "list") runList();
  if (ctx.tool === "coin") runCoin();
  if (ctx.tool === "letter") runLetter();
  if (ctx.tool === "rng") runRng();
  if (ctx.tool === "dice") runDice();
  if (ctx.tool === "card") runCard();
  if (ctx.tool === "team") runTeam();
  if (ctx.linkNote) errorBox.append(el("p", { class: "error", text: ctx.linkNote }));
  placeResult();
  armScroll = true;
  window.matchMedia("(max-width: 899px)").addEventListener("change", placeResult);

  function numInput(id, value, onChange) {
    const input = el("input", { id, "data-control": id, type: "number", value: String(value) });
    input.addEventListener("input", () => onChange(Number(input.value)));
    return input;
  }
  function check(id, value, onChange) {
    const input = el("input", { id, "data-control": id, type: "checkbox" });
    input.checked = Boolean(value);
    input.addEventListener("change", () => onChange(input.checked));
    return input;
  }
  function button(id, text, onClick) {
    return el("button", { type: "button", id, class: "secondary", "data-control": id, text, onclick: onClick });
  }
}

function usesList(tool) {
  return tool === "name" || tool === "list" || tool === "team";
}
function defaultText(ctx) {
  if (ctx.tool === "name") return (NAME_EXAMPLES[ctx.lang] || NAME_EXAMPLES.en).join("\n");
  if (ctx.tool === "team") return (TEAM_EXAMPLES[ctx.lang] || TEAM_EXAMPLES.en).join("\n");
  if (ctx.tool === "list") return (LIST_EXAMPLES[ctx.lang] || LIST_EXAMPLES.en).join("\n");
  return "";
}
function defaultSettings(ctx) {
  if (ctx.tool === "name") return { count: 2, repeats: true, remove: false, reveal: "all" };
  if (ctx.tool === "list") return { trim: true, numbers: false, keep: "" };
  if (ctx.tool === "coin") return { count: 1 };
  if (ctx.tool === "letter") return { count: 1, set: "all", exclude: "", allowRepeats: false, mode: "instant" };
  if (ctx.tool === "rng") return { min: "1", max: "100", count: 5, repeats: true, sort: true, decimals: 0, separator: "line" };
  if (ctx.tool === "dice") return { notation: "2d6" };
  if (ctx.tool === "card") return { count: 1, jokers: false, replace: false };
  if (ctx.tool === "team") return { teams: 3, perTeam: 3, per: false };
  return {};
}
function clamp(value, min, max) {
  const number = Number(value);
  if (!Number.isFinite(number)) return min;
  return Math.min(max, Math.max(min, Math.round(number)));
}
function stamp(date) {
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}
function coinSvg(name) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 120 120");
  svg.setAttribute("class", "coin-face");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", name);
  svg.setAttribute("width", "72");
  svg.setAttribute("height", "72");
  const outer = document.createElementNS("http://www.w3.org/2000/svg", "circle");
  outer.setAttribute("cx", "60"); outer.setAttribute("cy", "60"); outer.setAttribute("r", "56");
  outer.setAttribute("fill", "#d5dde3"); outer.setAttribute("stroke", "#8d99a6"); outer.setAttribute("stroke-width", "4");
  const inner = document.createElementNS("http://www.w3.org/2000/svg", "circle");
  inner.setAttribute("cx", "60"); inner.setAttribute("cy", "60"); inner.setAttribute("r", "44");
  inner.setAttribute("fill", "#eef3f6"); inner.setAttribute("stroke", "#b7c2cc");
  const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
  text.setAttribute("x", "60"); text.setAttribute("y", "66"); text.setAttribute("text-anchor", "middle");
  text.setAttribute("font-size", "18"); text.setAttribute("fill", "#1c2430");
  text.textContent = name;
  svg.append(outer, inner, text);
  return svg;
}
function dieSvg(face, sides) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 64 64");
  svg.setAttribute("class", "die");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", String(face));
  svg.setAttribute("width", "64");
  svg.setAttribute("height", "64");
  const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
  rect.setAttribute("x", "2"); rect.setAttribute("y", "2"); rect.setAttribute("width", "60"); rect.setAttribute("height", "60");
  rect.setAttribute("rx", "10"); rect.setAttribute("fill", "#fff"); rect.setAttribute("stroke", "#1c2430"); rect.setAttribute("stroke-width", "2");
  svg.append(rect);
  if (sides === 6 && face >= 1 && face <= 6) {
    const spots = { 1: [[32, 32]], 2: [[18, 18], [46, 46]], 3: [[18, 18], [32, 32], [46, 46]], 4: [[18, 18], [46, 18], [18, 46], [46, 46]], 5: [[18, 18], [46, 18], [32, 32], [18, 46], [46, 46]], 6: [[18, 16], [46, 16], [18, 32], [46, 32], [18, 48], [46, 48]] };
    spots[face].forEach(([x, y]) => {
      const dot = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      dot.setAttribute("cx", x); dot.setAttribute("cy", y); dot.setAttribute("r", "5"); dot.setAttribute("fill", "#1c2430");
      svg.append(dot);
    });
  } else {
    const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
    text.setAttribute("x", "32"); text.setAttribute("y", "40"); text.setAttribute("text-anchor", "middle");
    text.setAttribute("font-size", "24"); text.setAttribute("fill", "#1c2430");
    text.textContent = String(face);
    svg.append(text);
  }
  return svg;
}
function cardSvg(card, lang) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 80 112");
  svg.setAttribute("class", "card-face");
  svg.setAttribute("role", "img");
  svg.setAttribute("width", "80");
  svg.setAttribute("height", "112");
  const name = cardName(card, lang);
  svg.setAttribute("aria-label", name);
  const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
  rect.setAttribute("x", "1"); rect.setAttribute("y", "1"); rect.setAttribute("width", "78"); rect.setAttribute("height", "110");
  rect.setAttribute("rx", "8"); rect.setAttribute("fill", "#fff"); rect.setAttribute("stroke", "#1c2430");
  svg.append(rect);
  const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
  text.setAttribute("x", "8"); text.setAttribute("y", "22"); text.setAttribute("font-size", "14"); text.setAttribute("fill", "#1c2430");
  const rankMark = { Ace: "A", King: "K", Queen: "Q", Jack: "J", Joker: "★" };
  text.textContent = rankMark[card.rank] || card.rank;
  svg.append(text, suitMark(card.suit));
  return svg;
}
function suitMark(suit) {
  const ns = "http://www.w3.org/2000/svg";
  if (suit === "Clubs") {
    const group = document.createElementNS(ns, "g");
    group.setAttribute("class", "suit-clubs");
    [[40, 58], [28, 72], [52, 72]].forEach(([cx, cy]) => {
      const circle = document.createElementNS(ns, "circle");
      circle.setAttribute("cx", String(cx));
      circle.setAttribute("cy", String(cy));
      circle.setAttribute("r", "9");
      circle.setAttribute("fill", "#1c2430");
      group.append(circle);
    });
    const stem = document.createElementNS(ns, "polygon");
    stem.setAttribute("points", "36,78 44,78 48,100 32,100");
    stem.setAttribute("fill", "#1c2430");
    group.append(stem);
    return group;
  }
  const shape = document.createElementNS(ns, "polygon");
  const marks = {
    Spades: "40,54 24,78 34,78 32,98 48,98 46,78 56,78",
    Hearts: "40,96 18,68 28,54 40,66 52,54 62,68",
    Diamonds: "40,52 58,78 40,104 22,78",
    1: "40,70 55,90 25,90",
    2: "30,70 50,70 40,92",
  };
  shape.setAttribute("points", marks[suit] || marks[1]);
  shape.setAttribute("fill", suit === "Hearts" || suit === "Diamonds" ? "#c45c3e" : "#1c2430");
  return shape;
}
