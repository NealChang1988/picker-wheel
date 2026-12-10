import { foldWidth, trimEnds } from "./parse-number.js";

export function prepareList(text, { trim = true } = {}) {
  const source = String(text ?? "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  if (source === "") return { items: [], skippedEmpty: 0 };
  const items = [];
  let skippedEmpty = 0;
  for (const line of source.split("\n")) {
    const folded = foldWidth(line);
    if (trimEnds(folded) === "") {
      skippedEmpty += 1;
      continue;
    }
    items.push(trim ? trimEnds(folded) : line);
  }
  return { items, skippedEmpty };
}

export function randomizeList(items, { keep = null, rng }) {
  const shuffled = rng.shuffle(items);
  if (keep == null || keep === "") return shuffled;
  const count = Math.max(0, Number(keep));
  return shuffled.slice(0, count);
}
