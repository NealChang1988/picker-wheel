import { parseRoster } from "./roster.js";

export function nextPowerOfTwo(n) {
  let size = 1;
  while (size < n) size *= 2;
  return size;
}

export function bracketSeedOrder(size) {
  let seeds = [1];
  while (seeds.length < size) {
    const next = [];
    const sum = seeds.length * 2 + 1;
    for (const seed of seeds) {
      next.push(seed, sum - seed);
    }
    seeds = next;
  }
  return seeds;
}

export function parseEntrants(text) {
  return parseRoster(text, { min: 2, max: 64, maxChars: 60 });
}

function slotName(entrants, seed) {
  return seed <= entrants.length ? entrants[seed - 1] : null;
}

export function buildBracket(names, { seeding = "random", thirdPlace = false, rng } = {}) {
  const parsed = Array.isArray(names) ? { names, ok: names.length >= 2 && names.length <= 64, errors: [] } : parseEntrants(names);
  if (!parsed.ok) return { error: parsed.errors[0] || "Need 2 to 64 entrants.", errors: parsed.errors };
  const entrants = parsed.names.slice();
  const ordered = seeding === "manual" ? entrants : rng.shuffle(entrants);
  const size = nextPowerOfTwo(ordered.length);
  const byes = size - ordered.length;
  const seeds = bracketSeedOrder(size);
  const slots = seeds.map((seed) => slotName(ordered, seed));
  const rounds = [];
  let current = slots;
  let roundIndex = 1;
  while (current.length > 1) {
    const matches = [];
    for (let i = 0; i < current.length; i += 2) {
      const a = current[i];
      const b = current[i + 1];
      const bye = roundIndex === 1 && ((Boolean(a) && !b) || (!a && Boolean(b)));
      matches.push({
        id: `r${roundIndex}m${matches.length + 1}`,
        round: roundIndex,
        a,
        b,
        bye: Boolean(bye),
        winner: bye ? (a || b) : null,
        recorded: Boolean(bye),
      });
    }
    rounds.push(matches);
    current = matches.map((match) => match.winner);
    roundIndex += 1;
  }
  const firstPlayable = rounds[0].filter((match) => !match.bye);
  const byePlayers = rounds[0].filter((match) => match.bye).map((match) => match.winner);
  const playableMatches = ordered.length - 1;
  return {
    entrants: ordered,
    size,
    byes,
    byePlayers,
    rounds,
    thirdPlace: Boolean(thirdPlace),
    third: thirdPlace ? { id: "third", a: null, b: null, winner: null, recorded: false } : null,
    champion: rounds.length ? rounds[rounds.length - 1][0].winner : ordered[0],
    firstRoundMatches: firstPlayable.length,
    totalMatches: playableMatches + (thirdPlace ? 1 : 0),
    history: [],
  };
  refill(bracket);
  return bracket;
}

function findMatch(bracket, id) {
  if (bracket.third && id === "third") return bracket.third;
  for (const round of bracket.rounds) {
    const match = round.find((item) => item.id === id);
    if (match) return match;
  }
  return null;
}

function downstreamIds(bracket, match) {
  if (!match || match.id === "third") return [];
  const ids = [];
  let round = match.round;
  let index = bracket.rounds[round - 1].indexOf(match);
  while (round < bracket.rounds.length) {
    const nextIndex = Math.floor(index / 2);
    const next = bracket.rounds[round][nextIndex];
    if (next?.recorded && !next.bye) ids.push(next.id);
    round += 1;
    index = nextIndex;
  }
  if (bracket.third?.recorded) ids.push("third");
  return ids;
}

function refill(bracket) {
  for (let r = 0; r < bracket.rounds.length; r += 1) {
    const matches = bracket.rounds[r];
    if (r === 0) continue;
    const prev = bracket.rounds[r - 1];
    matches.forEach((match, index) => {
      match.a = prev[index * 2].winner;
      match.b = prev[index * 2 + 1].winner;
      match.bye = false;
      if (match.winner && match.winner !== match.a && match.winner !== match.b) {
        match.winner = null;
        match.recorded = false;
      }
    });
  }
  const last = bracket.rounds[bracket.rounds.length - 1][0];
  bracket.champion = last?.winner || null;
  if (bracket.third) {
    const semi = bracket.rounds[bracket.rounds.length - 2];
    if (semi) {
      const losers = semi.map((match) => {
        if (!match.winner) return null;
        return match.winner === match.a ? match.b : match.a;
      });
      bracket.third.a = losers[0];
      bracket.third.b = losers[1];
      if (bracket.third.winner && bracket.third.winner !== bracket.third.a && bracket.third.winner !== bracket.third.b) {
        bracket.third.winner = null;
        bracket.third.recorded = false;
      }
    }
  }
}

export function previewWinnerChange(bracket, matchId, winner) {
  const match = findMatch(bracket, matchId);
  if (!match || match.bye) return { ok: false, error: "That match cannot take a winner." };
  if (winner !== match.a && winner !== match.b) return { ok: false, error: "Pick one of the two names in this match." };
  const clears = match.recorded && match.winner && match.winner !== winner ? downstreamIds(bracket, match) : [];
  return { ok: true, clears, changing: Boolean(match.recorded && match.winner && match.winner !== winner) };
}

export function recordWinner(bracket, matchId, winner) {
  const preview = previewWinnerChange(bracket, matchId, winner);
  if (!preview.ok) return preview;
  const match = findMatch(bracket, matchId);
  const snapshot = JSON.stringify({
    rounds: bracket.rounds,
    third: bracket.third,
    champion: bracket.champion,
  });
  if (preview.clears.length) {
    for (const id of preview.clears) {
      const later = findMatch(bracket, id);
      if (later && !later.bye) {
        later.winner = null;
        later.recorded = false;
      }
    }
  }
  match.winner = winner;
  match.recorded = true;
  bracket.history.push(snapshot);
  refill(bracket);
  return { ok: true, clears: preview.clears, bracket };
}

export function undoWinner(bracket) {
  const snapshot = bracket.history.pop();
  if (!snapshot) return { ok: false, error: "Nothing to undo." };
  const data = JSON.parse(snapshot);
  bracket.rounds = data.rounds;
  bracket.third = data.third;
  bracket.champion = data.champion;
  return { ok: true, bracket };
}

export function byeNeverPlaysBye(bracket) {
  return bracket.rounds[0].every((match) => match.a || match.b);
}

export const EXAMPLE_ENTRANTS = ["Alex", "Blair", "Casey", "Devon", "Emery", "Finley"];

export function exampleBracket(rng) {
  return buildBracket(EXAMPLE_ENTRANTS, { seeding: "manual", thirdPlace: false, rng });
}

export function bracketLines(bracket) {
  if (!bracket || bracket.error || !bracket.entrants || !bracket.rounds) return [];
  const lines = [`${bracket.entrants.length} entrants, ${bracket.size}-slot bracket, ${bracket.byes} bye${bracket.byes === 1 ? "" : "s"}`];
  bracket.rounds.forEach((round, index) => {
    lines.push(`Round ${index + 1}`);
    round.forEach((match) => {
      if (match.bye) lines.push(`  Bye: ${match.winner} advances`);
      else lines.push(`  ${match.a || "TBD"} vs ${match.b || "TBD"}${match.winner ? ` → ${match.winner}` : ""}`);
    });
  });
  if (bracket.third) lines.push(`Third-place: ${bracket.third.a || "TBD"} vs ${bracket.third.b || "TBD"}`);
  if (bracket.champion) lines.push(`Champion: ${bracket.champion}`);
  return lines;
}
