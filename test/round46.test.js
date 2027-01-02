import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdtemp, rm } from "node:fs/promises";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { buildSite } from "../scripts/build.js";
import { createRng } from "../src/core/rng.js";
import { createMatch, exampleBestOfThree, recordRound, rpsOutcome } from "../src/core/rps.js";
import { EXAMPLE_ENTRANTS, byeNeverPlaysBye, exampleBracket, parseEntrants } from "../src/core/bracket.js";
import { DEFAULT_ANSWERS, revealAnswer, validateAnswers } from "../src/core/decision-ball.js";
import { DEFAULT_END, DEFAULT_START, candidateDates, drawDates, parseUsDate } from "../src/core/dates.js";
import { DC, US_STATES, drawStates, statePool } from "../src/core/states.js";
import { EXAMPLE_PAIR_NAMES, generatePairs, parseLocks, parsePairNames } from "../src/core/pairs.js";
import { exampleSnakeDraft } from "../src/core/draft.js";
import { EXAMPLE_SEAT_NAMES, assignSeats } from "../src/core/seats.js";
import { buildPdf, pdfLooksValid } from "../src/core/pdf.js";
import { bracketPng, pngLooksValid } from "../src/core/bracket-png.js";
import { wordCount, ROUND46_TOOLS } from "../src/data/round46.js";
import { scripted, xoshiro128ss } from "./helpers/seeded.js";

const NEW_PATHS = [
  "/rock-paper-scissors/",
  "/bracket-generator/",
  "/online-decision-ball/",
  "/random-date-generator/",
  "/random-state-generator/",
  "/random-pair-generator/",
  "/draft-order-generator/",
  "/random-seat-generator/",
];

const EXISTING_43 = [
  "/", "/random-name-picker/", "/list-randomizer/", "/coin-flip/", "/yes-or-no-wheel/",
  "/random-letter-generator/", "/random-number-generator/", "/number-wheel/", "/dice-roller/",
  "/random-card-generator/", "/random-team-generator/", "/food-wheel/", "/truth-or-dare-wheel/",
  "/es/", "/es/sortear-nombres/", "/es/cara-o-cruz/", "/es/dado-online/", "/es/numero-aleatorio/",
  "/es/ruleta-de-numeros/", "/es/ruleta-si-o-no/", "/es/letra-aleatoria/", "/es/formar-grupos-aleatorios/",
  "/es/carta-aleatoria/", "/es/ruleta-de-comida/", "/es/verdad-o-reto/",
  "/fr/", "/fr/tirage-au-sort/", "/fr/pile-ou-face/", "/fr/de-en-ligne/", "/fr/nombre-aleatoire/",
  "/fr/roue-oui-ou-non/", "/fr/lettre-aleatoire/",
  "/ja/", "/ja/chusen/", "/ja/coin-toss/", "/ja/dice/", "/ja/ransu/", "/ja/number-roulette/",
  "/ja/junban-gime/", "/ja/team-wake/", "/ja/gohan-roulette/",
  "/about", "/privacy",
];

function walk(dir, outFiles = []) {
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) walk(full, outFiles);
    else outFiles.push(full);
  }
  return outFiles;
}

test("rock paper scissors ties and best of 3", () => {
  assert.equal(rpsOutcome("Rock", "Scissors"), "left");
  assert.equal(rpsOutcome("Paper", "Paper"), "tie");
  const match = createMatch({ length: "bo3" });
  recordRound(match, "Rock", "Scissors");
  recordRound(match, "Paper", "Paper");
  assert.equal(match.p1, 1);
  assert.equal(match.ties, 1);
  assert.equal(match.over, false);
  recordRound(match, "Paper", "Rock");
  assert.equal(match.p1, 2);
  assert.equal(match.over, true);
  const example = exampleBestOfThree();
  assert.equal(example.p1, 2);
  assert.equal(example.p2, 0);
  assert.equal(example.ties, 1);
});

