export const CENSUS_REGIONS = ["Northeast", "Midwest", "South", "West"];

export const US_STATES = [
  { name: "Connecticut", abbr: "CT", region: "Northeast" },
  { name: "Maine", abbr: "ME", region: "Northeast" },
  { name: "Massachusetts", abbr: "MA", region: "Northeast" },
  { name: "New Hampshire", abbr: "NH", region: "Northeast" },
  { name: "Rhode Island", abbr: "RI", region: "Northeast" },
  { name: "Vermont", abbr: "VT", region: "Northeast" },
  { name: "New Jersey", abbr: "NJ", region: "Northeast" },
  { name: "New York", abbr: "NY", region: "Northeast" },
  { name: "Pennsylvania", abbr: "PA", region: "Northeast" },
  { name: "Illinois", abbr: "IL", region: "Midwest" },
  { name: "Indiana", abbr: "IN", region: "Midwest" },
  { name: "Michigan", abbr: "MI", region: "Midwest" },
  { name: "Ohio", abbr: "OH", region: "Midwest" },
  { name: "Wisconsin", abbr: "WI", region: "Midwest" },
  { name: "Iowa", abbr: "IA", region: "Midwest" },
  { name: "Kansas", abbr: "KS", region: "Midwest" },
  { name: "Minnesota", abbr: "MN", region: "Midwest" },
  { name: "Missouri", abbr: "MO", region: "Midwest" },
  { name: "Nebraska", abbr: "NE", region: "Midwest" },
  { name: "North Dakota", abbr: "ND", region: "Midwest" },
  { name: "South Dakota", abbr: "SD", region: "Midwest" },
  { name: "Delaware", abbr: "DE", region: "South" },
  { name: "Florida", abbr: "FL", region: "South" },
  { name: "Georgia", abbr: "GA", region: "South" },
  { name: "Maryland", abbr: "MD", region: "South" },
  { name: "North Carolina", abbr: "NC", region: "South" },
  { name: "South Carolina", abbr: "SC", region: "South" },
  { name: "Virginia", abbr: "VA", region: "South" },
  { name: "West Virginia", abbr: "WV", region: "South" },
  { name: "Alabama", abbr: "AL", region: "South" },
  { name: "Kentucky", abbr: "KY", region: "South" },
  { name: "Mississippi", abbr: "MS", region: "South" },
  { name: "Tennessee", abbr: "TN", region: "South" },
  { name: "Arkansas", abbr: "AR", region: "South" },
  { name: "Louisiana", abbr: "LA", region: "South" },
  { name: "Oklahoma", abbr: "OK", region: "South" },
  { name: "Texas", abbr: "TX", region: "South" },
  { name: "Arizona", abbr: "AZ", region: "West" },
  { name: "Colorado", abbr: "CO", region: "West" },
  { name: "Idaho", abbr: "ID", region: "West" },
  { name: "Montana", abbr: "MT", region: "West" },
  { name: "Nevada", abbr: "NV", region: "West" },
  { name: "New Mexico", abbr: "NM", region: "West" },
  { name: "Utah", abbr: "UT", region: "West" },
  { name: "Wyoming", abbr: "WY", region: "West" },
  { name: "Alaska", abbr: "AK", region: "West" },
  { name: "California", abbr: "CA", region: "West" },
  { name: "Hawaii", abbr: "HI", region: "West" },
  { name: "Oregon", abbr: "OR", region: "West" },
  { name: "Washington", abbr: "WA", region: "West" },
];

export const DC = { name: "Washington, D.C.", abbr: "DC", region: "South" };

export function statePool({ includeDc = false, regions = CENSUS_REGIONS, excluded = [] } = {}) {
  const allow = new Set(regions);
  const skip = new Set(excluded.map((item) => String(item).toUpperCase()));
  const pool = US_STATES.filter((state) => allow.has(state.region) && !skip.has(state.abbr) && !skip.has(state.name));
  if (includeDc && allow.has(DC.region) && !skip.has("DC") && !skip.has(DC.name)) pool.push(DC);
  return pool;
}

export function drawStates(pool, { count = 1, remaining = null, allowRepeats = false, rng }) {
  const n = Number(count);
  if (!Number.isInteger(n) || n < 1) return { error: "Draw at least 1 state." };
  if (!pool.length) return { error: "No states are left in the current filter." };
  const source = remaining && remaining.length ? remaining : pool;
  if (!allowRepeats && n > source.length) {
    return { error: `Only ${source.length} state${source.length === 1 ? "" : "s"} remain in this round. Start a new round to refill the pool.`, exhausted: source.length === 0 };
  }
  const picked = [];
  if (allowRepeats) {
    for (let i = 0; i < n; i += 1) picked.push(pool[rng.int(pool.length)]);
  } else {
    picked.push(...rng.shuffle(source).slice(0, n));
  }
  const used = new Set(picked.map((item) => item.abbr));
  const nextRemaining = allowRepeats ? source : source.filter((item) => !used.has(item.abbr));
  return { picked, remaining: nextRemaining, exhausted: nextRemaining.length === 0 };
}

export const EXAMPLE_STATES = ["ME", "VT", "NH"];
