#!/usr/bin/env node
// Checks and test-runs a Via script with the same compiler and runtime Chartavia uses.
//
//   node check.cjs script.via              compile only: prints problems or "OK"
//   node check.cjs script.via --run        also run on 600 sample bars and print a summary
//   node check.cjs script.via --run --bars data.csv   run on your own bars (time,open,high,low,close,volume)
//   node check.cjs script.via --run --other US500=us500.csv   candles for a symbol the script reads with other()
//                                            (repeat for each; without it, sample candles stand in for every other symbol)
//   node check.cjs script.via --run --bars 15m.csv --lower 1=1m.csv   the smaller candles the script reads with ltf()
//                                            (Via 0.8), by minutes; without it, sample candles made from the bars
//   node check.cjs script.via --run --bars 15m.csv --higher 240=4h.csv   a timeframe's own candles, read with
//                                            htf_bars() and htf_run() (Via 0.10), by minutes; without it, sample candles
//   node check.cjs script.via --run --feed gex=gex.csv   your own data feed read with feed() (Via 0.6): a CSV with a
//                                            header "time,field1,field2,..." (time in ms or a date); without it,
//                                            sample values near the close stand in for each field the script reads;
//                                            a levels feed (feed_levels) uses "time,price,value" (or time,price,buy,sell...),
//                                            one row per level; an events feed (feed_events) "time,price,size,side[,extra...]"
//   node check.cjs - --run < script.via    read the script from stdin
//   add --json for machine-readable output, --ar for Arabic messages
"use strict";
const fs = require("fs");
const { compile, execute, formatError, higherTimeframes, lowerTimeframes, readsCompany, sampleCompany, sampleHigher, sampleLower, otherSymbols, normalizeSymbol, scriptFeeds } = require("./lib/src/index.js");

const args = process.argv.slice(2);
const file = args.find((a) => !a.startsWith("--"));
const flag = (f) => args.includes(f);
const opt = (f) => { const i = args.indexOf(f); return i >= 0 ? args[i + 1] : undefined; };
if (!file) { console.error("usage: node check.cjs <script.via | -> [--run] [--bars file.csv] [--other NAME=file.csv] [--lower MINUTES=file.csv] [--higher MINUTES=file.csv] [--feed NAME=file.csv] [--json] [--ar]"); process.exit(2); }

const source = file === "-" ? fs.readFileSync(0, "utf8") : fs.readFileSync(file, "utf8");
const lang = flag("--ar") ? "ar" : "en";
const json = flag("--json");

function sampleBars(n = 600, seed = 42, price = 30000) {
  const out = [];
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < n; i++) {
    const open = price;
    price = Math.max(1, price * (1 + Math.sin(i / 40) * 0.004 + (rnd() - 0.5) * 0.012));
    const close = price, wick = price * 0.004;
    out.push({ time: Date.UTC(2025, 0, 1) + i * 4 * 3600e3, open, high: Math.max(open, close) + rnd() * wick, low: Math.min(open, close) - rnd() * wick, close, volume: 100 + rnd() * 900 });
  }
  return out;
}
function readBars(path) {
  const text = fs.readFileSync(path, "utf8").trim();
  if (text.startsWith("[")) return JSON.parse(text);
  const rows = text.split(/\r?\n/).filter(Boolean);
  const head = rows[0].toLowerCase().split(",");
  const hasHead = head.includes("close");
  const idx = (k, d) => (hasHead ? head.indexOf(k) : d);
  const cols = { time: idx("time", 0), open: idx("open", 1), high: idx("high", 2), low: idx("low", 3), close: idx("close", 4), volume: idx("volume", 5) };
  return rows.slice(hasHead ? 1 : 0).map((r) => {
    const c = r.split(",");
    const t = c[cols.time]; const time = /^\d+$/.test(t) ? Number(t) : Date.parse(t);
    return { time, open: +c[cols.open], high: +c[cols.high], low: +c[cols.low], close: +c[cols.close], volume: cols.volume >= 0 ? +c[cols.volume] || 0 : 0 };
  });
}

// A drawing tool (or any script with point inputs) draws once its points are clicked: place them at 40%, 70%… of the bars.
function placePoints(script, bars) {
  const pts = script.inputs.filter((d) => d.type === "point");
  const out = {};
  pts.forEach((d, k) => { const at = pts.length > 1 ? 0.4 + 0.3 * k / (pts.length - 1) : 0.4; const b = bars[Math.floor(bars.length * at)]; if (b) { out[d.name] = b.time; out[d.name + "_price"] = b.close; } });
  return out;
}