test("six-player bracket has 8 slots, 2 byes, and no bye versus bye", () => {
  const parsed = parseEntrants(EXAMPLE_ENTRANTS.join("\n"));
  assert.equal(parsed.ok, true);
  const bracket = exampleBracket();
  assert.equal(bracket.size, 8);
  assert.equal(bracket.byes, 2);
  assert.equal(bracket.firstRoundMatches, 2);
  assert.equal(bracket.totalMatches, 5);
  assert.equal(byeNeverPlaysBye(bracket), true);
  assert.deepEqual(bracket.byePlayers, ["Alex", "Blair"]);
  assert.equal(bracket.rounds[1].every((match) => match.bye === false), true);
  assert.equal(bracket.rounds[1][0].a, "Alex");
  assert.equal(bracket.champion, null);
  const pdf = buildPdf(["Alex vs Blair"], "Bracket Generator");
  assert.equal(pdfLooksValid(pdf), true);
  const png = bracketPng(bracket);
  assert.equal(pngLooksValid(png), true);
  assert.equal(png.readUInt32BE(16), 1200);
});

test("decision ball has 20 answers and a yes/no mode", () => {
  assert.equal(DEFAULT_ANSWERS.length, 20);
  const yesno = validateAnswers("yesno");
  assert.deepEqual(yesno.answers, ["Yes", "No"]);
  const rng = createRng(xoshiro128ss(7));
  const seen = new Set();
  for (let i = 0; i < 40; i += 1) seen.add(revealAnswer(yesno.answers, rng));
  assert.equal(seen.has("Yes") || seen.has("No"), true);
  assert.equal(validateAnswers("custom", "One").ok, false);
});

test("random dates keep leap day 02/29/2028 and reject bad ranges", () => {
  assert.ok(parseUsDate("02/29/2028"));
  assert.equal(parseUsDate("02/29/2027"), null);
  const pool = candidateDates({ start: DEFAULT_START, end: DEFAULT_END, weekdays: [0, 1, 2, 3, 4, 5, 6] });
  assert.equal(pool.dates.length, 29);
  assert.equal(pool.dates.some((item) => item.label === "02/29/2028"), true);
  const drawn = drawDates(pool.dates, { count: 3, allowDuplicates: false, rng: createRng(xoshiro128ss(11)) });
  assert.equal(drawn.labels.length, 3);
  assert.equal(new Set(drawn.labels).size, 3);
  assert.equal(candidateDates({ start: "02/29/2028", end: "02/01/2028", weekdays: [0, 1, 2, 3, 4, 5, 6] }).error.includes("end date"), true);
  const empty = candidateDates({ start: DEFAULT_START, end: DEFAULT_END, weekdays: [1], excluded: pool.dates.filter((item) => item.weekday === 1).map((item) => item.label) });
  assert.equal(empty.dates.length, 0);
  assert.match(drawDates(pool.dates.slice(0, 2), { count: 3, allowDuplicates: false, rng: createRng(scripted([1, 2, 3])) }).error, /only 2/);
});

test("random state pool is 50, D.C. is optional, and regions filter", () => {
  assert.equal(US_STATES.length, 50);
  assert.equal(statePool().length, 50);
  assert.equal(statePool({ includeDc: true }).some((item) => item.abbr === DC.abbr), true);
  assert.equal(statePool({ regions: ["Northeast"] }).every((item) => item.region === "Northeast"), true);
  const trio = statePool({ excluded: US_STATES.filter((item) => !["ME", "VT", "NH"].includes(item.abbr)).map((item) => item.abbr) });
  assert.equal(trio.length, 3);
  const drawn = drawStates(trio, { count: 2, rng: createRng(xoshiro128ss(3)) });
  assert.equal(drawn.picked.length, 2);
  assert.equal(new Set(drawn.picked.map((item) => item.abbr)).size, 2);
});

test("seven names make two pairs and one trio, and lock conflicts are flagged", () => {
  const parsed = parsePairNames(EXAMPLE_PAIR_NAMES.join("\n"));
  const groups = generatePairs(parsed.names, { oddMode: "trio", locks: [], rng: createRng(xoshiro128ss(5)) });
  assert.equal(groups.filter((group) => group.kind === "pair").length, 2);
  assert.equal(groups.filter((group) => group.kind === "trio").length, 1);
  assert.equal(groups.reduce((sum, group) => sum + group.names.length, 0), 7);
  const conflict = parseLocks("Ana + Ben\nAna + Cleo", parsed.names);
  assert.equal(conflict.ok, false);
  assert.match(conflict.errors.join(" "), /locked into two pairs/);
});

