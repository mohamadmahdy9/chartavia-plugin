"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parse = parse;
const errors_1 = require("./errors");
const book_1 = require("./book");
const waiting_1 = require("./waiting");
const lexer_1 = require("./lexer");
const named_1 = require("./named");
const other_1 = require("./other");
const screen_1 = require("./screen");
const GROUP_WORDS = ["group", "قسم"];
const TIME_WORDS = ["time", "وقت"];
const POINT_WORDS = ["point", "نقطة"];
const SYMBOL_WORDS = ["symbol", "رمز"];
const DATE_RE = /^\d{4}-\d{2}-\d{2}([ T]\d{2}:\d{2})?$/;
/** "2026-11-20" or "2026-11-20 14:30", read as UTC; null when the date does not exist. */
function parseDate(text) {
    const m = /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}))?$/.exec(text);
    if (!m)
        return null;
    const [y, mo, d, h = "0", mi = "0"] = m.slice(1);
    const t = Date.UTC(+y, +mo - 1, +d, +h, +mi);
    const back = new Date(t);
    if (back.getUTCFullYear() !== +y || back.getUTCMonth() !== +mo - 1 || back.getUTCDate() !== +d || +h > 23 || +mi > 59)
        return null;
    return t;
}
const COLOR_RE = /^#[0-9a-f]{6}([0-9a-f]{2})?$/;
const OPTION_WORDS = ["options", "اختيارات"];
const STYLES = ["line", "columns", "dots", "area", "steps"];
const STYLE_AR = { "خط": "line", "أعمدة": "columns", "اعمدة": "columns", "نقاط": "dots", "مساحة": "area", "درجات": "steps" };
function parse(src) {
    return new Parser((0, lexer_1.lex)(src)).program();
}
/** The position of `text` among an options input's choices (any case; a choice "Square · مربع" also matches either part), -1 when none. */
function choiceIndex(options, text) {
    const t = text.trim().toLowerCase();
    return options.findIndex((o) => o.toLowerCase() === t || o.split(" · ").some((p) => p.trim().toLowerCase() === t));
}
class Parser {
    t;
    i = 0;
    /** Options inputs seen so far, so `shape == "Square"` can be read as `shape == 0` (Via 0.5). */
    choices = new Map();
    callId = 0;
    drawIdx = 0;
    columnIdx = 0;
    kind = "";
    constructor(t) {
        this.t = t;
    }
    get cur() { return this.t[this.i]; }
    peek(o = 1) { return this.t[Math.min(this.i + o, this.t.length - 1)]; }
    next() { return this.t[this.i++]; }
    isKw(v, tok = this.cur) { return tok.type === "kw" && tok.value === v; }
    isOp(v, tok = this.cur) { return tok.type === "op" && tok.value === v; }
    desc(tok) { return tok.type === "nl" ? "end of line" : tok.type === "eof" ? "end of script" : `"${tok.raw}"`; }
    expect(type, value, what) {
        const tok = this.cur;
        if (tok.type !== type || (value !== undefined && tok.value !== value))
            (0, errors_1.fail)("expected", tok, { what, found: this.desc(tok) });
        return this.next();
    }
    kw(v) { return this.expect("kw", v, `"${v}"`); }
    op(v) { return this.expect("op", v, `"${v}"`); }
    skipNl() { while (this.cur.type === "nl")
        this.next(); }
    endLine() {
        if (this.cur.type === "eof")
            return;
        this.expect("nl", undefined, "end of line");
        this.skipNl();
    }
    program() {
        this.skipNl();
        const h = this.cur;
        const screener = this.isScreener();
        if (!(screener || this.isKw("indicator") || this.isKw("expert") || this.isKw("tool")))
            (0, errors_1.fail)("no_header", h);
        const word = this.next().value;
        const kind = screener ? "screener" : word;
        this.kind = kind;
        const title = this.expect("str", undefined, "a title in quotes").value;
        let overlay = kind !== "indicator";
        if (this.isKw("overlay")) {
            this.next();
            overlay = true;
        }
        this.endLine();
        const body = [];
        while (this.cur.type !== "eof") {
            if (this.isScreener() || this.isKw("indicator") || this.isKw("expert") || this.isKw("tool"))
                (0, errors_1.fail)("header_twice", this.cur);
            body.push(this.stmt());
        }
        return { kind, title, overlay, body, calls: this.callId };
    }
    /** `screener "title"`: the word is not reserved, so only the title after it makes it a header. */
    isScreener() { return this.cur.type === "name" && screen_1.SCREENER_WORDS.includes(this.cur.value) && this.peek().type === "str"; }
    block(stops) {
        const out = [];
        while (!stops.some((s) => this.isKw(s))) {
            if (this.cur.type === "eof")
                (0, errors_1.fail)("expected", this.cur, { what: '"end"', found: "end of script" });
            out.push(this.stmt());
        }
        return out;
    }
    literal() {
        const tok = this.cur;
        if (this.isKw("yes")) {
            this.next();
            return true;
        }
        if (this.isKw("no")) {
            this.next();
            return false;
        }
        let neg = false;
        if (this.isOp("-")) {
            this.next();
            neg = true;
        }
        if (this.cur.type !== "num")
            (0, errors_1.fail)("bad_input", tok);
        const v = Number(this.next().value);
        return neg ? -v : v;
    }
    signedNum() {
        let neg = false;
        if (this.isOp("-")) {
            this.next();
            neg = true;
        }
        const v = Number(this.expect("num", undefined, "a number").value);
        return neg ? -v : v;
    }
    stmt() {
        const s = this.stmtInner();
        if (s.k !== "if" && s.k !== "repeat" && s.k !== "while" && !(s.k === "fn" && s.block))
            this.endLine();
        return s;
    }
    stmtInner() {
        const tok = this.cur;
        const pos = { line: tok.line, col: tok.col };
        if (tok.type === "kw") {
            switch (tok.value) {
                case "input": {
                    this.next();
                    const name = this.expect("name", undefined, "a name").value;
                    this.op("=");
                    // A colour default (#rrggbb or #rrggbbaa) makes a colour input, shown with a colour picker.
                    // `time` (Arabic وقت), optionally followed by a date in quotes, makes a date-and-time input: its value is a
                    // time in milliseconds like the `time` series, 0 when no date is set.
                    // `point` (Arabic نقطة) makes a chart point picked with the mouse: optional date in quotes, then an optional
                    // price. Its value is the time like a `time` input; `<name>_price` and `<name>_bar` come with it.
                    let def, isTime = false, point;
                    const isPoint = this.cur.type === "name" && POINT_WORDS.includes(this.cur.value);
                    // `symbol` (Arabic رمز) followed by a ticker in quotes makes a symbol input: the member types another symbol
                    // for other() to read ("US30", "EURUSD", "BTCUSDT").
                    let isSymbol = false;
                    let textDef;
                    if (this.cur.type === "name" && SYMBOL_WORDS.includes(this.cur.value) && this.peek().type === "str") {
                        this.next();
                        isSymbol = true;
                        const t = this.next();
                        if (!other_1.SYMBOL_RE.test(t.value.trim()))
                            (0, errors_1.fail)("bad_input", t);
                        def = t.value.trim().toUpperCase();
                    }
                    else if (this.cur.type === "name" && (TIME_WORDS.includes(this.cur.value) || isPoint)) {
                        this.next();
                        isTime = true;
                        def = 0;
                        const dt = this.cur;
                        if (dt.type === "str" && DATE_RE.test(dt.value.trim())) {
                            const d = parseDate(dt.value.trim());
                            if (d === null)
                                (0, errors_1.fail)("bad_input", this.cur);
                            def = d;
                            this.next();
                        }
                        const nx = this.cur;
                        if (isPoint)
                            point = { price: nx.type === "num" || this.isOp("-", nx) ? this.signedNum() : 0 };
                    }
                    else if (this.cur.type === "str") {
                        // Via 0.5: a text default picks a choice by its text: input shape = "Square" "Shape" options "Square|Hexagon"
                        textDef = this.next();
                        def = 0;
                    }
                    else
                        def = this.cur.type === "color" ? this.next().value : this.literal();
                    if (typeof def === "string" && !isSymbol && !COLOR_RE.test(def))
                        (0, errors_1.fail)("bad_input", tok);
                    const s = { k: "input", name, def, ...pos };
                    if (isSymbol)
                        s.symbol = true;
                    if (isTime)
                        s.time = true;
                    if (point)
                        s.point = point;
                    if (this.cur.type === "str")
                        s.label = this.next().value;
                    if (!isTime && !isSymbol && (this.cur.type === "num" || this.isOp("-"))) {
                        s.min = this.signedNum();
                        this.op("..");
                        s.max = this.signedNum();
                    }
                    // Optional, in any order: group "Section" (shown as a section in the settings), options "A|B|C" (a list
                    // instead of a number box; the value is the chosen item's position, from 0).
                    for (;;) {
                        const w = this.cur.type === "name" ? this.cur.value : "";
                        if (GROUP_WORDS.includes(w)) {
                            this.next();
                            s.group = this.expect("str", undefined, "a section name in quotes").value;
                            continue;
                        }
                        if (OPTION_WORDS.includes(w)) {
                            this.next();
                            const t = this.expect("str", undefined, "choices in quotes, split by |");
                            s.options = t.value.split("|").map((x) => x.trim()).filter(Boolean);
                            if (typeof s.def !== "number" || s.time || s.options.length < 2)
                                (0, errors_1.fail)("bad_input", t);
                            s.min ??= 0;
                            s.max ??= s.options.length - 1;
                            continue;
                        }
                        break;
                    }
                    if (s.options) {
                        this.choices.set(name, s.options);
                        if (textDef) {
                            const k = choiceIndex(s.options, textDef.value);
                            if (k < 0)
                                (0, errors_1.fail)("bad_choice", textDef, { got: textDef.value, name, choices: s.options.join(" | ") });
                            s.def = k;
                        }
                    }
                    else if (textDef)
                        (0, errors_1.fail)("bad_input", textDef);
                    return s;
                }
                case "option": {
                    this.next();
                    const name = this.expect("name", undefined, "an option name").value;
                    this.op("=");
                    return { k: "option", name, v: this.literal(), ...pos };
                }
                case "info": {
                    this.next();
                    const name = this.expect("name", undefined, "an info field").value;
                    return { k: "info", name, v: this.expect("str", undefined, "a value in quotes").value, ...pos };
                }
                case "let": {
                    this.next();
                    const names = [];
                    if (this.isOp("(")) {
                        this.next();
                        names.push(this.expect("name", undefined, "a name").value);
                        while (this.isOp(",")) {
                            this.next();
                            names.push(this.expect("name", undefined, "a name").value);
                        }
                        this.op(")");
                    }
                    else
                        names.push(this.expect("name", undefined, "a name").value);
                    this.op("=");
                    return { k: "let", names, e: this.expr(), ...pos };
                }
                case "keep": {
                    this.next();
                    const name = this.expect("name", undefined, "a name").value;
                    this.op("=");
                    return { k: "keep", name, e: this.expr(), ...pos };
                }
                case "fn": {
                    this.next();
                    const name = this.expect("name", undefined, "a function name").value;
                    this.op("(");
                    const params = [];
                    if (!this.isOp(")")) {
                        params.push(this.expect("name", undefined, "a parameter name").value);
                        while (this.isOp(",")) {
                            this.next();
                            params.push(this.expect("name", undefined, "a parameter name").value);
                        }
                    }
                    this.op(")");
                    // Via 0.5: no "=" and a new line start a function of several lines, closed by "end"; "return" gives its value.
                    if (this.cur.type === "nl") {
                        this.endLine();
                        const block = this.block(["end"]);
                        this.kw("end");
                        this.endLine();
                        return { k: "fn", name, params, body: { k: "none", ...pos }, block, ...pos };
                    }
                    this.op("=");
                    return { k: "fn", name, params, body: this.expr(), ...pos };
                }
                case "draw": {
                    this.next();
                    const s = { k: "draw", e: this.expr(), style: "line", width: 1, idx: this.drawIdx++, ...pos };
                    for (;;) {
                        if (this.isKw("name")) {
                            this.next();
                            s.label = this.expect("str", undefined, "a label in quotes").value;
                        }
                        else if (this.isKw("color")) {
                            this.next();
                            s.color = this.expr();
                        }
                        else if (this.isKw("width")) {
                            this.next();
                            const w = this.expect("num", undefined, "a width");
                            const v = Number(w.value);
                            if (!Number.isInteger(v) || v < 1 || v > 4)
                                (0, errors_1.fail)("bad_width", w);
                            s.width = v;
                        }
                        else if (this.cur.type === "name" && (this.cur.value === "glow" || this.cur.value === "توهج")) {
                            // glow <1..40>: a soft halo in the line's colour, that many pixels on each side. Not a reserved word.
                            this.next();
                            const w = this.expect("num", undefined, "a glow size");
                            const v = Number(w.value);
                            if (!Number.isInteger(v) || v < 1 || v > 40)
                                (0, errors_1.fail)("bad_glow", w);
                            s.glow = v;
                        }
                        else if (this.isKw("as")) {
                            this.next();
                            const st = this.expect("name", undefined, "a style");
                            const style = STYLES.includes(st.value) ? st.value : STYLE_AR[st.value];
                            if (!style)
                                (0, errors_1.fail)("bad_style", st, { name: st.raw });
                            s.style = style;
                        }
                        else
                            break;
                    }
                    return s;
                }
                case "level": {
                    this.next();
                    const s = { k: "level", e: this.expr(), dashed: false, ...pos };
                    for (;;) {
                        if (this.isKw("name")) {
                            this.next();
                            s.label = this.expect("str", undefined, "a label in quotes").value;
                        }
                        else if (this.isKw("color")) {
                            this.next();
                            s.color = this.expr();
                        }
                        else if (this.isKw("dashed")) {
                            this.next();
                            s.dashed = true;
                        }
                        else
                            break;
                    }
                    return s;
                }
                case "mark": {
                    this.next();
                    let where;
                    if (this.isKw("above") || this.isKw("below"))
                        where = this.next().value;
                    else
                        (0, errors_1.fail)("expected", this.cur, { what: '"above" or "below"', found: this.desc(this.cur) });
                    const text = this.expect("str", undefined, "the mark text in quotes").value;
                    const s = { k: "mark", where, text, ...pos };
                    if (this.isKw("color")) {
                        this.next();
                        s.color = this.expr();
                    }
                    return s;
                }
                case "paint":
                    this.next();
                    return { k: "paint", color: this.expr(), ...pos };
                case "alert":
                    this.next();
                    return { k: "alert", msg: this.expect("str", undefined, "the alert message in quotes").value, ...pos };
                case "buy":
                case "sell": {
                    this.next();
                    const s = { k: "order", side: tok.value, ...pos };
                    // `buy tag "a"`: a tag with no size. `buy tag` alone still reads a variable of that name as the size.
                    if (!this.endsHere() && !this.tagHere() && !this.isKw("stop") && !this.limitHere())
                        s.size = this.expr();
                    // Via 0.13: an order that waits for its price, `buy limit 95 expires 10`, `buy 50 stop 105`.
                    if (this.isKw("stop") || this.isWord(waiting_1.LIMIT_WORDS)) {
                        const type = this.next().type === "kw" ? "stop" : "limit";
                        s.at = { type, price: this.expr() };
                        if (this.isWord(waiting_1.EXPIRES_WORDS)) {
                            this.next();
                            s.at.expires = this.expr();
                        }
                    }
                    return this.tagged(s);
                }
                case "exit":
                    this.next();
                    return this.tagged({ k: "exit", ...pos });
                case "stop":
                case "target":
                    this.next();
                    return this.tagged({ k: tok.value, e: this.expr(), ...pos });
                case "if": return this.ifStmt(pos);
                case "while": {
                    this.next();
                    const c = this.expr();
                    if (this.isKw("then"))
                        this.next(); // "while x > 1 then" reads naturally too
                    this.endLine();
                    const body = this.block(["end"]);
                    this.kw("end");
                    this.endLine();
                    return { k: "while", c, body, ...pos };
                }
                case "break":
                case "continue":
                    this.next();
                    return { k: tok.value, ...pos };
                case "return": {
                    this.next();
                    if (this.cur.type === "nl" || this.cur.type === "eof" || this.isKw("end") || this.isKw("else") || this.isKw("elif"))
                        return { k: "return", ...pos };
                    return { k: "return", e: this.expr(), ...pos };
                }
                case "repeat": {
                    this.next();
                    const v = this.expect("name", undefined, "a counter name").value;
                    this.kw("from");
                    const from = this.expr();
                    this.kw("to");
                    const to = this.expr();
                    this.endLine();
                    const body = this.block(["end"]);
                    this.kw("end");
                    this.endLine();
                    return { k: "repeat", v, from, to, body, ...pos };
                }
            }
        }
        // match and column are not reserved: they are statements only where a name could not go on this way.
        if (tok.type === "name" && (screen_1.MATCH_WORDS.includes(tok.value) || screen_1.COLUMN_WORDS.includes(tok.value)) && this.startsValue(this.peek())) {
            this.next();
            if (screen_1.MATCH_WORDS.includes(tok.value))
                return { k: "match", e: this.expr(), ...pos };
            return this.columnStmt(pos);
        }
        if (tok.type === "name" && this.isOp(":=", this.peek())) {
            this.next();
            this.next();
            return { k: "set", name: tok.value, e: this.expr(), ...pos };
        }
        // Via 0.13: `cancel`, `cancel buy`, `cancel tag "a"`. Not reserved either.
        if (tok.type === "name" && waiting_1.CANCEL_WORDS.includes(tok.value) && (this.endsHere(1) || this.tagHere(1) || (this.peek().type === "kw" && ["buy", "sell"].includes(this.peek().value)))) {
            this.next();
            const s = { k: "cancel", ...pos };
            if (this.isKw("buy") || this.isKw("sell"))
                s.side = this.next().value;
            return this.tagged(s);
        }
        const e = this.expr();
        return { k: "expr", e, ...pos };
    }
    /** The statement is over at this token (or `o` tokens further on). */
    endsHere(o = 0) { const t = this.peek(o); return t.type === "nl" || t.type === "eof" || (t.type === "kw" && ["end", "else", "elif"].includes(t.value)); }
    /** `tag` with a tag after it, not a variable of that name. */
    tagHere(o = 0) {
        const t = this.peek(o), nx = this.peek(o + 1);
        return t.type === "name" && book_1.TAG_WORDS.includes(t.value) && (nx.type === "str" || nx.type === "name" || nx.type === "num");
    }
    isWord(words) { return this.cur.type === "name" && words.includes(this.cur.value); }
    /** `buy limit <price>`; `buy limit` alone and `buy limit * 2` still read a variable of that name as the size, `buy limit(...)` the script's own function. */
    limitHere() {
        if (!this.isWord(waiting_1.LIMIT_WORDS) || this.tagHere(1))
            return false;
        const nx = this.peek();
        if (this.isOp("(", nx))
            return !this.t.some((t, k) => t.type === "name" && t.value === this.cur.value && this.t[k - 1]?.type === "kw" && this.t[k - 1].value === "fn");
        return this.startsValue(nx) && !(nx.type === "name" && waiting_1.EXPIRES_WORDS.includes(nx.value));
    }
    isTag() { return this.cur.type === "name" && book_1.TAG_WORDS.includes(this.cur.value); }
    /** An order with the trade it is about, when one is written after it: `tag "breakout"` (Via 0.12). */
    tagged(s) {
        if (this.isTag()) {
            this.next();
            s.tag = this.expr();
        }
        return s;
    }
    /** Whether a value can start at this token. A bracket counts only in a screener, where match(...) is no function. */
    startsValue(t) {
        if (t.type === "name" || t.type === "num" || t.type === "str" || t.type === "color")
            return true;
        if (t.type === "kw")
            return t.value === "not" || t.value === "yes" || t.value === "no" || t.value === "none";
        return this.kind === "screener" && (this.isOp("(", t) || this.isOp("-", t));
    }
    columnStmt(pos) {
        const e = this.expr();
        const s = { k: "column", e, label: "", idx: this.columnIdx++, ...pos };
        if (this.cur.type === "str")
            s.label = this.next().value;
        for (;;) {
            if (this.isKw("name")) {
                this.next();
                s.label = this.expect("str", undefined, "a column name in quotes").value;
            }
            else if (this.isKw("color")) {
                this.next();
                s.color = this.expr();
            }
            else if (this.isKw("as")) {
                this.next();
                const t = this.next();
                const as = Object.hasOwn(screen_1.AS_WORDS, t.value) ? screen_1.AS_WORDS[t.value] : undefined;
                if (!as)
                    (0, errors_1.fail)("bad_column_as", t, { name: t.raw });
                s.as = as;
            }
            else if (this.cur.type === "name" && screen_1.SORT_WORDS.includes(this.cur.value)) {
                this.next();
                const t = this.next();
                const dir = Object.hasOwn(screen_1.DIR_WORDS, t.value) ? screen_1.DIR_WORDS[t.value] : undefined;
                if (!dir)
                    (0, errors_1.fail)("bad_sort", t, { name: t.raw });
                s.sort = dir;
            }
            else
                break;
        }
        if (!s.label.trim())
            (0, errors_1.fail)("expected", this.cur, { what: 'a column name, like name "RSI"', found: this.desc(this.cur) });
        return s;
    }
    ifStmt(pos) {
        this.kw("if");
        const c = this.expr();
        this.kw("then");
        if (this.cur.type !== "nl") {
            // single-line form
            const s = this.stmtInner();
            if (s.k === "if" || s.k === "repeat" || s.k === "while")
                return { k: "if", branches: [{ c, body: [s] }], ...pos };
            this.endLine();
            return { k: "if", branches: [{ c, body: [s] }], ...pos };
        }
        this.endLine();
        const branches = [{ c, body: this.block(["elif", "else", "end"]) }];
        let other;
        while (this.isKw("elif")) {
            this.next();
            const c2 = this.expr();
            this.kw("then");
            this.endLine();
            branches.push({ c: c2, body: this.block(["elif", "else", "end"]) });
        }
        if (this.isKw("else")) {
            this.next();
            this.endLine();
            other = this.block(["end"]);
        }
        this.kw("end");
        this.endLine();
        return { k: "if", branches, other, ...pos };
    }
    // ---------- expressions ----------
    expr() {
        const c = this.or();
        if (this.isOp("?")) {
            const q = this.next();
            const a = this.expr();
            this.op(":");
            const b = this.expr();
            return { k: "cond", c, a, b, line: q.line, col: q.col };
        }
        return c;
    }
    or() {
        let a = this.and();
        while (this.isKw("or")) {
            const t = this.next();
            a = { k: "bin", op: "or", a, b: this.and(), line: t.line, col: t.col };
        }
        return a;
    }
    and() {
        let a = this.not();
        while (this.isKw("and")) {
            const t = this.next();
            a = { k: "bin", op: "and", a, b: this.not(), line: t.line, col: t.col };
        }
        return a;
    }
    not() {
        if (this.isKw("not")) {
            const t = this.next();
            return { k: "un", op: "not", e: this.not(), line: t.line, col: t.col };
        }
        return this.cmp();
    }
    choice(e, other) {
        if (e.k !== "str" || other.k !== "name")
            return e;
        const opts = this.choices.get(other.name);
        if (!opts)
            return e;
        const k = choiceIndex(opts, e.v);
        if (k < 0)
            (0, errors_1.fail)("bad_choice", e, { got: e.v, name: other.name, choices: opts.join(" | ") });
        return { k: "num", v: k, line: e.line, col: e.col };
    }
    cmp() {
        let a = this.add();
        const t = this.cur;
        if (t.type === "op" && ["==", "!=", "<", "<=", ">", ">="].includes(t.value)) {
            this.next();
            let b = this.add();
            // Via 0.5: an options input compared with a choice's text is compared with that choice's position.
            if (t.value === "==" || t.value === "!=")
                [a, b] = [this.choice(a, b), this.choice(b, a)];
            return { k: "bin", op: t.value, a, b, line: t.line, col: t.col };
        }
        return a;
    }
    add() {
        let a = this.mul();
        while (this.isOp("+") || this.isOp("-")) {
            const t = this.next();
            a = { k: "bin", op: t.value, a, b: this.mul(), line: t.line, col: t.col };
        }
        return a;
    }
    mul() {
        let a = this.unary();
        while (this.isOp("*") || this.isOp("/") || this.isOp("%")) {
            const t = this.next();
            a = { k: "bin", op: t.value, a, b: this.unary(), line: t.line, col: t.col };
        }
        return a;
    }
    unary() {
        if (this.isOp("-")) {
            const t = this.next();
            return { k: "un", op: "-", e: this.unary(), line: t.line, col: t.col };
        }
        if (this.isOp("+")) {
            this.next();
            return this.unary();
        }
        return this.pow();
    }
    pow() {
        const a = this.primary();
        if (this.isOp("^")) {
            const t = this.next();
            return { k: "bin", op: "^", a, b: this.unary(), line: t.line, col: t.col };
        }
        return a;
    }
    /** One value of a call: by place, or by name (`tooltip = "text"`, Via 0.9; `color` and `width` are keywords elsewhere). */
    arg(fn, args, named) {
        const t = this.cur;
        if ((t.type === "name" || t.type === "kw") && this.isOp("=", this.peek())) {
            const f = Object.hasOwn(named_1.NAMED, fn.value) ? named_1.NAMED[fn.value] : undefined;
            if (!f)
                (0, errors_1.fail)("named_fn", t, { fn: fn.raw, name: t.raw });
            const name = Object.hasOwn(named_1.NAMED_AR, t.value) ? named_1.NAMED_AR[t.value] : t.value, at = f.names.indexOf(name);
            if (at < 0)
                (0, errors_1.fail)("named_unknown", t, { fn: fn.raw, name: t.raw, list: f.names.join(", ") });
            if (named.has(name) || at < args.length)
                (0, errors_1.fail)("named_twice", t, { fn: fn.raw, name: t.raw });
            this.next();
            this.next();
            named.set(name, this.expr());
            return;
        }
        if (named.size)
            (0, errors_1.fail)("named_order", t, { fn: fn.raw });
        args.push(this.expr());
    }
    placeNamed(fn, args, named) {
        const f = named_1.NAMED[fn.value];
        const last = Math.max(...[...named.keys()].map((n) => f.names.indexOf(n)));
        for (let k = args.length; k <= Math.max(last, f.min - 1); k++) {
            const name = f.names[k], given = named.get(name), pos = { line: fn.line, col: fn.col };
            if (!given && k < f.min)
                (0, errors_1.fail)("named_missing", fn, { fn: fn.raw, name });
            const skipped = f.skipped?.[name];
            args.push(given ?? (skipped ? { k: "str", v: skipped, ...pos } : { k: "none", ...pos }));
        }
    }
    primary() {
        const t = this.cur;
        const pos = { line: t.line, col: t.col };
        if (t.type === "num") {
            this.next();
            return { k: "num", v: Number(t.value), ...pos };
        }
        if (t.type === "str") {
            this.next();
            return { k: "str", v: t.value, ...pos };
        }
        if (t.type === "color") {
            this.next();
            return { k: "str", v: t.value, ...pos };
        }
        if (this.isKw("yes")) {
            this.next();
            return { k: "bool", v: true, ...pos };
        }
        if (this.isKw("no")) {
            this.next();
            return { k: "bool", v: false, ...pos };
        }
        if (this.isKw("none")) {
            this.next();
            return { k: "none", ...pos };
        }
        if (this.isOp("(")) {
            this.next();
            const e = this.expr();
            this.op(")");
            return e;
        }
        if (t.type === "name") {
            this.next();
            if (this.isOp("(")) {
                this.next();
                const args = [];
                const named = new Map();
                if (!this.isOp(")")) {
                    this.arg(t, args, named);
                    while (this.isOp(",")) {
                        this.next();
                        this.arg(t, args, named);
                    }
                }
                this.op(")");
                if (named.size)
                    this.placeNamed(t, args, named);
                return { k: "call", name: t.value, args, id: this.callId++, ...pos };
            }
            return { k: "name", name: t.value, ...pos };
        }
        (0, errors_1.fail)("expected", t, { what: "a value", found: this.desc(t) });
    }
}
