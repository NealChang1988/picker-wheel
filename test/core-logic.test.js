import assert from "node:assert/strict";
import { test } from "node:test";
import { freshDeck, drawFromDeck, cardName } from "../src/core/cards.js";
import { summarizeCoin, longestRun } from "../src/core/coin.js";
import { parseCsv, toCsv } from "../src/core/csv.js";
import { diceTotalRange, formatRollExpression, parseNotation, rollDice } from "../src/core/dice.js";
import { formatPercent, localizePlainNumber } from "../src/core/format.js";
import { letterPool, pickLetters } from "../src/core/letters.js";
import { prepareList, randomizeList } from "../src/core/lists.js";
import { pickNames } from "../src/core/names.js";
import { pickNumbers } from "../src/core/numbers.js";
import { parseEntries } from "../src/core/parse-list.js";
import { decodeShareHash, encodeShareHash } from "../src/core/share.js";
import { createRemoveRound, planSpin, pointerAngle } from "../src/core/spin.js";
import { assignTeams, planTeams, sizesFor } from "../src/core/teams.js";
import { createQuestionDeck } from "../src/core/truth-dare.js";
import { buildSlices } from "../src/core/wheel.js";
import { createRng } from "../src/core/rng.js";
import { scripted, xoshiro128ss } from "./helpers/seeded.js";

function percents(weights) {
  return buildSlices(weights).map((slice) => ({
    sweep: slice.sweep,
    percent: formatPercent(slice.percent, "en"),
    drawn: slice.drawn,
  }));
}

test("entry parsing, weights, duplicates, and full-width digits", () => {
  const pasted = parseEntries("Alice\nBob\nCarol\nDave", { locale: "en" });
  assert.equal(pasted.entries.length, 4);
  assert.deepEqual(pasted.entries.map((entry) => entry.text), ["Alice", "Bob", "Carol", "Dave"]);

  const combined = parseEntries("Pizza\t3\nSushi\t1\n\nPizza\t1", { locale: "en", combineDuplicates: true });
  assert.equal(combined.skippedEmpty, 1);
  assert.deepEqual(combined.entries, [
    { text: "Pizza", weight: 4 },
    { text: "Sushi", weight: 1 },
  ]);
  assert.ok(combined.notes.includes("Skipped 1 empty line"));
  assert.ok(combined.notes.includes("Combined 2 rows named Pizza"));

  const wide = parseEntries("ピザ\t１", { locale: "ja" });
  assert.equal(wide.entries[0].weight, 1);

  const spanish = parseEntries("Anna\t0,5\nBen\t1,5", { locale: "es" });
  assert.deepEqual(spanish.entries.map((entry) => entry.weight), [0.5, 1.5]);
  const slices = percents(spanish.entries.map((entry) => entry.weight));
  assert.equal(slices[0].percent, "25.0%");
  assert.equal(slices[1].percent, "75.0%");

  const rounded = parseEntries("Soup\t1.239", { locale: "en" });
  assert.equal(rounded.entries[0].weight, 1.24);
  assert.ok(rounded.notes.includes("Weight rounded to 2 decimals"));

  const textWeight = parseEntries("Alice\tBob", { locale: "en" });
  assert.equal(textWeight.entries[0].text, "Alice Bob");
  assert.equal(textWeight.entries[0].weight, 1);

  const twoBlank = parseEntries("A\n\n\nB", { locale: "en" });
  assert.equal(twoBlank.skippedEmpty, 2);
  assert.ok(twoBlank.notes.includes("Skipped 2 empty lines"));
});

