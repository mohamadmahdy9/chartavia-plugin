"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MAX_FEED_LEVELS = exports.FEED_FIELD_RE = exports.FEED_NAME_RE = exports.MAX_FEED_FIELDS = exports.MAX_FEEDS = void 0;
exports.feedNames = feedNames;
exports.alignFeed = alignFeed;
exports.cleanFeeds = cleanFeeds;
/** Most feeds one script may read. */
exports.MAX_FEEDS = 4;
/** Most named values one feed point carries. */
exports.MAX_FEED_FIELDS = 8;
/** A feed's name: lower case letters, digits and "_", starting with a letter, 2 to 24 characters. */
exports.FEED_NAME_RE = /^[a-z][a-z0-9_]{1,23}$/;
/** A field's name: same rule as a feed's name. */
exports.FEED_FIELD_RE = /^[a-z][a-z0-9_]{0,23}$/;
/** Most price levels one point of a levels feed carries. */
exports.MAX_FEED_LEVELS = 500;
const FEED_FNS = new Set(["feed", "بيانات_خاصة", "feed_levels", "مستويات_خاصة"]);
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
        if (kind === "levels") {
            const list = [];
            let last = -Infinity;
            for (const p of points) {
                const q = p;
                if (!q || typeof q.time !== "number" || !Number.isFinite(q.time) || q.time <= last || !Array.isArray(q.v))
                    continue;
                list.push({ time: q.time, v: q.v.slice(0, 2 * exports.MAX_FEED_LEVELS).map((x) => (typeof x === "number" && Number.isFinite(x) ? x : null)) });
                last = q.time;
            }
            out[name] = { fields: ["levels"], points: list, kind: "levels" };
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
