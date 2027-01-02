#!/usr/bin/env node
// Compiles and runs every example in examples/ and every complete script in docs/ with the real Via
// engine, on 3,000 hourly sample bars. Fails if anything does not compile, stops with an error, shows
// nothing on the chart, or (for experts) makes no trade.  Usage: npm run check
"use strict";
const fs = require("fs");
const path = require("path");
const lib = require("../plugins/chartavia/skills/via/scripts/lib/src/index.js");
const { compile, execute, formatError } = lib;

const root = path.join(__dirname, "..");
function bars(n = 3000) {
  const out = []; let seed = 7, price = 2000, vol = 0.004;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const gauss = () => { let s = 0; for (let k = 0; k < 6; k++) s += rnd(); return (s - 3) / Math.sqrt(0.5); };
  for (let i = 0; i < n; i++) {
    vol = Math.max(0.0015, Math.min(0.02, vol * (0.92 + rnd() * 0.16) + (rnd() < 0.02 ? 0.004 : 0)));
    const o = price * (1 + (rnd() < 0.03 ? gauss() * vol : 0));
    price = Math.max(1, o * (1 + Math.sin(i / 150) * 0.0006 + gauss() * vol));
    const high = Math.max(o, price) * (1 + Math.abs(gauss()) * vol * 0.5), low = Math.min(o, price) * (1 - Math.abs(gauss()) * vol * 0.5);
    out.push({ time: Date.UTC(2025, 5, 2) + i * 3600e3, open: o, high, low, close: price, volume: Math.round(500 + rnd() * 1500 * (vol / 0.004)) });
  }
  return out;
}
const data = bars();
const walk = (d, ext) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name), ext) : e.name.endsWith(ext) ? [path.join(d, e.name)] : []);

// A drawing tool (or any script with point inputs) draws once its points are clicked: place them at 40%, 70%… of the bars.
function placePoints(script, bars) {
  const pts = script.inputs.filter((d) => d.type === "point");
  const out = {};
  pts.forEach((d, k) => { const at = pts.length > 1 ? 0.4 + 0.3 * k / (pts.length - 1) : 0.4; const b = bars[Math.floor(bars.length * at)]; if (b) { out[d.name] = b.time; out[d.name + "_price"] = b.close; } });
  return out;
}
// A developer's own data feeds (feed(), feed_levels()) come from his server: sample values near the close stand in.
function sampleFeeds(script, source) {
  if (!lib.scriptFeeds) return undefined;
  const out = {};
  for (const name of lib.scriptFeeds(script)) {
    if (new RegExp(`feed_levels\\s*\\(\\s*"${name}"`).test(source)) {
      out[name] = { fields: ["levels"], kind: "levels", points: data.map((b, i) => ({ time: b.time, v: Array.from({ length: 15 }, (_, j) => [b.close * (1 + (j - 7) * 0.002), 50 + 40 * Math.sin(i / 7 + j)]).flat() })) };
      continue;
    }
    if (new RegExp(`feed_events\\s*\\(\\s*"${name}"`).test(source)) {
      // Sample events: a few trades every third bar, buys and sells, sizes 5..60.
      out[name] = { fields: [], kind: "events", points: data.filter((_, i) => i % 3 === 0).map((b, i) => ({ time: b.time + 1, v: [b.close, 5 + (i * 7) % 56, i % 2 ? -1 : 1, b.high, 30 + (i * 11) % 31, 1] })) };
      continue;
    }
    const fields = [...new Set([...source.matchAll(new RegExp(`feed\\s*\\(\\s*"${name}"\\s*,\\s*"([a-z][a-z0-9_]*)"`, "g"))].map((m) => m[1]))];
    if (fields.length) out[name] = { fields, points: data.map((b, i) => ({ time: b.time, v: fields.map((_, j) => b.close * (1 + (j % 2 ? -1 : 1) * (0.01 + 0.004 * j) + 0.002 * Math.sin(i / 9))) })) };
  }
  return Object.keys(out).length ? out : undefined;
}
let failed = 0, count = 0;
function check(label, source) {
  count++;
  const c = compile(source);
  if (!c.ok) { failed++; console.log(`FAIL ${label}\n  ` + c.errors.map((e) => formatError(e)).join("\n  ")); return; }
  const inputs = placePoints(c.script, data), lower = Object.fromEntries(lib.lowerTimeframes(c.script, inputs).map((m) => [m, lib.sampleLower(data, m)])), higher = Object.fromEntries(lib.higherTimeframes(c.script, inputs).map((m) => [m, lib.sampleHigher(data, m)]));
  const r = execute(c.script, data, { inputs, feeds: sampleFeeds(c.script, source), lower, higher, company: lib.sampleCompany(data.at(-1).time) });
  const visible = r.plots.some((p) => p.values.some((v) => v !== null)) || r.drawings.length || r.marks.length || r.paints.length || (r.panel && r.panel.cells.length);
  const problem = !r.ok ? formatError(r.error) : !visible ? "shows nothing on the chart" : c.script.kind === "expert" && !(r.report && r.report.trades) ? "made no trades" : "";
  if (problem) { failed++; console.log(`FAIL ${label}: ${problem}`); }
}
for (const f of walk(path.join(root, "examples"), ".via")) check(path.relative(root, f), fs.readFileSync(f, "utf8"));
for (const f of walk(path.join(root, "docs"), ".md")) {
  let k = 0;
  for (const m of fs.readFileSync(f, "utf8").matchAll(/```via\n([\s\S]*?)```/g)) {
    k++;
    if (/^\s*(indicator|expert|tool|screener|مؤشر|خبير|أداة|اداة|مرشّح|مرشح|ماسح)\s/.test(m[1])) check(`${path.relative(root, f)} (code block ${k})`, m[1]);
  }
}
console.log(`${count - failed} of ${count} scripts OK`);
process.exit(failed ? 1 : 0);
