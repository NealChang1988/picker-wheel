import { createRng } from "../core/rng.js";
import { computerChoice, createMatch, exampleBestOfThree, recordRound, rpsOutcome, scoreLine } from "../core/rps.js";
import { EXAMPLE_ENTRANTS, bracketLines, buildBracket, exampleBracket, previewWinnerChange, recordWinner, undoWinner } from "../core/bracket.js";
import { DEFAULT_ANSWERS, pushHistory, questionOk, revealAnswer, validateAnswers } from "../core/decision-ball.js";
import { DEFAULT_END, DEFAULT_START, WEEKDAY_INDEXES, WEEKEND_INDEXES, candidateDates, drawDates } from "../core/dates.js";
import { CENSUS_REGIONS, EXAMPLE_STATES, US_STATES, drawStates, statePool } from "../core/states.js";
import { EXAMPLE_PAIR_NAMES, generatePairs, pairLines, parseLocks, parsePairNames } from "../core/pairs.js";
import { EXAMPLE_DRAFT, draftLines, drawDraftOrder, exampleSnakeDraft, parseDraftNames } from "../core/draft.js";
import { EXAMPLE_SEAT_NAMES, assignSeats, parseSeatNames, seatLines } from "../core/seats.js";
import { buildPdf } from "../core/pdf.js";
import { readStorage, writeStorage, clearStorage, copyText, downloadBlob, bareUrl, live } from "./dom.js";
import { track } from "./track.js";

const LENGTH_FROM_LABEL = {
  "Single round": "single",
  "Best of 3": "bo3",
  "Best of 5": "bo5",
  Unlimited: "unlimited",
};

function $(id) {
  return document.getElementById(id);
}

function setError(text) {
  const box = $("form-error");
  if (box) box.innerHTML = text ? `<p class="error">${text}</p>` : "";
}

function resultText() {
  return $("result-value")?.innerText || "";
}

function storageWorks() {
  try {
    const key = "pw1:probe";
    localStorage.setItem(key, "1");
    localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

function persist(path, data) {
  writeStorage(path, data);
}

function paintShare(ctx) {
  const url = bareUrl();
  const wa = $("btn-whatsapp");
  const x = $("btn-x");
  if (wa) wa.href = `https://wa.me/?text=${encodeURIComponent(`${ctx.toolName} ${url}`)}`;
  if (x) x.href = `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(ctx.toolName)}`;
}

function bindShare(ctx, getLines) {
  paintShare(ctx);
  $("btn-copy-result")?.addEventListener("click", async () => {
    live("Result copied");
    track("copy_result", ctx.path);
    try { await copyText(`${getLines().join("\n")}\n${bareUrl()}`); } catch { /* Clipboard can be blocked. */ }
  });
  $("btn-copy-tool-url")?.addEventListener("click", async () => {
    live("Tool URL copied");
    track("copy_tool_url", ctx.path);
    try { await copyText(bareUrl()); } catch { /* Clipboard can be blocked. */ }
  });
  $("btn-print")?.addEventListener("click", () => {
    live("Print");
    track("print_result", ctx.path);
    window.print();
  });
  $("btn-whatsapp")?.addEventListener("click", () => {
    live("WhatsApp");
    track("share_tool", ctx.path);
  });
  $("btn-discord")?.addEventListener("click", () => {
    live("Link copied. Paste it in Discord.");
    track("share_tool", ctx.path);
    copyText(bareUrl()).catch(() => {});
  });
  $("btn-x")?.addEventListener("click", () => {
    live("X");
    track("share_tool", ctx.path);
  });
  const send = $("btn-send");
  if (send && typeof navigator.share === "function") {
    send.hidden = false;
    send.addEventListener("click", async () => {
      await navigator.share({ title: ctx.toolName, text: getLines().join("\n"), url: bareUrl() });
      track("share_tool", ctx.path);
    });
  }
}

function bindCommon(ctx, { loadExample, clearAll, resetDefaults, save }) {
  $("btn-example")?.addEventListener("click", () => {
    loadExample();
    track("load_example", ctx.path);
    live("Load example");
    save?.();
  });
  $("btn-clear")?.addEventListener("click", () => {
    clearAll();
    live("Clear and start over");
    save?.();
  });
  $("btn-reset")?.addEventListener("click", () => {
    clearStorage(ctx.path);
    resetDefaults();
    live("Reset defaults");
    track("reset_defaults", ctx.path);
  });
  if (!storageWorks()) $("private-note")?.removeAttribute("hidden");
}

function downloadPdf(lines, name) {
  downloadBlob(new Blob([buildPdf(lines, name)], { type: "application/pdf" }), `${name}.pdf`);
}

function downloadPngFromLines(lines, name) {
  const canvas = document.createElement("canvas");
  canvas.width = 1200;
  canvas.height = 630;
  const pen = canvas.getContext("2d");
  pen.fillStyle = "#f6f4ef";
  pen.fillRect(0, 0, 1200, 630);
  pen.fillStyle = "#0f5c59";
  pen.fillRect(0, 0, 18, 630);
  pen.fillStyle = "#1c2430";
  pen.font = "700 32px sans-serif";
  pen.fillText(name, 48, 56);
  pen.font = "22px sans-serif";
  lines.slice(0, 18).forEach((line, index) => pen.fillText(String(line).slice(0, 70), 48, 110 + index * 28));
  return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob), "image/png"));
}

