"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.lowerNeeds = exports.lowerFor = exports.lowerFit = exports.isLowerMinutes = exports.gapsOf = exports.firstAt = exports.symbolsOf = exports.symbolsFor = exports.otherNeeds = exports.normalizeSymbol = exports.OTHER_ALIASES = exports.MAX_OTHERS = exports.alignFeed = exports.cleanFeeds = exports.feedNames = exports.FEED_FIELD_RE = exports.FEED_NAME_RE = exports.maxPointValues = exports.feedStride = exports.MAX_EVENTS = exports.MAX_EVENT_FIELDS = exports.MAX_LEVEL_VALUES = exports.MAX_FEED_LEVELS = exports.MAX_FEED_FIELDS = exports.MAX_FEEDS = exports.KEYWORDS = exports.themeColor = exports.POSITION_SERIES = exports.BAR_SERIES = exports.COLORS = exports.FUNCS = exports.LIMIT_WORDS = exports.EXPIRES_WORDS = exports.CANCEL_WORDS = exports.TAG_WORDS = exports.MAX_POSITIONS = exports.waitsForClose = exports.openTrades = exports.hasWaiting = exports.stepAhead = exports.MAX_TOOL_POINTS = exports.MAX_LEVEL = exports.MAX_DRAW = exports.timeOfBar = exports.defaultMaxMs = exports.defaultMaxOps = exports.barOfPoint = exports.ERROR_CODES = exports.makeError = exports.formatError = void 0;
exports.VIA_VERSION = exports.sampleCompany = exports.readsCompany = exports.MAX_FILING_DAYS = exports.FILING_KINDS = exports.COMPANY_FIELDS = exports.SCREENER_WORDS = exports.SCREENER_TIMEFRAMES = exports.SCREENER_MARKETS = exports.MAX_COLUMNS = exports.MAX_HIGHER = exports.HIGHER_MINUTES = exports.HIGHER_MAX_BARS = exports.HIGHER_COUNT = exports.sampleHigher = exports.isHigherMinutes = exports.higherNeeds = exports.higherFor = exports.MAX_LOWER = exports.LOWER_MINUTES = exports.LOWER_MAX_BARS = exports.sampleLower = void 0;
exports.compile = compile;
exports.execute = execute;
exports.executeReport = executeReport;
exports.shiftResult = shiftResult;
exports.executeNewest = executeNewest;
exports.otherSymbols = otherSymbols;
exports.lowerTimeframes = lowerTimeframes;
exports.higherTimeframes = higherTimeframes;
exports.scriptFeeds = scriptFeeds;
exports.runSource = runSource;
const check_1 = require("./check");
const errors_1 = require("./errors");
const parser_1 = require("./parser");
const other_1 = require("./other");
const feed_1 = require("./feed");
const screen_1 = require("./screen");
const lower_1 = require("./lower");
const higher_1 = require("./higher");
const ahead_1 = require("./ahead");
const runtime_1 = require("./runtime");
var errors_2 = require("./errors");
Object.defineProperty(exports, "formatError", { enumerable: true, get: function () { return errors_2.formatError; } });
Object.defineProperty(exports, "makeError", { enumerable: true, get: function () { return errors_2.makeError; } });
Object.defineProperty(exports, "ERROR_CODES", { enumerable: true, get: function () { return errors_2.ERROR_CODES; } });
var runtime_2 = require("./runtime");
Object.defineProperty(exports, "barOfPoint", { enumerable: true, get: function () { return runtime_2.barOfPoint; } });
Object.defineProperty(exports, "defaultMaxOps", { enumerable: true, get: function () { return runtime_2.defaultMaxOps; } });
Object.defineProperty(exports, "defaultMaxMs", { enumerable: true, get: function () { return runtime_2.defaultMaxMs; } });
var objects_1 = require("./objects");
Object.defineProperty(exports, "timeOfBar", { enumerable: true, get: function () { return objects_1.timeOfBar; } });
var check_2 = require("./check");
Object.defineProperty(exports, "MAX_DRAW", { enumerable: true, get: function () { return check_2.MAX_DRAW; } });
Object.defineProperty(exports, "MAX_LEVEL", { enumerable: true, get: function () { return check_2.MAX_LEVEL; } });
Object.defineProperty(exports, "MAX_TOOL_POINTS", { enumerable: true, get: function () { return check_2.MAX_TOOL_POINTS; } });
var ahead_2 = require("./ahead");
Object.defineProperty(exports, "stepAhead", { enumerable: true, get: function () { return ahead_2.stepAhead; } });
var runtime_3 = require("./runtime");
Object.defineProperty(exports, "hasWaiting", { enumerable: true, get: function () { return runtime_3.hasWaiting; } });
Object.defineProperty(exports, "openTrades", { enumerable: true, get: function () { return runtime_3.openTrades; } });
Object.defineProperty(exports, "waitsForClose", { enumerable: true, get: function () { return runtime_3.waitsForClose; } });
var book_1 = require("./book");
Object.defineProperty(exports, "MAX_POSITIONS", { enumerable: true, get: function () { return book_1.MAX_POSITIONS; } });
Object.defineProperty(exports, "TAG_WORDS", { enumerable: true, get: function () { return book_1.TAG_WORDS; } });
var waiting_1 = require("./waiting");
Object.defineProperty(exports, "CANCEL_WORDS", { enumerable: true, get: function () { return waiting_1.CANCEL_WORDS; } });
Object.defineProperty(exports, "EXPIRES_WORDS", { enumerable: true, get: function () { return waiting_1.EXPIRES_WORDS; } });
Object.defineProperty(exports, "LIMIT_WORDS", { enumerable: true, get: function () { return waiting_1.LIMIT_WORDS; } });
var builtins_1 = require("./builtins");
Object.defineProperty(exports, "FUNCS", { enumerable: true, get: function () { return builtins_1.FUNCS; } });
Object.defineProperty(exports, "COLORS", { enumerable: true, get: function () { return builtins_1.COLORS; } });
Object.defineProperty(exports, "BAR_SERIES", { enumerable: true, get: function () { return builtins_1.BAR_SERIES; } });
Object.defineProperty(exports, "POSITION_SERIES", { enumerable: true, get: function () { return builtins_1.POSITION_SERIES; } });
Object.defineProperty(exports, "themeColor", { enumerable: true, get: function () { return builtins_1.themeColor; } });
var lexer_1 = require("./lexer");
Object.defineProperty(exports, "KEYWORDS", { enumerable: true, get: function () { return lexer_1.KEYWORDS; } });
var feed_2 = require("./feed");
Object.defineProperty(exports, "MAX_FEEDS", { enumerable: true, get: function () { return feed_2.MAX_FEEDS; } });
Object.defineProperty(exports, "MAX_FEED_FIELDS", { enumerable: true, get: function () { return feed_2.MAX_FEED_FIELDS; } });
Object.defineProperty(exports, "MAX_FEED_LEVELS", { enumerable: true, get: function () { return feed_2.MAX_FEED_LEVELS; } });
Object.defineProperty(exports, "MAX_LEVEL_VALUES", { enumerable: true, get: function () { return feed_2.MAX_LEVEL_VALUES; } });
Object.defineProperty(exports, "MAX_EVENT_FIELDS", { enumerable: true, get: function () { return feed_2.MAX_EVENT_FIELDS; } });
Object.defineProperty(exports, "MAX_EVENTS", { enumerable: true, get: function () { return feed_2.MAX_EVENTS; } });
Object.defineProperty(exports, "feedStride", { enumerable: true, get: function () { return feed_2.feedStride; } });
Object.defineProperty(exports, "maxPointValues", { enumerable: true, get: function () { return feed_2.maxPointValues; } });
Object.defineProperty(exports, "FEED_NAME_RE", { enumerable: true, get: function () { return feed_2.FEED_NAME_RE; } });
Object.defineProperty(exports, "FEED_FIELD_RE", { enumerable: true, get: function () { return feed_2.FEED_FIELD_RE; } });
Object.defineProperty(exports, "feedNames", { enumerable: true, get: function () { return feed_2.feedNames; } });
Object.defineProperty(exports, "cleanFeeds", { enumerable: true, get: function () { return feed_2.cleanFeeds; } });
Object.defineProperty(exports, "alignFeed", { enumerable: true, get: function () { return feed_2.alignFeed; } });
var other_2 = require("./other");
Object.defineProperty(exports, "MAX_OTHERS", { enumerable: true, get: function () { return other_2.MAX_OTHERS; } });
Object.defineProperty(exports, "OTHER_ALIASES", { enumerable: true, get: function () { return other_2.OTHER_ALIASES; } });
Object.defineProperty(exports, "normalizeSymbol", { enumerable: true, get: function () { return other_2.normalizeSymbol; } });
Object.defineProperty(exports, "otherNeeds", { enumerable: true, get: function () { return other_2.otherNeeds; } });
Object.defineProperty(exports, "symbolsFor", { enumerable: true, get: function () { return other_2.symbolsFor; } });
Object.defineProperty(exports, "symbolsOf", { enumerable: true, get: function () { return other_2.symbolsOf; } });
var lower_2 = require("./lower");
Object.defineProperty(exports, "firstAt", { enumerable: true, get: function () { return lower_2.firstAt; } });
Object.defineProperty(exports, "gapsOf", { enumerable: true, get: function () { return lower_2.gapsOf; } });
Object.defineProperty(exports, "isLowerMinutes", { enumerable: true, get: function () { return lower_2.isLowerMinutes; } });
Object.defineProperty(exports, "lowerFit", { enumerable: true, get: function () { return lower_2.lowerFit; } });
Object.defineProperty(exports, "lowerFor", { enumerable: true, get: function () { return lower_2.lowerFor; } });
Object.defineProperty(exports, "lowerNeeds", { enumerable: true, get: function () { return lower_2.lowerNeeds; } });
Object.defineProperty(exports, "sampleLower", { enumerable: true, get: function () { return lower_2.sampleLower; } });
Object.defineProperty(exports, "LOWER_MAX_BARS", { enumerable: true, get: function () { return lower_2.LOWER_MAX_BARS; } });
Object.defineProperty(exports, "LOWER_MINUTES", { enumerable: true, get: function () { return lower_2.LOWER_MINUTES; } });
Object.defineProperty(exports, "MAX_LOWER", { enumerable: true, get: function () { return lower_2.MAX_LOWER; } });
var higher_2 = require("./higher");
Object.defineProperty(exports, "higherFor", { enumerable: true, get: function () { return higher_2.higherFor; } });
Object.defineProperty(exports, "higherNeeds", { enumerable: true, get: function () { return higher_2.higherNeeds; } });
Object.defineProperty(exports, "isHigherMinutes", { enumerable: true, get: function () { return higher_2.isHigherMinutes; } });
Object.defineProperty(exports, "sampleHigher", { enumerable: true, get: function () { return higher_2.sampleHigher; } });
Object.defineProperty(exports, "HIGHER_COUNT", { enumerable: true, get: function () { return higher_2.HIGHER_COUNT; } });
Object.defineProperty(exports, "HIGHER_MAX_BARS", { enumerable: true, get: function () { return higher_2.HIGHER_MAX_BARS; } });
Object.defineProperty(exports, "HIGHER_MINUTES", { enumerable: true, get: function () { return higher_2.HIGHER_MINUTES; } });
Object.defineProperty(exports, "MAX_HIGHER", { enumerable: true, get: function () { return higher_2.MAX_HIGHER; } });
var screen_2 = require("./screen");
Object.defineProperty(exports, "MAX_COLUMNS", { enumerable: true, get: function () { return screen_2.MAX_COLUMNS; } });
Object.defineProperty(exports, "SCREENER_MARKETS", { enumerable: true, get: function () { return screen_2.SCREENER_MARKETS; } });
Object.defineProperty(exports, "SCREENER_TIMEFRAMES", { enumerable: true, get: function () { return screen_2.SCREENER_TIMEFRAMES; } });
Object.defineProperty(exports, "SCREENER_WORDS", { enumerable: true, get: function () { return screen_2.SCREENER_WORDS; } });
var company_1 = require("./company");
Object.defineProperty(exports, "COMPANY_FIELDS", { enumerable: true, get: function () { return company_1.COMPANY_FIELDS; } });
Object.defineProperty(exports, "FILING_KINDS", { enumerable: true, get: function () { return company_1.FILING_KINDS; } });
Object.defineProperty(exports, "MAX_FILING_DAYS", { enumerable: true, get: function () { return company_1.MAX_FILING_DAYS; } });
Object.defineProperty(exports, "readsCompany", { enumerable: true, get: function () { return company_1.readsCompany; } });
Object.defineProperty(exports, "sampleCompany", { enumerable: true, get: function () { return company_1.sampleCompany; } });
exports.VIA_VERSION = "0.14.0";
/** Parses and checks a script. Never throws on bad input. */
function compile(source) {
    let program;
    try {
        program = (0, parser_1.parse)(source);
    }
    catch (e) {
        if (e instanceof errors_1.ViaFail)
            return { ok: false, errors: [e.err] };
        throw e;
    }
    const errors = (0, check_1.check)(program);
    if (errors.length)
        return { ok: false, errors };
    return { ok: true, script: { program, kind: program.kind, title: program.title, overlay: program.overlay, inputs: (0, runtime_1.inputsOf)(program), meta: metaOf(program), ...(program.kind === "screener" ? { columns: (0, screen_1.columnsOf)(program) } : {}) } };
}
function metaOf(p) {
    const m = {};
    for (const s of p.body)
        if (s.k === "info")
            m[s.name] = s.v;
    return m;
}
/** Runs a compiled script over bars (oldest first). */
function execute(script, bars, opts) {
    return (0, runtime_1.run)(script.program, bars, opts);
}
/** The backtest report of an expert over candles given as columns (oldest first), without what it would draw. */
function executeReport(script, bars, opts) {
    return (0, runtime_1.run)(script.program, bars, { ...opts, reportOnly: true });
}
/** The same answer for a candle list with `by` more candles in front: every bar number moves up by that many. */
function shiftResult(r, by) {
    if (!by)
        return r;
    const pad = (v) => [...Array(by).fill(null), ...v];
    return {
        ...r,
        plots: r.plots.map((p) => ({ ...p, values: pad(p.values), colors: pad(p.colors) })),
        marks: r.marks.map((m) => ({ ...m, bar: m.bar + by })),
        paints: r.paints.map((m) => ({ ...m, bar: m.bar + by })),
        alerts: r.alerts.map((m) => ({ ...m, bar: m.bar + by })),
        drawings: r.drawings.map((d) => ({ ...d, x1: d.x1 + by, x2: d.x2 + by })),
        ...(r.ahead ? { ahead: r.ahead.map((s) => (0, ahead_1.shiftAhead)(s, by)) } : {}),
    };
}
/**
 * Runs an indicator so the newest bars always get an answer. A run goes oldest to newest, so a script too heavy for
 * every bar used to stop part way and leave the newest bars (the ones on screen) empty. When an indicator stops on the
 * operation or time limit, it runs again on only the newest bars that fit in the same limits, and the answer is moved
 * back onto the full bar list with a `limit_newest` warning. Experts (their backtest needs every bar) and tools keep the
 * plain run. `others`, `lower` and `higher` candles are matched by time, so they need no cutting.
 */
