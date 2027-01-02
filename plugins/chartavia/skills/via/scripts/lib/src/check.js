"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MAX_TOOL_POINTS = exports.MAX_LEVEL = exports.MAX_DRAW = void 0;
exports.resolveFn = resolveFn;
exports.resolveSeries = resolveSeries;
exports.check = check;
const builtins_1 = require("./builtins");
const errors_1 = require("./errors");
const lexer_1 = require("./lexer");
const objects_1 = require("./objects");
const other_1 = require("./other");
const lower_1 = require("./lower");
const higher_1 = require("./higher");
const feed_1 = require("./feed");
const named_1 = require("./named");
const screen_1 = require("./screen");
const book_1 = require("./book");
const waiting_1 = require("./waiting");
const company_1 = require("./company");
const htf_1 = require("./htf");
const OPTIONS = ["capital", "fee", "size", "shorts", "max_positions"];
const INFO_FIELDS = ["version", "author", "description", "license", "homepage", "id", "credit", "source"];
/** Info fields only a screener has: the market and the timeframe it starts with. */
const SCREENER_INFO = ["market", "timeframe"];
/** Functions that need candles a whole-market scan does not bring. */
const NOT_IN_SCREENER = ["ltf", "htf_bars", "htf_run", "feed", "feed_levels", "feed_events"];
/** `draw` lines and `level` lines a script may declare (Via 0.7.1; 16 and 8 before). */
exports.MAX_DRAW = 32, exports.MAX_LEVEL = 32;
/** Most chart points a drawing tool may ask the member to click. */
exports.MAX_TOOL_POINTS = 8;
function resolveFn(name) { return builtins_1.FUNC_AR[name] ?? name; }
function resolveSeries(name) { return builtins_1.SERIES_AR[name] ?? name; }
function check(p) {
    const errs = [];
    const err = (code, pos, args = {}) => errs.push((0, errors_1.makeError)(code, pos, args));
    const expert = p.kind === "expert";
    const builtinNames = new Set([
        ...builtins_1.BAR_SERIES, ...Object.keys(builtins_1.SERIES_AR), ...Object.keys(builtins_1.COLORS), ...Object.keys(builtins_1.CONSTANTS),
        ...(expert ? builtins_1.POSITION_SERIES : []),
    ]);
    const reserved = new Set([...builtinNames, ...builtins_1.POSITION_SERIES, ...Object.keys(builtins_1.FUNCS), ...Object.keys(builtins_1.FUNC_AR)]);
    // Functions added in v0.2 (len, get, hour, ...) may still name a variable, so v0.1 scripts that used them keep working.
    // Calls and names are looked up separately, so `len(xs)` still means the function.
    const v02 = new Set([...Object.keys(objects_1.OBJECT_FUNCS), ...Object.keys(objects_1.OBJECT_FUNC_AR)]);
    const reservedVar = (n) => reserved.has(n) && (!v02.has(n) || builtins_1.POSITION_SERIES.includes(n));
    /** Later functions a script's own function may already be named after: it stays the script's. */
    const yields = (fn) => fn === "open_trades" || waiting_1.WAITING_FNS.includes(fn);
    const later = (fn) => yields(fn) || company_1.COMPANY_FNS.includes(fn);
    const globals = new Set();
    const keeps = new Set();
    /** Top-level let names: Via 0.5 lets `:=` change them too (they still start again on every bar). */
    const letNames = new Set();
    const userFns = new Map();
    let draws = 0, levels = 0, columns = 0, sorts = 0;
    // other(): the symbol must be known before the run (the chart fetches its candles first), so it is written in
    // quotes or comes from a symbol input.
    const optionInputs = new Set(p.body.flatMap((s) => (s.k === "input" && s.options ? [s.name] : [])));
    const symbolInputs = new Set(p.body.flatMap((s) => (s.k === "input" && s.symbol ? [s.name] : [])));
    const otherSyms = new Set();
    // ltf(): the smaller timeframe must be known before the run too: a number, or a plain number input.
    const numberInputs = new Set(p.body.flatMap((s) => (s.k === "input" && typeof s.def === "number" && !s.options && !s.time && !s.point ? [s.name] : [])));
    const lowerTfs = new Set();
    // htf_bars() and htf_run(): the same.
    const higherTfs = new Set();
    // feed(): the feed's name is written in quotes, so the host knows which feeds to load before the run.
    const feedSet = new Set();
    // htf_eval(minutes, fn): the functions it runs on the higher timeframe, checked once the whole script is read.
    const htfCalls = [];
    // Several trades at once (Via 0.12): the tags orders carry, and every place that speaks of a trade, checked at the end.
    const positions = p.body.reduce((k, s) => (s.k === "option" && s.name === "max_positions" ? Number(s.v) : k), 1);
    const orderTags = new Set();
    /** `free`: an order whose tag is worked out while the script runs, so any tag may be right. */
    const orders = { any: 0, plain: 0, free: false };
    const tradeUses = [];
    const ofTrade = (what, tag, pos) => { tradeUses.push({ what, tag, pos }); };
    const define = (name, pos, scope) => {
        if (reservedVar(name) || Object.hasOwn(lexer_1.KEYWORDS, name))
            err("reserved", pos, { name });
        else if (scope.has(name) || globals.has(name) || userFns.has(name))
            err("redefined", pos, { name });
        scope.add(name);
    };
    const expr = (e, locals, inFn, wantTuple = 0) => {
        switch (e.k) {
            case "num":
            case "bool":
            case "str":
            case "none": return;
            case "name": {
                if (locals.has(e.name) || globals.has(e.name))
                    return;
                if (expert && book_1.TRADE_FNS.includes(e.name) && e.name !== "profit")
                    ofTrade(e.name, undefined, e);
                if (builtinNames.has(e.name))
                    return;
                if (builtins_1.POSITION_SERIES.includes(e.name)) {
                    err("expert_only", e, { what: e.name });
                    return;
                }
                if (builtins_1.FUNCS[resolveFn(e.name)] || userFns.has(e.name)) {
                    err("expected", e, { what: `"${e.name}(...)"`, found: `"${e.name}"` });
                    return;
                }
                err("unknown_name", e, { name: e.name, hint: (0, errors_1.closest)(e.name, [...locals, ...globals, ...builtinNames]) ?? "" });
                return;
            }
            case "un":
                expr(e.e, locals, inFn);
                return;
            case "bin":
                expr(e.a, locals, inFn);
                expr(e.b, locals, inFn);
                return;
            case "cond":
                expr(e.c, locals, inFn);
                expr(e.a, locals, inFn);
                expr(e.b, locals, inFn);
                return;
            case "call": {
                const fname = resolveFn(e.name);
                const f = later(fname) && userFns.has(e.name) ? undefined : builtins_1.FUNCS[fname];
                if (f && !expert && (book_1.TRADE_FNS.includes(fname) || yields(fname))) {
                    err("expert_only", e, { what: e.name });
                    return;
                }
                if (book_1.TRADE_FNS.includes(fname) && e.args.length)
                    ofTrade(fname, e.args[0], e);
                if (f && waiting_1.WAITING_FNS.includes(fname))
                    ofTrade(fname, e.args[0], e);
                if (fname === "option_text") {
                    const a = e.args[0];
                    if (e.args.length !== 1 || a.k !== "name" || locals.has(a.name) || !optionInputs.has(a.name))
                        err("option_text", a ?? e);
                    return;
                }
                if (f && company_1.COMPANY_FNS.includes(fname)) {
                    if (p.kind !== "screener") {
                        err("screener_only", e, { what: e.name });
                        return;
                    }
                    const a = e.args[0], list = fname === "company" ? company_1.COMPANY_FIELDS : company_1.FILING_KINDS;
                    if (a && (a.k !== "str" || !list.includes(a.v)))
                        err(fname === "company" ? "company_field" : "filing_kind", a, { name: e.name, list: list.join(", ") });
                }
                if (p.kind === "screener" && (NOT_IN_SCREENER.includes(fname) || fname.startsWith("feed_")))
                    err("not_in_screener", e, { what: e.name });
                if ((fname === "htf_bars" || fname === "htf_run") && p.kind === "tool")
                    err("not_in_tool", e, { what: e.name });
                else if ((fname === "htf_bars" || fname === "htf_run") && e.args.length > (0, higher_1.minutesArg)(fname)) {
                    const a = e.args[(0, higher_1.minutesArg)(fname)];
                    if (a.k === "num" && (0, higher_1.isHigherMinutes)(a.v))
                        higherTfs.add(String(a.v));
                    else if (a.k === "name" && numberInputs.has(a.name) && !locals.has(a.name))
                        higherTfs.add(`input:${a.name}`);
                    else
                        err("htf_minutes", a, { list: higher_1.HIGHER_MINUTES.join(", ") });
                    if (higherTfs.size > higher_1.MAX_HIGHER)
                        err("too_many", e, { what: "timeframes in htf_bars and htf_run", max: higher_1.MAX_HIGHER });
                }
                if (fname === "htf_eval" || fname === "htf_run") {
                    if (e.args.length < 2 || e.args.length > 3)
                        err("arity", e, { name: e.name, want: "2-3", got: e.args.length });
                    const a = e.args[1];
                    if (a && a.k === "name" && !locals.has(a.name) && !globals.has(a.name))
                        htfCalls.push({ name: a.name, pos: a });
                    else if (a)
                        err("htf_fn", a);
                    expr(e.args[0], locals, inFn);
                    if (e.args[2])
                        expr(e.args[2], locals, inFn);
                    if (wantTuple > 1)
                        err("not_tuple", e, { name: e.name });
                    return;
                }
                if (f) {
                    if (f.effect && inFn)
                        err("not_in_fn", e, { what: e.name });
                    if (e.args.length < f.min || e.args.length > f.max) {
                        err("arity", e, { name: e.name, want: f.min === f.max ? f.min : `${f.min}-${f.max}`, got: e.args.length });
                    }
                    if (fname === "other" && e.args.length) {
                        const a = e.args[0];
                        if (a.k === "str")
                            otherSyms.add((0, other_1.normalizeSymbol)(a.v));
                        else if (a.k === "name" && symbolInputs.has(a.name) && !locals.has(a.name))
                            otherSyms.add(`input:${a.name}`);
                        else
                            err("other_symbol", a);
                        if (otherSyms.size > other_1.MAX_OTHERS)
                            err("too_many", e, { what: "other symbols", max: other_1.MAX_OTHERS });
                    }
                    // A drawing tool's objects are one drawing the member selects and drags: they have no hover of their own.
                    if (p.kind === "tool")
                        for (const nm of ["tooltip", "show_on_hover"]) {
                            const at = (0, named_1.placeOfNamed)(fname, nm), a = at === undefined ? undefined : e.args[at];
                            if (a && a.k !== "none")
                                err("not_in_tool", a, { what: nm });
                        }
                    if (fname === "retip" && p.kind === "tool")
                        err("not_in_tool", e, { what: e.name });
                    if (fname === "ltf" && p.kind === "tool")
                        err("not_in_tool", e, { what: e.name });
                    else if (fname === "ltf" && e.args.length > 1) {
                        const a = e.args[1];
                        if (a.k === "num" && (0, lower_1.isLowerMinutes)(a.v))
                            lowerTfs.add(String(a.v));
                        else if (a.k === "name" && numberInputs.has(a.name) && !locals.has(a.name))
                            lowerTfs.add(`input:${a.name}`);
                        else
                            err("ltf_minutes", a, { list: lower_1.LOWER_MINUTES.join(", ") });
                        if (lowerTfs.size > lower_1.MAX_LOWER)
                            err("too_many", e, { what: "smaller timeframes", max: lower_1.MAX_LOWER });
                    }
                    if ((fname === "feed" || fname === "feed_levels" || fname === "feed_events") && e.args.length) {
                        const a = e.args[0];
                        if (a.k === "str" && feed_1.FEED_NAME_RE.test(a.v))
                            feedSet.add(a.v);
                        else
                            err("feed_name", a);
                        if (feedSet.size > feed_1.MAX_FEEDS)
                            err("too_many", e, { what: "feeds", max: feed_1.MAX_FEEDS });
                    }
                    if (f.tuple && wantTuple === 0)
                        err("tuple_needed", e, { name: e.name });
                    else if (f.tuple && wantTuple !== f.tuple)
                        err("tuple_count", e, { name: e.name, want: f.tuple, got: wantTuple });
                    else if (!f.tuple && wantTuple > 1)
                        err("not_tuple", e, { name: e.name });
                }
                else if (userFns.has(e.name)) {
                    const want = userFns.get(e.name);
                    if (e.args.length !== want)
                        err("arity", e, { name: e.name, want, got: e.args.length });
                    if (wantTuple > 1)
                        err("not_tuple", e, { name: e.name });
                }
                else if (globals.has(e.name) || locals.has(e.name) || builtinNames.has(e.name)) {
                    err("not_fn", e, { name: e.name });
                }
                else {
                    err("unknown_fn", e, { name: e.name, hint: (0, errors_1.closest)(fname, [...Object.keys(builtins_1.FUNCS), ...userFns.keys()]) ?? "" });
                }
                for (const a of e.args)
                    expr(a, locals, inFn);
                return;
            }
        }
    };
    // Via 0.5: how many loops the statement sits in (break/continue need one), and whether it is in a function of several
    // lines (return needs one; its `let`s are its own).
    let loops = 0, inBlockFn = false;
    const block = (list, top, locals) => {
        for (const s of list)
            stmt(s, top, locals);
    };
    const stmt = (s, top, locals) => {
        const topOnly = (what) => { if (!top)
            err("top_only", s, { what }); };
        const expertOnly = (what) => { if (!expert)
            err("expert_only", s, { what }); };
        // A drawing tool draws only chart objects, from the points the member clicks.
        if (p.kind === "tool" && (s.k === "draw" || s.k === "level" || s.k === "mark" || s.k === "paint" || s.k === "alert")) {
            err("not_in_tool", s, { what: s.k });
            return;
        }
        if (inBlockFn && (s.k === "keep" || s.k === "mark" || s.k === "paint" || s.k === "alert" || s.k === "order" || s.k === "exit" || s.k === "stop" || s.k === "target" || s.k === "cancel")) {
            err("not_in_fn", s, { what: s.k === "order" ? s.side : s.k });
            return;
        }
        switch (s.k) {
            case "input":
                topOnly("input");
                define(s.name, s, globals);
                if (s.point) {
                    define(`${s.name}_price`, s, globals);
                    define(`${s.name}_bar`, s, globals);
                }
                return;
            case "option":
                topOnly("option");
                expertOnly("option");
                if (!OPTIONS.includes(s.name))
                    err("bad_option", s, { name: s.name });
                if (s.name === "max_positions" && !(typeof s.v === "number" && Number.isInteger(s.v) && s.v >= 1 && s.v <= book_1.MAX_POSITIONS))
                    err("bad_positions", s, { max: book_1.MAX_POSITIONS });
                return;
            case "info":
                topOnly("info");
                if (p.kind === "screener" && SCREENER_INFO.includes(s.name)) {
                    const list = s.name === "market" ? screen_1.SCREENER_MARKETS : screen_1.SCREENER_TIMEFRAMES;
                    if (!list.includes(s.v))
                        err(s.name === "market" ? "bad_market" : "bad_timeframe", s, { name: s.v, list: list.join(", ") });
                }
                else if (!INFO_FIELDS.includes(s.name))
                    err("bad_info", s, { name: s.name });
                return;
            case "let":
                expr(s.e, locals, false, s.names.length > 1 ? s.names.length : 0);
                for (const n of s.names) {
                    if (inBlockFn) {
                        // a function's own name: gone when the function returns
                        if (reservedVar(n) || Object.hasOwn(lexer_1.KEYWORDS, n))
                            err("reserved", s, { name: n });
                        else if (locals.has(n) || globals.has(n) || userFns.has(n))
                            err("redefined", s, { name: n });
                        locals.add(n);
                        continue;
                    }
                    if (locals.size && locals.has(n))
                        err("redefined", s, { name: n });
                    else if (!globals.has(n)) {
                        define(n, s, globals);
                        letNames.add(n);
                    }
                    else
                        err("redefined", s, { name: n });
                }
                return;
            case "keep":
                expr(s.e, locals, false);
                define(s.name, s, globals);
                keeps.add(s.name);
                return;
            case "set":
                if (!keeps.has(s.name) && !locals.has(s.name) && !letNames.has(s.name)) {
                    if (globals.has(s.name))
                        err("not_keep", s, { name: s.name });
                    else
                        err("unknown_name", s, { name: s.name, hint: (0, errors_1.closest)(s.name, [...keeps]) ?? "" });
                }
                expr(s.e, locals, false);
                return;
            case "fn": {
                topOnly("fn");
                const params = new Set();
                for (const pn of s.params)
                    define(pn, s, params);
                if (s.block) {
                    // Via 0.5: a function of several lines may use if, loops, its own let names and chart objects; return gives its value.
                    inBlockFn = true;
                    block(s.block, false, params);
                    inBlockFn = false;
                }
                else
                    expr(s.body, params, true);
                if (reserved.has(s.name) && !later(resolveFn(s.name)))
                    err("reserved", s, { name: s.name });
                else if (globals.has(s.name) || userFns.has(s.name))
                    err("redefined", s, { name: s.name });
                userFns.set(s.name, s.params.length);
                return;
            }
            case "draw":
                topOnly("draw");
                if (++draws > exports.MAX_DRAW)
                    err("too_many", s, { what: "draw", max: exports.MAX_DRAW });
                expr(s.e, locals, false);
                if (s.color)
                    expr(s.color, locals, false);
                return;
            case "level":
                topOnly("level");
                if (++levels > exports.MAX_LEVEL)
                    err("too_many", s, { what: "level", max: exports.MAX_LEVEL });
                expr(s.e, locals, false);
                if (s.color)
                    expr(s.color, locals, false);
                return;
            case "mark":
                if (s.color)
                    expr(s.color, locals, false);
                return;
            case "paint":
                expr(s.color, locals, false);
                return;
            case "alert": return;
            case "if":
                for (const b of s.branches) {
                    expr(b.c, locals, false);
                    block(b.body, false, locals);
                }
                if (s.other)
                    block(s.other, false, locals);
                return;
            case "repeat": {
                expr(s.from, locals, false);
                expr(s.to, locals, false);
                const inner = new Set(locals);
                if (globals.has(s.v) || reservedVar(s.v))
                    err("redefined", s, { name: s.v });
                inner.add(s.v);
                loops++;
                block(s.body, false, inner);
                loops--;
                return;
            }
            case "while":
                expr(s.c, locals, false);
                loops++;
                block(s.body, false, inBlockFn ? locals : new Set(locals));
                loops--;
                return;
            case "break":
            case "continue":
                if (!loops)
                    err("not_in_loop", s, { what: s.k });
                return;
            case "return":
                if (!inBlockFn)
                    err("return_outside", s);
                if (s.e)
                    expr(s.e, locals, false);
                return;
            case "order":
                expertOnly(s.side);
                if (s.size)
                    expr(s.size, locals, false);
                if (s.at) {
                    expr(s.at.price, locals, false);
                    if (s.at.expires)
                        expr(s.at.expires, locals, false);
                }
                orders.any++;
                if (!s.tag)
                    orders.plain++;
                else {
                    expr(s.tag, locals, false);
                    if (s.tag.k === "str")
                        orderTags.add(s.tag.v.trim());
                    else
                        orders.free = true;
                    if (positions <= 1)
                        err("tag_option", s.tag);
                }
                return;
            case "exit":
            case "cancel":
                expertOnly(s.k);
                if (s.tag) {
                    expr(s.tag, locals, false);
                    ofTrade(s.k, s.tag, s);
                }
                return;
            case "stop":
            case "target":
                expertOnly(s.k);
                expr(s.e, locals, false);
                if (s.tag)
                    expr(s.tag, locals, false);
                ofTrade(s.k, s.tag, s);
                return;
            case "match":
            case "column":
                if (p.kind !== "screener") {
                    err("screener_only", s, { what: s.k });
                    return;
                }
                topOnly(s.k);
                if (s.k === "column") {
                    if (++columns > screen_1.MAX_COLUMNS)
                        err("too_many", s, { what: "column", max: screen_1.MAX_COLUMNS });
                    if (s.sort && ++sorts > 1)
                        err("one_sort", s);
                    if (s.color)
                        expr(s.color, locals, false);
                }
                expr(s.e, locals, false);
                return;
            case "expr":
                expr(s.e, locals, false);
                return;
        }
    };
    block(p.body, true, new Set());
    if (expert && positions <= 1) {
        for (const u of tradeUses)
            if (u.tag)
                err("tag_option", u.tag);
    }
    else if (expert && orders.any) {
        if (orders.plain === orders.any)
            err("positions_tags", p.body.find((s) => s.k === "option" && s.name === "max_positions"));
        else
            for (const u of tradeUses) {
                const some = [...orderTags][0] ?? "a";
                if (!u.tag) {
                    if (!orders.plain)
                        err("which_trade", u.pos, { what: u.what, like: u.what === "stop" || u.what === "target" ? `${u.what} … tag "${some}"` : `${u.what}("${some}")` });
                }
                else if (u.tag.k === "str" && !orders.free && !orderTags.has(u.tag.v.trim()))
                    err("unknown_tag", u.tag, { name: u.tag.v, hint: (0, errors_1.closest)(u.tag.v, [...orderTags]) ?? "" });
            }
    }
    for (const h of htfCalls) {
        if (userFns.get(h.name) !== 0) {
            err("htf_fn", h.pos);
            continue;
        }
        if ((0, htf_1.htfNested)((0, htf_1.htfFns)(p, h.name), (n) => ["htf_eval", "htf_run", "htf_bars"].includes(resolveFn(n)))) {
            err("htf_nested", h.pos);
            continue;
        }
        // The function runs on its own there: everything it uses must be an input, a candle value or a function.
        const sub = check((0, htf_1.htfProgram)(p, h.name, h.pos)).filter((x) => !x.en.includes(htf_1.HTF_VALUE));
        if (sub.length)
            err("htf_fn_names", h.pos, { name: h.name, what: /"([^"]+)"/.exec(sub[0].en)?.[1] ?? sub[0].code });
    }
    if (p.kind === "screener" && !p.body.some((s) => s.k === "match"))
        err("screener_match", { line: 1, col: 1 });
    if (p.kind === "tool") {
        const pts = p.body.filter((s) => s.k === "input" && s.point).length;
        if (pts < 1 || pts > exports.MAX_TOOL_POINTS)
            err("tool_points", { line: 1, col: 1 }, { max: exports.MAX_TOOL_POINTS, got: pts });
    }
    return errs;
}
