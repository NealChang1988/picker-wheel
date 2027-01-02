import { exampleBestOfThree, scoreLine } from "../core/rps.js";
import { EXAMPLE_ENTRANTS, exampleBracket, bracketLines } from "../core/bracket.js";
import { DEFAULT_ANSWERS } from "../core/decision-ball.js";
import { DEFAULT_END, DEFAULT_START, candidateDates } from "../core/dates.js";
import { US_STATES } from "../core/states.js";
import { EXAMPLE_PAIR_NAMES, generatePairs, pairLines } from "../core/pairs.js";
import { EXAMPLE_DRAFT, draftLines, exampleSnakeDraft } from "../core/draft.js";
import { EXAMPLE_SEAT_NAMES, assignSeats, seatLines } from "../core/seats.js";
import { ROUND46, STORAGE_NOTE } from "../data/round46.js";

function esc(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function storageBits() {
  return `<p class="storage-inline">${esc(STORAGE_NOTE)}</p>
    <p class="note private-note" id="private-note" hidden>This browser is not saving settings. Use download or copy to keep a result.</p>
    <button type="button" class="secondary" id="btn-reset" data-control="reset">Reset defaults</button>`;
}

function actionButtons() {
  return `<div class="row">
      <button type="button" class="secondary" id="btn-clear" data-control="clear">Clear and start over</button>
      <button type="button" class="secondary" id="btn-example" data-control="example">Load example</button>
    </div>`;
}

function shareBlock(files = false) {
  return `<div id="actions">
    <div data-group="take" class="stack">
      <h2>Take it with you</h2>
      <div class="row">
        <button type="button" id="btn-copy-result" data-control="btn-copy-result">Copy result</button>
        <button type="button" class="secondary" id="btn-print" data-control="btn-print">Print</button>
        ${files ? `<button type="button" class="secondary" id="btn-download-pdf" data-control="btn-download-pdf">Download PDF</button>
        <button type="button" class="secondary" id="btn-download-png" data-control="btn-download-png">Download PNG</button>` : ""}
        <button type="button" class="secondary" id="btn-send" data-control="btn-send" hidden>Share result file</button>
      </div>
      <p class="note">Files are made in your browser and never uploaded. A result link is not created unless you ask, and names stay off share URLs.</p>
    </div>
    <div data-group="share" class="stack">
      <h2>Share this tool</h2>
      <div class="row">
        <a class="btn" id="btn-whatsapp" data-control="btn-whatsapp" target="_blank" rel="noopener noreferrer">WhatsApp</a>
        <a class="btn secondary" id="btn-discord" data-control="btn-discord" href="https://discord.com/channels/@me" target="_blank" rel="noopener noreferrer">Discord</a>
        <a class="btn secondary" id="btn-x" data-control="btn-x" target="_blank" rel="noopener noreferrer">X</a>
        <button type="button" class="secondary" id="btn-copy-tool-url" data-control="btn-copy-tool-url">Copy tool URL</button>
      </div>
    </div>
  </div>`;
}

function rpsHtml() {
  const match = exampleBestOfThree();
  const history = match.rounds.map((round) => `<li>Round ${round.n}: ${esc(round.left)} vs ${esc(round.right)} — ${round.outcome === "tie" ? "Tie" : round.outcome === "left" ? "Player 1 takes the round" : "Computer takes the round"}</li>`).join("");
  return `<div class="tool-grid split" id="round46-tool">
    <div class="stack" id="inputs">
      <p class="limits">${esc(ROUND46.rps.limit)}</p>
      <div class="row">
        <button type="button" id="mode-cpu" class="secondary" aria-pressed="true">1 player vs Computer</button>
        <button type="button" id="mode-local" class="secondary" aria-pressed="false">2 players</button>
      </div>
      <label class="field"><span>Match length</span>
        <select id="match-length">
          <option>Single round</option>
          <option selected>Best of 3</option>
          <option>Best of 5</option>
          <option>Unlimited</option>
        </select>
      </label>
      <div class="row rps-throws">
        <button type="button" id="btn-rock">Rock</button>
        <button type="button" id="btn-paper">Paper</button>
        <button type="button" id="btn-scissors">Scissors</button>
      </div>
      <button type="button" class="secondary" id="btn-new-match">New match</button>
      ${actionButtons()}
      ${storageBits()}
    </div>
    <div class="stack" id="result-panel">
      <p class="result-value" id="result-value">${esc(scoreLine(match))}. Match over.</p>
      <p class="note" id="result-status">Player 1 2, Computer 0, ties 1</p>
      <ol id="round-history">${history}</ol>
      <div id="form-error"></div>
      ${shareBlock()}
    </div>
  </div>`;
}

function bracketHtml() {
  const bracket = exampleBracket();
  const lines = bracketLines(bracket).map((line) => `<li>${esc(line)}</li>`).join("");
  return `<div class="tool-grid split" id="round46-tool">
    <div class="stack" id="inputs">
      <p class="limits">${esc(ROUND46.bracket.limit)}</p>
      <label class="field"><span>Entrants, one per line</span>
        <textarea id="entries">${esc(EXAMPLE_ENTRANTS.join("\n"))}</textarea>
      </label>
      <label class="field"><span>Seeding</span>
        <select id="seeding"><option value="random">Random</option><option value="manual" selected>Manual seed order</option></select>
      </label>
      <label class="field inline"><input type="checkbox" id="third-place"> Third-place match</label>
      <button type="button" id="btn-generate-bracket">Generate bracket</button>
      <button type="button" class="secondary" id="btn-undo">Undo</button>
      ${actionButtons()}
      ${storageBits()}
    </div>
    <div class="stack" id="result-panel">
      <p class="result-value" id="result-value">8-slot bracket, 2 byes, 5 matches to crown a champion.</p>
      <p class="note" id="result-status">Alex and Blair advance directly to Round 2.</p>
      <ol id="bracket-view">${lines}</ol>
      <div id="form-error"></div>
      ${shareBlock(true)}
    </div>
  </div>`;
}

function decisionHtml() {
  return `<div class="tool-grid split" id="round46-tool">
    <div class="stack" id="inputs">
      <p class="limits">${esc(ROUND46.decision.limit)}</p>
      <label class="field"><span>Optional question (140 characters)</span>
        <input id="question" maxlength="140" value="Should we try the new cafe?">
      </label>
      <label class="field"><span>Answer mode</span>
        <select id="answer-mode">
          <option value="full" selected>Yes / Maybe / No (20 answers)</option>
          <option value="yesno">Yes / No only</option>
          <option value="custom">Custom</option>
        </select>
      </label>
      <label class="field" id="custom-wrap" hidden><span>Custom answers, one per line</span>
        <textarea id="custom-answers">${esc(DEFAULT_ANSWERS.slice(0, 4).join("\n"))}</textarea>
      </label>
      <button type="button" id="btn-reveal">Reveal answer</button>
      <button type="button" class="secondary" id="btn-clear-history">Clear history</button>
      ${actionButtons()}
      ${storageBits()}
    </div>
    <div class="stack" id="result-panel">
      <div class="decision-disc" id="decision-disc" aria-hidden="true"><div class="decision-window" id="decision-window">Go for it</div></div>
      <p class="result-value" id="result-value">Go for it</p>
      <p class="note" id="result-status">History: 1</p>
      <ol id="answer-history"><li>Go for it</li></ol>
      <div id="form-error"></div>
      ${shareBlock()}
    </div>
  </div>`;
}

function dateHtml() {
  const pool = candidateDates({ start: DEFAULT_START, end: DEFAULT_END, weekdays: [0, 1, 2, 3, 4, 5, 6] });
  const sample = ["02/04/2028", "02/11/2028", "02/29/2028"];
  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
    .map((name, index) => `<label class="check"><input type="checkbox" class="weekday" data-day="${index}" checked> ${name}</label>`).join("");
  return `<div class="tool-grid split" id="round46-tool">
    <div class="stack" id="inputs">
      <p class="limits">${esc(ROUND46.date.limit)}</p>
      <label class="field"><span>Start date</span><input id="start-date" value="${DEFAULT_START}" inputmode="numeric"></label>
      <label class="field"><span>End date</span><input id="end-date" value="${DEFAULT_END}" inputmode="numeric"></label>
      <div class="row">${days}</div>
      <div class="row">
        <button type="button" class="secondary" id="btn-weekdays">Weekdays</button>
        <button type="button" class="secondary" id="btn-weekends">Weekends</button>
      </div>
      <label class="field"><span>Excluded dates, one MM/DD/YYYY per line</span><textarea id="excluded-dates"></textarea></label>
      <label class="field"><span>How many dates</span><input id="date-count" type="number" min="1" max="30" value="3"></label>
      <label class="field inline"><input type="checkbox" id="allow-dupes"> Allow duplicates</label>
      <label class="field inline"><input type="checkbox" id="sort-dates"> Sort by date</label>
      <button type="button" id="btn-draw-dates">Draw dates</button>
      ${actionButtons()}
      ${storageBits()}
    </div>
    <div class="stack" id="result-panel">
      <p class="result-value" id="result-value">${sample.join("\n")}</p>
      <p class="note" id="result-status">${pool.dates.length} candidate dates, including 02/29/2028</p>
      <div id="form-error"></div>
      ${shareBlock()}
    </div>
  </div>`;
}

function stateHtml() {
  const checks = US_STATES.map((state) => `<label class="check"><input type="checkbox" class="state-box" data-abbr="${state.abbr}" checked> ${esc(state.name)}</label>`).join("");
  return `<div class="tool-grid split" id="round46-tool">
    <div class="stack" id="inputs">
      <p class="limits">${esc(ROUND46.state.limit)}</p>
      <label class="field inline"><input type="checkbox" id="include-dc"> Include Washington, D.C.</label>
      <div class="row">
        ${["Northeast", "Midwest", "South", "West"].map((region) => `<label class="check"><input type="checkbox" class="region-box" data-region="${region}" checked> ${region}</label>`).join("")}
      </div>
      <div class="state-grid">${checks}</div>
      <label class="field"><span>How many states</span><input id="state-count" type="number" min="1" max="50" value="1"></label>
      <label class="field inline"><input type="checkbox" id="allow-state-repeats"> Allow repeats</label>
      <button type="button" id="btn-draw-states">Draw states</button>
      <button type="button" class="secondary" id="btn-draw-again">Draw again</button>
      <button type="button" class="secondary" id="btn-new-round">Start a new round</button>
      ${actionButtons()}
      ${storageBits()}
    </div>
    <div class="stack" id="result-panel">
      <p class="result-value" id="result-value">Maine (ME), Northeast</p>
      <p class="note" id="result-status">50 states in the pool. Washington, D.C. is off.</p>
      <div id="form-error"></div>
      ${shareBlock()}
    </div>
  </div>`;
}

function pairHtml() {
  const groups = generatePairs(EXAMPLE_PAIR_NAMES, { oddMode: "trio", locks: [], rng: { shuffle: (list) => list.slice() } });
  return `<div class="tool-grid split" id="round46-tool">
    <div class="stack" id="inputs">
      <p class="limits">${esc(ROUND46.pair.limit)}</p>
      <label class="field"><span>Names, one per line</span><textarea id="entries">${esc(EXAMPLE_PAIR_NAMES.join("\n"))}</textarea></label>
      <label class="field"><span>Odd count</span>
        <select id="odd-mode"><option value="trio" selected>Make one group of 3</option><option value="solo">Leave one person solo</option></select>
      </label>
      <label class="field"><span>Locked pairs, up to 10 lines</span><textarea id="lock-pairs" placeholder="Ana + Ben"></textarea></label>
      <button type="button" id="btn-generate-pairs">Generate pairs</button>
      <button type="button" class="secondary" id="btn-remix-pairs">Remix pairs</button>
      ${actionButtons()}
      ${storageBits()}
    </div>
    <div class="stack" id="result-panel">
      <p class="result-value" id="result-value">${esc(pairLines(groups).join("\n"))}</p>
      <p class="note" id="result-status">2 pairs + 1 trio = 7 people, none missing.</p>
      <div id="form-error"></div>
      ${shareBlock()}
    </div>
  </div>`;
}

function draftHtml() {
  const result = exampleSnakeDraft();
  return `<div class="tool-grid split" id="round46-tool">
    <div class="stack" id="inputs">
      <p class="limits">${esc(ROUND46.draft.limit)}</p>
      <label class="field"><span>Participants, one per line</span><textarea id="entries">${esc(EXAMPLE_DRAFT.join("\n"))}</textarea></label>
      <label class="field"><span>Rounds</span><input id="draft-rounds" type="number" min="1" max="20" value="3"></label>
      <label class="field"><span>Order</span>
        <select id="draft-style"><option value="snake" selected>Snake</option><option value="linear">Linear</option></select>
      </label>
      <label class="field"><span>Locked slots, one name = slot per line</span><textarea id="draft-locks" placeholder="A = 1"></textarea></label>
      <button type="button" id="btn-draw-order">Draw order</button>
      ${actionButtons()}
      ${storageBits()}
    </div>
    <div class="stack" id="result-panel">
      <p class="result-value compact-result" id="result-value">Order: A, B, C, D</p>
      <p class="note" id="result-status">A picks at 1, 8, and 9.</p>
      <table>
        <caption>Snake draft, 3 rounds</caption>
        <thead><tr><th scope="col">Round</th><th scope="col">Picks</th></tr></thead>
        <tbody>${result.table.map((round) => `<tr><th scope="row">${round.round}</th><td>${round.picks.map((item) => `${item.pick}. ${esc(item.name)}`).join(", ")}</td></tr>`).join("")}</tbody>
      </table>
      <div id="form-error"></div>
      ${shareBlock()}
    </div>
  </div>`;
}

function seatHtml() {
  const result = assignSeats(EXAMPLE_SEAT_NAMES, { seatCount: 9, start: 1, pins: {}, disabled: [5], rng: { shuffle: (list) => list.slice() } });
  return `<div class="tool-grid split" id="round46-tool">
    <div class="stack" id="inputs">
      <p class="limits">${esc(ROUND46.seat.limit)}</p>
      <label class="field"><span>Names, one per line</span><textarea id="entries">${esc(EXAMPLE_SEAT_NAMES.join("\n"))}</textarea></label>
      <label class="field"><span>Seat count</span><input id="seat-count" type="number" min="1" max="120" value="9"></label>
      <label class="field"><span>Starting seat number</span><input id="seat-start" type="number" min="1" value="1"></label>
      <label class="field"><span>Layout</span>
        <select id="seat-layout"><option value="list" selected>Numbered list</option><option value="rows">Rows</option></select>
      </label>
      <label class="field"><span>Pins, one name = seat per line</span><textarea id="seat-pins" placeholder="Ava = 1"></textarea></label>
      <label class="field"><span>Disabled seats, comma separated</span><input id="seat-disabled" value="5"></label>
      <button type="button" id="btn-assign-seats">Assign seats</button>
      <button type="button" class="secondary" id="btn-shuffle-seats">Shuffle again</button>
      ${actionButtons()}
      ${storageBits()}
    </div>
    <div class="stack" id="result-panel">
      <p class="result-value compact-result" id="result-value">${esc(seatLines(result).join("\n"))}</p>
      <div id="seat-view" class="seat-rows" hidden></div>
      <p class="note" id="result-status">8 available seats, all 8 seated. Seat 5 is disabled.</p>
      <div id="form-error"></div>
      ${shareBlock()}
    </div>
  </div>`;
}

export function round46ToolHtml(tool) {
  if (tool === "rps") return rpsHtml();
  if (tool === "bracket") return bracketHtml();
  if (tool === "decision") return decisionHtml();
  if (tool === "date") return dateHtml();
  if (tool === "state") return stateHtml();
  if (tool === "pair") return pairHtml();
  if (tool === "draft") return draftHtml();
  if (tool === "seat") return seatHtml();
  return "";
}

export function round46ArticleHtml(tool, relatedLinks) {
  const page = ROUND46[tool];
  const rulesTable = page.rules
    ? `<table><caption>Rock Paper Scissors results</caption><thead><tr>${page.rules[0].map((cell) => `<th scope="col">${esc(cell)}</th>`).join("")}</tr></thead><tbody>${page.rules.slice(1).map((row) => `<tr>${row.map((cell, index) => index === 0 ? `<th scope="row">${esc(cell)}</th>` : `<td>${esc(cell)}</td>`).join("")}</tr>`).join("")}</tbody></table>`
    : "";
  const stateTable = page.table
    ? `<table><caption>The 50 U.S. states by Census region</caption><thead><tr><th scope="col">State</th><th scope="col">Abbreviation</th><th scope="col">Region</th></tr></thead><tbody>${page.table.map((state) => `<tr><th scope="row">${esc(state.name)}</th><td>${esc(state.abbr)}</td><td>${esc(state.region)}</td></tr>`).join("")}</tbody></table>`
    : "";
  return `${round46ToolHtml(tool)}
    <section class="party"><h2>Party and group draw use</h2><p>${esc(page.party)}</p></section>
    <section class="read-result"><h2>How to read the result</h2><p>${esc(page.read)}</p></section>
    <section class="rules"><h2>Rules, probability, and specs</h2><p>${esc(page.rulesNote)}</p>${rulesTable}${stateTable}${(page.extra || []).map((para) => `<p>${esc(para)}</p>`).join("")}</section>
    <section class="example"><h2>Before / After</h2><div class="example-grid"><div class="example-card"><h3>Before</h3><pre>${esc(page.example.before)}</pre></div><div class="example-card"><h3>After</h3><pre>${esc(page.example.after)}</pre></div></div></section>
    <section class="mistakes"><h2>Common mistakes and troubleshooting</h2><p>${esc(page.mistakes)}</p>${page.more ? `<p>${esc(page.more)}</p>` : ""}<ol>${page.how.map((step) => `<li>${esc(step)}</li>`).join("")}</ol></section>
    <section class="faq-open"><h2>Questions and answers</h2>${page.faq.map((item) => `<article class="qa"><h3>${esc(item[0])}</h3><p>${esc(item[1])}</p></article>`).join("")}</section>
    <nav class="related" aria-label="Related tools"><h2>Related tools</h2><div class="related-links">${relatedLinks}</div></nav>`;
}
