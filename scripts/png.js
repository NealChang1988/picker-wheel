import { deflateSync } from "node:zlib";

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit += 1) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const name = Buffer.from(type);
  const checksum = Buffer.alloc(4);
  checksum.writeUInt32BE(crc32(Buffer.concat([name, data])), 0);
  return Buffer.concat([length, name, data, checksum]);
}

export function encodePng(width, height, paint) {
  const raw = Buffer.alloc((width * 3 + 1) * height);
  for (let y = 0; y < height; y += 1) {
    const row = y * (width * 3 + 1);
    raw[row] = 0;
    for (let x = 0; x < width; x += 1) {
      const [r, g, b] = paint(x, y, width, height);
      const index = row + 1 + x * 3;
      raw[index] = r;
      raw[index + 1] = g;
      raw[index + 2] = b;
    }
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8;
  header[9] = 2;
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([
    signature,
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(raw)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

function insideCircle(x, y, cx, cy, radius) {
  const dx = x - cx;
  const dy = y - cy;
  return dx * dx + dy * dy <= radius * radius;
}

export function paintIcon(size, maskable = false) {
  const pad = maskable ? size * 0.18 : size * 0.08;
  return encodePng(size, size, (x, y) => {
    if (!insideCircle(x, y, size / 2, size / 2, size / 2 - pad)) return [246, 244, 239];
    const angle = Math.atan2(y - size / 2, x - size / 2);
    const slice = Math.floor(((angle + Math.PI) / (Math.PI * 2)) * 6);
    const colors = [[31, 92, 89], [242, 193, 78], [33, 110, 78], [244, 162, 97], [61, 90, 128], [196, 92, 62]];
    if (insideCircle(x, y, size / 2, size / 2, size * 0.16)) return [255, 255, 255];
    return colors[slice % colors.length];
  });
}

const OG = {
  wheel: "slices",
  name: "dots",
  list: "lines",
  coin: "disc",
  yesno: "half",
  letter: "square",
  rng: "grid",
  numwheel: "slices",
  dice: "die",
  card: "card",
  team: "groups",
  food: "plate",
  td: "half",
  rps: "hands",
  bracket: "bracket",
  decision: "disc-square",
  date: "grid",
  state: "groups",
  pair: "dots",
  draft: "lines",
  seat: "grid",
  default: "slices",
};

export function paintOg(tool) {
  const kind = OG[tool] || "slices";
  return encodePng(1200, 630, (x, y) => {
    const base = [246, 244, 239];
    if (kind === "disc" || kind === "plate") {
      return insideCircle(x, y, 360, 315, kind === "plate" ? 180 : 150) ? [15, 92, 89] : base;
    }
    if (kind === "die") {
      if (x > 470 && x < 730 && y > 150 && y < 480) return [255, 255, 255];
      return base;
    }
    if (kind === "card") {
      if (x > 500 && x < 700 && y > 80 && y < 550) return [255, 255, 255];
      return base;
    }
    if (kind === "lines") {
      return y % 70 < 16 && x > 180 && x < 1020 ? [15, 92, 89] : base;
    }
    if (kind === "grid" || kind === "groups" || kind === "dots") {
      return insideCircle(x, y, 200 + (x % 280), 160 + (y % 220), 28) ? [196, 92, 62] : base;
    }
    if (kind === "square") {
      return x > 460 && x < 740 && y > 175 && y < 455 ? [15, 92, 89] : base;
    }
    if (kind === "hands") {
      if (insideCircle(x, y, 280, 315, 90) || insideCircle(x, y, 600, 315, 90) || insideCircle(x, y, 920, 315, 90)) return [15, 92, 89];
      return base;
    }
    if (kind === "bracket") {
      if ((x > 80 && x < 280 && y > 80 && y < 140) || (x > 80 && x < 280 && y > 490 && y < 550) || (x > 360 && x < 560 && y > 280 && y < 350) || (x > 700 && x < 980 && y > 280 && y < 350)) return [15, 92, 89];
      return base;
    }
    if (kind === "disc-square") {
      if (!insideCircle(x, y, 600, 315, 210)) return base;
      if (x > 520 && x < 680 && y > 235 && y < 395) return [246, 244, 239];
      return [15, 92, 89];
    }
    if (kind === "half") {
      if (!insideCircle(x, y, 600, 315, 210)) return base;
      return x < 600 ? [15, 92, 89] : [242, 193, 78];
    }
    if (!insideCircle(x, y, 600, 315, 220)) return base;
    const angle = Math.atan2(y - 315, x - 600);
    const slice = Math.floor(((angle + Math.PI) / (Math.PI * 2)) * 8);
    const colors = [[31, 78, 121], [242, 193, 78], [33, 110, 78], [244, 162, 97], [61, 90, 128], [233, 196, 106], [92, 77, 122], [155, 34, 38]];
    if (insideCircle(x, y, 600, 315, 50)) return [255, 255, 255];
    return colors[slice % colors.length];
  });
}
