"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isHigherMinutes = exports.minutesArg = exports.HIGHER_COUNT = exports.HIGHER_MAX_BARS = exports.MAX_HIGHER = exports.HIGHER_MINUTES = void 0;
exports.higherNeeds = higherNeeds;
exports.higherFor = higherFor;
exports.higherOf = higherOf;
exports.higherReader = higherReader;
exports.finishedBars = finishedBars;
exports.sampleHigher = sampleHigher;
const lower_1 = require("./lower");
/** Timeframes htf_bars() and htf_run() read, in minutes. */
exports.HIGHER_MINUTES = [5, 10, 15, 30, 60, 120, 180, 240, 360, 720, 1440];
/** Most different timeframes one script may read this way. */
exports.MAX_HIGHER = 7;
/** Most candles of one timeframe a run takes (newest first), and the most one list gives. */
exports.HIGHER_MAX_BARS = 5_000;
/** Candles a list gives when the script does not say, and how many a host fetches before the chart's first candle. */
exports.HIGHER_COUNT = 1_000;
const BARS_NAMES = new Set(["htf_bars", "شموع_فريم_أعلى"]), RUN_NAMES = new Set(["htf_run", "تشغيل_فريم_أعلى"]);
/** Which value of the call holds the minutes, or -1 when it is another function. */
const minutesArg = (name) => (BARS_NAMES.has(name) ? 1 : RUN_NAMES.has(name) ? 0 : -1);
exports.minutesArg = minutesArg;
const isHigherMinutes = (m) => typeof m === "number" && exports.HIGHER_MINUTES.includes(m);
exports.isHigherMinutes = isHigherMinutes;
/** What a script passes to htf_bars() and htf_run(): timeframes written as numbers, and the number inputs it uses. */
function higherNeeds(program) {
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
        const at = o.k === "call" && typeof o.name === "string" && Array.isArray(o.args) ? (0, exports.minutesArg)(o.name) : -1;
        if (at >= 0) {
            const a = o.args[at];
            if (a?.k === "num" && (0, exports.isHigherMinutes)(a.v))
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
function higherFor(needs, defs, inputs) {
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
        if ((0, exports.isHigherMinutes)(v))
            out.add(v);
    }
    return [...out].slice(0, exports.MAX_HIGHER);
}
/** The timeframes a compiled script reads with these input values (see higherFor). */
function higherOf(program, inputs) {
    const defs = program.body.flatMap((s) => (s.k === "input" ? [{ name: s.name, def: s.def, min: s.min, max: s.max }] : []));
    return higherFor(higherNeeds(program), defs, inputs);
}
const DAY = 864e5;
/** Answers, for each chart bar, which candles of one timeframe it may see. `live`: the candles were just fetched and the last is forming. */
function higherReader(bars, c, minutes, live) {
    const ms = minutes * 60_000, last = c.time.length - 1, daily = ms === DAY;
    let gaps = null;
    // Forex and metals have no Sunday candle: Sunday evening belongs to Monday's.
    const sundays = daily && Array.from({ length: Math.min(30, last + 1) }, (_, q) => new Date(c.time[last - q]).getUTCDay()).includes(0);
    const startOf = (k) => (daily && k > 0 && c.time[k] - c.time[k - 1] > 1.5 * DAY ? c.time[k - 1] + DAY : c.time[k]);
    const endOf = (k) => Math.min(k < last ? c.time[k + 1] : Infinity, c.time[k] + ms);
    let made = null;
    let view = null;
    /** Puts the chart's bars after candle `kf`, up to bar `i`, into candles of this timeframe. */
    const build = (kf, i) => {
        if (!made || made.kf !== kf || made.upto > i) {
            const from = kf >= 0 ? endOf(kf) : startOf(0);
            made = { kf, upto: (0, lower_1.firstAt)(bars.time, from) - 1, list: [] };
        }
        const list = made.list, step = gaps.usual;
        for (let q = made.upto + 1; q <= i; q++) {
            const t = bars.time[q];
            const l = list[list.length - 1];
            if (!l || t >= l.end) {
                let k = (l ? Math.min(l.k, last) : kf) + 1;
                while (k <= last && endOf(k) <= t)
                    k++;
                let time, start, end;
                if (k <= last) {
                    start = startOf(k);
                    time = c.time[k];
                    end = endOf(k);
                    if (t < start) {
                        made.upto = q;
                        continue;
                    }
                }
                else {
                    // Opened after the candles given: the next steps on from the last one.
                    const base = l ? Math.max(l.time, c.time[last]) : c.time[last];
                    start = time = base + Math.floor((t - base) / ms) * ms;
                    if (daily && !sundays && new Date(time).getUTCDay() === 0)
                        time += DAY;
                    end = time + ms;
                }
                // Whole: the bars reach back to its start, and none of them began before it.
                const whole = t === start || (q > 0 && bars.time[q - 1] + step <= start);
                const open = k <= last ? c.open[k] : bars.open[q];
                list.push({ k, time, end, open, high: Math.max(open, bars.high[q]), low: Math.min(open, bars.low[q]), close: bars.close[q], volume: bars.volume[q], whole, ...(q === 0 && t > start ? { lost: true } : {}) });
                continue;
            }
            l.high = Math.max(l.high, bars.high[q]);
            l.low = Math.min(l.low, bars.low[q]);
            l.close = bars.close[q];
            l.volume += bars.volume[q];
        }
        made.upto = i;
        return list;
    };
    return {
        /** Forgets what was worked out from the chart's bars (they changed). */
        fresh() { made = null; view = null; },
        at(i, ask) {
            if (view?.i === i)
                return view.v;
            gaps ??= (0, lower_1.gapsOf)(bars.time);
            const t = bars.time[i], g = gaps.usual;
            let end = g ? (0, lower_1.barSpan)(bars.time, i, gaps)[1] : t;
            if (g && g < DAY)
                end = Math.min(end, t + g);
            const cut = ask.open ? (ask.now ? Math.min(end, Math.max(t, ask.latest)) : t) : end;
            const j = (0, lower_1.firstAt)(c.time, cut) - 1;
            let kf = j < 0 ? -1 : endOf(j) <= cut ? j : j - 1;
            // The last candle fetched live may have been read before it ended: the chart's bars know better, if they cover it.
            if (live && kf === last && bars.time[0] <= startOf(last))
                kf--;
            let tail = build(kf, i).filter((m) => !m.lost);
            if (ask.now) {
                const own = [];
                for (let k = kf + 1; k <= last && startOf(k) < end; k++) {
                    const m = tail.find((x) => x.k === k);
                    own.push(m?.whole ? m : { k, time: c.time[k], end: endOf(k), open: c.open[k], high: c.high[k], low: c.low[k], close: c.close[k], volume: c.volume[k], whole: true });
                }
                tail = [...own, ...tail.filter((m) => m.k > last)];
            }
            else
                tail = tail.map((m) => ({ ...m }));
            const v = { kf, tail, cut };
            view = { i, v };
            return v;
        },
    };
}
/** The candles given with those of `v` that are finished behind them: the history a function runs over. */
function finishedBars(c, v) {
    if (!v)
        return c;
    const tail = v.tail.filter((m) => m.end <= v.cut);
    const of = (f) => [...Array.prototype.slice.call(c[f], 0, v.kf + 1), ...tail.map((m) => m[f])];
    return { time: of("time"), open: of("open"), high: of("high"), low: of("low"), close: of("close"), volume: of("volume") };
}
/** A timeframe's candles made from chart candles, with older ones in front, for a test run with no data to fetch. */
function sampleHigher(bars, minutes) {
    if (!bars.length)
        return [];
    const ms = minutes * 60_000, short = (0, lower_1.gapsOf)(bars.map((b) => b.time)).short || ms;
    const src = ms % short === 0 ? bars : short % ms === 0 ? (0, lower_1.sampleLower)(bars, minutes) : (0, lower_1.sampleLower)(bars, 5);
    const out = [];
    for (const b of src) {
        const time = Math.floor(b.time / ms) * ms, l = out[out.length - 1];
        if (l?.time === time) {
            l.high = Math.max(l.high, b.high);
            l.low = Math.min(l.low, b.low);
            l.close = b.close;
            l.volume = (l.volume ?? 0) + (b.volume ?? 0);
        }
        else
            out.push({ time, open: b.open, high: b.high, low: b.low, close: b.close, volume: b.volume ?? 0 });
    }
    if (!out.length)
        return out;
    // Older candles that end where the first one opens: the same path every time.
    const head = [], first = out[0], size = first.open * 0.004;
    let close = first.open;
    for (let k = 1; k <= exports.HIGHER_COUNT; k++) {
        const open = close - size * (Math.sin(k / 9) + Math.sin(k / 2.3) / 2);
        head.push({ time: first.time - k * ms, open, high: Math.max(open, close) + size / 2, low: Math.min(open, close) - size / 2, close, volume: first.volume });
        close = open;
    }
    return [...head.reverse(), ...out].slice(-exports.HIGHER_MAX_BARS);
}