function executeNewest(script, bars, opts = {}) {
    const n = bars.length;
    const limits = { maxOps: opts.maxOps ?? (0, runtime_1.defaultMaxOps)(n), maxMs: opts.maxMs ?? (0, runtime_1.defaultMaxMs)(n) };
    const first = (0, runtime_1.run)(script.program, bars, { ...opts, ...limits });
    if (first.ok || (script.kind !== "indicator" && script.kind !== "screener") || !first.error || !["op_limit", "time_limit"].includes(first.error.code))
        return first;
    let done = first.done ?? 0;
    let r = first;
    // Each try keeps 85% of the bars the last one finished, so the newest bars fit with some room; at most three tries.
    for (let t = 0; t < 3 && done > 1; t++) {
        const keep = Math.floor(done * 0.85);
        if (keep < 1)
            break;
        const from = n - keep;
        r = (0, runtime_1.run)(script.program, bars.slice(from), { ...opts, ...limits });
        if (r.ok) {
            const w = (0, errors_1.makeError)("limit_newest", first.error, { total: n.toLocaleString("en-US"), bars: keep.toLocaleString("en-US") });
            return { ...shiftResult(r, from), warnings: [w, ...r.warnings] };
        }
        if (!r.error || !["op_limit", "time_limit"].includes(r.error.code))
            break;
        done = Math.min(r.done ?? 0, keep - 1);
    }
    return first;
}
/** The other symbols a script reads with other(), with these input values: the host fetches their candles first. */
function otherSymbols(script, inputs) {
    return (0, other_1.symbolsOf)(script.program, inputs);
}
/** The smaller timeframes (minutes) a script reads with ltf(), with these input values: the host fetches their candles first. */
function lowerTimeframes(script, inputs) {
    return (0, lower_1.lowerOf)(script.program, inputs);
}
/** The timeframes (minutes) a script reads with htf_bars() and htf_run(), with these input values: the host fetches their candles first. */
function higherTimeframes(script, inputs) {
    return (0, higher_1.higherOf)(script.program, inputs);
}
/** The developer feeds a script reads with feed(): the host loads their data for the chart's symbol first. */
function scriptFeeds(script) {
    return (0, feed_1.feedNames)(script.program);
}
/** Compile and run in one step. */
function runSource(source, bars, opts) {
    const c = compile(source);
    return c.ok ? { compile: c, result: execute(c.script, bars, opts) } : { compile: c };
}