function mountRps(ctx) {
  const rng = createRng();
  let mode = "cpu";
  let match = exampleBestOfThree();
  const saved = readStorage(ctx.path);
  if (saved?.length) $("match-length").value = saved.length;

  function paint() {
    setError("");
    $("result-value").textContent = match.over ? `${scoreLine(match)}. Match over.` : scoreLine(match);
    $("result-status").textContent = `Player 1 ${match.p1}, ${mode === "cpu" ? "Computer" : "Player 2"} ${match.p2}, ties ${match.ties}`;
    $("round-history").innerHTML = match.rounds.map((round) => {
      const label = round.outcome === "tie" ? "Tie" : round.outcome === "left" ? "Player 1 takes the round" : `${mode === "cpu" ? "Computer" : "Player 2"} takes the round`;
      return `<li>Round ${round.n}: ${round.left} vs ${round.right} — ${label}</li>`;
    }).join("");
    $("mode-cpu").setAttribute("aria-pressed", mode === "cpu" ? "true" : "false");
    $("mode-local").setAttribute("aria-pressed", mode === "local" ? "true" : "false");
    $("mode-cpu").classList.toggle("is-active", mode === "cpu");
    $("mode-local").classList.toggle("is-active", mode === "local");
  }

  function fresh() {
    match = createMatch({ length: LENGTH_FROM_LABEL[$("match-length").value] || "bo3", mode });
    setError("");
    $("result-value").textContent = "Choose Rock, Paper, or Scissors.";
    $("result-status").textContent = "Player 1 0, Computer 0, ties 0";
    $("round-history").innerHTML = "";
    paint();
  }

  function throwChoice(choice) {
    if (match.over) {
      setError("This match is over. Press New match to play again.");
      return;
    }
    setError("");
    if (mode === "cpu") {
      recordRound(match, choice, computerChoice(rng));
    } else if (!match.pending) {
      match.pending = choice;
      $("result-status").textContent = "Player 1 has chosen. Hand the device to Player 2.";
      $("result-value").textContent = "Hidden";
      track("play_round", ctx.path);
      return;
    } else {
      recordRound(match, match.pending, choice);
    }
    track("play_round", ctx.path);
    paint();
    persist(ctx.path, { length: $("match-length").value, mode });
  }

  ["Rock", "Paper", "Scissors"].forEach((choice) => {
    $(`btn-${choice.toLowerCase()}`).addEventListener("click", () => throwChoice(choice));
  });
  $("btn-new-match").addEventListener("click", fresh);
  $("mode-cpu").addEventListener("click", () => { mode = "cpu"; fresh(); });
  $("mode-local").addEventListener("click", () => { mode = "local"; fresh(); });
  $("match-length").addEventListener("change", fresh);
  bindCommon(ctx, {
    loadExample: () => { match = exampleBestOfThree(); mode = "cpu"; $("match-length").value = "Best of 3"; paint(); },
    clearAll: fresh,
    resetDefaults: () => { mode = "cpu"; $("match-length").value = "Best of 3"; match = exampleBestOfThree(); paint(); },
    save: () => persist(ctx.path, { length: $("match-length").value, mode }),
  });
  bindShare(ctx, () => [resultText(), $("result-status").textContent]);
  paint();
}

