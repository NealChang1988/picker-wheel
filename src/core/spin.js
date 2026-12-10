function mod(value, base) {
  return ((value % base) + base) % base;
}

export function planSpin({ rng, start, sweep, oldRotation = 0 }) {
  const u = rng.int(1_000_000) / 1_000_000;
  const f = 0.15 + 0.7 * u;
  const point = start + f * sweep;
  const turns = 4 + rng.int(3);
  const old = Number(oldRotation) || 0;
  const extra = mod(360 - point - mod(old, 360), 360);
  const rotation = old + 360 * turns + extra;
  return { u, f, point, turns, rotation, start, sweep };
}

export function pointerAngle(point, rotation) {
  return mod(point + rotation, 360);
}

export function createRemoveRound(labels) {
  const left = labels.map((label, index) => ({ label, index }));
  return {
    remaining() {
      return left.map((item) => item.label);
    },
    count() {
      return left.length;
    },
    banner() {
      if (left.length === 1) return { type: "last", label: left[0].label };
      if (left.length === 0) return { type: "empty" };
      return { type: "ready" };
    },
    press(rng) {
      if (left.length === 0) return { type: "empty" };
      if (left.length === 1) {
        const item = left.pop();
        return { type: "result", label: item.label, index: item.index, animated: false };
      }
      const pick = rng.int(left.length);
      const [item] = left.splice(pick, 1);
      return { type: "result", label: item.label, index: item.index, animated: true, left: left.length };
    },
  };
}
