export const RPS_CHOICES = ["Rock", "Paper", "Scissors"];

export const MATCH_LENGTHS = {
  single: { id: "single", label: "Single round", winsNeeded: 1 },
  bo3: { id: "bo3", label: "Best of 3", winsNeeded: 2 },
  bo5: { id: "bo5", label: "Best of 5", winsNeeded: 3 },
  unlimited: { id: "unlimited", label: "Unlimited", winsNeeded: Infinity },
};

const BEATS = { Rock: "Scissors", Paper: "Rock", Scissors: "Paper" };

export function rpsOutcome(left, right) {
  if (!RPS_CHOICES.includes(left) || !RPS_CHOICES.includes(right)) {
    throw new Error("Choice must be Rock, Paper, or Scissors");
  }
  if (left === right) return "tie";
  return BEATS[left] === right ? "left" : "right";
}

export function computerChoice(rng) {
  return RPS_CHOICES[rng.int(3)];
}

export function createMatch({ length = "bo3", mode = "cpu" } = {}) {
  const spec = MATCH_LENGTHS[length] || MATCH_LENGTHS.bo3;
  return {
    length: spec.id,
    mode: mode === "local" ? "local" : "cpu",
    winsNeeded: spec.winsNeeded,
    p1: 0,
    p2: 0,
    ties: 0,
    rounds: [],
    pending: null,
    over: false,
    champion: null,
  };
}

export function recordRound(match, left, right) {
  if (match.over) return match;
  const outcome = rpsOutcome(left, right);
  const round = {
    n: match.rounds.length + 1,
    left,
    right,
    outcome,
  };
  match.rounds.push(round);
  if (match.rounds.length > 10) match.rounds = match.rounds.slice(-10);
  if (outcome === "tie") match.ties += 1;
  else if (outcome === "left") match.p1 += 1;
  else match.p2 += 1;
  if (Number.isFinite(match.winsNeeded) && (match.p1 >= match.winsNeeded || match.p2 >= match.winsNeeded)) {
    match.over = true;
    match.champion = match.p1 > match.p2 ? "p1" : "p2";
  }
  match.pending = null;
  return match;
}

export function exampleBestOfThree() {
  const match = createMatch({ length: "bo3", mode: "cpu" });
  recordRound(match, "Rock", "Scissors");
  recordRound(match, "Paper", "Paper");
  recordRound(match, "Paper", "Rock");
  return match;
}

export function scoreLine(match) {
  const rightName = match.mode === "cpu" ? "Computer" : "Player 2";
  return `Player 1 ${match.p1}–${match.p2} ${rightName}`;
}
