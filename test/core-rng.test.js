import assert from "node:assert/strict";
import { test } from "node:test";
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { createRng } from "../src/core/rng.js";
import { rollDice } from "../src/core/dice.js";
import { pickLetters } from "../src/core/letters.js";
import { pickNames } from "../src/core/names.js";
import { pickNumbers } from "../src/core/numbers.js";
import { pairTogether, sizesFor } from "../src/core/teams.js";
import { fiveSigma, withinFiveSigma } from "./helpers/stats.js";
import { scripted, xoshiro128ss } from "./helpers/seeded.js";

function tally(list) {
  const counts = new Map();
  for (const item of list) counts.set(item, (counts.get(item) || 0) + 1);
  return counts;
}

test("rejection sampling matches the worked limits", () => {
  {
    let calls = 0;
    const rng = createRng(() => {
      calls += 1;
      return calls === 1 ? 4294967295 : 5;
    });
    assert.equal(rng.int(3), 2);
    assert.equal(calls, 2);
  }
  {
    let calls = 0;
    const values = [4294967292, 4294967293, 4294967294, 4294967295, 8];
    const rng = createRng(() => values[calls++]);
    assert.equal(rng.int(6), 2);
    assert.equal(calls, 5);
  }
  {
    let calls = 0;
    const rng = createRng(() => {
      calls += 1;
      return 4294967295;
    });
    assert.equal(rng.int(4), 3);
    assert.equal(calls, 1);
  }
  {
    let calls = 0;
    const rng = createRng(() => {
      calls += 1;
      return 1;
    });
    const value = rng.int(2 ** 32 + 5);
    assert.equal(calls, 2);
    assert.equal(value, 2 ** 32 + 1);
  }
});

test("Fisher-Yates worked check", () => {
  const rng = createRng(scripted([1, 0]));
  assert.deepEqual(rng.shuffle(["A", "B", "C"]), ["C", "A", "B"]);
});

test("weighted boundaries and a zero weight", () => {
  assert.equal(createRng(scripted([99])).weighted([1, 3]), 0);
  assert.equal(createRng(scripted([100])).weighted([1, 3]), 1);
  assert.equal(createRng(scripted([399])).weighted([1, 3]), 1);
  const rng = createRng(xoshiro128ss(7));
  for (let i = 0; i < 10000; i += 1) assert.notEqual(rng.weighted([1, 0, 1]), 1);
});