function mountBracket(ctx) {
  const rng = createRng();
  let bracket = exampleBracket();

  function paint() {
    if (bracket.error) {
      setError(bracket.error);
      return;
    }
    setError("");
    $("result-value").textContent = `${bracket.size}-slot bracket, ${bracket.byes} byes, ${bracket.totalMatches} matches to crown a champion.`;
    $("result-status").textContent = bracket.byePlayers.length ? `${bracket.byePlayers.join(" and ")} advance directly to Round 2.` : "No byes in this bracket.";
    $("bracket-view").innerHTML = bracket.rounds.map((round, index) => round.map((match) => {
      if (match.bye) return `<li>Round ${index + 1}: Bye — ${match.winner} advances</li>`;
      const a = match.a || "TBD";
      const b = match.b || "TBD";
      const buttons = match.a && match.b ? `<button type="button" data-match="${match.id}" data-winner="${match.a}">${match.a}</button> <button type="button" data-match="${match.id}" data-winner="${match.b}">${match.b}</button>` : "";
      return `<li>Round ${index + 1}: ${a} vs ${b}${match.winner ? ` → ${match.winner}` : ""} ${buttons}</li>`;
    }).join("")).join("");
    if (bracket.champion) $("result-value").textContent += ` Champion: ${bracket.champion}.`;
  }

  function generate() {
    bracket = buildBracket($("entries").value, { seeding: $("seeding").value, thirdPlace: $("third-place").checked, rng });
    if (!bracket.error) track("generate_bracket", ctx.path);
    paint();
    persist(ctx.path, { text: $("entries").value, seeding: $("seeding").value, third: $("third-place").checked });
  }

  $("btn-generate-bracket").addEventListener("click", generate);
  $("btn-undo").addEventListener("click", () => {
    const result = undoWinner(bracket);
    if (!result.ok) setError(result.error);
    else paint();
  });
  $("bracket-view").addEventListener("click", (event) => {
    const button = event.target.closest("button[data-match]");
    if (!button) return;
    const preview = previewWinnerChange(bracket, button.dataset.match, button.dataset.winner);
    if (!preview.ok) {
      setError(preview.error);
      return;
    }
    if (preview.clears.length && !window.confirm(`Changing this result will clear later matches: ${preview.clears.join(", ")}.`)) return;
    recordWinner(bracket, button.dataset.match, button.dataset.winner);
    track("record_bracket_winner", ctx.path);
    paint();
  });
  $("btn-download-pdf").addEventListener("click", () => {
    live("PDF downloaded");
    downloadPdf(bracketLines(bracket), "bracket-generator");
  });
  $("btn-download-png").addEventListener("click", async () => {
    live("PNG downloaded");
    const blob = await downloadPngFromLines(bracketLines(bracket), "Bracket Generator");
    downloadBlob(blob, "bracket-generator.png");
  });
  bindCommon(ctx, {
    loadExample: () => {
      $("entries").value = EXAMPLE_ENTRANTS.join("\n");
      $("seeding").value = "manual";
      $("third-place").checked = false;
      bracket = exampleBracket();
      paint();
    },
    clearAll: () => { $("entries").value = ""; $("bracket-view").innerHTML = ""; $("result-value").textContent = ""; },
    resetDefaults: () => {
      $("entries").value = EXAMPLE_ENTRANTS.join("\n");
      $("seeding").value = "random";
      $("third-place").checked = false;
      generate();
    },
  });
  bindShare(ctx, () => bracketLines(bracket));
  paint();
}