test("slice angles and percentages", () => {
  const four = percents([1, 1, 1, 1]);
  assert.ok(four.every((slice) => slice.sweep === 90));
  assert.deepEqual(four.map((slice) => slice.percent), ["25.0%", "25.0%", "25.0%", "25.0%"]);

  const weighted = percents([3, 1]);
  assert.equal(weighted[0].sweep, 270);
  assert.equal(weighted[1].sweep, 90);
  assert.equal(weighted[0].percent, "75.0%");
  assert.equal(weighted[1].percent, "25.0%");

  const five = percents([1, 1, 1, 1, 1]);
  assert.ok(five.every((slice) => slice.sweep === 72));
  const thirds = percents([1, 2, 3]);
  assert.deepEqual(thirds.map((slice) => slice.sweep), [60, 120, 180]);
  assert.deepEqual(thirds.map((slice) => slice.percent), ["16.7%", "33.3%", "50.0%"]);

  const zero = buildSlices([1, 0, 1]);
  assert.equal(zero[1].drawn, false);
  assert.equal(formatPercent(zero[1].percent, "en"), "0.0%");
  assert.equal(zero[0].sweep, 180);

  const halves = percents([1, 1]);
  assert.deepEqual(halves.map((slice) => slice.sweep), [180, 180]);
  const yes70 = buildSlices([70, 30]);
  assert.equal(yes70[0].sweep, 252);
  assert.equal(yes70[1].sweep, 108);
  const maybe = percents([1, 1, 1]);
  assert.ok(maybe.every((slice) => Math.abs(slice.sweep - 120) < 1e-9));
  assert.deepEqual(maybe.map((slice) => slice.percent), ["33.3%", "33.3%", "33.3%"]);

  const dinner = percents(Array(12).fill(1));
  assert.equal(dinner.length, 12);
  assert.ok(dinner.every((slice) => slice.sweep === 30));
  assert.equal(dinner[0].percent, "8.3%");
  const three = percents([1, 1, 1]);
  assert.ok(three.every((slice) => Math.abs(slice.sweep - 120) < 1e-9));

  assert.equal(formatPercent(25, "es"), "25,0\u00A0%");
  assert.equal(formatPercent(25, "fr"), "25,0\u00A0%");
  assert.equal(formatPercent(25, "ja"), "25.0%");
});

test("spin plans stay inside the slice, clear of the edges, for at least 4 turns", () => {
  const rng = createRng(xoshiro128ss(21));
  for (let i = 0; i < 10000; i += 1) {
    const plan = planSpin({ rng, start: 20, sweep: 80, oldRotation: i * 15 });
    assert.ok(plan.f >= 0.15 && plan.f < 0.85);
    const fromStart = (plan.point - plan.start) / plan.sweep;
    const fromEnd = (plan.start + plan.sweep - plan.point) / plan.sweep;
    assert.ok(fromStart >= 0.15 - 1e-12);
    assert.ok(fromEnd > 0.15 - 1e-9);
    assert.ok(plan.turns >= 4);
    const landed = pointerAngle(plan.point, plan.rotation);
    assert.ok(Math.min(landed, 360 - landed) < 1e-6);
  }
});

test("remove mode records every entry once and then asks to restore", () => {
  const round = createRemoveRound(["A", "B", "C", "D"]);
  const rng = createRng(xoshiro128ss(4));
  const results = [];
  for (let i = 0; i < 3; i += 1) {
    const step = round.press(rng);
    assert.equal(step.type, "result");
    assert.equal(step.animated, true);
    results.push(step.label);
  }
  assert.equal(round.banner().type, "last");
  assert.equal(round.banner().label, round.remaining()[0]);
  const last = round.press(rng);
  assert.equal(last.animated, false);
  results.push(last.label);
  assert.deepEqual(results.sort(), ["A", "B", "C", "D"]);
  const empty = round.press(rng);
  assert.equal(empty.type, "empty");
});

test("name picker worked examples", () => {
  const rng = createRng(scripted([0, 1, 2, 3, 4, 0]));
  const picked = pickNames(["A", "B", "C", "D", "E"], 2, { repeats: false, rng });
  assert.equal(new Set(picked.names).size, 2);
  const all = pickNames(["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"], 10, { repeats: false, rng: createRng(xoshiro128ss(3)) });
  assert.equal(new Set(all.names).size, 10);
  const repeats = pickNames(["A", "B"], 5, { repeats: true, rng: createRng(xoshiro128ss(8)) });
  assert.equal(repeats.names.length, 5);
  assert.ok(repeats.names.every((name) => name === "A" || name === "B"));
  const error = pickNames(["A", "B", "C", "D", "E"], 8, { repeats: false });
  assert.equal(error.error, "You asked for 8 names but the list has 5.");
});

