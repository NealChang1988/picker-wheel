import { encodePng } from "../../scripts/png.js";
import { bracketLines } from "./bracket.js";

function fillRect(pixels, width, height, x0, y0, x1, y1, color) {
  const left = Math.max(0, Math.floor(x0));
  const right = Math.min(width, Math.ceil(x1));
  const top = Math.max(0, Math.floor(y0));
  const bottom = Math.min(height, Math.ceil(y1));
  for (let y = top; y < bottom; y += 1) {
    for (let x = left; x < right; x += 1) {
      const i = (y * width + x) * 3;
      pixels[i] = color[0];
      pixels[i + 1] = color[1];
      pixels[i + 2] = color[2];
    }
  }
}

export function bracketPng(bracket) {
  const width = 1200;
  const rounds = bracket?.rounds?.length || 1;
  const maxMatches = Math.max(1, ...(bracket?.rounds || []).map((round) => round.length));
  const height = Math.max(630, 80 + maxMatches * 36 + rounds * 8);
  const pixels = Buffer.alloc(width * height * 3);
  fillRect(pixels, width, height, 0, 0, width, height, [246, 244, 239]);
  fillRect(pixels, width, height, 0, 0, 18, height, [15, 92, 89]);
  for (let r = 0; r < rounds; r += 1) {
    const matches = bracket.rounds[r];
    const colW = 220;
    const x = 48 + r * (colW + 36);
    matches.forEach((match, index) => {
      const slotH = (height - 80) / matches.length;
      const y = 40 + index * slotH;
      fillRect(pixels, width, height, x, y, x + colW, y + Math.min(54, slotH - 10), [255, 255, 255]);
      fillRect(pixels, width, height, x, y, x + 8, y + Math.min(54, slotH - 10), match.winner ? [196, 92, 62] : [15, 92, 89]);
    });
  }
  return encodePng(width, height, (x, y) => {
    const i = (y * width + x) * 3;
    return [pixels[i], pixels[i + 1], pixels[i + 2]];
  });
}

export function pngLooksValid(buffer) {
  return Buffer.isBuffer(buffer) && buffer.length > 24 && buffer[0] === 137 && buffer[1] === 80 && buffer[2] === 78 && buffer[3] === 71;
}

export function bracketExportLines(bracket) {
  return bracketLines(bracket);
}