function mountDecision(ctx) {
  const rng = createRng();
  let history = ["Go for it"];
  function paintHistory() {
    $("answer-history").innerHTML = history.map((item) => `<li>${item}</li>`).join("");
    $("result-status").textContent = `History: ${history.length}`;
  }
  $("answer-mode").addEventListener("change", () => {
    $("custom-wrap").hidden = $("answer-mode").value !== "custom";
    persist(ctx.path, { mode: $("answer-mode").value, custom: $("custom-answers").value });
  });
  $("btn-reveal").addEventListener("click", () => {
    if (!questionOk($("question").value)) {
      setError("The question can be up to 140 characters.");
      return;
    }
    const check = validateAnswers($("answer-mode").value, $("custom-answers").value);
    if (!check.ok) {
      setError(check.error);
      return;
    }
    setError("");
    const answer = revealAnswer(check.answers, rng);
    history = pushHistory(history, answer);
    $("decision-window").textContent = answer;
    $("result-value").textContent = answer;
    paintHistory();
    track("reveal_decision", ctx.path);
  });
  $("btn-clear-history").addEventListener("click", () => {
    history = [];
    paintHistory();
  });
  bindCommon(ctx, {
    loadExample: () => {
      $("question").value = "Should we try the new cafe?";
      $("answer-mode").value = "yesno";
      $("custom-wrap").hidden = true;
      history = ["Yes"];
      $("decision-window").textContent = "Yes";
      $("result-value").textContent = "Yes";
      paintHistory();
    },
    clearAll: () => {
      $("question").value = "";
      history = [];
      $("decision-window").textContent = "";
      $("result-value").textContent = "";
      paintHistory();
    },
    resetDefaults: () => {
      $("question").value = "";
      $("answer-mode").value = "full";
      $("custom-answers").value = DEFAULT_ANSWERS.join("\n");
      $("custom-wrap").hidden = true;
      history = [];
      $("result-value").textContent = "";
      $("decision-window").textContent = "";
      paintHistory();
    },
  });
  bindShare(ctx, () => [resultText()]);
}