const c = compile(source);
if (!c.ok) {
  if (json) console.log(JSON.stringify({ ok: false, errors: c.errors }, null, 2));
  else { console.log(`${c.errors.length} problem(s):`); for (const e of c.errors) console.log("  " + formatError(e, lang)); }
  process.exit(1);
}
const s = c.script;
const head = { ok: true, kind: s.kind, title: s.title, overlay: s.overlay, inputs: s.inputs, meta: s.meta };
if (!flag("--run")) {
  if (json) console.log(JSON.stringify(head, null, 2));
  else console.log(`OK: ${s.kind} "${s.title}"${s.overlay ? " (overlay)" : ""}, ${s.inputs.length} input(s)`);
  process.exit(0);
}

const bars = opt("--bars") ? readBars(opt("--bars")) : sampleBars();
const placed = flag("--no-points") ? {} : placePoints(s, bars);
// Other symbols read with other(): --other NAME=file.csv, else sample candles (another random walk on the same times).
const given = {};
args.forEach((a, i) => { if (a === "--other" && args[i + 1]?.includes("=")) { const [k, f] = args[i + 1].split("="); given[normalizeSymbol(k)] = readBars(f); } });
const others = {};
otherSymbols(s, placed).forEach((k, n) => {
  others[k] = given[k] ?? sampleBars(bars.length, 7 + n * 13, 100).map((b, i) => ({ ...b, time: bars[i].time }));
});
// Smaller candles read with ltf(): --lower MINUTES=file.csv, else sample ones that add up to each bar.
const givenLower = {}, lower = {};
args.forEach((a, i) => { if (a === "--lower" && args[i + 1]?.includes("=")) { const [k, f] = args[i + 1].split("="); givenLower[Number(k)] = readBars(f); } });
for (const m of lowerTimeframes(s, placed)) lower[m] = givenLower[m] ?? sampleLower(bars, m);
// Other timeframes' own candles read with htf_bars() and htf_run(): --higher MINUTES=file.csv, else sample ones.
const givenHigher = {}, higher = {};
args.forEach((a, i) => { if (a === "--higher" && args[i + 1]?.includes("=")) { const [k, f] = args[i + 1].split("="); givenHigher[Number(k)] = readBars(f); } });
for (const m of higherTimeframes(s, placed)) higher[m] = givenHigher[m] ?? sampleHigher(bars, m);
// The developer's own feeds read with feed(): --feed NAME=file.csv, else sample values near the close for each field the
// script names (the real data comes from the developer's server through Chartavia).
const givenFeeds = {};
args.forEach((a, i) => {
  if (a !== "--feed" || !args[i + 1]?.includes("=")) return;
  const [k, f] = args[i + 1].split("=");
  const rows = fs.readFileSync(f, "utf8").trim().split(/\r?\n/).filter(Boolean);
  const head = rows[0].split(",").map((x) => x.trim().toLowerCase());
  const fields = head.slice(1);
  if (fields[0] === "price" && fields.length >= 2) {
    // levels: time,price,value (or time,price,buy,sell,...), one row per level; events: time,price,size,side[,extra...],
    // one row per event. Rows with the same time make one point.
    const events = fields[1] === "size" && fields[2] === "side";
    const by = new Map();
    for (const r of rows.slice(1)) {
      const c = r.split(",");
      const time = /^\d+$/.test(c[0]) ? Number(c[0]) : Date.parse(c[0]);
      if (!Number.isFinite(time)) continue;
      if (!by.has(time)) by.set(time, []);
      by.get(time).push(...fields.map((_, j) => (c[j + 1] === undefined || c[j + 1].trim() === "" ? null : +c[j + 1])));
    }
    const names = events ? fields.slice(3) : fields.slice(1).join(",") === "value" ? ["levels"] : fields.slice(1);
    givenFeeds[k] = { fields: names, kind: events ? "events" : "levels", points: [...by.entries()].sort((a, b) => a[0] - b[0]).map(([time, v]) => ({ time, v })) };
    return;
  }
  const points = rows.slice(1).map((r) => {
    const c = r.split(",");
    const time = /^\d+$/.test(c[0]) ? Number(c[0]) : Date.parse(c[0]);
    return { time, v: fields.map((_, j) => (c[j + 1] === undefined || c[j + 1].trim() === "" ? null : +c[j + 1])) };
  }).filter((p) => Number.isFinite(p.time)).sort((a, b) => a.time - b.time);
  givenFeeds[k] = { fields, points };
});
const feeds = {};
for (const name of scriptFeeds(s)) {
  if (givenFeeds[name]) { feeds[name] = givenFeeds[name]; continue; }
  const esc = name.replace(/[^a-z0-9_]/g, "");
  if (new RegExp(`feed_levels\\s*\\(\\s*"${esc}"`).test(source)) {
    // Sample levels: 15 prices around the close, sizes that rise and fall.
    feeds[name] = { fields: ["levels"], kind: "levels", points: bars.map((b, i) => ({ time: b.time, v: Array.from({ length: 15 }, (_, j) => [+(b.close * (1 + (j - 7) * 0.002)).toFixed(5), Math.round(50 + 40 * Math.sin(i / 7 + j))]).flat() })) };
    continue;
  }
  if (new RegExp(`feed_events\\s*\\(\\s*"${esc}"`).test(source)) {
    // Sample events: a few trades every third bar, buys and sells, sizes 5..60.
    feeds[name] = { fields: [], kind: "events", points: bars.filter((_, i) => i % 3 === 0).map((b, i) => ({ time: b.time + 1, v: [b.close, 5 + (i * 7) % 56, i % 2 ? -1 : 1, b.high, 30 + (i * 11) % 31, 1] })) };
    continue;
  }
  const fields = [...new Set([...source.matchAll(new RegExp(`feed\\s*\\(\\s*"${esc}"\\s*,\\s*"([a-z][a-z0-9_]*)"`, "g"))].map((m) => m[1]))];
  if (!fields.length) continue;
  feeds[name] = { fields, points: bars.map((b, i) => ({ time: b.time, v: fields.map((_, j) => +(b.close * (1 + (j % 2 ? -1 : 1) * (0.01 + 0.004 * j) + 0.002 * Math.sin(i / 9))).toFixed(5)) })) };
}
// The company behind the symbol, read by a screener with company() and filings() (Via 0.14): a made-up one.
const company = readsCompany(s.program) ? sampleCompany(bars.at(-1).time) : undefined;
// The same work limits as Store products and the chart (src/lib/via/store-bars.ts): 40 million operations and 4 s per
// 5,000 candles, growing with more candles; scripts that read smaller candles may use 160 million in the same time.
const f = Math.max(1, bars.length / 5000);
const r = execute(s, bars, { inputs: placed, others, feeds, lower, higher, company, maxOps: Math.max(Object.keys(lower ?? {}).length ? 160_000_000 : 0, Math.round(40_000_000 * f)), maxMs: Math.round(4000 * f) });
const last = (arr) => { for (let i = arr.length - 1; i >= 0; i--) if (arr[i] !== null) return arr[i]; return null; };
const firstIdx = (arr) => arr.findIndex((v) => v !== null);
const summary = {
  ...head,
  bars: bars.length,
  runOk: r.ok,
  error: r.error ? formatError(r.error, lang) : undefined,
  warnings: r.warnings.map((w) => formatError(w, lang)),
  plots: r.plots.map((p) => ({ name: p.name, style: p.style, firstValueAtBar: firstIdx(p.values), last: last(p.values), empty: firstIdx(p.values) < 0 })),
  levels: r.levels,
  ...(r.screen ? { screen: { match: r.screen.match, columns: s.columns.map((c, i) => ({ ...c, value: r.screen.cells[i] })) } } : {}),
  marks: r.marks.length,
  paints: r.paints.length,
  alerts: r.alerts.length,
  objects: { vlines: r.drawings.filter((d) => d.type === "vline").length, hlines: r.drawings.filter((d) => d.type === "hline").length, circles: r.drawings.filter((d) => d.type === "circle").length, lines: r.drawings.filter((d) => d.type === "line").length, boxes: r.drawings.filter((d) => d.type === "box").length, labels: r.drawings.filter((d) => d.type === "label").length, heat: r.drawings.filter((d) => d.type === "heat").length, hbars: r.drawings.filter((d) => d.type === "hbar").length, markers: r.drawings.filter((d) => d.type === "mark").length },
  // Every panel: the first one (cell, id 0) and the ones made with new_panel() (cell_in).
  panels: [...(r.panel ? [r.panel] : []), ...(r.panels || [])].filter((p) => p.cells.length).map((p) => ({
    id: p.id || 0, where: p.where, size: p.size || "small", cells: p.cells.length,
    rows: Math.max(...p.cells.map((c) => c.row + (c.rows || 1))), cols: Math.max(...p.cells.map((c) => c.col + (c.cols || 1))),
  })),
  lastAlerts: r.alerts.slice(-3).map((a) => a.message),
  ops: r.ops,
};
summary.panelCells = summary.panels.reduce((a, p) => a + p.cells, 0);
if (r.report) {
  const p = r.report;
  summary.report = {
    netProfit: +p.netProfit.toFixed(2), netPct: +p.netPct.toFixed(2), trades: p.trades, winRate: +p.winRate.toFixed(1),
    profitFactor: p.profitFactor === null ? "inf" : +p.profitFactor.toFixed(2), maxDrawdownPct: +p.maxDrawdownPct.toFixed(2),
    openPosition: p.open ? p.open.side : "none", firstTrades: p.list.slice(0, 3).map((t) => `${t.side} @${t.entryPrice.toFixed(2)} -> ${t.exitPrice.toFixed(2)} (${t.reason}, ${t.profit.toFixed(2)})`),
  };
}
if (json) console.log(JSON.stringify(summary, null, 2));
else {
  console.log(`${s.kind} "${s.title}" on ${bars.length} ${opt("--bars") ? "" : "sample "}bars: ${r.ok ? "ran OK" : "STOPPED"}`);
  if (!r.ok) console.log("  " + summary.error);
  for (const w of summary.warnings) console.log("  warning: " + w);
  for (const p of summary.plots) console.log(`  draw "${p.name}" (${p.style}): ${p.empty ? "NO VALUES (check the formula)" : `starts at bar ${p.firstValueAtBar}, last = ${p.last}`}`);
  for (const l of r.levels) console.log(`  level ${l.value}${l.name ? ` "${l.name}"` : ""}`);
  console.log(`  marks: ${summary.marks}, painted bars: ${summary.paints}, alerts: ${summary.alerts}, operations: ${r.ops}`);
  if (r.screen) {
    console.log(`  match on the newest candle: ${r.screen.match ? "yes" : "no"} (it began ${r.marks.length} time(s) on these bars)`);
    s.columns.forEach((c, i) => console.log(`  column "${c.name}"${c.as ? ` as ${c.as}` : ""}${c.sort ? ` sort ${c.sort}` : ""}: ${r.screen.cells[i]}`));
  }
  if (company) console.log("  company() and filings() on a made-up company; the real ones are read when it runs on Chartavia");
  const sampled = Object.keys(others).filter((k) => !given[k]);
  if (sampled.length) console.log(`  other() symbols on sample candles: ${sampled.join(", ")} (--other NAME=file.csv for real ones)`);
  const sampledLower = Object.keys(lower).filter((m) => !givenLower[m] && lower[m].length);
  if (sampledLower.length) console.log(`  ltf() minutes on sample candles: ${sampledLower.join(", ")} (--lower MINUTES=file.csv for real ones)`);
  const sampledHigher = Object.keys(higher).filter((m) => !givenHigher[m] && higher[m].length);
  if (sampledHigher.length) console.log(`  htf_bars() and htf_run() minutes on sample candles: ${sampledHigher.join(", ")} (--higher MINUTES=file.csv for real ones)`);
  const sampledFeeds = Object.keys(feeds).filter((k) => !givenFeeds[k]);
  if (sampledFeeds.length) console.log(`  feed() data on sample values: ${sampledFeeds.join(", ")} (--feed NAME=file.csv for your real data)`);
  if (Object.keys(placed).length) console.log(`  point inputs placed for the test at bars: ${s.inputs.filter((d) => d.type === "point").map((d) => `${d.name}=${bars.findIndex((b) => b.time === placed[d.name])}`).join(", ")} (--no-points to leave them empty)`);
  const o = summary.objects;
  if (o.lines + o.boxes + o.labels + o.vlines + o.hlines + o.circles + o.heat + o.hbars + o.markers + summary.panelCells) console.log(`  on the chart now: ${o.lines} line(s), ${o.boxes} box(es), ${o.labels} label(s), ${o.vlines + o.hlines} vertical/horizontal line(s), ${o.circles} circle(s), ${o.heat} heatmap cell(s), ${o.hbars} histogram bar(s), ${o.markers} marker(s), ${summary.panelCells} panel cell(s)`);
  for (const p of summary.panels) console.log(`  panel ${p.id} at ${p.where} (${p.size}): ${p.rows} row(s) x ${p.cols} column(s), ${p.cells} cell(s)`);
  if (summary.report) {
    const p = summary.report;
    console.log(`  backtest: net ${p.netProfit} (${p.netPct}%), ${p.trades} trades, win ${p.winRate}%, PF ${p.profitFactor}, max DD ${p.maxDrawdownPct}%, open: ${p.openPosition}`);
    for (const t of p.firstTrades) console.log("    " + t);
  }
}
process.exit(r.ok ? 0 : 1);
