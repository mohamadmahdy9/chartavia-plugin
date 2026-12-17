"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.maxPointValues = exports.MAX_BAR_EVENTS = exports.MAX_EVENTS = exports.MAX_EVENT_FIELDS = exports.MAX_LEVEL_POINT_VALUES = exports.MAX_LEVEL_VALUES = exports.MAX_FEED_LEVELS = exports.FEED_FIELD_RE = exports.FEED_NAME_RE = exports.MAX_FEED_FIELDS = exports.MAX_FEEDS = void 0;
exports.feedStride = feedStride;
exports.feedNames = feedNames;
exports.alignFeed = alignFeed;
exports.cleanFeeds = cleanFeeds;
/** Most feeds one script may read. */
exports.MAX_FEEDS = 16;
/** Most named values one feed point carries. */
exports.MAX_FEED_FIELDS = 16;
/** A feed's name: lower case letters, digits and "_", starting with a letter, 2 to 24 characters. */
exports.FEED_NAME_RE = /^[a-z][a-z0-9_]{1,23}$/;
/** A field's name: same rule as a feed's name. */
exports.FEED_FIELD_RE = /^[a-z][a-z0-9_]{0,23}$/;
/** Most price levels one point of a levels feed carries. */
exports.MAX_FEED_LEVELS = 3000;
/** Most values one price level carries (Via 0.6.1: [price, v1, ... v8]; Via 0.6.3: up to 16, e.g. buy and sell, calls and puts). */
exports.MAX_LEVEL_VALUES = 16;
/** Most numbers one point of a levels feed holds in all (Via 0.6.3): levels x (1 + values) stays within this. */
exports.MAX_LEVEL_POINT_VALUES = 24_000;
/** Most extra numbers one event carries besides price, size and side (Via 0.6.1 events feeds). */
exports.MAX_EVENT_FIELDS = 8;
/** Most events one point (one millisecond) of an events feed carries. */
exports.MAX_EVENTS = 500;
/** Most events feed_events() gives for one bar (Via 0.6.2; the script picks which with keep). */
exports.MAX_BAR_EVENTS = 2000;
/**
 * How many numbers one item of a point takes: a level is its price and one value per field (old levels feeds have the
 * one field "levels"); an event is its price, size and side, then its extra fields.
 */
function feedStride(kind, fields) {
    if (kind === "events")
        return 3 + fields.length;
    return 1 + Math.max(1, fields.length);
}
/** Most numbers one point of a levels or events feed may hold. */
const maxPointValues = (kind, fields) => {
    const w = feedStride(kind, fields);
    if (kind === "events")
        return w * exports.MAX_EVENTS;
    return w * Math.min(exports.MAX_FEED_LEVELS, Math.floor(exports.MAX_LEVEL_POINT_VALUES / w));
};
exports.maxPointValues = maxPointValues;
const FEED_FNS = new Set(["feed", "بيانات_خاصة", "feed_levels", "مستويات_خاصة", "feed_events", "أحداث_خاصة", "events_dropped", "أحداث_محذوفة",
    "feed_events_sum", "مجموع_أحداث", "feed_events_hist", "توزيع_أحداث"]);
/** The feeds a script reads (their names as written in quotes), so the host loads them before the run. */
function feedNames(program) {
    const out = new Set();
    const seen = (x) => {
        if (!x || typeof x !== "object")
            return;
        if (Array.isArray(x)) {
            x.forEach(seen);
            return;
        }
        const o = x;
        if (o.k === "call" && typeof o.name === "string" && FEED_FNS.has(o.name) && Array.isArray(o.args)) {
            const a = o.args[0];
            if (a?.k === "str" && typeof a.v === "string" && exports.FEED_NAME_RE.test(a.v))
                out.add(a.v);
        }
        for (const v of Object.values(o))
            if (v && typeof v === "object")
                seen(v);
    };
    seen(program.body);
    return [...out].slice(0, exports.MAX_FEEDS);
}
/**
 * For each chart bar, the index of the feed's newest point stamped before the next bar opened (the bar's own
 * points count, like its close; -1 before the feed's first point). The last bar takes every point.
 */
function alignFeed(chart, points) {
    const idx = new Int32Array(chart.length);
    let j = -1;
    for (let i = 0; i < chart.length; i++) {
        const end = i + 1 < chart.length ? chart[i + 1] : Infinity;
        while (j + 1 < points.length && points[j + 1].time < end)
            j++;
        idx[i] = j;
    }
    return idx;
}
/** Keeps only well-formed feed data (any host input): finite times in order, numbers or none, known fields. */
function cleanFeeds(raw) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw))
        return undefined;
    const out = {};
    for (const [name, d] of Object.entries(raw).slice(0, exports.MAX_FEEDS)) {
        if (!exports.FEED_NAME_RE.test(name) || !d || typeof d !== "object")
            continue;
        const { fields, points, kind } = d;
        if (!Array.isArray(fields) || !Array.isArray(points))
            continue;
        if (kind === "levels" || kind === "events") {
            const names = fields.filter((x) => typeof x === "string" && exports.FEED_FIELD_RE.test(x)).slice(0, kind === "events" ? exports.MAX_EVENT_FIELDS : exports.MAX_LEVEL_VALUES);
            const fl = kind === "levels" && !names.length ? ["levels"] : names;
            const cap = (0, exports.maxPointValues)(kind, fl);
            const list = [];
            let last = -Infinity;
            for (const p of points) {
                const q = p;
                if (!q || typeof q.time !== "number" || !Number.isFinite(q.time) || q.time <= last || !Array.isArray(q.v))
                    continue;
                list.push({ time: q.time, v: q.v.slice(0, cap).map((x) => (typeof x === "number" && Number.isFinite(x) ? x : null)) });
                last = q.time;
            }
            out[name] = { fields: fl, points: list, kind };
            continue;
        }
        const f = fields.filter((x) => typeof x === "string" && exports.FEED_FIELD_RE.test(x)).slice(0, exports.MAX_FEED_FIELDS);
        const list = [];
        let last = -Infinity;
        for (const p of points) {
            const q = p;
            if (!q || typeof q.time !== "number" || !Number.isFinite(q.time) || q.time <= last || !Array.isArray(q.v))
                continue;
            list.push({ time: q.time, v: f.map((_, k) => { const x = q.v[k]; return typeof x === "number" && Number.isFinite(x) ? x : null; }) });
            last = q.time;
        }
        out[name] = { fields: f, points: list };
    }
    return out;
}
