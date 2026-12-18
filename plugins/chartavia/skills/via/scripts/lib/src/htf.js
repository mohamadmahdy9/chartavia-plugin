"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.HTF_VALUE = void 0;
exports.htfFns = htfFns;
exports.htfNested = htfNested;
exports.htfProgram = htfProgram;
/** Calls to functions inside an expression or statements, by name. */
function callsIn(x, out) {
    if (!x)
        return;
    if (Array.isArray(x)) {
        for (const s of x) {
            switch (s.k) {
                case "let":
                case "keep":
                case "set":
                case "expr":
                    callsIn(s.e, out);
                    break;
                case "return":
                    callsIn(s.e, out);
                    break;
                case "if":
                    s.branches.forEach((b) => { callsIn(b.c, out); callsIn(b.body, out); });
                    callsIn(s.other, out);
                    break;
                case "repeat":
                    callsIn(s.from, out);
                    callsIn(s.to, out);
                    callsIn(s.body, out);
                    break;
                case "while":
                    callsIn(s.c, out);
                    callsIn(s.body, out);
                    break;
                default: break;
            }
        }
        return;
    }
    switch (x.k) {
        case "call":
            out.add(x.name);
            x.args.forEach((a) => callsIn(a, out));
            break;
        case "un":
            callsIn(x.e, out);
            break;
        case "bin":
            callsIn(x.a, out);
            callsIn(x.b, out);
            break;
        case "cond":
            callsIn(x.c, out);
            callsIn(x.a, out);
            callsIn(x.b, out);
            break;
        default: break;
    }
}
/** The script's functions that `name` needs (itself and every function it calls, at any depth), in script order. */
function htfFns(p, name) {
    const all = new Map();
    for (const s of p.body)
        if (s.k === "fn")
            all.set(s.name, s);
    const need = new Set();
    const visit = (n) => {
        const f = all.get(n);
        if (!f || need.has(n))
            return;
        need.add(n);
        const calls = new Set();
        callsIn(f.block ?? f.body, calls);
        calls.forEach(visit);
    };
    visit(name);
    return p.body.filter((s) => s.k === "fn" && need.has(s.name));
}
/** Whether any of these functions calls htf_eval itself (not allowed: one level only). */
function htfNested(fns, isHtf) {
    const calls = new Set();
    for (const f of fns)
        callsIn(f.block ?? f.body, calls);
    return [...calls].some(isHtf);
}
/** The name the small script keeps the function's value in, one per bar (not a name a script can write). */
exports.HTF_VALUE = "\u0000htf";
/** The small script that runs `name` on higher-timeframe bars: the inputs, the functions it needs, and one let. */
function htfProgram(p, name, pos) {
    const inputs = p.body.filter((s) => s.k === "input");
    const at = { line: pos.line, col: pos.col };
    const call = { k: "call", name, args: [], id: p.calls + 1, ...at };
    return {
        kind: "indicator", title: p.title, overlay: false, calls: p.calls + 2,
        body: [...inputs, ...htfFns(p, name), { k: "let", names: [exports.HTF_VALUE], e: call, ...at }],
    };
}
