"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OBJECT_FUNC_AR = exports.OBJECT_FUNCS = exports.MAX_PANELS = exports.MAX_CELLS = exports.MAX_TIPS_TOTAL = exports.MAX_TIP_CHARS = exports.MAX_TIP_LINES = exports.MAX_LIST = exports.MAX_OF = exports.MAX_OBJECTS = exports.DRAW_FNS = void 0;
exports.toText = toText;
exports.timeOfBar = timeOfBar;
// Via 0.2: lists, chart objects (lines, boxes, labels), a dashboard panel, text, time of day and
// higher-timeframe prices. These are plain built-in functions, so the grammar does not change.
const builtins_1 = require("./builtins");
const book_1 = require("./book");
const waiting_1 = require("./waiting");
const company_1 = require("./company");
const astro_1 = require("./astro");
/** Functions that draw or change chart objects and the panel (a drawing tool runs them on the newest bar only). */
exports.DRAW_FNS = new Set(["layer", "new_line", "new_box", "new_label", "vline", "hline", "new_circle", "heat", "hbar", "hbar_at", "marker", "hbar_px", "text_px", "move", "stretch", "retext", "retip", "recolor", "restyle", "erase", "erase_all", "cell", "panel",
    "new_panel", "cell_in", "cell_style", "merge_cells", "panel_frame", "panel_clear"]);
exports.MAX_OBJECTS = 3000; // per type; the oldest is removed when a script makes more (500 before Via 0.6, 1,500 before 0.7.1)
/** Per-type limits that differ from MAX_OBJECTS (Via 0.6): heatmap cells are many and cheap, histogram bars few. */
exports.MAX_OF = { heat: 40_000, hbar: 6000 }; // Via 0.6.3: heat 40,000, hbar 6,000
/** Biggest marker() in pixels (Via 0.6.2; was 14). */
const MAX_MARKER_PX = 44;
exports.MAX_LIST = 10_000;
/** Values written in one list(...) or map(...) (Via 0.7; was 32). */
const MAX_LIST_ARGS = 1000;
/** Hover text (Via 0.9): lines and characters per object, and characters for the whole script (the newest objects keep theirs). */
exports.MAX_TIP_LINES = 40, exports.MAX_TIP_CHARS = 3000, exports.MAX_TIPS_TOTAL = 600_000;
/** Boxes and labels one object may wait for with show_on_hover. */
const MAX_HOVER_OWNERS = 20;
exports.MAX_CELLS = { rows: 30, cols: 12 };
/** Panels per script, counting the one cell() writes to. */
exports.MAX_PANELS = 8;
const isNum = (v) => typeof v === "number" && Number.isFinite(v);
const isList = (v) => Array.isArray(v);
const str = (v) => (typeof v === "string" ? v : undefined);
/** Text form of a value, used by to_text() and by "+" when one side is text. */
function toText(v, digits) {
    if (v === null || v === undefined)
        return "—";
    if (typeof v === "boolean")
        return v ? "yes" : "no";
    if (typeof v === "string")
        return v;
    if (Array.isArray(v))
        return `[${v.map((x) => toText(x, digits)).join(", ")}]`;
    if (v instanceof builtins_1.ViaMap)
        return `{${[...v].map(([k, x]) => `${k}: ${toText(x, digits)}`).join(", ")}}`;
    if (!Number.isFinite(v))
        return "—";
    if (digits !== undefined)
        return v.toFixed(Math.max(0, Math.min(10, Math.floor(digits))));
    return String(Math.round(v * 1e6) / 1e6);
}
const STYLES = ["solid", "dashed", "dotted"];
const EXTENDS = ["none", "right", "left", "both"];
const WHERE = ["top_right", "top_left", "bottom_right", "bottom_left", "top_center", "bottom_center", "middle_left", "middle_center", "middle_right"];
const ALIGNS = ["left", "center", "right"];
const CELL_SIZES = ["tiny", "small", "normal", "large", "huge"];
const SIZES = ["small", "medium", "large", "xlarge"];
function mapArg(c, v, fn) {
    if (!(v instanceof builtins_1.ViaMap))
        c.fx.fail("type_map", { fn });
    return v;
}
function mapKey(c, k) {
    if (typeof k === "string" || isNum(k))
        return k;
    return c.fx.fail("map_key", { got: toText(k) });
}
function listArg(c, v, fn) {
    if (!isList(v))
        c.fx.fail("type_list", { fn });
    return v;
}
function index(xs, i) {
    if (!isNum(i))
        return null;
    const k = Math.trunc(i) < 0 ? xs.length + Math.trunc(i) : Math.trunc(i);
    return k >= 0 && k < xs.length ? k : null;
}
function grow(c, xs) { if (xs.length >= exports.MAX_LIST)
    c.fx.fail("list_limit", { max: exports.MAX_LIST }); }
