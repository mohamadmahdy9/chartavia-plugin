"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isLowerMinutes = exports.LTF_NAMES = exports.LOWER_MAX_BARS = exports.MAX_LOWER = exports.LOWER_MINUTES = void 0;
exports.lowerNeeds = lowerNeeds;
exports.lowerFor = lowerFor;
exports.lowerOf = lowerOf;
exports.gapsOf = gapsOf;
exports.lowerFit = lowerFit;
exports.firstAt = firstAt;
exports.barSpan = barSpan;
exports.sampleLower = sampleLower;
/** Timeframes ltf() reads, in minutes: each starts on the hour in every market, so its candles never cross a chart candle. */
exports.LOWER_MINUTES = [1, 3, 5, 15, 30, 60];
/** Most different smaller timeframes one script may read. */
exports.MAX_LOWER = 2;
/** Most smaller candles a host keeps for one run on the live chart (newest first). */
exports.LOWER_MAX_BARS = 20_000;
exports.LTF_NAMES = new Set(["ltf", "فريم_أصغر"]);
const isLowerMinutes = (m) => typeof m === "number" && exports.LOWER_MINUTES.includes(m);
exports.isLowerMinutes = isLowerMinutes;
/** What a script passes to ltf(): timeframes written as numbers, and the names of the number inputs it uses. */
function lowerNeeds(program) {
    const fixed = new Set(), inputs = new Set();
    const names = new Set(program.body.flatMap((s) => (s.k === "input" ? [s.name] : [])));
    const seen = (x) => {
        if (!x || typeof x !== "object")
            return;
        if (Array.isArray(x)) {
            x.forEach(seen);
            return;
        }
        const o = x;
        if (o.k === "call" && typeof o.name === "string" && exports.LTF_NAMES.has(o.name) && Array.isArray(o.args)) {
            const a = o.args[1];
            if (a?.k === "num" && (0, exports.isLowerMinutes)(a.v))
                fixed.add(a.v);
            else if (a?.k === "name" && names.has(a.name))
                inputs.add(a.name);
        }
        for (const v of Object.values(o))
            if (v && typeof v === "object")
                seen(v);
    };
    seen(program.body);
    return { fixed: [...fixed], inputs: [...inputs] };
}
/** The timeframes (minutes) to fetch for a run: the written ones and each input's value (as the runtime reads it). */
function lowerFor(needs, defs, inputs) {
    if (!needs)
        return [];
    const out = new Set(needs.fixed);
    for (const name of needs.inputs) {
        const d = defs.find((x) => x.name === name);
        if (!d)
            continue;
        const given = inputs?.[name];
        let v = typeof given === "number" && Number.isFinite(given) ? given : Number(d.def);
        if (d.min !== undefined)
            v = Math.max(d.min, v);
        if (d.max !== undefined)
            v = Math.min(d.max, v);
        if ((0, exports.isLowerMinutes)(v))
            out.add(v);
    }
    return [...out].slice(0, exports.MAX_LOWER);
}
/** The timeframes a compiled script reads with these input values (see lowerFor). */
function lowerOf(program, inputs) {
    const defs = program.body.flatMap((s) => (s.k === "input" ? [{ name: s.name, def: s.def, min: s.min, max: s.max }] : []));
    return lowerFor(lowerNeeds(program), defs, inputs);
}
const DAY = 864e5;
/** Usual and shortest usual distance between the newest candles (weekends and missing candles only widen a few). */
function gapsOf(time) {
    const n = time.length, d = [];
    for (let k = Math.max(1, n - 300); k < n; k++)
        d.push(time[k] - time[k - 1]);
    if (!d.length)
        return { usual: 0, short: 0 };
    d.sort((a, b) => a - b);
    return { usual: d[d.length >> 1], short: d[Math.floor((d.length - 1) / 10)] };
}
/** How a smaller timeframe fits the chart's: "same" timeframe, "fits" (a whole number of its candles in each), or "no". */
function lowerFit(short, minutes) {
    const ms = minutes * 60_000;
    return short === ms ? "same" : short > ms && short % ms === 0 ? "fits" : "no";
}
/** First position whose time is at or after `t`. */
function firstAt(time, t) {
    let lo = 0, hi = time.length;
    while (lo < hi) {
        const m = (lo + hi) >> 1;
        if (time[m] < t)
            lo = m + 1;
        else
            hi = m;
    }
    return lo;
}
/**
 * The span of time (from, to) chart candle `i` covers: up to the next candle. On daily and longer charts a day with no
 * candle of its own (Sunday evening in forex, a holiday in gold) opens the next candle, so its hours belong to that one.
 */
function barSpan(time, i, gaps, next) {
    const g = gaps.usual, fold = g >= DAY && g < 27 * DAY, t = time[i], n = time.length;
    const from = fold && i > 0 && t - time[i - 1] > 1.5 * g ? time[i - 1] + g : t;
    // The newest candle ends one step after it opened (a month's at most 31 days later), or where the next one opens.
    const after = i + 1 < n ? time[i + 1] : Math.min(next ?? Infinity, g ? t + (g >= 27 * DAY ? Math.max(g, 31 * DAY) : g) : Infinity);
    return [from, fold ? Math.min(after, t + g) : after];
}
/** Smaller candles made from chart candles, for a test run with no data to fetch: the same path every time. */
function sampleLower(bars, minutes) {
    const ms = minutes * 60_000, gaps = gapsOf(bars.map((b) => b.time)), out = [];
    if (lowerFit(gaps.short, minutes) !== "fits")
        return out;
    // Only the newest candles: enough to see the script work, small enough to make at once.
    const per = Math.round(gaps.short / ms), from = Math.max(0, bars.length - Math.ceil(exports.LOWER_MAX_BARS / per));
    for (let i = from; i < bars.length; i++) {
        const b = bars[i], up = b.close >= b.open;
        // Open → the far side → the other side → close, in straight steps.
        const way = up ? [b.open, b.low, b.high, b.close] : [b.open, b.high, b.low, b.close];
        const at = (x) => { const k = Math.min(2, Math.floor(x * 3)); return way[k] + (way[k + 1] - way[k]) * (x * 3 - k); };
        for (let k = 0; k < per; k++) {
            const a = k / per, z = (k + 1) / per, o = at(a), c = at(z);
            const mid = [1 / 3, 2 / 3].filter((x) => x > a && x < z).map(at);
            out.push({ time: b.time + k * ms, open: o, high: Math.max(o, c, ...mid), low: Math.min(o, c, ...mid), close: c, volume: (b.volume ?? 0) / per });
        }
    }
    return out;
}
