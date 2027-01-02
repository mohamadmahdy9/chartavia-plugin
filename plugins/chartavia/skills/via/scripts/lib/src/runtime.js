"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.defaultMaxMs = exports.defaultMaxOps = exports.openTrades = void 0;
exports.inputsOf = inputsOf;
exports.barOfPoint = barOfPoint;
exports.waitsForClose = waitsForClose;
exports.run = run;
exports.hasWaiting = hasWaiting;
const builtins_1 = require("./builtins");
const check_1 = require("./check");
const errors_1 = require("./errors");
const lower_1 = require("./lower");
const higher_1 = require("./higher");
const other_1 = require("./other");
const htf_1 = require("./htf");
const book_1 = require("./book");
const waiting_1 = require("./waiting");
const company_1 = require("./company");
const feed_1 = require("./feed");
/** Most price rows feed_events_hist() gives for one bar (Via 0.6.3). */
const MAX_HIST_ROWS = feed_1.MAX_FEED_LEVELS;
const objects_1 = require("./objects");
/** Every trade still open at the end of a test. */
const openTrades = (r) => r.opens ?? (r.open ? [r.open] : []);
exports.openTrades = openTrades;
const LOOP_LIMIT = 5000;
/** `mark` texts a script keeps: the newest ones (Via 0.7.1; the first 500 before). */
const MAX_MARKS = 3000;
const DEFAULT_COLORS = ["#7480ff", "#f3efe7", "#ffb547", "#6fa8ff", "#ff6a8c", "#5fc9a8", "#a08cff", "#c9b48a"];
function inputsOf(p) {
    return p.body.filter((s) => s.k === "input").flatMap((s) => {
        const g = s.group ? { group: s.group } : {};
        if (s.point)
            return [
                { name: s.name, label: s.label, def: s.def, type: "point", ...g },
                { name: `${s.name}_price`, label: s.label, def: s.point.price, type: "price", point: s.name, ...g },
            ];
        return [{
                name: s.name, label: s.label, def: s.def, min: s.min, max: s.max, type: s.symbol ? "symbol" : s.time ? "time" : typeof s.def === "boolean" ? "bool" : typeof s.def === "string" ? "color" : "number",
                ...g, ...(s.options ? { options: s.options } : {}),
            }];
    });
}
/**
 * The bar number of a chart point's time: the newest bar that opened at or before it (so a weekend or a gap
 * lands on the bar before), counted on past the newest bar one bar period at a time. None when not picked
 * or older than the first loaded bar.
 */
function barOfPoint(times, t) {
    const n = times.length;
    if (!t || !n || t < times[0])
        return null;
    if (t >= times[n - 1]) {
        const step = n > 1 ? times[n - 1] - times[n - 2] : 0;
        return step > 0 ? n - 1 + Math.floor((t - times[n - 1]) / step) : n - 1;
    }
    let lo = 0, hi = n - 1;
    while (lo < hi) {
        const m = (lo + hi + 1) >> 1;
        if (times[m] <= t)
            lo = m;
        else
            hi = m - 1;
    }
    return lo;
}
const isNum = (v) => typeof v === "number" && Number.isFinite(v);
const truthy = (v) => v === true || (isNum(v) && v !== 0);
const kindOf = (v) => (v === null ? "none" : Array.isArray(v) ? "a group" : v instanceof builtins_1.ViaMap ? "a map" : typeof v === "boolean" ? "yes/no" : typeof v === "string" ? "text" : "number");
/** List functions that change a list in place (Via 0.7: a drawing tool with `keep` and one of these runs on every bar). */
const LIST_CHANGERS = new Set(["push", "push_front", "pop", "pop_front", "remove", "put", "clear", "map_put", "map_del", "map_clear"]);
/**
 * Whether a drawing tool can run on the newest bar alone: nothing in it carries values from bar to bar, and every
 * function that reads past values reads them straight from the bars (close, high, …) or from an input. Such functions
 * catch up on the bars before by themselves, so the result is the same, hundreds of times faster. That matters because
 * a tool runs again on every move of a point.
 *
 * What carries values from bar to bar (Via 0.7): `:=` on a `keep` name, or a `keep` list changed in place (push, put…).
 * `:=` on a `let` name, a function's own names or a loop counter does not: those start again on every bar. (Before 0.7
 * any `:=` made the tool run on every bar, and a kept list changed with push alone did not.)
 */