const DRAWING_TYPES = ["line", "box", "label", "vline", "hline", "circle", "heat", "hbar", "mark"];
/** "#rrggbb" (or a named colour already turned into one) with an alpha byte for 0..1; other forms are kept as they are. */
function withAlpha(color, a) {
    const m = /^#([0-9a-f]{6})([0-9a-f]{2})?$/i.exec(color);
    if (!m)
        return color;
    return `#${m[1]}${Math.round(Math.max(0, Math.min(1, a)) * 255).toString(16).padStart(2, "0")}`;
}
/** A text size from "tiny".."huge" or 0..4; undefined when not given or not one of them. */
const textSize = (v) => v !== undefined && isNum(v) ? CELL_SIZES[Math.max(0, Math.min(4, Math.round(v)))] : CELL_SIZES.find((x) => x === v);
/** The size of a label's or a box's text: textSize(), or "auto" (Via 0.10). */
const drawnSize = (v) => (v === "auto" ? "auto" : textSize(v));
/** max_size (Via 0.10): kept only where it means something. */
const maxPart = (v) => { const m = textSize(v); return m && m !== "huge" ? { max: m } : {}; };
const lineWidth = (v) => (isNum(v) ? Math.max(1, Math.min(4, Math.round(v))) : 1);
const lineStyle = (v) => (STYLES.includes(v) ? v : "solid");
/** The time of any bar number; bars past the last one (or before the first) are counted on at the chart's bar spacing. */
function timeOfBar(t, b) {
    const n = t.length;
    if (!n || !Number.isFinite(b))
        return null;
    const k = Math.round(b);
    if (k >= 0 && k < n)
        return t[k];
    const gaps = [];
    for (let j = 1; j < Math.min(n, 50); j++)
        gaps.push(t[j] - t[j - 1]);
    gaps.sort((x, y) => x - y);
    const step = gaps.length ? gaps[gaps.length >> 1] : 0;
    return k < 0 ? t[0] + k * step : t[n - 1] + (k - n + 1) * step;
}
/** The bar a time falls in (the last bar that opens at or before it); before the first or after the last bar, counted at the bar spacing. */
function barOfTime(t, ms) {
    const n = t.length;
    if (!n || !Number.isFinite(ms))
        return null;
    if (ms >= t[0] && ms <= t[n - 1]) {
        let lo = 0, hi = n - 1;
        while (lo < hi) {
            const m = (lo + hi + 1) >> 1;
            if (t[m] <= ms)
                lo = m;
            else
                hi = m - 1;
        }
        return lo;
    }
    const step = n > 1 ? (timeOfBar(t, n) ?? 0) - t[n - 1] : 0;
    if (!step)
        return ms < t[0] ? 0 : n - 1;
    return ms < t[0] ? -Math.ceil((t[0] - ms) / step) : n - 1 + Math.floor((ms - t[n - 1]) / step);
}
const two = (v) => String(v).padStart(2, "0");
/** Highest high / lowest low between two bar numbers (both included), from a table built once per bar list. */
const extremes = new WeakMap();
function barValue(c, b, list) {
    if (!isNum(b))
        return null;
    const k = Math.round(b);
    if (k < 0 || k > c.i || k >= list.length)
        return null;
    const v = list[k];
    return Number.isFinite(v) ? v : null;
}
function barClock(c, b, tz) {
    if (!isNum(b))
        return null;
    const t = timeOfBar(c.bars.time, b);
    return t === null ? null : zoneParts(c, t, tz ?? "UTC");
}
function between(c, a, hi) {
    if (!isNum(a[0]) || !isNum(a[1]))
        return null;
    const n = c.bars.high.length;
    const l = Math.max(0, Math.round(Math.min(a[0], a[1])));
    let r = Math.min(n - 1, Math.round(Math.max(a[0], a[1])));
    if (l > r)
        return null;
    let t = extremes.get(c.bars.high);
    if (!t) {
        // Sparse tables: level k holds the extreme of 2^k bars from each start.
        const H = [c.bars.high.slice()], L = [c.bars.low.slice()];
        for (let k = 1; 1 << k <= n; k++) {
            const ph = H[k - 1], pl = L[k - 1], h = [], lo = [], w = 1 << (k - 1);
            for (let j = 0; j + (1 << k) <= n; j++) {
                h.push(Math.max(ph[j], ph[j + w]));
                lo.push(Math.min(pl[j], pl[j + w]));
            }
            H.push(h);
            L.push(lo);
        }
        t = { hi: H, lo: L };
        extremes.set(c.bars.high, t);
    }
    const k = 31 - Math.clz32(r - l + 1);
    r = r - (1 << k) + 1;
    return hi ? Math.max(t.hi[k][l], t.hi[k][r]) : Math.min(t.lo[k][l], t.lo[k][r]);
}
/** The hover text of an object, cut to its limits; undefined for none or an empty text. */
function tipOf(v) {
    if (v === undefined || v === null)
        return undefined;
    let s = toText(v).replace(/\r\n?/g, "\n");
    if (!s.trim())
        return undefined;
    const lines = s.split("\n");
    if (lines.length > exports.MAX_TIP_LINES)
        s = [...lines.slice(0, exports.MAX_TIP_LINES - 1), "…"].join("\n");
    if (s.length > exports.MAX_TIP_CHARS)
        s = s.slice(0, exports.MAX_TIP_CHARS - 1).replace(/[\ud800-\udbff]$/, "") + "…"; // never half an emoji
    return s;
}
/** show_on_hover: the box or label (or a list of them) the object waits for; none = always shown. */
function ownersOf(c, v) {
    if (v === undefined || v === null)
        return undefined;
    const ids = (isList(v) ? v : [v]).filter((x) => x !== null);
    for (const id of ids) {
        const d = isNum(id) ? c.fx.get(id) : undefined;
        if (!isNum(id) || (d && d.type !== "box" && d.type !== "label"))
            c.fx.fail("hover_owner");
    }
    return ids.length ? ids.slice(-MAX_HOVER_OWNERS) : undefined;
}
/** The parts tooltip and show_on_hover add to an object; nothing when the script gives neither. */
function hoverParts(c, tip, on) {
    const t = tipOf(tip), o = ownersOf(c, on);
    return { ...(t ? { tip: t } : {}), ...(o ? { on: o } : {}) };
}
const effect = (min, max, f) => ({ min, max, effect: true, f });
const pure = (min, max, f) => ({ min, max, pure: true, f });
function where(c, v) {
    if (!WHERE.includes(v))
        c.fx.fail("bad_panel", { got: toText(v) });
    return v;
}
function panelSize(c, v) {
    if (v === undefined || v === null)
        return undefined;
    const sz = isNum(v) ? SIZES[Math.max(0, Math.min(3, Math.round(v)))] : SIZES.find((x) => x === v);
    if (!sz)
        c.fx.fail("bad_panel_size", { got: toText(v) });
    return sz;
}
function panelId(c, v) {
    if (!isNum(v) || v < 0 || v >= exports.MAX_PANELS)
        c.fx.fail("bad_panel_id", { got: toText(v) });
    return Math.trunc(v);
}
function rowCol(c, r0, c0) {
    if (!isNum(r0) || !isNum(c0))
        c.fx.fail("bad_cell", {});
    const row = Math.trunc(r0), col = Math.trunc(c0);
    if (row < 0 || col < 0 || row >= exports.MAX_CELLS.rows || col >= exports.MAX_CELLS.cols)
        c.fx.fail("bad_cell", {});
    return [row, col];
}
/** Cell look from (align, size, bold); none leaves that part as it was. Sizes also take 0..4. */
function cellStyle(c, al, sz, bold, mono) {
    const out = {};
    if (al !== undefined && al !== null) {
        if (!ALIGNS.includes(al))
            c.fx.fail("bad_cell_style", { got: toText(al) });
        out.align = al;
    }
    if (sz !== undefined && sz !== null) {
        const v = isNum(sz) ? CELL_SIZES[Math.max(0, Math.min(4, Math.round(sz)))] : CELL_SIZES.find((x) => x === sz);
        if (!v)
            c.fx.fail("bad_cell_style", { got: toText(sz) });
        out.size = v;
    }
    if (bold !== undefined && bold !== null)
        out.bold = bold === true || (isNum(bold) && bold !== 0);
    if (mono !== undefined && mono !== null)
        out.mono = mono === true || (isNum(mono) && mono !== 0);
    return out;
}
/** cell() and cell_in(): `k` is where row starts in the arguments (0 for cell, 1 for cell_in). */
function writeCell(c, p, a, k) {
    const [row, col] = rowCol(c, a[k], a[k + 1]);
    const s = a.length > k + 5 ? cellStyle(c, a[k + 5], a[k + 6], a[k + 7], a[k + 8]) : undefined;
    c.fx.cell(p, { row, col, text: toText(a[k + 2]), color: str(a[k + 3]), bg: str(a[k + 4]) }, s);
}
function point(c, a, k, what) {
    const b = a[k], p = a[k + 1];
    if (!isNum(b) || !isNum(p))
        c.fx.fail("bad_point", { what });
    return [Math.round(b), p];
}
/** Named zones fmt_time() and trading_day() accept (Via 0.6.2): fixed names, so a script gives the same text for everyone. */
const TIME_ZONES = ["UTC", "America/New_York", "America/Chicago", "Europe/London", "Europe/Berlin", "Africa/Cairo", "Asia/Riyadh",
    "Asia/Dubai", "Asia/Kolkata", "Asia/Singapore", "Asia/Hong_Kong", "Asia/Tokyo", "Australia/Sydney"];