function mountDate(ctx) {
  const rng = createRng();
  function selectedDays() {
    return [...document.querySelectorAll(".weekday")].filter((box) => box.checked).map((box) => Number(box.dataset.day));
  }
  function excluded() {
    return $("excluded-dates").value.split(/\n/).map((line) => line.trim()).filter(Boolean);
  }
  function draw() {
    const pool = candidateDates({ start: $("start-date").value, end: $("end-date").value, weekdays: selectedDays(), excluded: excluded() });
    if (pool.error) {
      setError(pool.error);
      return;
    }
    const drawn = drawDates(pool.dates, { count: Number($("date-count").value), allowDuplicates: $("allow-dupes").checked, sort: $("sort-dates").checked, rng });
    if (drawn.error) {
      setError(drawn.error);
      return;
    }
    setError("");
    $("result-value").textContent = drawn.labels.join("\n");
    $("result-status").textContent = `${pool.dates.length} candidate dates`;
    track("generate_random_result", ctx.path);
    persist(ctx.path, { start: $("start-date").value, end: $("end-date").value, count: $("date-count").value });
  }
  $("btn-draw-dates").addEventListener("click", draw);
  $("btn-weekdays").addEventListener("click", () => {
    document.querySelectorAll(".weekday").forEach((box) => { box.checked = WEEKDAY_INDEXES.includes(Number(box.dataset.day)); });
  });
  $("btn-weekends").addEventListener("click", () => {
    document.querySelectorAll(".weekday").forEach((box) => { box.checked = WEEKEND_INDEXES.includes(Number(box.dataset.day)); });
  });
  bindCommon(ctx, {
    loadExample: () => {
      $("start-date").value = DEFAULT_START;
      $("end-date").value = DEFAULT_END;
      $("date-count").value = "3";
      $("allow-dupes").checked = false;
      $("sort-dates").checked = false;
      $("excluded-dates").value = "";
      document.querySelectorAll(".weekday").forEach((box) => { box.checked = true; });
      draw();
    },
    clearAll: () => { $("result-value").textContent = ""; $("excluded-dates").value = ""; },
    resetDefaults: () => {
      $("start-date").value = DEFAULT_START;
      $("end-date").value = DEFAULT_END;
      $("date-count").value = "1";
      $("allow-dupes").checked = false;
      $("sort-dates").checked = false;
      document.querySelectorAll(".weekday").forEach((box) => { box.checked = true; });
      $("result-value").textContent = "";
    },
  });
  bindShare(ctx, () => resultText().split("\n"));
}

function mountState(ctx) {
  const rng = createRng();
  let remaining = null;
  function regions() {
    return [...document.querySelectorAll(".region-box")].filter((box) => box.checked).map((box) => box.dataset.region);
  }
  function excluded() {
    return [...document.querySelectorAll(".state-box")].filter((box) => !box.checked).map((box) => box.dataset.abbr);
  }
  function pool() {
    return statePool({ includeDc: $("include-dc").checked, regions: regions(), excluded: excluded() });
  }
  function show(picked) {
    $("result-value").textContent = picked.map((state) => `${state.name} (${state.abbr}), ${state.region}`).join("\n");
  }
  function draw(again) {
    const current = pool();
    const drawn = drawStates(current, { count: Number($("state-count").value) || 1, remaining: again ? remaining : current, allowRepeats: $("allow-state-repeats").checked, rng });
    if (drawn.error) {
      setError(drawn.error);
      return;
    }
    setError("");
    remaining = drawn.remaining;
    show(drawn.picked);
    $("result-status").textContent = `${current.length} states in the pool. ${$("include-dc").checked ? "Washington, D.C. is on." : "Washington, D.C. is off."} ${remaining.length} left in this round.`;
    track(again ? "redraw_result" : "generate_random_result", ctx.path);
    if (drawn.exhausted) setError("This round is empty. Start a new round to refill the pool.");
  }
  $("include-dc").addEventListener("change", () => {
    $("result-status").textContent = `${pool().length} states in the pool. ${$("include-dc").checked ? "Washington, D.C. is on." : "Washington, D.C. is off."}`;
  });
  $("btn-draw-states").addEventListener("click", () => draw(false));
  $("btn-draw-again").addEventListener("click", () => draw(true));
  $("btn-new-round").addEventListener("click", () => { remaining = pool(); setError(""); $("result-status").textContent = "New round started."; });
  document.querySelectorAll(".region-box").forEach((box) => {
    box.addEventListener("change", () => {
      document.querySelectorAll(".state-box").forEach((stateBox) => {
        const state = US_STATES.find((item) => item.abbr === stateBox.dataset.abbr);
        if (state.region === box.dataset.region) stateBox.checked = box.checked;
      });
    });
  });
  bindCommon(ctx, {
    loadExample: () => {
      document.querySelectorAll(".state-box").forEach((box) => { box.checked = EXAMPLE_STATES.includes(box.dataset.abbr); });
      $("state-count").value = "2";
      $("include-dc").checked = false;
      draw(false);
    },
    clearAll: () => { $("result-value").textContent = ""; remaining = null; },
    resetDefaults: () => {
      document.querySelectorAll(".state-box, .region-box").forEach((box) => { box.checked = true; });
      $("include-dc").checked = false;
      $("state-count").value = "1";
      $("allow-state-repeats").checked = false;
      remaining = null;
      $("result-value").textContent = "";
    },
  });
  bindShare(ctx, () => resultText().split("\n"));
}