test("list randomizer keeps blanks out and duplicates in", () => {
  const prepared = prepareList("red\nblue\nred\n\ngreen", { trim: true });
  assert.equal(prepared.skippedEmpty, 1);
  assert.deepEqual(prepared.items, ["red", "blue", "red", "green"]);
  const shuffled = randomizeList(prepared.items, { rng: createRng(scripted([1, 0, 0, 0])) });
  assert.equal(shuffled.length, 4);
  assert.deepEqual([...shuffled].sort(), ["blue", "green", "red", "red"]);
  const kept = randomizeList(["a", "b", "c", "d", "e", "f", "g", "h", "i", "j"], { keep: 3, rng: createRng(xoshiro128ss(9)) });
  assert.equal(kept.length, 3);
  assert.equal(new Set(kept).size, 3);
});

test("coin summary and run length", () => {
  const faces = [0, 0, 1, 0, 0, 0];
  assert.equal(longestRun(faces).length, 3);
  assert.equal(longestRun(faces).value, 0);
  const summary = summarizeCoin([0, 0, 0, 0, 0, 0, 1, 1, 1, 1]);
  assert.equal(summary.heads + summary.tails, 10);
  assert.equal(summary.heads, 6);
  assert.equal(summary.tails, 4);
});

test("letters, exclusions, and the exact limit messages", () => {
  const all = letterPool({ set: "all" });
  assert.equal(all.length, 26);
  const excluded = letterPool({ set: "all", exclude: "Q X Z" });
  assert.equal(excluded.length, 23);
  assert.ok(!excluded.includes("Q") && !excluded.includes("X") && !excluded.includes("Z"));
  const vowels = letterPool({ set: "vowels" });
  assert.deepEqual(vowels, ["A", "E", "I", "O", "U"]);
  const tooMany = pickLetters(all, 27, { repeats: false, rng: createRng(xoshiro128ss(1)) });
  assert.equal(tooMany.error, "Only 26 letters are available.");
  const none = pickLetters([], 1, { rng: createRng(xoshiro128ss(1)) });
  assert.equal(none.error, "No letters left. Remove some exclusions.");
  const five = pickLetters(all, 5, { repeats: false, rng: createRng(xoshiro128ss(6)) });
  assert.equal(new Set(five.letters).size, 5);
});

