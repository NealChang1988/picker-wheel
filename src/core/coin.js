export function flipMany(count, rng) {
  const faces = [];
  for (let i = 0; i < count; i += 1) faces.push(rng.int(2));
  return faces;
}

export function longestRun(values) {
  if (!values.length) return { length: 0, value: null };
  let best = 1;
  let bestValue = values[0];
  let current = 1;
  for (let i = 1; i < values.length; i += 1) {
    if (values[i] === values[i - 1]) current += 1;
    else current = 1;
    if (current > best) {
      best = current;
      bestValue = values[i];
    }
  }
  return { length: best, value: bestValue };
}

export function summarizeCoin(faces) {
  let heads = 0;
  for (const face of faces) if (face === 0) heads += 1;
  const tails = faces.length - heads;
  return { heads, tails, total: faces.length, run: longestRun(faces) };
}