function parseLockLines(text) {
  const locks = {};
  String(text || "").split(/\n/).forEach((line) => {
    const match = line.split("=");
    if (match.length === 2) locks[match[0].trim()] = match[1].trim();
  });
  return locks;
}

function mountPair(ctx) {
  const rng = createRng();
  function run() {
    const parsed = parsePairNames($("entries").value);
    if (!parsed.ok) {
      setError(parsed.errors[0]);
      return;
    }
    const locks = parseLocks($("lock-pairs").value, parsed.names);
    if (!locks.ok) {
      setError(locks.errors[0]);
      return;
    }
    setError("");
    const groups = generatePairs(parsed.names, { oddMode: $("odd-mode").value, locks: locks.locks, rng });
    $("result-value").textContent = pairLines(groups).join("\n");
    const pairs = groups.filter((group) => group.kind === "pair").length;
    const trios = groups.filter((group) => group.kind === "trio").length;
    $("result-status").textContent = `${pairs} pairs + ${trios} trio, ${parsed.names.length} people.`;
    track("generate_random_result", ctx.path);
    persist(ctx.path, { text: $("entries").value, odd: $("odd-mode").value, locks: $("lock-pairs").value });
  }
  $("btn-generate-pairs").addEventListener("click", run);
  $("btn-remix-pairs").addEventListener("click", () => { run(); track("redraw_result", ctx.path); });
  bindCommon(ctx, {
    loadExample: () => { $("entries").value = EXAMPLE_PAIR_NAMES.join("\n"); $("odd-mode").value = "trio"; $("lock-pairs").value = ""; run(); },
    clearAll: () => { $("entries").value = ""; $("result-value").textContent = ""; },
    resetDefaults: () => { $("entries").value = EXAMPLE_PAIR_NAMES.join("\n"); $("odd-mode").value = "trio"; $("lock-pairs").value = ""; run(); },
  });
  bindShare(ctx, () => resultText().split("\n"));
}

function mountDraft(ctx) {
  const rng = createRng();
  let hasDrawn = true;
  function run(confirmOverwrite) {
    const parsed = parseDraftNames($("entries").value);
    if (!parsed.ok) {
      setError(parsed.errors[0]);
      return;
    }
    if (confirmOverwrite && hasDrawn && !window.confirm("Replace the draft order already on this page?")) return;
    const locks = parseLockLines($("draft-locks").value);
    const result = drawDraftOrder(parsed.names, { rounds: Number($("draft-rounds").value), style: $("draft-style").value, locks, rng });
    if (result.error) {
      setError(result.error);
      return;
    }
    setError("");
    hasDrawn = true;
    $("result-value").textContent = `Order: ${result.order.join(", ")}`;
    $("result-status").textContent = `${result.totalPicks} picks`;
    const table = document.querySelector("#result-panel table");
    if (table) {
      table.querySelector("caption").textContent = `${result.style === "linear" ? "Linear" : "Snake"} draft, ${result.rounds} rounds`;
      table.querySelector("tbody").innerHTML = result.table.map((round) => `<tr><th scope="row">${round.round}</th><td>${round.picks.map((item) => `${item.pick}. ${item.name}`).join(", ")}</td></tr>`).join("");
    }
    track("generate_random_result", ctx.path);
    persist(ctx.path, { text: $("entries").value, rounds: $("draft-rounds").value, style: $("draft-style").value });
  }
  $("btn-draw-order").addEventListener("click", () => run(true));
  bindCommon(ctx, {
    loadExample: () => {
      $("entries").value = EXAMPLE_DRAFT.join("\n");
      $("draft-rounds").value = "3";
      $("draft-style").value = "snake";
      $("draft-locks").value = "";
      const result = exampleSnakeDraft();
      $("result-value").textContent = "Order: A, B, C, D";
      $("result-status").textContent = "A picks at 1, 8, and 9.";
      const table = document.querySelector("#result-panel table");
      if (table) {
        table.querySelector("caption").textContent = "Snake draft, 3 rounds";
        table.querySelector("tbody").innerHTML = result.table.map((round) => `<tr><th scope="row">${round.round}</th><td>${round.picks.map((item) => `${item.pick}. ${item.name}`).join(", ")}</td></tr>`).join("");
      }
      hasDrawn = true;
    },
    clearAll: () => { $("entries").value = ""; $("result-value").textContent = ""; hasDrawn = false; },
    resetDefaults: () => {
      $("entries").value = EXAMPLE_DRAFT.join("\n");
      $("draft-rounds").value = "3";
      $("draft-style").value = "snake";
      run(false);
    },
  });
  bindShare(ctx, () => resultText().split("\n"));
}

