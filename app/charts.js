// Hand-rolled SVG charts. No library, no network — the browser draws
// these from the ledger numbers alone.
import { money0 } from "./format.js";

export function donut(parts, size = 190) {
  // parts: [{label, value, color}] — values must be positive.
  const total = parts.reduce((s, p) => s + p.value, 0) || 1;
  const r = 70;
  const cx = size / 2;
  const cy = size / 2;
  const circ = 2 * Math.PI * r;
  let offset = 0;
  const rings = parts
    .filter((p) => p.value > 0)
    .map((p) => {
      const frac = p.value / total;
      const dash = frac * circ;
      const s = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${p.color}" stroke-width="26" stroke-dasharray="${dash.toFixed(1)} ${(circ - dash).toFixed(1)}" stroke-dashoffset="${(-offset).toFixed(1)}" />`;
      offset += dash;
      return s;
    })
    .join("");
  const top = [...parts].sort((a, b) => b.value - a.value)[0];
  return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="Spending by category chart">
    <g transform="rotate(-90 ${cx} ${cy})">${rings}</g>
    <circle cx="${cx}" cy="${cy}" r="52" fill="var(--card)" />
    <text x="${cx}" y="${cy - 4}" text-anchor="middle" class="donut-big">${money0(total)}</text>
    <text x="${cx}" y="${cy + 18}" text-anchor="middle" class="donut-small">spent in Nov</text>
    <text x="${cx}" y="${cy + 36}" text-anchor="middle" class="donut-small">top: ${top ? top.label : ""}</text>
  </svg>`;
}

export function vbarChart(rows, height = 150, fmt = money0) {
  // rows: [{label, value, color}] — vertical bars with value labels.
  // fmt formats the value label (money by default, e.g. "48%" for rates).
  const max = Math.max(...rows.map((r) => r.value), 1);
  const w = 460;
  const bw = Math.floor((w - 20) / rows.length) - 10;
  const bars = rows
    .map((r, i) => {
      const h = Math.max(4, Math.round((r.value / max) * (height - 34)));
      const x = 10 + i * (bw + 10);
      const y = height - 22 - h;
      return `<rect x="${x}" y="${y}" width="${bw}" height="${h}" rx="4" fill="${r.color}" />
        <text x="${x + bw / 2}" y="${y - 5}" text-anchor="middle" class="chart-val">${fmt(r.value)}</text>
        <text x="${x + bw / 2}" y="${height - 6}" text-anchor="middle" class="chart-lab">${r.label}</text>`;
    })
    .join("");
  return `<svg viewBox="0 0 ${w} ${height}" width="100%" height="${height}" role="img" aria-label="Bar chart">${bars}</svg>`;
}

export function hbarRow(label, value, max, color, note) {
  const w = Math.max(2, Math.round((value / max) * 100));
  return `<div class="hbar-row">
    <div class="hbar-head"><span>${label}</span><span><strong>${money0(value)}</strong> ${note || ""}</span></div>
    <div class="hbar-track"><div class="hbar-fill" style="width:${w}%;background:${color}"></div></div>
  </div>`;
}
