import { contrastInk, paletteColor } from "../core/wheel.js";
import { formatPercent, shortenLabel } from "../core/format.js";

const NS = "http://www.w3.org/2000/svg";

function polar(cx, cy, radius, deg) {
  const rad = (deg * Math.PI) / 180;
  return [cx + radius * Math.sin(rad), cy - radius * Math.cos(rad)];
}

function radialLabel(name, start, sweep) {
  if (!(sweep > 0) || !name) return null;
  const mid = start + sweep / 2;
  const sweepRad = (sweep * Math.PI) / 180;
  const sep = 2 * 72 * Math.sin(Math.max(sweepRad, 0.02) / 2);
  const natural = sep * 0.28;
  if (natural < 2.4) return null;
  const font = Math.min(6.8, Math.max(5, natural));
  const maxChars = Math.max(3, Math.min(12, Math.floor((sep * 0.58) / (font * 0.52))));
  const flip = mid > 90 && mid < 270;
  const [x, y] = polar(100, 100, 74, mid);
  return {
    x, y,
    font: Math.round(font * 10) / 10,
    rotate: (flip ? mid + 180 : mid) - 90,
    anchor: "middle",
    text: shortenLabel(name, Math.min(12, maxChars)),
  };
}

function slicePath(start, sweep) {
  if (sweep >= 359.9) return "M 100 4 A 96 96 0 1 1 99.99 4 Z";
  const [x1, y1] = polar(100, 100, 96, start);
  const [x2, y2] = polar(100, 100, 96, start + sweep);
  const large = sweep > 180 ? 1 : 0;
  return `M 100 100 L ${x1} ${y1} A 96 96 0 ${large} 1 ${x2} ${y2} Z`;
}

export function createWheelSvg() {
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", "0 0 200 200");
  svg.setAttribute("role", "img");
  svg.classList.add("wheel-svg");
  svg.dataset.wheel = "";
  svg.dataset.state = "idle";
  svg.dataset.lastIndex = "";
  svg.dataset.duration = "5";
  const rotor = document.createElementNS(NS, "g");
  rotor.dataset.rotor = "";
  rotor.setAttribute("transform", "rotate(0 100 100)");
  const hub = document.createElementNS(NS, "circle");
  hub.setAttribute("cx", "100");
  hub.setAttribute("cy", "100");
  hub.setAttribute("r", "28");
  hub.setAttribute("fill", "#ffffff");
  hub.setAttribute("stroke", "#0f5c59");
  hub.setAttribute("stroke-width", "2");
  hub.dataset.hubHit = "";
  hub.id = "wheel-hub";
  hub.setAttribute("class", "wheel-hub");
  const text = document.createElementNS(NS, "text");
  text.dataset.hub = "";
  text.setAttribute("x", "100");
  text.setAttribute("y", "103");
  text.setAttribute("text-anchor", "middle");
  text.setAttribute("font-size", "7");
  text.setAttribute("fill", "#1c2430");
  text.setAttribute("pointer-events", "none");
  svg.append(rotor, hub, text);
  return svg;
}

export function setRotation(svg, degrees) {
  const rotor = svg.querySelector("[data-rotor]");
  rotor.setAttribute("transform", `rotate(${degrees} 100 100)`);
}

export function paintWheel(svg, { slices, names, palette, colors, locale, hub, rotation = 0 }) {
  const rotor = svg.querySelector("[data-rotor]");
  const offset = ((Number(rotation) % 360) + 360) % 360;
  rotor.replaceChildren();
  rotor.setAttribute("transform", "rotate(0 100 100)");
  let colorSlot = 0;
  const summary = [];
  slices.forEach((slice) => {
    if (!slice.drawn) return;
    const name = names[slice.index] ?? "";
    const fill = colors[name] || paletteColor(palette, colorSlot);
    colorSlot += 1;
    const path = document.createElementNS(NS, "path");
    path.setAttribute("d", slicePath(slice.start + offset, slice.sweep));
    path.setAttribute("fill", fill);
    path.dataset.sliceIndex = String(slice.index);
    path.dataset.sweepDeg = String(Math.round(slice.sweep * 1000) / 1000);
    path.dataset.probability = (Math.round(slice.percent * 10) / 10).toFixed(1);
    const pct = formatPercent(slice.percent, locale);
    const degrees = Math.round(slice.sweep);
    path.setAttribute("aria-label", `${name}: ${pct}, ${degrees}°`);
    rotor.append(path);
    summary.push(`${name} ${pct}`);
    const label = radialLabel(name, slice.start + offset, slice.sweep);
    if (label) {
      const text = document.createElementNS(NS, "text");
      text.setAttribute("x", String(label.x));
      text.setAttribute("y", String(label.y));
      text.setAttribute("transform", `rotate(${label.rotate} ${label.x} ${label.y})`);
      text.setAttribute("text-anchor", label.anchor);
      text.setAttribute("dominant-baseline", "middle");
      text.setAttribute("fill", contrastInk(fill));
      text.setAttribute("font-size", String(label.font));
      text.setAttribute("pointer-events", "none");
      text.setAttribute("class", "slice-label");
      text.dataset.labelIndex = String(slice.index);
      text.textContent = label.text;
      rotor.append(text);
    }
  });
  svg.setAttribute("aria-label", summary.length ? `Wheel. ${summary.join(", ")}` : "Wheel");
  const hubText = svg.querySelector("[data-hub]");
  hubText.textContent = hub;
}

export function animateRotation(svg, from, to, ms) {
  const rotor = svg.querySelector("[data-rotor]");
  if (ms < 16) {
    setRotation(svg, to);
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    const started = performance.now();
    function frame(now) {
      const t = Math.min(1, (now - started) / ms);
      const eased = 1 - (1 - t) ** 3;
      setRotation(svg, from + (to - from) * eased);
      if (t < 1) requestAnimationFrame(frame);
      else resolve();
    }
    rotor.setAttribute("transform", `rotate(${from} 100 100)`);
    requestAnimationFrame(frame);
  });
}
