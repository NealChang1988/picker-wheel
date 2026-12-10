function rotl(value, shift) {
  return ((value << shift) | (value >>> (32 - shift))) >>> 0;
}

export function xoshiro128ss(seed) {
  let state = seed >>> 0;
  const split = () => {
    state = (state + 0x9e3779b9) >>> 0;
    let mixed = state;
    mixed = Math.imul(mixed ^ (mixed >>> 16), 0x85ebca6b) >>> 0;
    mixed = Math.imul(mixed ^ (mixed >>> 13), 0xc2b2ae35) >>> 0;
    return (mixed ^ (mixed >>> 16)) >>> 0;
  };
  let a = split() || 0x12345678;
  let b = split() || 0x9abcdef0;
  let c = split() || 0x13579bdf;
  let d = split() || 0x2468ace0;
  return () => {
    const result = Math.imul(rotl(Math.imul(b, 5) >>> 0, 7), 9) >>> 0;
    const mixed = (b << 9) >>> 0;
    c ^= a;
    d ^= b;
    b ^= c;
    a ^= d;
    c ^= mixed;
    d = rotl(d, 11);
    return result >>> 0;
  };
}

export function scripted(values) {
  let index = 0;
  return () => {
    const value = values[index];
    index += 1;
    return value >>> 0;
  };
}