function lastBarOnly(p) {
    const inputs = new Set(p.body.flatMap((s) => (s.k === "input" ? [s.name, `${s.name}_price`, `${s.name}_bar`] : [])));
    const keeps = new Set();
    const findKeeps = (list) => {
        for (const s of list) {
            if (s.k === "keep")
                keeps.add(s.name);
            else if (s.k === "if") {
                s.branches.forEach((b) => findKeeps(b.body));
                if (s.other)
                    findKeeps(s.other);
            }
            else if (s.k === "repeat" || s.k === "while")
                findKeeps(s.body);
        }
    };
    findKeeps(p.body);
    const plain = (a) => a.k !== "name" ? a.k === "num" || a.k === "str" || a.k === "bool" || a.k === "none" : builtins_1.BAR_SERIES.includes((0, check_1.resolveSeries)(a.name)) || inputs.has(a.name);
    const expr = (e) => {
        switch (e.k) {
            case "call": {
                const name = (0, check_1.resolveFn)(e.name);
                const f = builtins_1.FUNCS[name];
                if (f?.series?.some((k) => e.args[k] && !plain(e.args[k])))
                    return false;
                if (keeps.size && LIST_CHANGERS.has(name))
                    return false;
                return e.args.every(expr);
            }
            case "un": return expr(e.e);
            case "bin": return expr(e.a) && expr(e.b);
            case "cond": return expr(e.c) && expr(e.a) && expr(e.b);
            default: return true;
        }
    };
    /** `local`: names that belong to a function or a loop here, which hide a `keep` of the same name. */
    const stmts = (list, local) => list.every((s) => {
        switch (s.k) {
            case "set": return !(keeps.has(s.name) && !local.has(s.name)) && expr(s.e);
            case "let":
            case "keep":
            case "expr": return expr(s.e);
            case "fn": {
                if (!s.block)
                    return expr(s.body);
                const own = new Set(s.params);
                const walk = (l) => { for (const x of l) {
                    if (x.k === "let")
                        x.names.forEach((nm) => own.add(nm));
                    else if (x.k === "if") {
                        x.branches.forEach((b) => walk(b.body));
                        if (x.other)
                            walk(x.other);
                    }
                    else if (x.k === "repeat" || x.k === "while")
                        walk(x.body);
                } };
                walk(s.block);
                return stmts(s.block, own);
            }
            case "while": return expr(s.c) && stmts(s.body, local);
            case "return": return !s.e || expr(s.e);
            case "if": return s.branches.every((b) => expr(b.c) && stmts(b.body, local)) && (!s.other || stmts(s.other, local));
            case "repeat": return expr(s.from) && expr(s.to) && stmts(s.body, new Set([...local, s.v]));
            default: return true;
        }
    });
    return stmts(p.body, new Set());
}
/** The default operation limit for a run over `n` bars. */
const defaultMaxOps = (n) => Math.min(40_000_000, Math.max(5_000_000, n * 1000));
exports.defaultMaxOps = defaultMaxOps;
/** The default time limit (ms) for a run over `n` bars. */
const defaultMaxMs = (n) => Math.min(6000, Math.max(1500, 1000 + n * 0.1));
exports.defaultMaxMs = defaultMaxMs;
const toColumns = (input) => ({
    time: input.map((b) => b.time), open: input.map((b) => b.open), high: input.map((b) => b.high),
    low: input.map((b) => b.low), close: input.map((b) => b.close), volume: input.map((b) => b.volume ?? 0),
});
/** Whether a script holds back on the newest bar because it may still be forming (`not last`). */
function waitsForClose(p) {
    let found = false;
    const walk = (x) => {
        if (found || !x || typeof x !== "object")
            return;
        if (Array.isArray(x)) {
            x.forEach(walk);
            return;
        }
        const e = x;
        if (e.k === "un" && e.op === "not" && e.e?.k === "name" && (0, check_1.resolveSeries)(e.e.name ?? "") === "last") {
            found = true;
            return;
        }
        Object.values(x).forEach(walk);
    };
    walk(p.body);
    return found;
}
/** Whether a script places marks of its own anywhere. */
const hasMark = (list) => list.some((s) => s.k === "mark" || (s.k === "if" ? s.branches.some((b) => hasMark(b.body)) || (!!s.other && hasMark(s.other)) : (s.k === "repeat" || s.k === "while") && hasMark(s.body)));
/** A copy of script state (lists, maps, records), keeping two names for one list two names for one list. */
function copyOf(v, seen) {
    if (v === null || typeof v !== "object")
        return v;
    const had = seen.get(v);
    if (had)
        return had;
    if (Array.isArray(v)) {
        const out = new Array(v.length);
        seen.set(v, out);
        for (let k = 0; k < v.length; k++) {
            const x = v[k];
            out[k] = x !== null && typeof x === "object" ? copyOf(x, seen) : x;
        }
        return out;
    }
    if (v instanceof Map) {
        const out = v instanceof builtins_1.ViaMap ? new builtins_1.ViaMap() : new Map();
        seen.set(v, out);
        for (const [k, x] of v)
            out.set(k, copyOf(x, seen));
        return out;
    }
    if (v instanceof Set) {
        const out = new Set(v);
        seen.set(v, out);
        return out;
    }
    const out = {};
    seen.set(v, out);
    for (const k in v) {
        const x = v[k];
        out[k] = x !== null && typeof x === "object" ? copyOf(x, seen) : x;
    }
    return out;
}
/** The names a script reads back in time: written plainly where a function takes a series. */
const pastNames = new WeakMap();
function readBack(p) {
    const known = pastNames.get(p);
    if (known)
        return known;
    const out = new Set([htf_1.HTF_VALUE]);
    const walk = (x) => {
        if (!x || typeof x !== "object")
            return;
        if (Array.isArray(x)) {
            x.forEach(walk);
            return;
        }
        const e = x;
        if (e.k === "call")
            for (const k of builtins_1.FUNCS[(0, check_1.resolveFn)(e.name)]?.series ?? []) {
                const a = e.args[k];
                if (a?.k === "name")
                    out.add(a.name);
            }
        for (const v of Object.values(x))
            if (v && typeof v === "object")
                walk(v);
    };
    walk(p.body);
    pastNames.set(p, out);
    return out;
}
function run(p, input, opts = {}) {
    const bars = Array.isArray(input) ? toColumns(input) : input;
    let n = bars.time.length; // grows with `ahead`
    const sym = typeof opts.symbol === "string" ? opts.symbol.trim().toUpperCase().slice(0, 40) : "";
    // Default limits grow with the number of bars (deep 1-minute history): 5 million operations and 1.5 s up to 5,000
    // bars, then 1,000 operations and 0.1 ms more per bar, at most 40 million operations and 6 s.
    const maxOps = opts.maxOps ?? (0, exports.defaultMaxOps)(n), maxMs = opts.maxMs ?? (0, exports.defaultMaxMs)(n);
    const started = Date.now();
    let endAt = started + maxMs, opsEnd = maxOps;
    let ops = 0;
    let warnings = [];
    // ---------- setup ----------
    // The script's own names, each at its place; undefined = not given yet.
    let env = [];
    const places = new Map();
    const placeOf = (name) => {
        let at = places.get(name);
        if (at === undefined)
            places.set(name, (at = places.size));
        return at;
    };
    /** The values of a name at every bar so far, only for names read back in time. */
    const hist = new Map();
    const keeps = new Set();
    const lets = [];
    const fns = new Map();
    /** The value a function of several lines gave with `return` (Via 0.5). */
    let ret = null;
    const letCache = new Map();
    /** The let names of a function of several lines, anywhere in it. */
    const fnLets = (f) => {
        let out = letCache.get(f);
        if (out)
            return out;
        out = [];
        const walk = (list) => {
            for (const s of list) {
                if (s.k === "let")
                    out.push(...s.names);
                else if (s.k === "if") {
                    s.branches.forEach((b) => walk(b.body));
                    if (s.other)
                        walk(s.other);
                }
                else if (s.k === "repeat" || s.k === "while")
                    walk(s.body);
            }
        };
        walk(f.block ?? []);
        letCache.set(f, out);
        return out;
    };
    const options = { capital: 10000, fee: 0, shorts: true };
    for (const s of p.body) {
        if (s.k === "input") {
            const given = opts.inputs?.[s.name];
            let v = given !== undefined && typeof given === typeof s.def ? given : s.def;
            if (s.symbol)
                v = typeof v === "string" && other_1.SYMBOL_RE.test(v.trim()) ? v.trim().toUpperCase() : s.def;
            else {
                if (typeof v === "string" && !/^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(v))
                    v = s.def;
                if (typeof v === "string")
                    v = v.toLowerCase();
            }
            if (typeof v === "number" && !Number.isFinite(v))
                v = s.def;
            if (typeof v === "number") {
                if (s.min !== undefined)
                    v = Math.max(s.min, v);
                if (s.max !== undefined)
                    v = Math.min(s.max, v);
            }
            env[placeOf(s.name)] = v;
            if (s.point) {
                const gp = opts.inputs?.[`${s.name}_price`];
                const t = typeof v === "number" ? v : 0;
                const b = barOfPoint(bars.time, t);
                const price = typeof gp === "number" && Number.isFinite(gp) ? gp : s.point.price;
                // No price given (0): the close of the point's bar.
                env[placeOf(`${s.name}_price`)] = !t ? null : price !== 0 ? price : b !== null && b < n ? bars.close[b] : null;
                env[placeOf(`${s.name}_bar`)] = b;
            }
        }
        else if (s.k === "option")
            options[s.name] = s.v;
        else if (s.k === "fn")
            fns.set(s.name, s);
    }
    const past = readBack(p);
    const collect = (list) => {
        for (const s of list) {
            if (s.k === "let")
                for (const nm of s.names) {
                    if (!lets.includes(nm))
                        lets.push(nm);
                    if (past.has(nm))
                        hist.set(nm, []);
                }
            if (s.k === "keep") {
                keeps.add(s.name);
                if (past.has(s.name))
                    hist.set(s.name, []);
            }
            if (s.k === "if") {
                s.branches.forEach((b) => collect(b.body));
                if (s.other)
                    collect(s.other);
            }
            if (s.k === "repeat" || s.k === "while")
                collect(s.body);
        }
    };
    collect(p.body);
    const plots = [];
    const levels = [];
    let marks = [];
    let paints = [];
    let alerts = [];
    let objects = new Map(); // insertion order = creation order
    let perType = { line: [], box: [], label: [], vline: [], hline: [], circle: [], heat: [], hbar: [], mark: [] };
    // A drawing tool keeps only what it draws on the last bar (the bars before it only build up series values).
    const tool = p.kind === "tool";
    // A screener's answer for the bar being run, and whether the bar before matched. One that marks nothing itself gets a
    // mark where its conditions start to hold, so its chart shows when it would have chosen the symbol.
    const screener = p.kind === "screener", autoMark = screener && !opts.reportOnly && !hasMark(p.body);
    let matched = true, wasMatched = false;
    const cells = [], cellColors = [];
    const endScreen = () => {
        if (!screener)
            return;
        if (autoMark && matched && !wasMatched)
            marks.push({ bar: i, time: bars.time[i], where: "below", text: "▲", color: builtins_1.COLORS.blue });
        wasMatched = matched;
    };
    let nextId = 1;
    const newState = (where, size) => ({ where, size, cells: new Map(), styles: new Map(), merges: new Map() });
    let panelStates = [newState("top_right")];
    const MAX_TOTAL_CELLS = objects_1.MAX_CELLS.rows * objects_1.MAX_CELLS.cols;
    // A panel id that new_panel() never returned writes nowhere (fail would stop scripts that skip new_panel on some bars).
    const ps = (id) => panelStates[id];
    let callPos = { line: 0, col: 0 };
    const fx = {
        add(d) {
            if (tool && i < n - 1)
                return 0;
            const id = nextId++;
            objects.set(id, { id, ...d });
            const q = perType[d.type];
            q.push(id);
            const lim = objects_1.MAX_OF[d.type] ?? objects_1.MAX_OBJECTS;
            // Big lists (heatmap cells) drop their oldest in chunks, so a script making thousands of cells stays fast; the
            // list is cut back to exactly its limit when the run ends.
            if (q.length > lim + (lim > 2000 ? 1024 : 0))
                for (const old of q.splice(0, q.length - lim))
                    objects.delete(old);
            return id;
        },
        get(id) { return typeof id === "number" ? objects.get(id) : undefined; },
        erase(id) {
            if (typeof id !== "number")
                return;
            const d = objects.get(id);
            if (!d)
                return;
            objects.delete(id);
            const q = perType[d.type];
            const k = q.indexOf(id);
            if (k >= 0)
                q.splice(k, 1);
        },
        eraseAll(type) {
            for (const t of type ? [type] : Object.keys(perType)) {
                for (const id of perType[t])
                    objects.delete(id);
                perType[t] = [];
            }
        },
        cell(p, c, style) {
            const s = ps(p);
            if (!s)
                return;
            const key = `${c.row}:${c.col}`;
            if (!s.cells.has(key) && s.cells.size >= MAX_TOTAL_CELLS)
                return;
            s.cells.set(key, c);
            if (style)
                s.styles.set(key, { ...s.styles.get(key), ...style });
        },
        panel(w, sz) { panelStates[0].where = w; if (sz)
            panelStates[0].size = sz; },
        newPanel(w, sz, id) {
            const old = id ? panelStates[id] : undefined;
            if (old) {
                old.where = w;
                if (sz)
                    old.size = sz;
                return id;
            }
            if (panelStates.length >= objects_1.MAX_PANELS)
                return 0;
            panelStates.push(newState(w, sz));
            return panelStates.length - 1;
        },
        style(p, row, col, st) {
            const s = ps(p);
            if (!s)
                return;
            const key = `${row}:${col}`;
            s.styles.set(key, { ...s.styles.get(key), ...st });
        },
        merge(p, row, col, rows, cols) {
            const s = ps(p);
            if (!s)
                return;
            if (rows * cols <= 1) {
                s.merges.delete(`${row}:${col}`);
                return;
            }
            s.merges.set(`${row}:${col}`, [rows, cols]);
        },
        frame(p, f, b) { const s = ps(p); if (!s)
            return; if (f)
            s.frame = f; if (b)
            s.border = b; },
        clearPanel(p) { const s = ps(p); if (!s)
            return; s.cells.clear(); s.styles.clear(); s.merges.clear(); },
        fail(code, args = {}) { (0, errors_1.fail)(code, callPos, args); },
    };
    const panelOut = (s, id) => {
        if (!s.cells.size)
            return null;
        // Merged areas: the top-left cell spans them (made empty when the script wrote nothing there); covered cells are dropped.
        const cells = new Map(s.cells);
        const covered = new Set();
        const spans = new Map();
        for (const [key, [rows, cols]] of s.merges) {
            const [r0, c0] = key.split(":").map(Number);
            const r1 = Math.min(objects_1.MAX_CELLS.rows, r0 + rows), c1 = Math.min(objects_1.MAX_CELLS.cols, c0 + cols);
            if (covered.has(key))
                continue; // inside an earlier merge
            for (let r = r0; r < r1; r++)
                for (let c = c0; c < c1; c++)
                    if (r !== r0 || c !== c0)
                        covered.add(`${r}:${c}`);
            spans.set(key, [r1 - r0, c1 - c0]);
            if (!cells.has(key))
                cells.set(key, { row: r0, col: c0, text: "" });
        }
        const list = [];
        for (const [key, c] of cells) {
            if (covered.has(key))
                continue;
            const st = s.styles.get(key), sp = spans.get(key);
            list.push({ ...c, ...st, ...(sp ? { rows: sp[0], cols: sp[1] } : {}) });
        }
        if (!list.length)
            return null;
        return {
            where: s.where, ...(s.size ? { size: s.size } : {}), ...(id ? { id } : {}),
            ...(s.frame ? { frame: s.frame } : {}), ...(s.border ? { border: s.border } : {}),
            cells: list.sort((a, b) => a.row - b.row || a.col - b.col),
        };
    };
    const finish = () => {
        if (marks.length > MAX_MARKS)
            marks.splice(0, marks.length - MAX_MARKS);
        const more = panelStates.slice(1).map((s, k) => panelOut(s, k + 1)).filter((x) => !!x);
        for (const t of Object.keys(perType)) {
            const q = perType[t], lim = objects_1.MAX_OF[t] ?? objects_1.MAX_OBJECTS;
            if (q.length > lim)
                for (const old of q.splice(0, q.length - lim))
                    objects.delete(old);
        }
        return { drawings: withinTips([...objects.values()]), panel: panelOut(panelStates[0], 0), ...(more.length ? { panels: more } : {}) };
    };
    const draws = p.body.filter((s) => s.k === "draw");
    draws.forEach((d, k) => plots.push({
        name: d.label ?? `plot ${k + 1}`, style: d.style, width: d.width, ...(d.glow ? { glow: d.glow } : {}), color: DEFAULT_COLORS[k % DEFAULT_COLORS.length],
        values: new Array(opts.reportOnly ? 0 : n).fill(null), colors: new Array(opts.reportOnly ? 0 : n).fill(null),
    }));
    let state = [];
    const newPath = () => ({ calls: new Map(), slots: new Map() });
    const ROOT = newPath();
    let slotCount = 0;
    // ---------- other symbols (other()) ----------
    const otherData = new Map();
    for (const [k, list] of Object.entries(opts.others ?? {}))
        if (Array.isArray(list) && list.length)
            otherData.set((0, other_1.normalizeSymbol)(k), list);
    const otherIdx = new Map();
    const otherWarned = new Set();
    const otherValue = (symV, field, backV) => {
        const key = (0, other_1.normalizeSymbol)(symV);
        if (field !== "open" && field !== "high" && field !== "low" && field !== "close" && field !== "volume" && field !== "time")
            fx.fail("bad_other_field", { got: (0, objects_1.toText)(field) });
        const list = otherData.get(key);
        if (!list) {
            if (key && !otherWarned.has(key)) {
                otherWarned.add(key);
                warnings.push((0, errors_1.makeError)("other_missing", callPos, { name: key }));
            }
            return null;
        }
        let idx = otherIdx.get(key);
        if (!idx) {
            idx = (0, other_1.alignTimes)(bars.time, list);
            otherIdx.set(key, idx);
        }
        const back = isNum(backV) ? Math.max(0, Math.trunc(backV)) : 0;
        const j = idx[i] - back;
        if (idx[i] < 0 || j < 0)
            return null;
        const b = list[j];
        const v = field === "volume" ? b.volume ?? 0 : b[field];
        return typeof v === "number" && Number.isFinite(v) ? v : null;
    };
    // ---------- smaller candles (ltf()) ----------
    const lowerCols = new Map();
    for (const [k, l] of Object.entries(opts.lower ?? {})) {
        const c = Array.isArray(l) ? toColumns(l) : l;
        if (c?.time?.length)
            lowerCols.set(Number(k), c);
    }
    const lowerWarned = new Set();
    const lowerNote = (code, args) => {
        if (!lowerWarned.has(`${code}${args.min}`)) {
            lowerWarned.add(`${code}${args.min}`);
            warnings.push((0, errors_1.makeError)(code, callPos, args));
        }
        return [];
    };
    let gaps = null;
    /** The newest loaded bar is only the open of the next one (a finished replay candle): nothing has traded in it yet. */
    let justOpened = false;
    const ltfValue = (field, minV, backV) => {
        if (field !== "open" && field !== "high" && field !== "low" && field !== "close" && field !== "volume" && field !== "time")
            fx.fail("bad_other_field", { got: (0, objects_1.toText)(field) });
        if (!(0, lower_1.isLowerMinutes)(minV))
            fx.fail("ltf_minutes", { list: lower_1.LOWER_MINUTES.join(", ") });
        const min = minV, name = field;
        const at = i - (isNum(backV) ? Math.max(0, Math.trunc(backV)) : 0);
        if (at < 0)
            return [];
        gaps ??= (0, lower_1.gapsOf)(bars.time);
        if (!gaps.short)
            return [];
        const fit = (0, lower_1.lowerFit)(gaps.short, min);
        if (fit === "same")
            return [bars[name][at]];
        if (fit === "no")
            return lowerNote("ltf_not_lower", { min });
        const c = lowerCols.get(min);
        if (!c)
            return lowerNote("ltf_missing", { min });
        if (justOpened && at === n - 1)
            return [];
        const newest = at === n - 1, t = bars.time[at];
        const [from, to] = (0, lower_1.barSpan)(bars.time, at, gaps, newest ? ahead.find((b) => b.time > t)?.time : undefined);
        // Not all of this candle's smaller candles are there: none, rather than a part that looks whole.
        if (c.time[0] > t)
            return [];
        const a = (0, lower_1.firstAt)(c.time, from), z = (0, lower_1.firstAt)(c.time, to);
        if (z - a > objects_1.MAX_LIST)
            return lowerNote("ltf_too_many", { min, max: objects_1.MAX_LIST.toLocaleString("en-US") });
        ops += Math.ceil((z - a) / 10);
        const col = c[name], out = new Array(z - a);
        for (let k = a; k < z; k++) {
            const v = col[k];
            out[k - a] = typeof v === "number" && Number.isFinite(v) ? v : null;
        }
        return out;
    };
    // ---------- a timeframe's own candles (htf_bars(), htf_run()) ----------
    const higherCols = new Map();
    let latest = -Infinity;
    for (const [k, l] of Object.entries(opts.higher ?? {})) {
        const c = Array.isArray(l) ? toColumns(l) : l;
        if (!c?.time?.length)
            continue;
        higherCols.set(Number(k), { c, read: (0, higher_1.higherReader)(bars, c, Number(k), opts.higherLive !== undefined) });
        latest = Math.max(latest, c.time[c.time.length - 1]);
    }
    /** What bar `at` knows of that timeframe; null (and one warning) when there are no candles of it. */
    const higherAt = (min, at) => {
        const h = higherCols.get(min);
        if (!h) {
            lowerNote("htf_missing", { min });
            return null;
        }
        const done = !justOpened && (!!opts.closed || !!opts.ahead?.length);
        return h.read.at(at, { open: at === n - 1 && !done, now: opts.higherLive !== undefined && bars.time[at] >= opts.higherLive, latest });
    };
    const htfBars = (field, minV, countV, closedV) => {
        if (field !== "open" && field !== "high" && field !== "low" && field !== "close" && field !== "volume" && field !== "time")
            fx.fail("bad_other_field", { got: (0, objects_1.toText)(field) });
        if (!(0, higher_1.isHigherMinutes)(minV))
            fx.fail("htf_minutes", { list: higher_1.HIGHER_MINUTES.join(", ") });
        const min = minV, name = field;
        const count = countV === null ? higher_1.HIGHER_COUNT : Math.min(higher_1.HIGHER_MAX_BARS, isNum(countV) ? Math.trunc(countV) : 0);
        if (count < 1)
            fx.fail("bad_length", { name: "htf_bars", got: (0, objects_1.toText)(countV) });
        const v = higherAt(min, i);
        if (!v)
            return [];
        const col = higherCols.get(min).c[name], out = [];
        const tail = truthy(closedV) ? v.tail.filter((m) => m.end <= v.cut) : v.tail;
        for (let k = Math.max(0, v.kf + 1 - Math.max(0, count - tail.length)); k <= v.kf; k++) {
            const x = col[k];
            out.push(typeof x === "number" && Number.isFinite(x) ? x : null);
        }
        for (const m of tail.slice(-count))
            out.push(m[name]);
        ops += Math.ceil(out.length / 10);
        return out;
    };
    // ---------- the developer's own feeds (feed()) ----------
    const feedData = new Map();
    for (const [k, d] of Object.entries(opts.feeds ?? {}))
        if (d && Array.isArray(d.points) && Array.isArray(d.fields))
            feedData.set(k, d);
    const feedIdx = new Map();
    const feedWarned = new Set();
    const feedValue = (nameV, field, backV) => {
        const name = typeof nameV === "string" ? nameV : "";
        const d = feedData.get(name);
        if (!d || !d.points.length) {
            if (name && !feedWarned.has(name)) {
                feedWarned.add(name);
                warnings.push((0, errors_1.makeError)("feed_missing", callPos, { name }));
            }
            return null;
        }
        const k = typeof field === "string" && d.kind !== "levels" && d.kind !== "events" ? d.fields.indexOf(field) : -1;
        if (k < 0)
            fx.fail("bad_feed_field", { name, got: (0, objects_1.toText)(field), list: d.fields.join(", ") });
        let idx = feedIdx.get(name);
        if (!idx) {
            idx = (0, feed_1.alignFeed)(bars.time, d.points);
            feedIdx.set(name, idx);
        }
        const back = isNum(backV) ? Math.max(0, Math.trunc(backV)) : 0;
        if (i - back < 0)
            return null;
        const j = idx[i - back];
        if (j < 0)
            return null;
        const v = d.points[j].v[k];
        return typeof v === "number" && Number.isFinite(v) ? v : null;
    };
    // ---------- the company behind the symbol (Via 0.14) ----------
    const firm = opts.company ?? null, filed = firm?.filings ? new company_1.Filings(firm.filings) : null;
    const companyValue = (field) => {
        if (!firm)
            return null;
        const x = field === "market_cap" ? (firm.shares !== undefined ? firm.shares * bars.close[i] : undefined)
            : field === "float_percent" ? firm.floatPercent : firm[field];
        return typeof x === "number" ? (Number.isFinite(x) ? x : null) : typeof x === "string" && x ? x : null;
    };
    const filingValue = (what, kind, days = 7) => {
        if (what === "count" && (!isNum(days) || days < 1 || days > company_1.MAX_FILING_DAYS))
            fx.fail("filing_window", { max: company_1.MAX_FILING_DAYS, got: (0, objects_1.toText)(days) });
        if (!filed || typeof kind !== "string")
            return null;
        const t = bars.time[i], step = i ? t - bars.time[i - 1] : 0;
        // The newest bar stands at the present, unless it is an old one (a replay): then it ends where the next would open.
        const here = opts.now !== undefined && opts.now >= t && opts.now - t <= Math.max(10 * 86_400_000, 2 * step);
        const end = i + 1 < n ? bars.time[i + 1] - 1 : here ? opts.now : t + step;
        if (what === "count")
            return filed.count(kind, days, end);
        const f = filed.newest(kind, end);
        return f ? (what === "days" ? Math.floor((end - f.t) / 86_400_000) : f.form) : null;
    };
    const feedLevels = (nameV, backV) => {
        const name = typeof nameV === "string" ? nameV : "";
        const d = feedData.get(name);
        if (!d || !d.points.length) {
            if (name && !feedWarned.has(name)) {
                feedWarned.add(name);
                warnings.push((0, errors_1.makeError)("feed_missing", callPos, { name }));
            }
            return [];
        }
        if (d.kind !== "levels")
            fx.fail("feed_not_levels", { name });
        let idx = feedIdx.get(name);
        if (!idx) {
            idx = (0, feed_1.alignFeed)(bars.time, d.points);
            feedIdx.set(name, idx);
        }
        const back = isNum(backV) ? Math.max(0, Math.trunc(backV)) : 0;
        // An empty list (not none) when there is nothing, so len() and repeat work without a check.
        if (i - back < 0)
            return [];
        const j = idx[i - back];
        if (j < 0)
            return [];
        // Each level is [price, value] (one field) or [price, v1, v2, ...] (Via 0.6.1, one value per field).
        const v = d.points[j].v, w = (0, feed_1.feedStride)("levels", d.fields), out = [];
        for (let q = 0; q + w <= v.length; q += w) {
            if (v[q] === null)
                continue;
            const vals = v.slice(q + 1, q + w);
            if (vals.every((x) => x === null))
                continue;
            out.push([v[q], ...vals.map((x) => (x === null ? null : x))]);
        }
        return out;
    };
    // feed_events(name, back = 0, keep = "oldest") (Via 0.6.1, keep 0.6.2): the events an events feed holds inside one
    // bar, oldest first, each a list [time, price, size, side, extra1, ...]. At most MAX_BAR_EVENTS: keep says which
    // survive when the bar has more ("oldest", "newest" or "largest" by size). An empty list when there are none.
    const barEvents = (name, d, back) => {
        let idx = feedIdx.get(name);
        if (!idx) {
            idx = (0, feed_1.alignFeed)(bars.time, d.points);
            feedIdx.set(name, idx);
        }
        const b = i - back;
        if (b < 0 || idx[b] < 0)
            return [];
        const open = bars.time[b], w = (0, feed_1.feedStride)("events", d.fields), all = [];
        for (let j = b > 0 ? Math.max(0, idx[b - 1] + 1) : 0; j <= idx[b]; j++) {
            const p = d.points[j];
            if (p.time < open)
                continue;
            for (let q = 0; q + w <= p.v.length; q += w) {
                if (p.v[q] === null)
                    continue;
                all.push([p.time, ...p.v.slice(q, q + w).map((x) => (x === null ? NaN : x))]);
            }
        }
        return all;
    };
    const eventsOf = (nameV, need) => {
        const name = typeof nameV === "string" ? nameV : "";
        const d = feedData.get(name);
        if (!d || !d.points.length) {
            if (name && !feedWarned.has(name)) {
                feedWarned.add(name);
                warnings.push((0, errors_1.makeError)("feed_missing", callPos, { name }));
            }
            return null;
        }
        if (!need(d))
            fx.fail("feed_not_events", { name });
        return [name, d];
    };
    const backOf = (v) => (isNum(v) ? Math.max(0, Math.trunc(v)) : 0);
    const feedEvents = (nameV, backV, keepV = "oldest") => {
        const got = eventsOf(nameV, (d) => d.kind === "events");
        if (!got)
            return [];
        if (keepV !== "oldest" && keepV !== "newest" && keepV !== "largest")
            fx.fail("bad_keep", { got: (0, objects_1.toText)(keepV) });
        let all = barEvents(got[0], got[1], backOf(backV));
        if (all.length > feed_1.MAX_BAR_EVENTS) {
            if (keepV === "newest")
                all = all.slice(-feed_1.MAX_BAR_EVENTS);
            else if (keepV === "largest")
                all = all.map((e, k) => [e, k]).sort((x, y) => (y[0][2] || 0) - (x[0][2] || 0) || x[1] - y[1]).slice(0, feed_1.MAX_BAR_EVENTS).sort((x, y) => x[1] - y[1]).map((x) => x[0]);
            else
                all = all.slice(0, feed_1.MAX_BAR_EVENTS);
        }
        return all.map((e) => e.map((x) => (Number.isNaN(x) ? null : x)));
    };
    // events_dropped(name, back = 0) (Via 0.6.2): how many of the bar's events feed_events() leaves out.
    const eventsDropped = (nameV, backV) => {
        const got = eventsOf(nameV, (d) => d.kind === "events");
        if (!got)
            return 0;
        return Math.max(0, barEvents(got[0], got[1], backOf(backV)).length - feed_1.MAX_BAR_EVENTS);
    };
    // feed_events_sum(name, back = 0, min_size = 0) and feed_events_hist(name, back = 0, bucket) (Via 0.6.3): totals over
    // ALL of a bar's events (not only the 2,000 feed_events() gives), worked out by the host so the script never walks
    // them. Each pass costs one operation per 10 events, so a loop over many bars still meets op_limit.
    const eachEvent = (name, d, back, f) => {
        let idx = feedIdx.get(name);
        if (!idx) {
            idx = (0, feed_1.alignFeed)(bars.time, d.points);
            feedIdx.set(name, idx);
        }
        const b = i - back;
        if (b < 0 || idx[b] < 0)
            return;
        const open = bars.time[b], w = (0, feed_1.feedStride)("events", d.fields);
        let seen = 0;
        for (let j = b > 0 ? Math.max(0, idx[b - 1] + 1) : 0; j <= idx[b]; j++) {
            const p = d.points[j];
            if (p.time < open)
                continue;
            for (let q = 0; q + w <= p.v.length; q += w) {
                const price = p.v[q], size = p.v[q + 1];
                if (price === null || size === null)
                    continue;
                seen++;
                f(price, size, p.v[q + 2] ?? 0);
            }
        }
        ops += Math.ceil(seen / 10);
        if (ops > opsEnd)
            (0, errors_1.fail)("op_limit", callPos);
    };
    const feedEventsSum = (nameV, backV, minV) => {
        const out = [0, 0, 0, 0, 0];
        const got = eventsOf(nameV, (d) => d.kind === "events");
        if (!got)
            return out;
        const min = isNum(minV) ? minV : 0;
        eachEvent(got[0], got[1], backOf(backV), (_p, size, side) => {
            if (size < min)
                return;
            out[4]++;
            if (side > 0) {
                out[0] += size;
                out[2]++;
            }
            else if (side < 0) {
                out[1] += size;
                out[3]++;
            }
        });
        return out;
    };
    const feedEventsHist = (nameV, backV, bucketV) => {
        if (!isNum(bucketV) || !(bucketV > 0))
            fx.fail("bad_bucket", { got: (0, objects_1.toText)(bucketV) });
        const got = eventsOf(nameV, (d) => d.kind === "events");
        if (!got)
            return [];
        const bucket = bucketV, rows = new Map();
        eachEvent(got[0], got[1], backOf(backV), (price, size, side) => {
            const k = Math.floor(price / bucket + 1e-9);
            let r = rows.get(k);
            if (!r) {
                if (rows.size >= MAX_HIST_ROWS)
                    fx.fail("too_many_buckets", { max: MAX_HIST_ROWS });
                r = [+(k * bucket).toPrecision(12), 0, 0];
                rows.set(k, r);
            }
            if (side > 0)
                r[1] += size;
            else if (side < 0)
                r[2] += size;
        });
        return [...rows.values()].sort((x, y) => x[0] - y[0]);
    };
    // ---------- trading ----------
    const bt = p.kind === "expert" ? backtestOf(options, n, opts.magnify, (code) => {
        if (!warnings.some((w) => w.code === code))
            warnings.push((0, errors_1.makeError)(code, p.body.find((s) => s.k === "option" && s.name === "max_positions"), { max: waiting_1.MAX_WAITING }));
    }) : null;
    const waits = !!bt && hasWaiting(p);
    const reported = () => { const r = bt?.report(bars); return r && waits ? { ...r, waits: true } : r; };
    /** A trade's tag as written; null when there is none. */
    const tagOf = (e, scope) => {
        if (!e)
            return () => null;
        const c = expr(e, scope);
        return (fr, path) => tagText(c(fr, path), e);
    };
    const tagText = (v, pos) => {
        const s = typeof v === "string" || isNum(v) ? (0, objects_1.toText)(v).trim() : "";
        if (!s || s.length > book_1.MAX_TAG)
            (0, errors_1.fail)("bad_tag", pos, { max: book_1.MAX_TAG });
        return s;
    };
    let i = 0;
    /** Replay (`ahead`, `closed`): the newest loaded bar runs as an ordinary one, since more bars follow it. */
    let holdLast = false;
    const tick = (pos) => {
        if (++ops > opsEnd)
            (0, errors_1.fail)("op_limit", pos);
        if ((ops & 0x3fff) === 0 && Date.now() > endAt)
            (0, errors_1.fail)("time_limit", pos);
    };
    const seriesValue = (name, k) => {
        const j = i - k;
        if (j < 0)
            return null;
        switch (name) {
            case "open": return bars.open[j];
            case "high": return bars.high[j];
            case "low": return bars.low[j];
            case "close": return bars.close[j];
            case "volume": return bars.volume[j];
            case "time": return bars.time[j];
            case "bar": return j;
            case "median": return (bars.high[j] + bars.low[j]) / 2;
            case "typical": return (bars.high[j] + bars.low[j] + bars.close[j]) / 3;
            case "last": return j === n - 1 && !holdLast;
        }
        return null;
    };
    const builtinName = (name, pos) => {
        const sn = (0, check_1.resolveSeries)(name);
        if (builtins_1.BAR_SERIES.includes(sn))
            return seriesValue(sn, 0);
        if (bt && sn in bt.series)
            return bt.series[sn]();
        if (Object.hasOwn(builtins_1.COLORS, name))
            return builtins_1.COLORS[name];
        if (Object.hasOwn(builtins_1.CONSTANTS, name))
            return builtins_1.CONSTANTS[name];
        (0, errors_1.fail)("unknown_name", pos, { name, hint: "" });
    };
    const numOp = (v, op, pos) => {
        if (v === null)
            return null;
        if (typeof v === "number")
            return Number.isFinite(v) ? v : null;
        (0, errors_1.fail)("type_num", pos, { op, got: kindOf(v) });
    };
    const expr = (e, scope) => {
        switch (e.k) {
            case "num":
            case "bool":
            case "str": {
                const v = e.v;
                return () => { tick(e); return v; };
            }
            case "none": return () => { tick(e); return null; };
            case "name": {
                const name = e.name, own = scope.at.get(name);
                if (own !== undefined)
                    return (fr) => { tick(e); return fr[own]; };
                const at = placeOf(name), sn = (0, check_1.resolveSeries)(name);
                if (!builtins_1.BAR_SERIES.includes(sn))
                    return () => { tick(e); const v = env[at]; return v !== undefined ? v : builtinName(name, e); };
                return () => { tick(e); const v = env[at]; return v !== undefined ? v : seriesValue(sn, 0); };
            }
            case "un": {
                const x = expr(e.e, scope);
                if (e.op === "not")
                    return (fr, path) => { tick(e); return !truthy(x(fr, path)); };
                return (fr, path) => { tick(e); const v = numOp(x(fr, path), "-", e); return v === null ? null : -v; };
            }
            case "cond": {
                const c = expr(e.c, scope), a = expr(e.a, scope), b = expr(e.b, scope);
                return (fr, path) => { tick(e); return truthy(c(fr, path)) ? a(fr, path) : b(fr, path); };
            }
            case "bin": return binary(e, scope);
            case "call": return call(e, scope);
        }
    };
    const binary = (e, scope) => {
        const a = expr(e.a, scope), b = expr(e.b, scope), op = e.op;
        /** A sum of two numbers; none when either is missing. */
        const calc = (f) => (fr, path) => {
            tick(e);
            const va = a(fr, path), vb = b(fr, path), x = numOp(va, op, e), y = numOp(vb, op, e);
            return x === null || y === null ? null : f(x, y);
        };
        switch (op) {
            case "and": return (fr, path) => { tick(e); return truthy(a(fr, path)) && truthy(b(fr, path)); };
            case "or": return (fr, path) => { tick(e); return truthy(a(fr, path)) || truthy(b(fr, path)); };
            case "==": return (fr, path) => { tick(e); const x = a(fr, path), y = b(fr, path); return x === null || y === null ? false : x === y; };
            case "!=": return (fr, path) => { tick(e); const x = a(fr, path), y = b(fr, path); return x === null || y === null ? false : x !== y; };
            case "+": return (fr, path) => {
                tick(e);
                const va = a(fr, path), vb = b(fr, path);
                if (typeof va === "string" || typeof vb === "string")
                    return (0, objects_1.toText)(va) + (0, objects_1.toText)(vb);
                const x = numOp(va, op, e), y = numOp(vb, op, e);
                return x === null || y === null ? null : x + y;
            };
            case "<": return (fr, path) => { tick(e); const va = a(fr, path), vb = b(fr, path), x = numOp(va, op, e), y = numOp(vb, op, e); return x === null || y === null ? false : x < y; };
            case "<=": return (fr, path) => { tick(e); const va = a(fr, path), vb = b(fr, path), x = numOp(va, op, e), y = numOp(vb, op, e); return x === null || y === null ? false : x <= y; };
            case ">": return (fr, path) => { tick(e); const va = a(fr, path), vb = b(fr, path), x = numOp(va, op, e), y = numOp(vb, op, e); return x === null || y === null ? false : x > y; };
            case ">=": return (fr, path) => { tick(e); const va = a(fr, path), vb = b(fr, path), x = numOp(va, op, e), y = numOp(vb, op, e); return x === null || y === null ? false : x >= y; };
            case "-": return calc((x, y) => x - y);
            case "*": return calc((x, y) => x * y);
            case "/": return calc((x, y) => (y === 0 ? null : x / y));
            case "%": return calc((x, y) => (y === 0 ? null : x % y));
            case "^": return calc((x, y) => { const v = x ** y; return Number.isFinite(v) ? v : null; });
        }
        return calc(() => null);
    };
    // ---------- htf_eval (Via 0.7) ----------
    // Each (function, minutes) runs once per run, over every higher-timeframe bar the chart's bars make; a chart bar then
    // reads the value of a finished higher-timeframe bar before the one it sits in.
    const optionLists = new Map(p.body.flatMap((s) => (s.k === "input" && s.options ? [[s.name, s.options]] : [])));
    const htfRuns = new Map();
    const htfEval = (e, minutes, back, fr, path) => {
        if (opts.htfRun)
            (0, errors_1.fail)("htf_nested", e);
        const minsV = minutes(fr, path);
        const backV = back ? back(fr, path) : 1;
        if (!isNum(minsV) || minsV < 1)
            (0, errors_1.fail)("bad_length", e, { name: "htf_eval", got: (0, objects_1.toText)(minsV) });
        if (!isNum(backV) || backV < 1 || Math.floor(backV) !== backV)
            (0, errors_1.fail)("htf_back", e, { got: (0, objects_1.toText)(backV) });
        const name = e.args[1].name;
        const mins = Math.round(minsV);
        const key = `${name}|${mins}`;
        let h = htfRuns.get(key);
        if (!h) {
            // Higher-timeframe bars from the chart's bars, the way htf() builds them (weeks start on Monday).
            const ms = mins * 60_000, shift = ms % (7 * 864e5) === 0 ? 4 * 864e5 : 0;
            const hb = [], at = new Int32Array(n);
            let lastK = NaN;
            for (let j = 0; j < n; j++) {
                const k = Math.floor((bars.time[j] - shift) / ms);
                const b = hb[hb.length - 1];
                if (!b || k !== lastK) {
                    hb.push({ time: k * ms + shift, open: bars.open[j], high: bars.high[j], low: bars.low[j], close: bars.close[j], volume: bars.volume[j] });
                    lastK = k;
                }
                else {
                    b.high = Math.max(b.high, bars.high[j]);
                    b.low = Math.min(b.low, bars.low[j]);
                    b.close = bars.close[j];
                    b.volume = (b.volume ?? 0) + bars.volume[j];
                }
                at[j] = hb.length - 1;
            }
            // The function's own run shares this run's limits.
            const r = run((0, htf_1.htfProgram)(p, name, e), hb, {
                inputs: opts.inputs, symbol: opts.symbol, lower: opts.lower, htfRun: true,
                maxOps: Math.max(1, opsEnd - ops), maxMs: Math.max(1, endAt - Date.now()),
            });
            ops += r.ops;
            if (!r.ok)
                throw new errors_1.ViaFail(r.error);
            h = { at, vals: r.collected ?? [] };
            htfRuns.set(key, h);
            tick(e);
        }
        const k = h.at[i] - backV;
        return k >= 0 ? h.vals[k] ?? null : null;
    };
    // htf_run (Via 0.10): the same over the timeframe's own candles, however few of them the chart's bars make.
    const higherRuns = new Map();
    const htfRun = (e, minutes, back, fr, path) => {
        if (opts.htfRun)
            (0, errors_1.fail)("htf_nested", e);
        const min = minutes(fr, path), backV = back ? back(fr, path) : 1;
        if (!(0, higher_1.isHigherMinutes)(min))
            (0, errors_1.fail)("htf_minutes", e, { list: higher_1.HIGHER_MINUTES.join(", ") });
        if (!isNum(backV) || backV < 1 || Math.floor(backV) !== backV)
            (0, errors_1.fail)("htf_back", e, { got: (0, objects_1.toText)(backV) });
        callPos = e;
        const now = higherAt(min, i);
        if (!now)
            return null;
        const name = e.args[1].name, key = `${name}|${min}`;
        const at = now.kf + now.tail.filter((m) => m.end <= now.cut).length + 1 - backV;
        let vals = higherRuns.get(key);
        if (!vals) {
            const h = higherCols.get(min);
            // At the present the last candle is still forming: only the finished ones, as the newest bar knows them.
            let list = h.c;
            if (opts.higherLive !== undefined) {
                h.read.fresh();
                list = (0, higher_1.finishedBars)(h.c, higherAt(min, n - 1));
                h.read.fresh();
            }
            const r = run((0, htf_1.htfProgram)(p, name, e), list, {
                inputs: opts.inputs, symbol: opts.symbol, htfRun: true,
                maxOps: Math.max(1, opsEnd - ops), maxMs: Math.max(1, endAt - Date.now()),
            });
            ops += r.ops;
            if (!r.ok)
                throw new errors_1.ViaFail(r.error);
            higherRuns.set(key, (vals = r.collected ?? []));
            tick(e);
        }
        return at >= 0 ? vals[at] ?? null : null;
    };
    const NO_VIEWS = [];
    const call = (e, scope) => {
        const fname = (0, check_1.resolveFn)(e.name), id = e.id;
        if (fname === "option_text") {
            // The check made sure the argument names an options input.
            const nm = e.args[0].name, opt = optionLists.get(nm), at = placeOf(nm);
            return () => { tick(e); const v = env[at]; return opt && v !== undefined && isNum(v) ? opt[Math.trunc(v)] ?? null : null; };
        }
        if (fname === "htf_eval") {
            const minutes = expr(e.args[0], scope), back = e.args[2] ? expr(e.args[2], scope) : undefined;
            return (fr, path) => { tick(e); return htfEval(e, minutes, back, fr, path); };
        }
        if (fname === "htf_run") {
            const minutes = expr(e.args[0], scope), back = e.args[2] ? expr(e.args[2], scope) : undefined;
            return (fr, path) => { tick(e); return htfRun(e, minutes, back, fr, path); };
        }
        const user = fns.get(e.name), count = e.args.length;
        if (user) {
            const args = user.params.map((_, k) => expr(e.args[k], scope));
            return (fr, path) => {
                tick(e);
                // Its own let names start empty on every call.
                const code = bodyOf(user), own = new Array(code.frame.size).fill(null);
                for (let k = 0; k < args.length; k++)
                    own[code.params[k]] = args[k](fr, path);
                let inner = path.calls.get(id);
                if (!inner)
                    path.calls.set(id, (inner = newPath()));
                if (code.value)
                    return code.value(own, inner);
                // Via 0.5: a function of several lines.
                const saved = ret;
                ret = null;
                code.block(own, inner);
                const out = ret;
                ret = saved;
                return out;
            };
        }
        const f = builtins_1.FUNCS[fname];
        if (!f)
            return () => { tick(e); (0, errors_1.fail)("unknown_fn", e, { name: e.name, hint: "" }); };
        // A drawing tool draws on the newest bar only: before it, drawing calls do nothing (and their values may not exist yet).
        const lastOnly = tool && objects_1.DRAW_FNS.has(fname);
        const args = e.args.map((a) => expr(a, scope));
        // Arguments read back in time: the name they are written as, when they are a plain name.
        const past = e.args.map((a, k) => !!f.series?.includes(k)), anyPast = past.includes(true);
        const names = e.args.map((a) => (a.k === "name" && !scope.at.has(a.name) ? { at: placeOf(a.name), nm: a.name, sn: (0, check_1.resolveSeries)(a.name), bar: builtins_1.BAR_SERIES.includes((0, check_1.resolveSeries)(a.name)) } : null));
        return (fr, path) => {
            tick(e);
            if (lastOnly && i < n - 1)
                return 0;
            let at = path.slots.get(id);
            if (at === undefined)
                path.slots.set(id, (at = slotCount++));
            const s = (state[at] ??= { st: {}, bufs: [] });
            const vals = [];
            let views = NO_VIEWS;
            if (!anyPast)
                for (let k = 0; k < count; k++)
                    vals.push(args[k](fr, path));
            else {
                views = [];
                for (let k = 0; k < count; k++) {
                    if (!past[k]) {
                        vals.push(args[k](fr, path));
                        continue;
                    }
                    // history-backed view for plain names, buffered view for expressions
                    const a = names[k];
                    if (a) {
                        const { nm, sn } = a;
                        if (a.bar) {
                            views[k] = { full: true, at: (q) => seriesValue(sn, q) };
                            vals.push(seriesValue(sn, 0));
                            continue;
                        }
                        const h = hist.get(nm), c = env[a.at];
                        if (h) {
                            const cur = c ?? null;
                            views[k] = { full: true, at: (q) => (q === 0 ? cur : i - q >= 0 ? h[i - q] ?? null : null) };
                            vals.push(cur);
                            continue;
                        }
                        if (c !== undefined) {
                            views[k] = { full: true, at: () => c };
                            vals.push(c);
                            continue;
                        }
                    }
                    const v = args[k](fr, path);
                    const buf = (s.bufs[k] ??= { bar: -1, vals: [] });
                    if (buf.bar === i)
                        buf.vals[buf.vals.length - 1] = v;
                    else {
                        buf.vals.push(v);
                        buf.bar = i;
                    }
                    const arr = buf.vals;
                    views[k] = { full: false, at: (q) => (q < arr.length ? arr[arr.length - 1 - q] : null) };
                    vals.push(v);
                }
            }
            callPos = e;
            ctxCall = e;
            ctxVals = vals;
            ctxViews = views;
            ctx.i = i;
            ctx.st = s.st;
            return f.f(vals, ctx);
        };
    };
    // What a built-in function is given. One for the whole run: its arguments are worked out before it is called, and it
    // never runs script code, so two calls never overlap.
    let ctxCall, ctxVals, ctxViews;
    const ctx = {
        i: 0, bars, st: {}, fx, sym, other: otherValue, ltf: ltfValue, htfBars, feed: feedValue, feedLevels, feedEvents, eventsDropped, feedEventsSum, feedEventsHist, company: companyValue, filings: filingValue,
        trade: (name, tag) => (bt ? (name === null ? bt.count() : bt.read(name, tag === null && waiting_1.WAITING_FNS.includes(name) && !ctxCall.args.length ? "" : tagText(tag, ctxCall))) : null),
        opsUsed: () => ops, opsLeft: () => Math.max(0, opsEnd - ops),
        arg: (k) => {
            const vals = ctxVals;
            return ctxViews[k] ?? { full: false, at: (q) => (q === 0 ? vals[k] : null) };
        },
        num: (v, what) => { if (v === null)
            return null; if (typeof v !== "number")
            (0, errors_1.fail)("type_num", ctxCall, { op: what, got: kindOf(v) }); return v; },
        len: (v, name) => {
            if (!isNum(v) || v < 1 || Math.floor(v) !== v || v > 5000)
                (0, errors_1.fail)("bad_length", ctxCall, { name: ctxCall.name || name, got: v === null ? "none" : String(v) });
            return v;
        },
    };
    /** A number in a message: six decimals, and for a very small one (a coin priced 0.00001234) six meaningful digits. */
    const numText = (x) => (x !== 0 && Math.abs(x) < 0.01 ? x.toFixed(Math.min(20, 5 - Math.floor(Math.log10(Math.abs(x))))).replace(/\.?0+$/, "") : String(Math.round(x * 1e6) / 1e6));
    /** A message with its {names} filled in. */
    const interp = (msg, scope) => {
        const at = new Map([...msg.matchAll(/\{([^{}]+)\}/g)].map((m) => { const nm = m[1].trim(); return [nm, { own: scope.at.get(nm), env: placeOf(nm) }]; }));
        return (fr) => msg.replace(/\{([^{}]+)\}/g, (m, name) => {
            const nm = name.trim(), a = at.get(nm);
            try {
                const v = a.own !== undefined ? fr[a.own] : env[a.env];
                const x = v !== undefined ? v : builtinName(nm, { line: 0, col: 0 });
                return x === null ? "—" : typeof x === "number" ? numText(x) : String(x);
            }
            catch {
                return m;
            }
        });
    };
    // Via 0.5: what a statement list ended with, so break, continue and return reach their loop or function.
    const NEXT = 0, BREAK = 1, CONTINUE = 2, RETURN = 3;
    /** `inFn`: in a function of several lines, whose `let` names live in its frame. */
    const block = (list, scope, inFn = false) => {
        const steps = list.map((s) => step(s, scope, inFn)), count = steps.length;
        return (fr, path) => {
            for (let k = 0; k < count; k++) {
                const f = steps[k](fr, path);
                if (f !== NEXT)
                    return f;
            }
            return NEXT;
        };
    };
    const color = (e, fallback, scope) => {
        if (!e)
            return () => fallback;
        const c = expr(e, scope);
        return (fr) => { const v = c(fr, ROOT); return typeof v === "string" ? v : fallback; };
    };
    const step = (s, scope, inFn) => {
        switch (s.k) {
            case "input":
            case "option":
            case "info":
            case "fn": return () => { tick(s); return NEXT; };
            case "let": {
                // In a function of several lines a let name is the function's own; elsewhere it is the script's.
                const e = expr(s.e, scope), at = s.names.map((nm) => (inFn ? scope.at.get(nm) : placeOf(nm))), one = at.length === 1 ? at[0] : -1;
                return (fr, path) => {
                    tick(s);
                    const v = e(fr, path), to = inFn ? fr : env;
                    if (one >= 0)
                        to[one] = v;
                    else
                        for (let k = 0; k < at.length; k++)
                            to[at[k]] = Array.isArray(v) ? v[k] ?? null : null;
                    return NEXT;
                };
            }
            case "keep": {
                const e = expr(s.e, scope), at = placeOf(s.name);
                return (fr, path) => { tick(s); if (env[at] === undefined) {
                    const v = e(fr, path);
                    env[at] = v;
                } return NEXT; };
            }
            case "set": {
                const e = expr(s.e, scope), own = scope.at.get(s.name);
                if (own !== undefined)
                    return (fr, path) => { tick(s); const v = e(fr, path); fr[own] = v; return NEXT; };
                const at = placeOf(s.name);
                return (fr, path) => { tick(s); const v = e(fr, path); env[at] = v; return NEXT; };
            }
            case "draw": {
                const pl = plots[draws.indexOf(s)], e = expr(s.e, scope), col = s.color ? expr(s.color, scope) : null;
                return (fr, path) => {
                    tick(s);
                    const v = e(fr, path);
                    if (opts.reportOnly) {
                        col?.(fr, path);
                        return NEXT;
                    }
                    pl.values[i] = isNum(v) ? v : typeof v === "boolean" ? (v ? 1 : 0) : null;
                    if (col) {
                        const c = col(fr, path);
                        pl.colors[i] = typeof c === "string" ? c : null;
                        if (i === n - 1 && typeof c === "string")
                            pl.color = c;
                    }
                    if (i === 0 && col) {
                        const c = pl.colors[0];
                        if (c)
                            pl.color = c;
                    }
                    return NEXT;
                };
            }
            case "level": {
                const e = expr(s.e, scope), col = color(s.color, "#8c8578", scope);
                return (fr, path) => {
                    tick(s);
                    if (i === 0) {
                        const v = e(fr, path);
                        if (isNum(v))
                            levels.push({ value: v, name: s.label, color: col(fr), dashed: s.dashed });
                    }
                    return NEXT;
                };
            }
            case "mark": {
                const col = color(s.color, builtins_1.COLORS.blue, scope);
                return (fr) => {
                    tick(s);
                    const c = col(fr);
                    if (opts.reportOnly)
                        return NEXT;
                    marks.push({ bar: i, time: bars.time[i], where: s.where, text: s.text, color: c });
                    if (marks.length > MAX_MARKS && !warnings.some((w) => w.code === "limit_marks"))
                        warnings.push((0, errors_1.makeError)("limit_marks", s));
                    // The oldest go in chunks, so a mark on every bar stays fast; finish() cuts to exactly the limit.
                    if (marks.length > MAX_MARKS + 1024)
                        marks.splice(0, marks.length - MAX_MARKS);
                    return NEXT;
                };
            }
            case "paint": {
                const e = expr(s.color, scope);
                return (fr, path) => { tick(s); const c = e(fr, path); if (typeof c === "string" && !opts.reportOnly)
                    paints.push({ bar: i, color: c }); return NEXT; };
            }
            case "alert": {
                const text = interp(s.msg, scope);
                return (fr) => { tick(s); if (!opts.reportOnly)
                    alerts.push({ bar: i, time: bars.time[i], message: text(fr), src: s.msg }); return NEXT; };
            }
            case "if": {
                const tests = s.branches.map((b) => expr(b.c, scope)), count = tests.length;
                // Each part is made when it first runs: most of a big script waits for the last bar or a setting that is off.
                const bodies = new Array(count).fill(undefined);
                let other = null;
                return (fr, path) => {
                    tick(s);
                    for (let k = 0; k < count; k++)
                        if (truthy(tests[k](fr, path)))
                            return (bodies[k] ??= block(s.branches[k].body, scope, inFn))(fr, path);
                    return s.other ? (other ??= block(s.other, scope, inFn))(fr, path) : NEXT;
                };
            }
            case "repeat": {
                const from = expr(s.from, scope), to = expr(s.to, scope), at = scope.at.get(s.v) ?? scope.frame.size++;
                const body = block(s.body, { at: new Map(scope.at).set(s.v, at), frame: scope.frame }, inFn);
                return (fr, path) => {
                    tick(s);
                    const a = numOp(from(fr, path), "repeat", s), b = numOp(to(fr, path), "repeat", s);
                    if (a === null || b === null)
                        return NEXT;
                    const by = a <= b ? 1 : -1;
                    let count = 0, f = NEXT;
                    for (let v = a; by > 0 ? v <= b : v >= b; v += by) {
                        if (++count > LOOP_LIMIT)
                            (0, errors_1.fail)("loop_limit", s);
                        fr[at] = v;
                        f = body(fr, path);
                        if (f === BREAK || f === RETURN)
                            break;
                    }
                    return f === RETURN ? f : NEXT;
                };
            }
            case "while": {
                const test = expr(s.c, scope), body = block(s.body, scope, inFn);
                return (fr, path) => {
                    tick(s);
                    let count = 0;
                    while (truthy(test(fr, path))) {
                        if (++count > LOOP_LIMIT)
                            (0, errors_1.fail)("loop_limit", s);
                        const f = body(fr, path);
                        if (f === BREAK)
                            break;
                        if (f === RETURN)
                            return f;
                    }
                    return NEXT;
                };
            }
            case "break": return () => { tick(s); return BREAK; };
            case "continue": return () => { tick(s); return CONTINUE; };
            case "return": {
                const e = s.e ? expr(s.e, scope) : null;
                return (fr, path) => { tick(s); const v = e ? e(fr, path) : null; ret = v; return RETURN; };
            }
            case "order": {
                const size = s.size ? expr(s.size, scope) : null, tag = tagOf(s.tag, scope);
                if (!s.at)
                    return (fr, path) => { tick(s); const v = size ? numOp(size(fr, path), s.side, s) : null; bt?.order(s.side, v, tag(fr, path) ?? ""); return NEXT; };
                const { type } = s.at, price = expr(s.at.price, scope), expires = s.at.expires ? expr(s.at.expires, scope) : null;
                return (fr, path) => {
                    tick(s);
                    const v = size ? numOp(size(fr, path), s.side, s) : null, at = numOp(price(fr, path), type, s);
                    const bars = expires ? numOp(expires(fr, path), "expires", s) : undefined;
                    bt?.wait((0, waiting_1.newWaiting)(s.side, type, at, v, bars, i), tag(fr, path) ?? "");
                    return NEXT;
                };
            }
            case "cancel": {
                const tag = tagOf(s.tag, scope);
                return (fr, path) => { tick(s); bt?.cancel(s.side, tag(fr, path)); return NEXT; };
            }
            case "exit": {
                const tag = tagOf(s.tag, scope);
                return (fr, path) => { tick(s); bt?.order("exit", null, tag(fr, path)); return NEXT; };
            }
            case "stop":
            case "target": {
                const e = expr(s.e, scope), k = s.k, tag = tagOf(s.tag, scope);
                return (fr, path) => { tick(s); const v = numOp(e(fr, path), k, s), of = tag(fr, path) ?? ""; if (v !== null)
                    bt?.protect(k, v, of); return NEXT; };
            }
            case "match": {
                const e = expr(s.e, scope);
                return (fr, path) => { tick(s); if (!truthy(e(fr, path)))
                    matched = false; return NEXT; };
            }
            case "column": {
                const e = expr(s.e, scope), col = s.color ? expr(s.color, scope) : null, k = s.idx;
                // Every bar works the value out, so averages and counts inside it are whole on the newest one.
                return (fr, path) => {
                    tick(s);
                    const v = e(fr, path), c = col ? col(fr, path) : null;
                    if (i !== n - 1)
                        return NEXT;
                    cells[k] = isNum(v) || typeof v === "string" || typeof v === "boolean" ? (typeof v === "string" ? v.slice(0, 60) : v) : null;
                    cellColors[k] = typeof c === "string" ? c : null;
                    return NEXT;
                };
            }
            case "expr": {
                const e = expr(s.e, scope);
                return (fr, path) => { tick(s); e(fr, path); return NEXT; };
            }
        }
    };
    const bodies = new Map();
    const bodyOf = (f) => {
        let b = bodies.get(f.name);
        if (!b) {
            const at = new Map(), frame = { size: 0 };
            for (const nm of [...f.params, ...(f.block ? fnLets(f) : [])])
                if (!at.has(nm))
                    at.set(nm, frame.size++);
            const scope = { at, frame };
            b = { ...(f.block ? { block: block(f.block, scope, true) } : { value: expr(f.body, scope) }), frame, params: f.params.map((nm) => at.get(nm)) };
            bodies.set(f.name, b);
        }
        return b;
    };
    const top = { size: 0 };
    const script = block(p.body, { at: new Map(), frame: top });
    while (env.length < places.size)
        env.push(undefined);
    const topFrame = new Array(top.size).fill(null);
    const letsAt = lets.map(placeOf), histAt = [...hist].map(([nm, h]) => [placeOf(nm), h]);
    const startBar = () => { matched = true; for (const at of letsAt)
        env[at] = null; };
    const endBar = () => { for (const [at, h] of histAt)
        h[i] = env[at] ?? null; };
    // ---------- replay (`ahead`, `closed`) ----------
    // The script's own run goes on candle by candle. At each one the newest-bar part (`last`) runs on a copy of
    // everything the script holds, its answer is kept, and the copy is thrown away.
    const replay = (p.kind === "indicator" || screener) && !opts.reportOnly && !opts.htfRun && Array.isArray(input) && n > 0;
    const closed = replay && !!opts.closed && waitsForClose(p);
    const ahead = replay ? opts.ahead ?? [] : [];
    const barOnce = () => { startBar(); script(topFrame, ROOT); endScreen(); };
    const settle = endBar;
    const load = (b) => {
        bars.time.push(b.time);
        bars.open.push(b.open);
        bars.high.push(b.high);
        bars.low.push(b.low);
        bars.close.push(b.close);
        bars.volume.push(b.volume ?? 0);
        n++;
        fresh();
    };
    const unload = () => { bars.time.pop(); bars.open.pop(); bars.high.pop(); bars.low.pop(); bars.close.pop(); bars.volume.pop(); n--; fresh(); };
    /** What was worked out for the bars as they were. */
    const fresh = () => { otherIdx.clear(); feedIdx.clear(); htfRuns.clear(); for (const h of higherCols.values())
        h.read.fresh(); };
    const grow = () => { for (const pl of plots)
        while (pl.values.length < n) {
            pl.values.push(null);
            pl.colors.push(null);
        } };
    /** Runs bar `i` as the newest on a copy of the script's state and gives its answer; the state is left as it was. */
    const asNewest = () => {
        const kept = { env, state, objects, perType, panelStates, nextId, marks, paints, alerts, warnings, ops, ret, matched, wasMatched };
        const colors = plots.map((pl) => pl.color);
        const seen = new Map();
        const lens = [];
        env = copyOf(env, seen);
        state = [];
        for (let k = 0; k < kept.state.length; k++) {
            const s = kept.state[k];
            // The buffers only ever grow at their end: shared, and cut back afterwards.
            if (s)
                state[k] = ({ st: copyOf(s.st, seen), bufs: s.bufs.map((b) => { lens.push([b.vals, b.vals.length]); return { bar: b.bar, vals: b.vals }; }) });
        }
        objects = copyOf(objects, seen);
        perType = copyOf(perType, seen);
        panelStates = copyOf(panelStates, seen);
        marks = [];
        paints = [];
        alerts = [];
        warnings = [...warnings];
        try {
            barOnce();
            return { marks, paints, alerts, warnings, colors: plots.map((pl) => pl.color), row: plots.map((pl) => [pl.values[i], pl.colors[i]]), ...finish() };
        }
        finally {
            for (const [vals, len] of lens)
                vals.length = len;
            ({ env, state, objects, perType, panelStates, nextId, marks, paints, alerts, warnings, ops, ret, matched, wasMatched } = kept);
            plots.forEach((pl, k) => { pl.color = colors[k]; pl.values[i] = null; pl.colors[i] = null; });
        }
    };
    const replayRun = () => {
        holdLast = true;
        for (i = 0; i < n - 1; i++) {
            barOnce();
            settle();
        }
        const gap = n > 1 ? Math.max(1, Math.min(...bars.time.slice(-6).map((t, k, a) => (k ? t - a[k - 1] : Infinity)))) : 60_000;
        const of = (list, bar) => { let k = list.length; while (k && list[k - 1].bar >= bar)
            k--; return list.slice(k); };
        const before = (list) => list.filter((m) => m.bar < i);
        /** The answer with the newest loaded bar as the last one shown; the script's own run then stands after that bar. */
        const answer = () => {
            grow();
            if (!closed) {
                holdLast = false;
                let a;
                try {
                    a = asNewest();
                }
                finally {
                    holdLast = true;
                }
                barOnce();
                settle();
                return a;
            }
            barOnce();
            settle();
            // The bar is finished, so the script reads it as an ordinary one, and the next candle has just opened at its close.
            const at = i, row = plots.map((pl) => [pl.values[at], pl.colors[at]]);
            const c = bars.close[at];
            load({ time: bars.time[at] + gap, open: c, high: c, low: c, close: c, volume: 0 });
            grow();
            i = at + 1;
            holdLast = false;
            justOpened = true;
            let a;
            try {
                a = asNewest();
            }
            finally {
                holdLast = true;
                justOpened = false;
                unload();
                i = at;
                for (const pl of plots) {
                    pl.values.length = n;
                    pl.colors.length = n;
                }
            }
            return { ...a, row, marks: of(marks, at), paints: of(paints, at), alerts: of(alerts, at) };
        };
        const first = answer();
        const base = {
            ok: true,
            plots: plots.map((pl, k) => {
                const values = pl.values.slice(0, n), colors = pl.colors.slice(0, n);
                [values[n - 1], colors[n - 1]] = first.row[k];
                return { ...pl, color: first.colors[k], values, colors };
            }),
            levels: [...levels],
            marks: [...before(marks), ...first.marks].slice(-MAX_MARKS),
            paints: [...before(paints), ...first.paints], alerts: [...before(alerts), ...first.alerts],
            drawings: first.drawings, panel: first.panel, ...(first.panels ? { panels: first.panels } : {}), warnings: first.warnings, ops,
        };
        if (!ahead.length)
            return base;
        const steps = [];
        let drawn = new Map(first.drawings.map((d) => [d.id, d]));
        let panelText = JSON.stringify([first.panel, first.panels]);
        // Time of its own, and for each candle as much work as the whole run may do: a script near its limits still
        // gives the candles that fit.
        endAt = Date.now() + (opts.aheadMs ?? 2000);
        try {
            for (const b of ahead) {
                if (Date.now() > endAt)
                    break;
                ops = 0;
                opsEnd = maxOps;
                const was = i;
                const prev = { row: plots.map((pl) => [pl.values[was], pl.colors[was]]), marks: of(marks, was), paints: of(paints, was), alerts: of(alerts, was) };
                load(b);
                i = n - 1;
                const a = answer();
                const now = new Map(a.drawings.map((d) => [d.id, d]));
                const text = JSON.stringify([a.panel, a.panels]);
                steps.push({
                    bar: i, time: b.time, prev, row: a.row, colors: a.colors, marks: a.marks, paints: a.paints, alerts: a.alerts,
                    set: a.drawings.filter((d) => !same(drawn.get(d.id), d)), del: [...drawn.keys()].filter((id) => !now.has(id)),
                    ...(text === panelText ? {} : { panel: a.panel, panels: a.panels ?? null }),
                });
                drawn = now;
                panelText = text;
            }
        }
        catch (x) {
            if (!(x instanceof errors_1.ViaFail))
                throw x; // out of time or work: the candles so far stand
        }
        return { ...base, ahead: steps };
    };
    try {
        if (closed || ahead.length)
            return replayRun();
        // A drawing tool keeps only what the newest bar draws; when nothing needs the bars before, only that bar runs.
        for (i = tool && n > 0 && lastBarOnly(p) ? n - 1 : 0; i < n; i++) {
            startBar();
            bt?.beforeBar(i, bars);
            script(topFrame, ROOT);
            endScreen();
            endBar();
            bt?.afterBar(i, bars);
        }
    }
    catch (x) {
        if (x instanceof errors_1.ViaFail) {
            return { ok: false, error: x.err, plots, levels, marks, paints, alerts, ...finish(), warnings, ops, done: i, report: reported() };
        }
        throw x;
    }
    const collected = opts.htfRun ? { collected: hist.get(htf_1.HTF_VALUE) ?? [] } : {};
    const screen = screener && n > 0 ? { screen: { match: matched, cells, ...(cellColors.some(Boolean) ? { colors: cellColors } : {}) } } : {};
    return { ok: true, plots, levels, marks, paints, alerts, ...finish(), warnings, ops, report: reported(), ...collected, ...screen };
}
/** Hover texts of all objects together stay within MAX_TIPS_TOTAL characters: the oldest objects lose theirs first. */
function withinTips(list) {
    let left = objects_1.MAX_TIPS_TOTAL;
    for (let k = list.length - 1; k >= 0; k--) {
        const t = list[k].tip;
        if (!t)
            continue;
        if (t.length > left) {
            left = 0;
            const d = { ...list[k] };
            delete d.tip;
            list[k] = d;
        }
        else
            left -= t.length;
    }
    return list;
}
/** Whether two drawings are the same in every part. */
function same(a, b) {
    if (!a)
        return false;
    const x = a, y = b;
    for (const k in y)
        if (x[k] !== y[k] && JSON.stringify(x[k]) !== JSON.stringify(y[k]))
            return false;
    for (const k in x)
        if (!(k in y))
            return false;
    return true;
}
// ---------- backtester ----------
/** Whether a script writes orders that wait for their price. */
function hasWaiting(p) {
    const look = (v) => {
        if (!v || typeof v !== "object")
            return false;
        if (Array.isArray(v))
            return v.some(look);
        const s = v;
        return (s.k === "order" && !!s.at) || look(s.body) || look(s.branches) || look(s.other);
    };
    return look(p.body);
}
/** One trade at a time, or a book of several when the script asks for it with `option max_positions`. */
function backtestOf(o, n, magnify, onCut) {
    const max = typeof o.max_positions === "number" ? o.max_positions : 1;
    if (max <= 1)
        return newBacktest(o, n, magnify);
    const num = (v, ok, or) => (typeof v === "number" && ok(v) ? v : or);
    return (0, book_1.newBook)({
        capital: num(o.capital, (x) => x > 0, 10000), feePct: num(o.fee, (x) => x >= 0, 0), shorts: o.shorts !== false, max,
        // Unless the script says otherwise, the trades share the account equally.
        size: num(o.size, (x) => x > 0, 100 / max),
    }, n, magnify, onCut);
}
function newBacktest(o, n, magnify) {
    const capital = typeof o.capital === "number" && o.capital > 0 ? o.capital : 10000;
    const feePct = typeof o.fee === "number" && o.fee >= 0 ? o.fee : 0;
    const defSize = typeof o.size === "number" && o.size > 0 ? o.size : 100;
    const shorts = o.shorts !== false;
    let cash = capital, qty = 0; // qty > 0 long, < 0 short
    let entryPrice = 0, entryBar = -1, entryTime = 0;
    let stop = null, target = null;
    let pending = null;
    let pendingStop = null, pendingTarget = null;
    /** The bar the two above were written on. */
    let givenOn = -1;
    const orders = (0, waiting_1.noOrders)();
    /** What the bar's last entry order was: a stop or target after it is about that order. */
    let about = null;
    let by;
    let curBar = 0, lastClose = 0;
    const list = [];
    const equity = new Array(n).fill(capital);
    const fee = (notional) => (Math.abs(notional) * feePct) / 100;
    const eq = (price) => cash + qty * price;
    const close = (price, bar, time, reason) => {
        if (qty === 0)
            return;
        const side = qty > 0 ? "long" : "short";
        const q = Math.abs(qty);
        const entryFee = fee(q * entryPrice), exitFee = fee(q * price);
        cash += qty * price - exitFee;
        const gross = side === "long" ? (price - entryPrice) * q : (entryPrice - price) * q;
        const profit = gross - entryFee - exitFee;
        list.push({ side, qty: q, entryBar, entryTime, entryPrice, exitBar: bar, exitTime: time, exitPrice: price, profit, pct: (profit / (q * entryPrice)) * 100, reason, ...(by ? { by } : {}) });
        qty = 0;
        by = undefined;
        stop = target = null;
    };
    const open = (side, sizePct, price, bar, time) => {
        const e = eq(price);
        if (e <= 0 || price <= 0)
            return;
        const q = (e * Math.min(sizePct, 100)) / 100 / price;
        qty = side === "long" ? q : -q;
        cash -= qty * price + fee(q * price);
        entryPrice = price;
        entryBar = bar;
        entryTime = time;
        stop = pendingStop;
        target = pendingTarget;
        pendingStop = pendingTarget = null;
    };
    return {
        series: {
            position: () => (qty > 0 ? 1 : qty < 0 ? -1 : 0),
            entry_price: () => (qty !== 0 ? entryPrice : null),
            bars_in_trade: () => (qty !== 0 ? curBar - entryBar : 0),
            equity: () => eq(lastClose),
            profit: () => (qty !== 0 ? qty * (lastClose - entryPrice) : 0),
        },
        // The check keeps tags out of an expert with one trade.
        read: (name, _tag) => (name === "waiting_buy" ? orders.buy?.price ?? null : name === "waiting_sell" ? orders.sell?.price ?? null : null),
        count: () => (qty !== 0 ? 1 : 0),
        order(kind, size, _tag) {
            pending = { kind, size };
            if (kind === "exit")
                return;
            about = "market";
            for (const w of [orders.buy, orders.sell])
                if (w && (w.bar < curBar || w.side === kind))
                    (0, waiting_1.drop)(orders, w.side);
        },
        wait(w, _tag) {
            if (!w)
                return;
            if (givenOn === curBar && about === null) {
                w.stop = pendingStop;
                w.target = pendingTarget;
                pendingStop = pendingTarget = null;
            }
            (0, waiting_1.place)(orders, w);
            about = w;
        },
        cancel(side, _tag) {
            (0, waiting_1.drop)(orders, side);
            if (about && about !== "market" && orders[about.side] !== about)
                about = null;
        },
        protect(kind, v, _tag) {
            if (about && about !== "market") {
                about[kind] = v;
                return;
            }
            if (qty !== 0 && !(pending && pending.kind !== "exit")) {
                if (kind === "stop")
                    stop = v;
                else
                    target = v;
            }
            else if (!about && orders.last)
                orders.last[kind] = v;
            else {
                givenOn = curBar;
                if (kind === "stop")
                    pendingStop = v;
                else
                    pendingTarget = v;
            }
        },
        beforeBar(i, b) {
            curBar = i;
            lastClose = b.close[i];
            about = null;
            const px = b.open[i], t = b.time[i];
            if (pending) {
                const p = pending;
                pending = null;
                if (p.kind === "exit")
                    close(px, i, t, "exit");
                else if (p.kind === "buy") {
                    if (qty < 0)
                        close(px, i, t, "signal");
                    if (qty === 0)
                        open("long", p.size ?? defSize, px, i, t);
                }
                else {
                    if (qty > 0)
                        close(px, i, t, "signal");
                    if (qty === 0 && shorts)
                        open("short", p.size ?? defSize, px, i, t);
                }
            }
            if (qty !== 0)
                (0, waiting_1.drop)(orders, qty > 0 ? "buy" : "sell");
            if ((0, waiting_1.anyWaiting)(orders)) {
                const h = {
                    held: () => qty, stop: () => stop, target: () => target,
                    close: (price, reason) => close(price, i, t, reason),
                    open: (w, price) => {
                        if (w.side === "sell" && !shorts)
                            return;
                        pendingStop = w.stop;
                        pendingTarget = w.target;
                        open(w.side === "buy" ? "long" : "short", w.size ?? defSize, price, i, t);
                        pendingStop = pendingTarget = null;
                        if (qty !== 0)
                            by = w.type;
                    },
                };
                (0, waiting_1.walk)(h, orders, { open: px, high: b.high[i], low: b.low[i], close: b.close[i] }, magnify && (() => magnify(i)));
                (0, waiting_1.expire)(orders, i);
            }
            else if (qty !== 0) {
                const long = qty > 0;
                const hitStop = stop !== null && (long ? b.low[i] <= stop : b.high[i] >= stop);
                const hitTarget = target !== null && (long ? b.high[i] >= target : b.low[i] <= target);
                let stopFirst = true;
                if (hitStop && hitTarget && magnify) {
                    // Both inside one bar: the smaller candles tell which came first.
                    for (const sb of magnify(i) ?? []) {
                        const s1 = long ? sb.low <= stop : sb.high >= stop, t1 = long ? sb.high >= target : sb.low <= target;
                        if (s1 || t1) {
                            stopFirst = s1;
                            break;
                        }
                    }
                }
                if (hitStop && stopFirst)
                    close(long ? Math.min(px, stop) : Math.max(px, stop), i, t, "stop");
                else if (hitTarget)
                    close(long ? Math.max(px, target) : Math.min(px, target), i, t, "target");
            }
        },
        afterBar(i, b) { equity[i] = eq(b.close[i]); },
        report(b) {
            const last = b.close.length - 1;
            let openTrade = null;
            if (qty !== 0 && last >= 0) {
                const q = Math.abs(qty), px = b.close[last];
                const profit = (qty > 0 ? px - entryPrice : entryPrice - px) * q - fee(q * entryPrice) - fee(q * px);
                openTrade = { side: qty > 0 ? "long" : "short", qty: q, entryBar, entryTime, entryPrice, exitBar: last, exitTime: b.time[last], exitPrice: px, profit, pct: (profit / (q * entryPrice)) * 100, reason: "end", ...(by ? { by } : {}) };
            }
            return (0, book_1.reportOf)(capital, list, equity, openTrade ? [openTrade] : []);
        },
    };
}