test("seeded distribution families stay inside 5 sigma", () => {
  assert.equal(Math.round(fiveSigma(100000, 0.25)), 685);
  assert.equal(Math.round(fiveSigma(100000, 0.5)), 791);
  assert.ok(fiveSigma(60000, 1 / 6) < 457);
  assert.equal(Math.round(fiveSigma(360000, 1 / 6)), 1118);
  assert.equal(Math.round(fiveSigma(100000, 0.4)), 775);
  assert.equal(Math.round(fiveSigma(100000, 0.1)), 474);
  assert.equal(Math.round(fiveSigma(100000, 0.05)), 345);
  assert.equal(Math.round(fiveSigma(260000, 1 / 26)), 490);

  const wheel = createRng(xoshiro128ss(11));
  const equal = [0, 0, 0, 0];
  for (let i = 0; i < 100000; i += 1) equal[wheel.weighted([1, 1, 1, 1])] += 1;
  for (const count of equal) assert.equal(withinFiveSigma(count, 100000, 0.25), true);

  const weighted = createRng(xoshiro128ss(12));
  let heavy = 0;
  for (let i = 0; i < 100000; i += 1) if (weighted.weighted([3, 1]) === 0) heavy += 1;
  assert.equal(withinFiveSigma(heavy, 100000, 0.75), true);

  const shuffler = createRng(xoshiro128ss(13));
  const orders = new Map();
  for (let i = 0; i < 60000; i += 1) {
    const key = shuffler.shuffle(["A", "B", "C"]).join("");
    orders.set(key, (orders.get(key) || 0) + 1);
  }
  assert.equal(orders.size, 6);
  for (const count of orders.values()) assert.equal(withinFiveSigma(count, 60000, 1 / 6), true);

  const coins = createRng(xoshiro128ss(14));
  let heads = 0;
  for (let i = 0; i < 100000; i += 1) if (coins.int(2) === 0) heads += 1;
  assert.equal(withinFiveSigma(heads, 100000, 0.5), true);

  const dice = createRng(xoshiro128ss(15));
  let sevens = 0;
  for (let i = 0; i < 360000; i += 1) {
    if (rollDice({ count: 2, sides: 6, modifier: 0 }, dice).total === 7) sevens += 1;
  }
  assert.equal(withinFiveSigma(sevens, 360000, 1 / 6), true);

  const numbers = createRng(xoshiro128ss(16));
  const faces = [0, 0, 0, 0, 0, 0];
  for (let i = 0; i < 60000; i += 1) {
    const picked = pickNumbers({ min: 1, max: 6, count: 1, decimals: 0 }, numbers);
    faces[Number(picked.values[0]) - 1] += 1;
  }
  for (const count of faces) assert.equal(withinFiveSigma(count, 60000, 1 / 6), true);

  const teams = createRng(xoshiro128ss(17));
  const people = ["A", "B", "C", "D", "E"];
  const sizes = sizesFor(5, 2);
  let together = 0;
  for (let i = 0; i < 100000; i += 1) if (pairTogether(people, sizes, teams)) together += 1;
  assert.equal(withinFiveSigma(together, 100000, 0.4), true);

  const names = createRng(xoshiro128ss(18));
  const roster = ["A", "B", "C", "D", "E"];
  const unordered = new Map();
  const ordered = new Map();
  for (let i = 0; i < 100000; i += 1) {
    const picked = pickNames(roster, 2, { repeats: false, rng: names }).names;
    const orderedKey = picked.join("|");
    const unorderedKey = [...picked].sort().join("|");
    ordered.set(orderedKey, (ordered.get(orderedKey) || 0) + 1);
    unordered.set(unorderedKey, (unordered.get(unorderedKey) || 0) + 1);
  }
  assert.equal(unordered.size, 10);
  assert.equal(ordered.size, 20);
  for (const count of unordered.values()) assert.equal(withinFiveSigma(count, 100000, 0.1), true);
  for (const count of ordered.values()) assert.equal(withinFiveSigma(count, 100000, 0.05), true);

  const letters = createRng(xoshiro128ss(19));
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
  const letterCounts = tally(Array.from({ length: 260000 }, () => pickLetters(alphabet, 1, { rng: letters }).letters[0]));
  assert.equal(letterCounts.size, 26);
  for (const count of letterCounts.values()) assert.equal(withinFiveSigma(count, 260000, 1 / 26), true);
});

test("real crypto stays inside 5 sigma for one draw per family", () => {
  const rng = createRng();
  const counts = [0, 0, 0, 0];
  for (let i = 0; i < 100000; i += 1) counts[rng.weighted([1, 1, 1, 1])] += 1;
  for (const count of counts) assert.equal(withinFiveSigma(count, 100000, 0.25), true);
  let heads = 0;
  for (let i = 0; i < 100000; i += 1) if (rng.int(2) === 0) heads += 1;
  assert.equal(withinFiveSigma(heads, 100000, 0.5), true);
});

function walk(dir, found = []) {
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) walk(full, found);
    else found.push(full);
  }
  return found;
}

test("Math.random is absent from src, scripts, and a built dist", async () => {
  const { mkdtemp, rm } = await import("node:fs/promises");
  const { tmpdir } = await import("node:os");
  const { buildSite } = await import("../scripts/build.js");
  const outDir = await mkdtemp(path.join(tmpdir(), "pw-grep-"));
  buildSite({ outDir, siteUrl: "https://example.com", noindex: false });
  const hits = [];
  for (const root of ["src", "scripts", outDir]) {
    for (const file of walk(root)) {
      if (file.endsWith(".png") || file.endsWith(".webmanifest")) continue;
      const text = readFileSync(file);
      if (text.includes(Buffer.from("Math.random"))) hits.push(file);
    }
  }
  await rm(outDir, { recursive: true, force: true });
  assert.deepEqual(hits, []);
});