function mountSeat(ctx) {
  const rng = createRng();
  function run() {
    const parsed = parseSeatNames($("entries").value);
    if (!parsed.ok) {
      setError(parsed.errors[0]);
      return;
    }
    const pins = parseLockLines($("seat-pins").value);
    const disabled = $("seat-disabled").value.split(",").map((item) => item.trim()).filter(Boolean).map(Number);
    const result = assignSeats(parsed.names, { seatCount: Number($("seat-count").value), start: Number($("seat-start").value), pins, disabled, rng });
    if (result.error) {
      setError(result.error);
      return;
    }
    setError("");
    const lines = seatLines(result);
    $("result-value").textContent = lines.join("\n");
    const view = $("seat-view");
    if (view) {
      const rowsMode = $("seat-layout").value === "rows";
      view.hidden = !rowsMode;
      view.innerHTML = rowsMode ? result.rows.map((row) => `<div>Seat ${row.seat}: ${row.occupant}</div>`).join("") : "";
    }
    $("result-status").textContent = `${result.available} available seats, ${result.open} Open.`;
    track("generate_random_result", ctx.path);
    persist(ctx.path, { text: $("entries").value, seats: $("seat-count").value });
  }
  $("seat-layout").addEventListener("change", run);
  $("btn-assign-seats").addEventListener("click", run);
  $("btn-shuffle-seats").addEventListener("click", () => { run(); track("redraw_result", ctx.path); });
  bindCommon(ctx, {
    loadExample: () => {
      $("entries").value = EXAMPLE_SEAT_NAMES.join("\n");
      $("seat-count").value = "9";
      $("seat-start").value = "1";
      $("seat-disabled").value = "5";
      $("seat-layout").value = "list";
      run();
    },
    clearAll: () => { $("entries").value = ""; $("result-value").textContent = ""; },
    resetDefaults: () => {
      $("entries").value = EXAMPLE_SEAT_NAMES.join("\n");
      $("seat-count").value = String(EXAMPLE_SEAT_NAMES.length);
      $("seat-disabled").value = "";
      $("seat-pins").value = "";
      run();
    },
  });
  bindShare(ctx, () => resultText().split("\n"));
}

export function mountRound46(root, ctx) {
  if (ctx.tool === "rps") mountRps(ctx);
  else if (ctx.tool === "bracket") mountBracket(ctx);
  else if (ctx.tool === "decision") mountDecision(ctx);
  else if (ctx.tool === "date") mountDate(ctx);
  else if (ctx.tool === "state") mountState(ctx);
  else if (ctx.tool === "pair") mountPair(ctx);
  else if (ctx.tool === "draft") mountDraft(ctx);
  else if (ctx.tool === "seat") mountSeat(ctx);
}
