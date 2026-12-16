"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SYMBOL_RE = exports.OTHER_ALIASES = exports.MAX_OTHERS = void 0;
exports.normalizeSymbol = normalizeSymbol;
exports.otherNeeds = otherNeeds;
exports.symbolsFor = symbolsFor;
exports.symbolsOf = symbolsOf;
exports.alignTimes = alignTimes;
/** Most other symbols one script may read. */
exports.MAX_OTHERS = 4;
/**
 * Common names for the markets Chartavia carries, so scripts written for other platforms' tickers still find their data.
 * The key is the name a script may write (after normalizeSymbol), the value Chartavia's ticker.
 */
exports.OTHER_ALIASES = {
    NAS100: "USTEC", NDX: "USTEC", NQ: "USTEC", NASDAQ: "USTEC", US100: "USTEC", NAS: "USTEC",
    ES: "US500", SPX: "US500", SP500: "US500", SPX500: "US500", "S&P500": "US500",
    YM: "US30", DJI: "US30", DJ30: "US30", DOW: "US30", DOWJONES: "US30",
    DAX: "DE30", GER40: "DE30", DE40: "DE30", FTSE: "UK100", NIKKEI: "JP225", NI225: "JP225", CAC: "FR40", CAC40: "FR40",
    GOLD: "XAUUSD", XAU: "XAUUSD", SILVER: "XAGUSD", XAG: "XAGUSD",
    WTI: "USOIL", CL: "USOIL", OIL: "USOIL", BRENT: "UKOIL", NATGAS: "XNGUSD", NG: "XNGUSD",
    BTC: "BTCUSDT", BTCUSD: "BTCUSDT", ETH: "ETHUSDT", ETHUSD: "ETHUSDT",
    DOLLAR: "DXY", USDX: "DXY",
    // More names other platforms and brokers use (also found by the site's symbol search).
    USTECH: "USTEC", TECH100: "USTEC", NASDAQ100: "USTEC", NDX100: "USTEC", NAS100USD: "USTEC", USTEC100: "USTEC",
    US500USD: "US500", SPX500USD: "US500", USA500: "US500", SNP500: "US500", "S&P": "US500",
    US30USD: "US30", DJIA: "US30", WALLSTREET: "US30", WS30: "US30", DOW30: "US30",
    GER30: "DE30", DE40EUR: "DE30", GERMANY40: "DE30", DAX40: "DE30", UK100GBP: "UK100", FTSE100: "UK100",
    JPN225: "JP225", NIK225: "JP225", NIKKEI225: "JP225", FRA40: "FR40", HSI: "HK50", HANGSENG: "HK50", HKG50: "HK50",
    ASX200: "AUS200", AUS200AUD: "AUS200", SPI200: "AUS200",
    GOLDUSD: "XAUUSD", SILVERUSD: "XAGUSD", PLATINUM: "XPTUSD", XPT: "XPTUSD", PALLADIUM: "XPDUSD", XPD: "XPDUSD", COPPER: "XCUUSD", XCU: "XCUUSD", HG: "XCUUSD", COPPERUSD: "XCUUSD",
    XTIUSD: "USOIL", WTIUSD: "USOIL", CRUDE: "USOIL", CRUDEOIL: "USOIL", USCRUDE: "USOIL",
    XBRUSD: "UKOIL", BRENTUSD: "UKOIL", BRN: "UKOIL", UKBRENT: "UKOIL", NATURALGAS: "XNGUSD", GAS: "XNGUSD", NGAS: "XNGUSD",
    XBT: "BTCUSDT", XBTUSD: "BTCUSDT", BITCOIN: "BTCUSDT", ETHEREUM: "ETHUSDT", ETHER: "ETHUSDT",
    DXYUSD: "DXY",
};
/** A symbol as scripts and hosts key it: upper case, no spaces or slashes ("eur/usd" → "EURUSD"), aliases resolved. */
function normalizeSymbol(s) {
    if (typeof s !== "string")
        return "";
    const t = s.toUpperCase().replace(/[\s/]/g, "").replace(/[^A-Z0-9._\-:!&]/g, "").slice(0, 30);
    return exports.OTHER_ALIASES[t] ?? t;
}
/** A symbol input's value is kept only when it looks like a ticker. */
exports.SYMBOL_RE = /^[A-Za-z0-9._\-/:!& ]{1,30}$/;
const OTHER_NAMES = new Set(["other", "رمز_آخر"]);
/**
 * What a script passes to other(): symbols written in quotes (normalized) and the names of the symbol inputs it uses.
 * A Store product's meta carries this, so the member's chart can fetch the candles without seeing the code.
 */
function otherNeeds(program) {
    const symInputs = new Set(program.body.flatMap((s) => (s.k === "input" && s.symbol ? [s.name] : [])));
    const fixed = new Set(), inputs = new Set();
    const seen = (x) => {
        if (!x || typeof x !== "object")
            return;
        if (Array.isArray(x)) {
            x.forEach(seen);
            return;
        }
        const o = x;
        if (o.k === "call" && typeof o.name === "string" && OTHER_NAMES.has(o.name) && Array.isArray(o.args)) {
            const a = o.args[0];
            if (a?.k === "str" && typeof a.v === "string") {
                const n = normalizeSymbol(a.v);
                if (n)
                    fixed.add(n);
            }
            else if (a?.k === "name" && a.name && symInputs.has(a.name))
                inputs.add(a.name);
        }
        for (const v of Object.values(o))
            if (v && typeof v === "object")
                seen(v);
    };
    seen(program.body);
    return { fixed: [...fixed], inputs: [...inputs] };
}
/**
 * The other symbols to fetch for a run, normalized, at most MAX_OTHERS: the quoted ones and the value of each symbol
 * input other() reads (the member's choice in `inputs` when it looks like a ticker, else the input's default).
 */
function symbolsFor(needs, defs, inputs) {
    const out = new Set(needs.fixed);
    for (const name of needs.inputs) {
        const v = inputs?.[name];
        const raw = typeof v === "string" && exports.SYMBOL_RE.test(v) ? v : defs.find((d) => d.name === name)?.def;
        const n = normalizeSymbol(raw);
        if (n)
            out.add(n);
    }
    return [...out].slice(0, exports.MAX_OTHERS);
}
/** The other symbols a compiled script reads with these input values (see symbolsFor). */
function symbolsOf(program, inputs) {
    const defs = program.body.flatMap((s) => (s.k === "input" ? [{ name: s.name, def: s.def }] : []));
    return symbolsFor(otherNeeds(program), defs, inputs);
}
/** For each chart bar time, the index of the other symbol's newest candle that opened at or before it (-1 before its first). */
function alignTimes(chart, other) {
    const idx = new Int32Array(chart.length);
    let j = -1;
    for (let i = 0; i < chart.length; i++) {
        while (j + 1 < other.length && other[j + 1].time <= chart[i])
            j++;
        idx[i] = j;
    }
    return idx;
}