test("four-player snake draft gives A picks 1, 8, and 9", () => {
  const result = exampleSnakeDraft();
  assert.equal(result.totalPicks, 12);
  assert.deepEqual(result.table[0].picks.map((item) => item.name), ["A", "B", "C", "D"]);
  assert.deepEqual(result.table[1].picks.map((item) => item.name), ["D", "C", "B", "A"]);
  assert.deepEqual(result.table[2].picks.map((item) => item.name), ["A", "B", "C", "D"]);
  const aPicks = result.table.flatMap((round) => round.picks).filter((item) => item.name === "A").map((item) => item.pick);
  assert.deepEqual(aPicks, [1, 8, 9]);
});

test("eight people, nine seats, and disabled seat 5 sit everyone", () => {
  const result = assignSeats(EXAMPLE_SEAT_NAMES, {
    seatCount: 9,
    start: 1,
    pins: {},
    disabled: [5],
    rng: createRng(xoshiro128ss(9)),
  });
  assert.equal(result.available, 8);
  assert.equal(result.rows.filter((row) => EXAMPLE_SEAT_NAMES.includes(row.occupant)).length, 8);
  assert.equal(result.rows.find((row) => row.seat === 5).occupant, "Disabled");
  const open = assignSeats(EXAMPLE_SEAT_NAMES, { seatCount: 9, start: 1, pins: {}, disabled: [], rng: createRng(xoshiro128ss(9)) });
  assert.equal(open.open, 1);
  assert.equal(open.rows.filter((row) => row.occupant === "Open").length, 1);
});

test("built pages, sitemap, json-ld, csp, and trademark scan", async () => {
  const out = await mkdtemp(path.join(tmpdir(), "pw-round46-"));
  buildSite({ outDir: out, siteUrl: "https://pickandwheel.com", noindex: false });
  for (const route of NEW_PATHS) {
    const html = readFileSync(path.join(out, route.replace(/^\//, ""), "index.html"), "utf8");
    assert.match(html, /lang="en"/);
    assert.match(html, /rel="canonical" href="https:\/\/pickandwheel.com/);
    assert.match(html, /"@type":"WebApplication"/);
    assert.equal(html.includes("FAQPage"), false);
    assert.equal(html.includes("HowTo"), false);
    assert.equal(html.includes("aggregateRating"), false);
    assert.equal(html.includes("<details"), false);
    assert.match(html, /Clear and start over/);
    assert.match(html, /Load example/);
    assert.match(html, /Your settings are saved on this device/);
    assert.ok(wordCount({
      "/rock-paper-scissors/": "rps",
      "/bracket-generator/": "bracket",
      "/online-decision-ball/": "decision",
      "/random-date-generator/": "date",
      "/random-state-generator/": "state",
      "/random-pair-generator/": "pair",
      "/draft-order-generator/": "draft",
      "/random-seat-generator/": "seat",
    }[route]) >= 800);
  }
  const sitemap = readFileSync(path.join(out, "sitemap.xml"), "utf8");
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((item) => item[1]);
  assert.equal(locs.length, 51);
  assert.equal(new Set(locs).size, 51);
  for (const route of EXISTING_43) {
    const loc = route === "/" ? "https://pickandwheel.com/" : `https://pickandwheel.com${route}`;
    assert.equal(locs.includes(loc), true, route);
  }
  for (const route of NEW_PATHS) assert.equal(locs.includes(`https://pickandwheel.com${route}`), true, route);
  const headers = readFileSync(path.join(out, "_headers"), "utf8");
  assert.equal(headers.includes("unsafe-inline"), false);
  const banned = /magic[\s-]*8|8[\s-]*ball/i;
  for (const file of walk(out)) {
    if (!/\.(html|js|css|xml|txt|webmanifest|svg)$/.test(file)) continue;
    const text = readFileSync(file, "utf8");
    assert.equal(banned.test(text), false, file);
  }
  for (const tool of ROUND46_TOOLS) assert.ok(wordCount(tool) >= 800, tool);
  await rm(out, { recursive: true, force: true });
});