test("number generator ranges, decimals, and sorting", () => {
  const one = pickNumbers({ min: 1, max: 6, count: 1, decimals: 0 }, createRng(scripted([0])));
  assert.equal(one.values[0], "1");
  const full = pickNumbers({ min: 1, max: 10, count: 10, repeats: false, sort: true, decimals: 0 }, createRng(xoshiro128ss(30)));
  assert.deepEqual(full.values, ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"]);
  assert.equal(full.sum, "55");
  const sorted = pickNumbers({ min: 1, max: 100, count: 5, repeats: false, sort: true, decimals: 0 }, createRng(xoshiro128ss(31)));
  const nums = sorted.values.map(Number);
  assert.equal(nums.length, 5);
  assert.deepEqual(nums, [...nums].sort((a, b) => a - b));
  assert.equal(new Set(nums).size, 5);
  const fixed = pickNumbers({ min: 7, max: 7, count: 1, decimals: 0 }, createRng(xoshiro128ss(1)));
  assert.deepEqual(fixed.values, ["7"]);
  const repeated = pickNumbers({ min: 7, max: 7, count: 4, repeats: true, decimals: 0 }, createRng(xoshiro128ss(2)));
  assert.deepEqual(repeated.values, ["7", "7", "7", "7"]);
  const decimals = [];
  const source = scripted([0, 7, 100]);
  for (let i = 0; i < 3; i += 1) decimals.push(pickNumbers({ min: 0, max: 1, count: 1, decimals: 2 }, createRng(source)).values[0]);
  assert.deepEqual(decimals, ["0.00", "0.07", "1.00"]);
  const negative = pickNumbers({ min: -1, max: 1, count: 1, decimals: 1 }, createRng(scripted([5])));
  assert.equal(negative.values[0], "-0.5");
  const ordered = pickNumbers({ min: 10, max: 1, count: 1, decimals: 0 }, createRng(xoshiro128ss(1)));
  assert.match(ordered.error, /Minimum is above maximum/);
  const tooMany = pickNumbers({ min: 1, max: 5, count: 8, repeats: false, decimals: 0 }, createRng(xoshiro128ss(1)));
  assert.equal(tooMany.error, "The range 1–5 only has 5 numbers, so you can't pick 8 without repeats.");
  const span = pickNumbers({ min: 0, max: 1, count: 1, decimals: 2 }, createRng(scripted([0])));
  assert.equal(span.values[0], "0.00");
  let values = 0;
  const probe = createRng(scripted(Array.from({ length: 101 }, (_, index) => index)));
  const seen = new Set();
  for (let i = 0; i < 101; i += 1) {
    seen.add(pickNumbers({ min: 0, max: 1, count: 1, decimals: 2 }, probe).values[0]);
    values += 1;
  }
  assert.equal(values, 101);
  assert.equal(seen.size, 101);
});

test("dice parser, ranges, and totals", () => {
  assert.deepEqual(parseNotation("2D6"), { count: 2, sides: 6, modifier: 0, percent: false });
  assert.deepEqual(parseNotation(" 2d6 + 3 "), { count: 2, sides: 6, modifier: 3, percent: false });
  assert.deepEqual(parseNotation("d20-1"), { count: 1, sides: 20, modifier: -1, percent: false });
  assert.equal(parseNotation("d%").sides, 100);
  for (const bad of ["0d6", "2d1", "abc", "101d6", "2d6+1001", ""]) assert.equal(parseNotation(bad).error, "Use a format like 2d6+3, d20 or d%.");
  const range = diceTotalRange({ count: 3, sides: 8, modifier: 2 });
  assert.deepEqual(range, { min: 5, max: 26 });
  const roll = rollDice({ count: 1, sides: 6, modifier: 0 }, createRng(scripted([0])));
  assert.deepEqual(roll.dice, [1]);
  const percent = rollDice(parseNotation("d%"), createRng(scripted([99])));
  assert.equal(percent.dice[0], 100);
});

test("cards cover a deck and jokers", () => {
  let deck = freshDeck(false);
  assert.equal(deck.length, 52);
  const first = drawFromDeck(deck, 5, { rng: createRng(xoshiro128ss(40)) });
  assert.equal(new Set(first.drawn.map((card) => card.id)).size, 5);
  deck = first.deck;
  const rest = drawFromDeck(deck, 47, { rng: createRng(xoshiro128ss(41)) });
  assert.equal(rest.deck.length, 0);
  const seen = new Set([...first.drawn, ...rest.drawn].map((card) => card.id));
  assert.equal(seen.size, 52);
  assert.equal(drawFromDeck(rest.deck, 1, { rng: createRng(xoshiro128ss(1)) }).error, "short");
  assert.equal(freshDeck(true).length, 54);
  assert.equal(cardName({ rank: "Ace", suit: "Spades" }, "en"), "Ace of Spades");
  assert.equal(cardName({ rank: "7", suit: "Hearts" }, "es"), "7 de corazones");
});

test("team sizes and the exact team-count error", () => {
  assert.deepEqual(planTeams(10, { mode: "teams", teams: 3 }).sizes, [4, 3, 3]);
  assert.deepEqual(planTeams(12, { mode: "teams", teams: 4 }).sizes, [3, 3, 3, 3]);
  assert.deepEqual(planTeams(10, { mode: "per", perTeam: 3 }).sizes, [3, 3, 2, 2]);
  assert.deepEqual(planTeams(7, { mode: "per", perTeam: 3 }).sizes, [3, 2, 2]);
  assert.equal(planTeams(2, { mode: "teams", teams: 3 }).error, "You asked for 3 teams but there are only 2 names.");
  const names = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"];
  const teams = assignTeams(names, [4, 3, 3], createRng(xoshiro128ss(50)));
  assert.deepEqual(teams.map((team) => team.length), [4, 3, 3]);
  assert.equal(new Set(teams.flat()).size, 10);
});

test("truth or dare deck rotates and counts used questions", () => {
  const questions = Array.from({ length: 40 }, (_, index) => `Question ${index + 1}`);
  const deck = createQuestionDeck(questions);
  const seen = new Set();
  for (let i = 0; i < 40; i += 1) {
    const draw = deck.draw(createRng(xoshiro128ss(60 + i)));
    seen.add(draw.question);
    assert.equal(draw.used, i + 1);
    assert.equal(draw.total, 40);
  }
  assert.equal(seen.size, 40);
  const again = deck.draw(createRng(xoshiro128ss(200)));
  assert.equal(again.used, 1);
  assert.equal(again.total, 40);
  deck.setQuestions([...questions, "Extra question"]);
  assert.equal(deck.total(), 41);
  const cycle = new Set();
  for (let i = 0; i < 41; i += 1) cycle.add(deck.draw(createRng(xoshiro128ss(300 + i))).question);
  assert.equal(cycle.size, 41);
});

test("csv quoting, formula guard, and a round trip", () => {
  const csv = toCsv([
    ["Time", "Result"],
    ["2026-12-11 14:03:22", { value: "=1+1", kind: "text" }],
    ["2026-12-11 14:04:00", 'Ana "N" Smith, Jr'],
    ["2026-12-11 14:05:00", "田中"],
    [{ value: -2, kind: "number" }, "ok"],
  ]);
  assert.equal(csv.charCodeAt(0), 0xfeff);
  assert.ok(csv.includes("\r\n"));
  assert.ok(csv.includes("'=1+1"));
  const rows = parseCsv(csv);
  assert.equal(rows[1][1], "'=1+1");
  assert.equal(rows[2][1], 'Ana "N" Smith, Jr');
  assert.equal(rows[3][1], "田中");
  assert.equal(rows[4][0], "-2");
});

test("negative dice modifiers use a minus sign and comma lists skip grouping", () => {
  assert.equal(formatRollExpression([10], -1), "10 − 1");
  assert.equal(formatRollExpression([4, 5], 3), "4 + 5 + 3");
  assert.equal(formatRollExpression([4, 5], 0), "4 + 5");
  assert.equal(localizePlainNumber("1004", "en"), "1,004");
  assert.equal(localizePlainNumber("1004", "en", { grouping: false }), "1004");
  assert.equal(localizePlainNumber("1004.5", "es", { grouping: false }), "1004,5");
});

test("share hash round trip never keeps a result", async () => {
  const hash = await encodeShareHash({
    entries: ["Ava", "Ben"],
    settings: { count: 2, mode: "keep" },
    result: "Ava",
    history: ["Ava"],
    question: "Should I?",
  });
  assert.match(hash, /^#d=/);
  const decoded = await decodeShareHash(hash);
  assert.deepEqual(decoded.entries, ["Ava", "Ben"]);
  assert.deepEqual(decoded.settings, { count: 2, mode: "keep" });
  assert.equal("result" in decoded, false);
  assert.equal("history" in decoded, false);
  assert.equal(JSON.stringify(decoded).includes("Should I"), false);
  const inflated = await encodeShareHash({
    entries: Array.from({ length: 30 }, (_, index) => `Person ${index} from the long roster`),
    settings: { mode: "keep", seconds: 5, palette: "calm" },
    result: "hidden result",
  });
  const restored = await decodeShareHash(inflated);
  assert.equal(restored.entries.length, 30);
  assert.equal(JSON.stringify(restored).includes("hidden result"), false);
});