const zoneFmt = new Map();
/** Wall-clock parts of a time in UTC, a number of hours from UTC, or one of TIME_ZONES. */
function zoneParts(c, t, tz) {
    let ms = t;
    if (isNum(tz))
        ms = t + Math.max(-14, Math.min(14, tz)) * 3_600_000;
    else if (tz !== "UTC") {
        if (typeof tz !== "string" || !TIME_ZONES.includes(tz))
            return c.fx.fail("bad_tz", { got: toText(tz), list: TIME_ZONES.slice(1).join(", ") });
        let f = zoneFmt.get(tz);
        if (!f) {
            f = new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" });
            zoneFmt.set(tz, f);
        }
        const o = {};
        for (const x of f.formatToParts(new Date(t)))
            if (x.type !== "literal")
                o[x.type] = Number(x.value);
        return { y: o.year, mo: o.month, d: o.day, h: o.hour % 24, mi: o.minute, s: o.second };
    }
    const d = new Date(ms);
    return { y: d.getUTCFullYear(), mo: d.getUTCMonth() + 1, d: d.getUTCDate(), h: d.getUTCHours(), mi: d.getUTCMinutes(), s: d.getUTCSeconds() };
}
const timeParts = (t, tz) => {
    const d = new Date(t + (isNum(tz) ? tz : 0) * 3_600_000);
    return d;
};
exports.OBJECT_FUNCS = {
    // ---------- lists ----------
    list: { min: 0, max: MAX_LIST_ARGS, f: (a) => [...a] },
    push: effect(2, 2, (a, c) => { const xs = listArg(c, a[0], "push"); grow(c, xs); xs.push(a[1]); return xs.length; }),
    push_front: effect(2, 2, (a, c) => { const xs = listArg(c, a[0], "push_front"); grow(c, xs); xs.unshift(a[1]); return xs.length; }),
    pop: effect(1, 1, (a, c) => listArg(c, a[0], "pop").pop() ?? null),
    pop_front: effect(1, 1, (a, c) => listArg(c, a[0], "pop_front").shift() ?? null),
    remove: effect(2, 2, (a, c) => { const xs = listArg(c, a[0], "remove"); const k = index(xs, a[1]); return k === null ? null : xs.splice(k, 1)[0]; }),
    put: effect(3, 3, (a, c) => { const xs = listArg(c, a[0], "put"); const k = index(xs, a[1]); if (k !== null)
        xs[k] = a[2]; return a[2]; }),
    clear: effect(1, 1, (a, c) => { listArg(c, a[0], "clear").length = 0; return 0; }),
    get: { min: 2, max: 2, f: (a, c) => { const xs = listArg(c, a[0], "get"); const k = index(xs, a[1]); return k === null ? null : xs[k]; } },
    len: { min: 1, max: 1, f: (a, c) => listArg(c, a[0], "len").length },
    list_max: { min: 1, max: 1, f: (a, c) => { const v = listArg(c, a[0], "list_max").filter(isNum); return v.length ? Math.max(...v) : null; } },
    list_min: { min: 1, max: 1, f: (a, c) => { const v = listArg(c, a[0], "list_min").filter(isNum); return v.length ? Math.min(...v) : null; } },
    list_sum: { min: 1, max: 1, f: (a, c) => listArg(c, a[0], "list_sum").filter(isNum).reduce((x, y) => x + y, 0) },
    // ---------- maps (Via 0.7): values by text or number keys; a record is a map with text keys ----------
    // map(key1, value1, key2, value2, ...) makes one; map_get(m, key, default?) reads (default, or none, when missing).
    map: {
        min: 0, max: MAX_LIST_ARGS,
        f: (a, c) => {
            if (a.length % 2)
                c.fx.fail("map_pairs", { got: a.length });
            const m = new builtins_1.ViaMap();
            for (let k = 0; k < a.length; k += 2)
                m.set(mapKey(c, a[k]), a[k + 1]);
            return m;
        },
    },
    map_put: effect(3, 3, (a, c) => { const m = mapArg(c, a[0], "map_put"), k = mapKey(c, a[1]); if (!m.has(k) && m.size >= exports.MAX_LIST)
        c.fx.fail("list_limit", { max: exports.MAX_LIST }); m.set(k, a[2]); return a[2]; }),
    map_get: { min: 2, max: 3, f: (a, c) => { const m = mapArg(c, a[0], "map_get"), k = mapKey(c, a[1]); return m.has(k) ? m.get(k) : a[2] ?? null; } },
    map_has: { min: 2, max: 2, f: (a, c) => mapArg(c, a[0], "map_has").has(mapKey(c, a[1])) },
    map_del: effect(2, 2, (a, c) => { const m = mapArg(c, a[0], "map_del"), k = mapKey(c, a[1]); const v = m.get(k) ?? null; m.delete(k); return v; }),
    map_keys: { min: 1, max: 1, f: (a, c) => [...mapArg(c, a[0], "map_keys").keys()] },
    map_values: { min: 1, max: 1, f: (a, c) => [...mapArg(c, a[0], "map_values").values()] },
    map_size: { min: 1, max: 1, f: (a, c) => mapArg(c, a[0], "map_size").size },
    map_clear: effect(1, 1, (a, c) => { mapArg(c, a[0], "map_clear").clear(); return 0; }),
    // copy(list or map) (Via 0.7): a new list or map with the same values (one level deep), to change without touching the first.
    copy: { min: 1, max: 1, f: (a, c) => (isList(a[0]) ? [...a[0]] : a[0] instanceof builtins_1.ViaMap ? new builtins_1.ViaMap(a[0]) : c.fx.fail("type_list", { fn: "copy" })) },
    // ---------- chart objects ----------
    // new_line(bar1, price1, bar2, price2, color?, width?, style?, extend?, show_on_hover?)
    // Via 0.9: the optional values of new_line, new_box and new_label can be given by name (./named.ts), tooltip and
    // show_on_hover above all.
    new_line: effect(4, 9, (a, c) => {
        const [x1, y1] = point(c, a, 0, "new_line"), [x2, y2] = point(c, a, 2, "new_line");
        const w = isNum(a[5]) ? Math.max(1, Math.min(4, Math.round(a[5]))) : 1;
        const style = STYLES.includes(a[6]) ? a[6] : "solid";
        const extend = EXTENDS.includes(a[7]) ? a[7] : "none";
        return c.fx.add({ type: "line", x1, y1, x2, y2, color: str(a[4]) ?? "#7480ff", width: w, style, extend, ...hoverParts(c, undefined, a[8]) });
    }),
    // new_box(bar1, top, bar2, bottom, color?, fill?, text?)
    // border_width (1..4) and border_style ("solid", "dashed", "dotted") (Via 0.6.2). Via 0.7: border_width 0 = no border, then
    // text_align ("left", "center", "right"), text_valign ("top", "middle", "bottom"), text_color and text_size, so a box
    // writes its own name in its middle without a second object.
    // text_size "auto" and max_size (Via 0.10).
    new_box: effect(4, 16, (a, c) => {
        const [x1, y1] = point(c, a, 0, "new_box"), [x2, y2] = point(c, a, 2, "new_box");
        const color = str(a[4]) ?? "#7480ff";
        const width = a[7] === undefined || a[7] === null ? 1 : isNum(a[7]) && a[7] <= 0 ? 0 : lineWidth(a[7]);
        const align = ["left", "center", "right"].find((w) => w === a[9]);
        const valign = ["top", "middle", "bottom"].find((w) => w === a[10]);
        const size = drawnSize(a[12]);
        return c.fx.add({ type: "box", x1, y1, x2, y2, color, fill: str(a[5]) ?? color + "33", width, style: lineStyle(a[8] ?? "solid"), extend: "none", text: str(a[6]),
            ...(align && align !== "left" ? { align } : {}), ...(valign && valign !== "top" ? { valign } : {}), ...(str(a[11]) ? { textColor: str(a[11]) } : {}),
            ...(size && size !== "normal" ? { size } : {}), ...maxPart(a[15]), ...hoverParts(c, a[13], a[14]) });
    }),
    // layer(id, n) (Via 0.7): draws the object above those with a lower layer (-5..5; 0 without it), e.g. key lines over zones.
    layer: effect(2, 2, (a, c) => { const d = c.fx.get(a[0]); if (!d || !isNum(a[1]))
        return null; const z = Math.max(-5, Math.min(5, Math.round(a[1]))); if (z)
        d.z = z;
    else
        delete d.z; return d.id; }),
    // heat(bar, price_low, price_high, value, max, color?) (Via 0.6): one cell of a heatmap, one bar wide from price_low to
    // price_high, its colour stronger the closer value is to max. No border; drawn behind candles and other objects.
    heat: effect(5, 7, (a, c) => {
        const [x1, y1] = point(c, a, 0, "heat");
        const y2 = a[2];
        if (!isNum(y2))
            return c.fx.fail("bad_point", { what: "heat" });
        const v = isNum(a[3]) ? a[3] : 0, max = isNum(a[4]) && a[4] > 0 ? a[4] : 1;
        const k = Math.max(0, Math.min(1, v / max));
        if (k <= 0)
            return null;
        // opacity (Via 0.6.2): the strongest cell's opacity, 0..1; without it 0.08 + 0.77 x share as before.
        const op = isNum(a[6]) ? Math.max(0, Math.min(1, a[6])) * k : 0.08 + 0.77 * k;
        return c.fx.add({ type: "heat", x1, y1, x2: x1, y2, color: withAlpha(str(a[5]) ?? "#ffb547", op), width: 0, style: "solid", extend: "none" });
    }),
    // hbar(price_low, price_high, size, color?, side?, text?) (Via 0.6): one bar of a horizontal histogram on price levels
    // (volume profile, liquidity, open interest...), size 0..1 of the histogram's width (a quarter of the chart), drawn
    // from the chart's right edge ("right", default) or left edge ("left").
    hbar: effect(3, 6, (a, c) => {
        if (!isNum(a[0]) || !isNum(a[1]))
            return c.fx.fail("bad_point", { what: "hbar" });
        const len = isNum(a[2]) ? Math.max(0, Math.min(1, a[2])) : 0;
        const where = a[4] === "left" ? "left" : "right";
        return c.fx.add({ type: "hbar", x1: c.i, y1: a[0], x2: c.i, y2: a[1], color: str(a[3]) ?? "#7480ff", width: 0, style: "solid", extend: "none",
            len, where, text: a[5] === undefined || a[5] === null ? undefined : toText(a[5]) });
    }),
    // hbar_at(bar, price_low, price_high, bars, color?, text?, start_offset?) (Via 0.6.1): a histogram bar that starts at any
    // bar and is `bars` bars long (fractions allowed), e.g. a volume profile for each session. start_offset (Via 0.6.3), in
    // bars from the bar's centre (-0.5 = its left edge, the start without it), e.g. a footprint row split sell-left / buy-right.
    hbar_at: effect(4, 7, (a, c) => {
        const [x1, y1] = point(c, a, 0, "hbar_at");
        if (!isNum(a[2]))
            return c.fx.fail("bad_point", { what: "hbar_at" });
        const len = isNum(a[3]) ? Math.max(0, Math.min(5000, a[3])) : 0;
        const off = isNum(a[6]) ? Math.max(-5000, Math.min(5000, a[6])) : undefined;
        return c.fx.add({ type: "hbar", x1, y1, x2: x1, y2: a[2], color: str(a[4]) ?? "#7480ff", width: 0, style: "solid", extend: "none",
            len, at: true, text: a[5] === undefined || a[5] === null ? undefined : toText(a[5]).slice(0, 40), ...(off !== undefined ? { off } : {}) });
    }),
    // marker(bar, price, shape?, size?, color?, tip?) (Via 0.6.1): a small marker ("circle", "up", "down", "diamond",
    // "square"; size 3..14 pixels) whose tip text shows in the script's legend when the cursor is on its bar.
    marker: effect(2, 7, (a, c) => {
        const [x1, y1] = point(c, a, 0, "marker");
        const shape = ["circle", "up", "down", "diamond", "square"].find((w) => w === a[2]) ?? "circle";
        const size = isNum(a[3]) ? Math.max(3, Math.min(MAX_MARKER_PX, Math.round(a[3]))) : 6;
        const tip = a[5] === undefined || a[5] === null ? undefined : toText(a[5]).slice(0, 80);
        return c.fx.add({ type: "mark", x1, y1, x2: x1, y2: y1, color: str(a[4]) ?? "#ffb547", width: size, style: "solid", extend: "none", shape, text: tip,
            ...(a[6] === true && tip ? { show: true } : {}) });
    }),
    // hbar_px(price_low, price_high, right_px, width_px, color?, text?) (Via 0.6.2): a histogram bar placed in pixels from the
    // chart's right edge (right_px 0..2000, width_px 0..1000), so a profile keeps its place at any zoom.
    hbar_px: effect(4, 6, (a, c) => {
        if (!isNum(a[0]) || !isNum(a[1]))
            return c.fx.fail("bad_point", { what: "hbar_px" });
        const pxr = isNum(a[2]) ? Math.max(0, Math.min(2000, a[2])) : 0, w = isNum(a[3]) ? Math.max(0, Math.min(1000, a[3])) : 0;
        return c.fx.add({ type: "hbar", x1: c.i, y1: a[0], x2: c.i, y2: a[1], color: str(a[4]) ?? "#7480ff", width: 0, style: "solid", extend: "none",
            len: w, pxr, text: a[5] === undefined || a[5] === null ? undefined : toText(a[5]).slice(0, 40) });
    }),
    // text_px(right_px, price, text, color?, size?, mono?) (Via 0.6.2; mono 0.6.3): a text whose right end sits right_px pixels
    // from the chart's right edge, at a price.
    text_px: effect(3, 6, (a, c) => {
        if (!isNum(a[1]))
            return c.fx.fail("bad_point", { what: "text_px" });
        const pxr = isNum(a[0]) ? Math.max(0, Math.min(2000, a[0])) : 0;
        const size = textSize(a[4]);
        return c.fx.add({ type: "label", x1: c.i, y1: a[1], x2: c.i, y2: a[1], color: "#00000000", width: 1, style: "solid", extend: "none",
            text: toText(a[2]).slice(0, 80), where: "left", textColor: str(a[3]) ?? "#f3efe7", pxr, ...(size && size !== "normal" ? { size } : {}), ...(a[5] === true ? { mono: true } : {}) });
    }),
    // new_label(bar, price, text, color?, where?, text_color?, size?). A see-through color (none, or alpha 00) shows the text alone.
    // size (Via 0.5): "tiny", "small", "normal", "large", "huge" or 0..4. mono (Via 0.6.3, 8th): fixed-width font.
    // size "auto" and max_size (Via 0.10).
    new_label: effect(3, 11, (a, c) => {
        const [x1, y1] = point(c, a, 0, "new_label");
        const where = ["above", "below", "center", "right", "left"].find((w) => w === a[4]) ?? "center";
        const size = drawnSize(a[6]);
        return c.fx.add({ type: "label", x1, y1, x2: x1, y2: y1, color: a[3] === null ? "#00000000" : str(a[3]) ?? "#7480ff", width: 1, style: "solid",
            extend: "none", text: toText(a[2]), where, textColor: str(a[5]), ...(size && size !== "normal" ? { size } : {}), ...(a[7] === true ? { mono: true } : {}), ...maxPart(a[10]), ...hoverParts(c, a[8], a[9]) });
    }),
    // vline(bar, text?, color?, style?, width?): a vertical line with its text at the top; bars past the last one are fine
    vline: effect(1, 5, (a, c) => {
        const v = a[0];
        if (!isNum(v))
            return c.fx.fail("bad_point", { what: "vline" });
        const x = Math.round(v);
        return c.fx.add({ type: "vline", x1: x, y1: 0, x2: x, y2: 0, color: str(a[2]) ?? "#7480ff", width: lineWidth(a[4]), style: lineStyle(a[3]), extend: "both",
            text: a[1] === undefined || a[1] === null ? undefined : toText(a[1]) });
    }),
    // hline(price, text?, color?, style?, width?, from_bar?): a horizontal level with its text on the right; from_bar starts it there
    hline: effect(1, 6, (a, c) => {
        const v = a[0];
        if (!isNum(v))
            return c.fx.fail("bad_point", { what: "hline" });
        const from = isNum(a[5]) ? Math.round(a[5]) : null;
        return c.fx.add({ type: "hline", x1: from ?? 0, y1: v, x2: from ?? 0, y2: v, color: str(a[2]) ?? "#7480ff", width: lineWidth(a[4]), style: lineStyle(a[3]),
            extend: from === null ? "both" : "right", text: a[1] === undefined || a[1] === null ? undefined : toText(a[1]) });
    }),
    // new_circle(bar1, price1, bar2, price2, color?, fill?): centre (bar1, price1), through (bar2, price2)
    new_circle: effect(4, 6, (a, c) => {
        const [x1, y1] = point(c, a, 0, "new_circle"), [x2, y2] = point(c, a, 2, "new_circle");
        const color = str(a[4]) ?? "#7480ff";
        return c.fx.add({ type: "circle", x1, y1, x2, y2, color, fill: str(a[5]), width: 1, style: "solid", extend: "none" });
    }),
    // move(id, bar1, price1, bar2?, price2?)
    move: effect(3, 5, (a, c) => {
        const d = c.fx.get(a[0]);
        if (!d)
            return null;
        const [x1, y1] = point(c, a, 1, "move");
        d.x1 = x1;
        d.y1 = y1;
        if (a.length >= 5) {
            const [x2, y2] = point(c, a, 3, "move");
            d.x2 = x2;
            d.y2 = y2;
        }
        else if (d.type === "label") {
            d.x2 = x1;
            d.y2 = y1;
        }
        return d.id;
    }),
    // stretch(id, bar2): moves only the right end, e.g. to keep a box running to the current bar
    stretch: effect(2, 2, (a, c) => { const d = c.fx.get(a[0]); if (!d || !isNum(a[1]))
        return null; d.x2 = Math.round(a[1]); return d.id; }),
    retext: effect(2, 2, (a, c) => { const d = c.fx.get(a[0]); if (!d)
        return null; d.text = toText(a[1]); return d.id; }),
    // retip(id, text) (Via 0.9): changes the hover text of a box or a label; none removes it.
    retip: effect(2, 2, (a, c) => {
        const d = c.fx.get(a[0]);
        if (!d || (d.type !== "box" && d.type !== "label"))
            return null;
        const t = tipOf(a[1]);
        if (t)
            d.tip = t;
        else
            delete d.tip;
        return d.id;
    }),
    recolor: effect(2, 3, (a, c) => {
        const d = c.fx.get(a[0]);
        if (!d)
            return null;
        if (typeof a[1] === "string")
            d.color = a[1];
        if (typeof a[2] === "string")
            d.fill = a[2];
        return d.id;
    }),
    // restyle(id, width?, style?, extend?, text_size?) (Via 0.5): changes a line's width, style or extend, or a label's text size;
    // none leaves that part as it was.
    restyle: effect(2, 5, (a, c) => {
        const d = c.fx.get(a[0]);
        if (!d)
            return null;
        if (isNum(a[1]))
            d.width = lineWidth(a[1]);
        if (STYLES.includes(a[2]))
            d.style = a[2];
        if (EXTENDS.includes(a[3]))
            d.extend = a[3];
        const size = drawnSize(a[4]);
        if (size) {
            if (size === "normal")
                delete d.size;
            else
                d.size = size;
        }
        return d.id;
    }),
    // erase(id) erases one object; erase(list) (Via 0.5) erases every object whose id is in the list and empties the list.
    erase: effect(1, 1, (a, c) => {
        if (isList(a[0])) {
            for (const id of a[0])
                c.fx.erase(id);
            a[0].length = 0;
            return null;
        }
        c.fx.erase(a[0]);
        return null;
    }),
    // erase_all(type?) (Via 0.5): erases every object the script made so far, or only "line", "box", "label", "vline", "hline" or "circle".
    erase_all: effect(0, 1, (a, c) => {
        const t = a[0];
        if (t === undefined || t === null) {
            c.fx.eraseAll();
            return null;
        }
        if (!DRAWING_TYPES.includes(t))
            c.fx.fail("bad_drawing_type", { got: toText(t) });
        c.fx.eraseAll(t);
        return null;
    }),
    exists: { min: 1, max: 1, f: (a, c) => !!c.fx.get(a[0]) },
    y1_of: { min: 1, max: 1, f: (a, c) => c.fx.get(a[0])?.y1 ?? null },
    y2_of: { min: 1, max: 1, f: (a, c) => c.fx.get(a[0])?.y2 ?? null },
    x1_of: { min: 1, max: 1, f: (a, c) => c.fx.get(a[0])?.x1 ?? null },
    x2_of: { min: 1, max: 1, f: (a, c) => c.fx.get(a[0])?.x2 ?? null },
    // ---------- dashboard panels ----------
    // cell(row, col, text, color?, background?, align?, size?, bold?, mono?): the first panel (mono, Via 0.6.3: fixed-width font)
    cell: effect(3, 9, (a, c) => { writeCell(c, 0, a, 0); return null; }),
    // panel(where, size?): size is "small", "medium", "large" or "xlarge", or 0..3 (handy with an options input)
    panel: effect(1, 2, (a, c) => { c.fx.panel(where(c, a[0]), panelSize(c, a[1])); return null; }),
    // new_panel(where, size?) -> panel id: one more panel (Via 0.3). Each call site makes one panel and returns it on every bar.
    new_panel: effect(1, 2, (a, c) => {
        const st = c.st;
        st.id = c.fx.newPanel(where(c, a[0]), panelSize(c, a[1]), st.id);
        return st.id;
    }),
    // cell_in(panel, row, col, text, color?, background?, align?, size?, bold?, mono?)
    cell_in: effect(4, 10, (a, c) => { writeCell(c, panelId(c, a[0]), a, 1); return null; }),
    // cell_style(panel, row, col, align?, size?, bold?, mono?): left/center/right, tiny/small/normal/large/huge, yes/no, yes/no
    cell_style: effect(3, 7, (a, c) => {
        const [row, col] = rowCol(c, a[1], a[2]);
        c.fx.style(panelId(c, a[0]), row, col, cellStyle(c, a[3], a[4], a[5], a[6]));
        return null;
    }),
    // merge_cells(panel, row1, col1, row2, col2): one cell from (row1, col1) to (row2, col2); the top-left cell's text shows
    merge_cells: effect(5, 5, (a, c) => {
        const [r1, c1] = rowCol(c, a[1], a[2]), [r2, c2] = rowCol(c, a[3], a[4]);
        c.fx.merge(panelId(c, a[0]), Math.min(r1, r2), Math.min(c1, c2), Math.abs(r2 - r1) + 1, Math.abs(c2 - c1) + 1);
        return null;
    }),
    // panel_frame(panel, frame_color?, frame_width?, border_color?, border_width?): width 0 hides a line
    panel_frame: effect(1, 5, (a, c) => {
        const line = (col, w, max) => (col === undefined || col === null) && !isNum(w) ? undefined : { color: str(col), width: isNum(w) ? Math.max(0, Math.min(max, Math.round(w))) : 1 };
        c.fx.frame(panelId(c, a[0]), line(a[1], a[2], 6), line(a[3], a[4], 4));
        return null;
    }),
    // panel_clear(panel): empties the panel (its place, size and frame stay), e.g. before writing a shorter trade log
    panel_clear: effect(1, 1, (a, c) => { c.fx.clearPanel(panelId(c, a[0])); return null; }),
    // ---------- bars by number (drawing tools) ----------
    // bar_time(bar): the bar's time in ms, also for bars past the last one
    bar_time: { min: 1, max: 1, f: (a, c) => (isNum(a[0]) ? timeOfBar(c.bars.time, a[0]) : null) },
    // time_bar(time): the bar number at a time in ms (the bar it falls in), counted on past the last bar
    time_bar: { min: 1, max: 1, f: (a, c) => (isNum(a[0]) ? barOfTime(c.bars.time, a[0]) : null) },
    // bar_date(bar, tz?): the bar's date as text, "2026-11-30" on daily and higher, "2026-11-30 14:00" below that
    bar_date: {
        min: 1, max: 2,
        f: (a, c) => {
            if (!isNum(a[0]))
                return null;
            const t = timeOfBar(c.bars.time, a[0]);
            if (t === null)
                return null;
            const d = timeParts(t, a[1]);
            const tt = c.bars.time, daily = tt.length > 1 && tt[tt.length - 1] - tt[tt.length - 2] >= 864e5;
            const day = `${d.getUTCFullYear()}-${two(d.getUTCMonth() + 1)}-${two(d.getUTCDate())}`;
            return daily ? day : `${day} ${two(d.getUTCHours())}:${two(d.getUTCMinutes())}`;
        },
    },
    // bar_open(bar) ... bar_volume(bar) (Via 0.7): a value of any bar by its number, read straight from the candles, so a
    // drawing tool needs no lists of past values. None for a bar not loaded, and for a bar after the one running (no peeking
    // ahead: in a drawing tool that is every loaded bar, since a tool draws on the newest bar).
    bar_open: { min: 1, max: 1, f: (a, c) => barValue(c, a[0], c.bars.open) },
    bar_high: { min: 1, max: 1, f: (a, c) => barValue(c, a[0], c.bars.high) },
    bar_low: { min: 1, max: 1, f: (a, c) => barValue(c, a[0], c.bars.low) },
    bar_close: { min: 1, max: 1, f: (a, c) => barValue(c, a[0], c.bars.close) },
    bar_volume: { min: 1, max: 1, f: (a, c) => barValue(c, a[0], c.bars.volume) },
    // bar_hour(bar, tz?), bar_minute(bar, tz?), bar_weekday(bar, tz?) (Via 0.7): the clock of any bar's open, also past the
    // last bar; tz is hours from UTC or a zone name such as "America/New_York" (summer time followed).
    bar_hour: { min: 1, max: 2, f: (a, c) => { const t = barClock(c, a[0], a[1]); return t && t.h; } },
    bar_minute: { min: 1, max: 2, f: (a, c) => { const t = barClock(c, a[0], a[1]); return t && t.mi; } },
    bar_weekday: { min: 1, max: 2, f: (a, c) => { const t = barClock(c, a[0], a[1]); if (!t)
            return null; const d = new Date(Date.UTC(t.y, t.mo - 1, t.d)).getUTCDay(); return d === 0 ? 7 : d; } },
    // high_between(bar1, bar2) / low_between(bar1, bar2): the highest high and lowest low from bar1 to bar2
    high_between: { min: 2, max: 2, f: (a, c) => between(c, a, true) },
    low_between: { min: 2, max: 2, f: (a, c) => between(c, a, false) },
    // ---------- text ----------
    to_text: pure(1, 2, (a) => toText(a[0], isNum(a[1]) ? a[1] : undefined)),
    // ---------- time of day (tz = hours from UTC, e.g. 2 for Cairo winter) ----------
    hour: { min: 0, max: 1, f: (a, c) => timeParts(c.bars.time[c.i], a[0]).getUTCHours() },
    minute: { min: 0, max: 1, f: (a, c) => timeParts(c.bars.time[c.i], a[0]).getUTCMinutes() },
    weekday: { min: 0, max: 1, f: (a, c) => { const d = timeParts(c.bars.time[c.i], a[0]).getUTCDay(); return d === 0 ? 7 : d; } },
    monthday: { min: 0, max: 1, f: (a, c) => timeParts(c.bars.time[c.i], a[0]).getUTCDate() },
    month: { min: 0, max: 1, f: (a, c) => timeParts(c.bars.time[c.i], a[0]).getUTCMonth() + 1 },
    year: { min: 0, max: 1, f: (a, c) => timeParts(c.bars.time[c.i], a[0]).getUTCFullYear() },
    // in_session(start_hhmm, end_hhmm, tz?): yes when the bar opens inside the window; windows may cross midnight
    in_session: {
        min: 2, max: 3,
        f: (a, c) => {
            if (!isNum(a[0]) || !isNum(a[1]))
                return false;
            const d = timeParts(c.bars.time[c.i], a[2]);
            const now = d.getUTCHours() * 60 + d.getUTCMinutes();
            const s = Math.floor(a[0] / 100) * 60 + (a[0] % 100), e = Math.floor(a[1] / 100) * 60 + (a[1] % 100);
            return s <= e ? now >= s && now < e : now >= s || now < e;
        },
    },
    // symbol(): the chart's symbol as text, upper case ("XAUUSD"); "" when unknown (e.g. a run without a chart)
    symbol: { min: 0, max: 0, f: (_a, c) => c.sym },
    // symbol_has(text): yes when the symbol contains the text, any case: symbol_has("XAU") or symbol_has("GOLD")
    symbol_has: { min: 1, max: 1, f: (a, c) => typeof a[0] === "string" && a[0] !== "" && c.sym.includes(a[0].toUpperCase()) },
    // bar_minutes(): the chart's timeframe in minutes, read from the spacing of the loaded bars
    bar_minutes: {
        min: 0, max: 0,
        f: (_a, c) => {
            const t = c.bars.time;
            if (t.length < 2)
                return null;
            const gaps = [];
            for (let j = 1; j < Math.min(t.length, 50); j++)
                gaps.push(t[j] - t[j - 1]);
            gaps.sort((x, y) => x - y);
            return gaps[gaps.length >> 1] / 60_000;
        },
    },
    // ---------- higher timeframe ----------
    // htf(field, minutes, back = 0): open/high/low/close of a higher-timeframe bar built from the chart's bars.
    // back = 0 is the bar still forming (only data up to this bar, never the future); 1 is the last finished one.
    htf: {
        min: 2, max: 3,
        f: (a, c) => {
            const field = a[0], mins = a[1];
            if (field !== "open" && field !== "high" && field !== "low" && field !== "close")
                return c.fx.fail("bad_field", { got: toText(field) });
            if (!isNum(mins) || mins < 1)
                return c.fx.fail("bad_length", { name: "htf", got: toText(mins) });
            const back = isNum(a[2]) ? Math.max(0, Math.trunc(a[2])) : 0;
            const ms = Math.round(mins) * 60_000;
            const shift = ms % (7 * 864e5) === 0 ? 4 * 864e5 : 0; // weeks start on Monday
            const st = c.st;
            const bk = (st.bk ??= []);
            const b = c.bars;
            for (let j = (st.upto ?? -1) + 1; j <= c.i; j++) {
                const k = Math.floor((b.time[j] - shift) / ms);
                const last = bk[bk.length - 1];
                if (!last || last.k !== k) {
                    bk.push({ k, open: b.open[j], high: b.high[j], low: b.low[j], close: b.close[j] });
                    if (bk.length > 1000)
                        bk.shift();
                }
                else {
                    last.high = Math.max(last.high, b.high[j]);
                    last.low = Math.min(last.low, b.low[j]);
                    last.close = b.close[j];
                }
            }
            st.upto = c.i;
            return bk[bk.length - 1 - back]?.[field] ?? null;
        },
    },
    // htf_eval(minutes, fn, back = 1) (Via 0.7): runs one of the script's own functions (no arguments) on higher-timeframe
    // bars built from the chart's bars, each bar in turn as if the chart were on that timeframe, so its averages, prev(),
    // pivots and so on work on the higher timeframe. Gives the value for the last FINISHED higher-timeframe bar (back = 1),
    // or the one before (back = 2) ...: never the bar still forming, so history does not repaint. The runtime runs it.
    htf_eval: { min: 2, max: 3, f: (_a, c) => c.fx.fail("htf_fn") },
    // option_text(input) (Via 0.7): the text of the choice an `options` input has, e.g. "BOS", where the input itself is its
    // number (0, 1, ...). The runtime answers it.
    option_text: { min: 1, max: 1, f: (_a, c) => c.fx.fail("option_text") },
    // htf_count(minutes) (Via 0.7): how many finished higher-timeframe bars the chart's bars make up to this bar, to tell
    // whether a higher timeframe has enough history yet.
    htf_count: {
        min: 1, max: 1,
        f: (a, c) => {
            const mins = a[0];
            if (!isNum(mins) || mins < 1)
                return c.fx.fail("bad_length", { name: "htf_count", got: toText(mins) });
            const ms = Math.round(mins) * 60_000, shift = ms % (7 * 864e5) === 0 ? 4 * 864e5 : 0;
            const st = c.st;
            const b = c.bars;
            for (let j = (st.upto ?? -1) + 1; j <= c.i; j++) {
                const k = Math.floor((b.time[j] - shift) / ms);
                if (st.k === undefined)
                    st.count = 0;
                else if (k !== st.k)
                    st.count = (st.count ?? 0) + 1;
                st.k = k;
            }
            st.upto = c.i;
            return st.count ?? 0;
        },
    },
    // ---------- a timeframe's own candles (Via 0.10) ----------
    // htf_bars(field, minutes, count = 1000, closed = false): one value of each of that timeframe's newest candles, from its
    // own history, oldest first; the last one is the candle still forming, unless `closed`. The minutes are a number or a
    // number input, so the host can fetch the candles before the run.
    htf_bars: { min: 2, max: 4, f: (a, c) => c.htfBars(a[0], a[1], a[2] ?? null, a[3] ?? false) },
    // htf_run(minutes, fn, back = 1): htf_eval over that timeframe's own history. The runtime runs it.
    htf_run: { min: 2, max: 3, f: (_a, c) => c.fx.fail("htf_fn") },
    // ---------- an expert's trades by tag (Via 0.12) ----------
    // position("a"), entry_price("a"), bars_in_trade("a"), profit("a"): the names without brackets, for the trade with
    // that tag. open_trades(): how many trades are open now.
    ...Object.fromEntries(book_1.TRADE_FNS.map((name) => [name, { min: 1, max: 1, f: (a, c) => c.trade(name, a[0]) }])),
    // waiting_buy(tag), waiting_sell(tag) (Via 0.13): the price of the order that waits, none when there is none.
    ...Object.fromEntries(waiting_1.WAITING_FNS.map((name) => [name, { min: 0, max: 1, f: (a, c) => c.trade(name, a.length ? a[0] : null) }])),
    open_trades: { min: 0, max: 0, f: (_a, c) => c.trade(null, null) },
    // ---------- other symbols (Via 0.4) ----------
    // other(symbol, field, back = 0): open/high/low/close/volume/time of another symbol's candle on the chart's timeframe,
    // the newest one that opened at or before this bar; back = 1 is that symbol's candle before it. The symbol is written
    // in quotes or comes from a symbol input, so the chart can fetch its candles before the run.
    other: { min: 2, max: 3, f: (a, c) => c.other(a[0], a[1], a[2] ?? 0) },
    // ---------- the company behind the symbol (Via 0.14, screeners) ----------
    // company(field): shares, float, float_percent, market_cap (numbers), country ("US"), sector, industry (texts), as known today.
    company: { min: 1, max: 1, f: (a, c) => c.company(a[0]) },
    // filings(kind, days = 7): how many official filings in the last days; filing_days(kind = "any"): days since the newest one;
    // filing_form(kind = "any"): its form, "8-K". All none when the company's filings are not known.
    filings: { min: 1, max: 2, f: (a, c) => c.filings("count", a[0], a[1] ?? 7) },
    filing_days: { min: 0, max: 1, f: (a, c) => c.filings("days", a[0] ?? "any") },
    filing_form: { min: 0, max: 1, f: (a, c) => c.filings("form", a[0] ?? "any") },
    // ---------- smaller candles (Via 0.8) ----------
    // ltf(field, minutes, back = 0): one value of each smaller candle inside this chart candle, oldest first. An empty list
    // when those candles do not go back that far. The minutes are a number or a number input, so the host can fetch them first.
    ltf: { min: 2, max: 3, f: (a, c) => c.ltf(a[0], a[1], a[2] ?? 0) },
    // ---------- the developer's own data (Via 0.6) ----------
    // feed(name, field, back = 0): a value the script's developer pushed to Chartavia for the chart's symbol, the newest
    // one stamped before the next bar opened; back = 1 is the bar before. The name is written in quotes.
    feed: { min: 2, max: 3, f: (a, c) => c.feed(a[0], a[1], a[2] ?? 0) },
    // feed_levels(name, back = 0): a levels feed's price levels at this bar, a list of [price, value] pairs (heatmaps,
    // liquidity, options walls by strike). An empty list when there is no data.
    feed_levels: { min: 1, max: 2, f: (a, c) => c.feedLevels(a[0], a[1] ?? 0) },
    // feed_events(name, back = 0) (Via 0.6.1): an events feed's events inside this bar, each [time, price, size, side,
    // extra1, ...] (side 1 buy, -1 sell, 0 unknown). At most 500; an empty list when there are none.
    feed_events: { min: 1, max: 3, f: (a, c) => c.feedEvents(a[0], a[1] ?? 0, a[2] ?? "oldest") },
    // events_dropped(name, back = 0) (Via 0.6.2): how many events of the bar feed_events() leaves out (more than 2,000).
    events_dropped: { min: 1, max: 2, f: (a, c) => c.eventsDropped(a[0], a[1] ?? 0) },
    // feed_events_sum(name, back = 0, min_size = 0) (Via 0.6.3): [buy_size, sell_size, buy_count, sell_count, events] over ALL
    // of the bar's events (side 1 buy, -1 sell); events smaller than min_size are left out.
    feed_events_sum: { min: 1, max: 3, f: (a, c) => c.feedEventsSum(a[0], a[1] ?? 0, a[2] ?? 0) },
    // feed_events_hist(name, back, bucket) (Via 0.6.3): ALL of the bar's events summed per price bucket, [[price, buy, sell], ...].
    feed_events_hist: { min: 3, max: 3, f: (a, c) => c.feedEventsHist(a[0], a[1] ?? 0, a[2]) },
    // ops_used() / ops_left() (Via 0.6.2): operations used so far in this run, and left before the limit, so a script can
    // draw less detail instead of stopping.
    ops_used: { min: 0, max: 0, f: (_a, c) => c.opsUsed() },
    ops_left: { min: 0, max: 0, f: (_a, c) => c.opsLeft() },
    // fmt_time(ms, pattern = "yyyy-MM-dd HH:mm", tz = "UTC") (Via 0.6.2): a time as text in UTC, a fixed hour offset or a
    // named zone (DST-aware). Tokens: yyyy MM dd HH mm ss.
    fmt_time: { min: 1, max: 3, pure: true, f: (a, c) => {
            if (!isNum(a[0]))
                return null;
            const p = zoneParts(c, a[0], a[2] ?? "UTC");
            const pat = typeof a[1] === "string" && a[1] ? a[1].slice(0, 40) : "yyyy-MM-dd HH:mm";
            return pat.replace(/yyyy|MM|dd|HH|mm|ss/g, (k) => (k === "yyyy" ? String(p.y) : two({ MM: p.mo, dd: p.d, HH: p.h, mm: p.mi, ss: p.s }[k])));
        } },
    // trading_day(ms, start_hour = 17, tz = "America/New_York") (Via 0.6.2): the trading day a time belongs to, as yyyymmdd. A
    // session that opens at start_hour 12 or later belongs to the next date (futures-style), earlier opens to the same date.
    trading_day: { min: 1, max: 3, pure: true, f: (a, c) => {
            if (!isNum(a[0]))
                return null;
            const start = isNum(a[1]) ? Math.max(0, Math.min(23, Math.trunc(a[1]))) : 17;
            const p = zoneParts(c, a[0], a[2] ?? "America/New_York");
            const wall = Date.UTC(p.y, p.mo - 1, p.d, p.h, p.mi) + (start >= 12 ? (24 - start) * 3_600_000 : -start * 3_600_000);
            const d = new Date(wall);
            return d.getUTCFullYear() * 10000 + (d.getUTCMonth() + 1) * 100 + d.getUTCDate();
        } },
    ...astro_1.ASTRO_FUNCS,
};
exports.OBJECT_FUNC_AR = {
    "قائمة": "list", "أضف": "push", "اسحب": "pop", "عنصر": "get", "عدد": "len",
    "خط_جديد": "new_line", "خط_رأسي": "vline", "خط_أفقي": "hline", "دائرة_جديدة": "new_circle", "تاريخ_شمعة": "bar_date",
    "أعلى_بين": "high_between", "الرمز": "symbol", "الرمز_يحوي": "symbol_has", "أدنى_بين": "low_between", "صندوق_جديد": "new_box", "لافتة_جديدة": "new_label", "حرّك": "move", "امسح": "erase", "امسح_الكل": "erase_all", "نسق": "restyle", "غيّر_التلميح": "retip",
    "خلية": "cell", "لوحة": "panel", "لوحة_جديدة": "new_panel", "خلية_في": "cell_in", "تنسيق_خلية": "cell_style",
    "دمج_خلايا": "merge_cells", "إطار_لوحة": "panel_frame", "امسح_لوحة": "panel_clear", "نص": "to_text", "ساعة": "hour", "فريم_أعلى": "htf", "فريم_أصغر": "ltf", "رمز_آخر": "other", "بيانات_خاصة": "feed", "مستويات_خاصة": "feed_levels", "خلية_حرارة": "heat", "عمود_أفقي": "hbar", "عمود_أفقي_عند": "hbar_at", "علامة_حدث": "marker", "أحداث_خاصة": "feed_events", "أحداث_محذوفة": "events_dropped", "مجموع_أحداث": "feed_events_sum", "توزيع_أحداث": "feed_events_hist", "عمليات_مستخدمة": "ops_used", "عمليات_متبقية": "ops_left", "صيغة_وقت": "fmt_time", "يوم_تداول": "trading_day", "عمود_بكسل": "hbar_px", "نص_بكسل": "text_px",
    ...astro_1.ASTRO_FUNC_AR, ...company_1.COMPANY_FN_AR, "شمعة_الوقت": "time_bar",
    "افتتاح_شمعة": "bar_open", "أعلى_شمعة": "bar_high", "أدنى_شمعة": "bar_low", "إغلاق_شمعة": "bar_close", "حجم_شمعة": "bar_volume",
    "ساعة_شمعة": "bar_hour", "دالة_فريم_أعلى": "htf_eval", "خريطة": "map", "ضع_في_خريطة": "map_put", "من_خريطة": "map_get", "في_خريطة": "map_has", "احذف_من_خريطة": "map_del",
    "مفاتيح_خريطة": "map_keys", "قيم_خريطة": "map_values", "حجم_خريطة": "map_size", "أفرغ_خريطة": "map_clear", "نسخة": "copy", "صفقات_مفتوحة": "open_trades", "شراء_معلق": "waiting_buy", "بيع_معلق": "waiting_sell", "طبقة": "layer", "نص_اختيار": "option_text", "عدد_فريم_أعلى": "htf_count", "شموع_فريم_أعلى": "htf_bars", "تشغيل_فريم_أعلى": "htf_run", "دقيقة_شمعة": "bar_minute", "يوم_شمعة": "bar_weekday",
};
