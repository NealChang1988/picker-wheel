export const AFFIRMATIVE = [
  "Go for it",
  "Yes, that works",
  "A clear yes",
  "Take the chance",
  "It looks promising",
  "Yes, start today",
  "The signs point to yes",
  "Move ahead",
  "Yes, with a plan",
  "Count on a yes",
];

export const THINK_AGAIN = [
  "Ask again after a break",
  "Wait until tomorrow",
  "Think it over once more",
  "Not enough to decide yet",
  "Pause and check the details",
];

export const NEGATIVE = [
  "Choose another option",
  "Not this time",
  "Better to wait",
  "A clear no",
  "Leave it for now",
];

export const DEFAULT_ANSWERS = [...AFFIRMATIVE, ...THINK_AGAIN, ...NEGATIVE];
export const YES_NO_ANSWERS = ["Yes", "No"];

export function answersForMode(mode, customText) {
  if (mode === "yesno") return YES_NO_ANSWERS.slice();
  if (mode === "custom") {
    const lines = String(customText ?? "").split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
    return lines;
  }
  return DEFAULT_ANSWERS.slice();
}

export function validateAnswers(mode, customText) {
  if (mode !== "custom") return { ok: true, answers: answersForMode(mode, customText) };
  const answers = answersForMode(mode, customText);
  if (answers.length < 2) return { ok: false, error: "Custom mode needs 2 to 20 answers, one per line." };
  if (answers.length > 20) return { ok: false, error: "Custom mode holds up to 20 answers." };
  if (answers.some((line) => [...line].length > 60)) return { ok: false, error: "Each custom answer can be up to 60 characters." };
  return { ok: true, answers };
}

export function revealAnswer(answers, rng) {
  if (!answers.length) throw new Error("Need at least one answer");
  return answers[rng.int(answers.length)];
}

export function pushHistory(history, entry, limit = 10) {
  const next = [...history, entry];
  return next.length > limit ? next.slice(-limit) : next;
}

export function questionOk(question) {
  return [...String(question ?? "")].length <= 140;
}
