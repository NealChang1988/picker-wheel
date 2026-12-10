export function fiveSigma(count, probability) {
  return 5 * Math.sqrt(count * probability * (1 - probability));
}

export function withinFiveSigma(observed, count, probability) {
  const expected = count * probability;
  return Math.abs(observed - expected) <= fiveSigma(count, probability);
}
