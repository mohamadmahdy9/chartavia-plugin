"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.VIA_VERSION = exports.symbolsOf = exports.symbolsFor = exports.otherNeeds = exports.normalizeSymbol = exports.OTHER_ALIASES = exports.MAX_OTHERS = exports.KEYWORDS = exports.themeColor = exports.POSITION_SERIES = exports.BAR_SERIES = exports.COLORS = exports.FUNCS = exports.MAX_TOOL_POINTS = exports.timeOfBar = exports.defaultMaxMs = exports.defaultMaxOps = exports.barOfPoint = exports.ERROR_CODES = exports.makeError = exports.formatError = void 0;
exports.compile = compile;
exports.execute = execute;
exports.otherSymbols = otherSymbols;
exports.runSource = runSource;
const check_1 = require("./check");
const errors_1 = require("./errors");
const parser_1 = require("./parser");
const other_1 = require("./other");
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
Object.defineProperty(exports, "MAX_TOOL_POINTS", { enumerable: true, get: function () { return check_2.MAX_TOOL_POINTS; } });
var builtins_1 = require("./builtins");
Object.defineProperty(exports, "FUNCS", { enumerable: true, get: function () { return builtins_1.FUNCS; } });
Object.defineProperty(exports, "COLORS", { enumerable: true, get: function () { return builtins_1.COLORS; } });
Object.defineProperty(exports, "BAR_SERIES", { enumerable: true, get: function () { return builtins_1.BAR_SERIES; } });
Object.defineProperty(exports, "POSITION_SERIES", { enumerable: true, get: function () { return builtins_1.POSITION_SERIES; } });
Object.defineProperty(exports, "themeColor", { enumerable: true, get: function () { return builtins_1.themeColor; } });
var lexer_1 = require("./lexer");
Object.defineProperty(exports, "KEYWORDS", { enumerable: true, get: function () { return lexer_1.KEYWORDS; } });
var other_2 = require("./other");
Object.defineProperty(exports, "MAX_OTHERS", { enumerable: true, get: function () { return other_2.MAX_OTHERS; } });
Object.defineProperty(exports, "OTHER_ALIASES", { enumerable: true, get: function () { return other_2.OTHER_ALIASES; } });
Object.defineProperty(exports, "normalizeSymbol", { enumerable: true, get: function () { return other_2.normalizeSymbol; } });
Object.defineProperty(exports, "otherNeeds", { enumerable: true, get: function () { return other_2.otherNeeds; } });
Object.defineProperty(exports, "symbolsFor", { enumerable: true, get: function () { return other_2.symbolsFor; } });
Object.defineProperty(exports, "symbolsOf", { enumerable: true, get: function () { return other_2.symbolsOf; } });
exports.VIA_VERSION = "0.5.0";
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
    return { ok: true, script: { program, kind: program.kind, title: program.title, overlay: program.overlay, inputs: (0, runtime_1.inputsOf)(program), meta: metaOf(program) } };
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
/** The other symbols a script reads with other(), with these input values: the host fetches their candles first. */
function otherSymbols(script, inputs) {
    return (0, other_1.symbolsOf)(script.program, inputs);
}
/** Compile and run in one step. */
function runSource(source, bars, opts) {
    const c = compile(source);
    return c.ok ? { compile: c, result: execute(c.script, bars, opts) } : { compile: c };
}
