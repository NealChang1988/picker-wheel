import { toWeightUnits } from "./rng.js";

export function buildSlices(weights) {
  const units = weights.map((weight) => Math.max(0, toWeightUnits(weight)));
  const total = units.reduce((sum, unit) => sum + unit, 0);
  let cursor = 0;
  return units.map((unit, index) => {
    const sweep = total > 0 ? (unit * 360) / total : 0;
    const percent = total > 0 ? (unit * 100) / total : 0;
    const start = cursor;
    cursor += sweep;
    return { index, units: unit, start, sweep, percent, drawn: unit > 0 };
  });
}

export function contrastInk(hex) {
  const value = hex.replace("#", "");
  const channels = [0, 2, 4].map((offset) => {
    const channel = parseInt(value.slice(offset, offset + 2), 16) / 255;
    return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  const luminance = 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
  const white = 1.05 / (luminance + 0.05);
  const black = (luminance + 0.05) / 0.05;
  return white >= black ? "#ffffff" : "#111111";
}

export const PALETTES = {
  calm: ["#1f4e79", "#f2c14e", "#216e4e", "#f4a261", "#3d5a80", "#e9c46a", "#5c4d7a", "#7d9a78", "#9b2226", "#90be6d", "#3d5a4c", "#f6bd60"],
  bright: ["#0b6e4f", "#ee9b00", "#005f73", "#ca6702", "#0a9396", "#e9d8a6", "#9b2226", "#94d2bd", "#bb3e03", "#e6c229", "#1d3557", "#f4d35e"],
};

export function paletteColor(palette, slot) {
  const fills = PALETTES[palette] || PALETTES.calm;
  const index = ((Number(slot) % fills.length) + fills.length) % fills.length;
  return fills[index];
}
