"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Filings = exports.sampleCompany = exports.COMPANY_FN_AR = exports.COMPANY_FNS = exports.MAX_FILING_DAYS = exports.FILING_KINDS = exports.COMPANY_FIELDS = void 0;
exports.readsCompany = readsCompany;
exports.COMPANY_FIELDS = ["shares", "float", "float_percent", "market_cap", "country", "sector", "industry"];
/** "any" = every official filing the site names; the rest are forms or what a filing is about. */
exports.FILING_KINDS = ["any", "8-K", "6-K", "offering", "results", "deal", "risk", "people", "report"];
/** Most days back filings() may count. */
exports.MAX_FILING_DAYS = 90;
exports.COMPANY_FNS = ["company", "filings", "filing_days", "filing_form"];
const AR = { "الشركة": "company", "إفصاحات": "filings", "أيام_الإفصاح": "filing_days", "نموذج_الإفصاح": "filing_form" };
exports.COMPANY_FN_AR = AR;
/** Whether a script reads company(...) or filings: the host looks companies up only then. */
function readsCompany(program) {
    const seen = (x) => {
        if (!x || typeof x !== "object")
            return false;
        if (Array.isArray(x))
            return x.some(seen);
        const o = x;
        if (o.k === "call" && typeof o.name === "string" && (exports.COMPANY_FNS.includes(o.name) || Object.hasOwn(AR, o.name)))
            return true;
        return Object.values(o).some(seen);
    };
    return program.kind === "screener" && seen(program.body);
}
const DAY = 86_400_000;
/** A made-up company for a test run away from Chartavia (tools/check.cjs); `now` = the end of the newest bar. */
const sampleCompany = (now) => ({
    shares: 50_000_000, float: 12_000_000, floatPercent: 24, country: "US", sector: "Technology", industry: "Semiconductors & Related Devices",
    filings: { since: now - 100 * DAY, list: [
            { t: now - 2 * DAY, form: "8-K", kinds: ["8-K", "results"] }, { t: now - 20 * DAY, form: "10-Q", kinds: ["report"] },
            { t: now - 45 * DAY, form: "424B5", kinds: ["offering"] }, { t: now - 60 * DAY, form: "8-K", kinds: ["8-K", "deal"] },
        ] },
});
exports.sampleCompany = sampleCompany;
/** The filings of one company, asked for bar by bar: a bar knows only what was filed before it ended. */
class Filings {
    d;
    by = new Map();
    constructor(d) {
        this.d = d;
    }
    of(kind) {
        let l = this.by.get(kind);
        if (!l)
            this.by.set(kind, (l = this.d.list.filter((f) => kind === "any" || f.kinds.includes(kind)).sort((a, b) => a.t - b.t)));
        return l;
    }
    /** How many of the list came at or before `t`. */
    static upTo(l, t) {
        let a = 0, b = l.length;
        while (a < b) {
            const m = (a + b) >> 1;
            if (l[m].t <= t)
                a = m + 1;
            else
                b = m;
        }
        return a;
    }
    /** Filings in the `days` before `end`; null when the list does not go back that far. */
    count(kind, days, end) {
        const from = end - days * DAY, l = this.of(kind);
        return from < this.d.since ? null : Filings.upTo(l, end) - Filings.upTo(l, from);
    }
    newest(kind, end) {
        const l = this.of(kind);
        return l[Filings.upTo(l, end) - 1] ?? null;
    }
}
exports.Filings = Filings;
