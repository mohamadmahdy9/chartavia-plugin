"use strict";
// Waiting orders of an expert (Via 0.13): `buy limit <price>` and `buy stop <price>` (the same for sell) wait from the
// next bar for their price and fill at it, inside the bar. Each trade has at most one waiting buy and one waiting sell;
// when one of them fills, the other is cancelled.
//
// Inside a bar the price is taken to go from the open to the nearer of the high and the low, then to the other one, then
// to the close; with smaller candles (the bar magnifier) it goes through each of them in turn. When a trade was already
// open and the bar holds both its stop and its target, the stop comes first, as for an expert without waiting orders.
Object.defineProperty(exports, "__esModule", { value: true });
exports.anyWaiting = exports.noOrders = exports.MAX_WAITING = exports.WAITING_FNS = exports.CANCEL_WORDS = exports.EXPIRES_WORDS = exports.LIMIT_WORDS = void 0;
exports.newWaiting = newWaiting;
exports.place = place;
exports.drop = drop;
exports.expire = expire;
exports.walk = walk;
/** The words that are not reserved: `limit`, `expires` and `cancel` mean an order only where a name could not stand. */
exports.LIMIT_WORDS = ["limit", "بحد"];
exports.EXPIRES_WORDS = ["expires", "ينتهي_بعد"];
exports.CANCEL_WORDS = ["cancel", "ألغ", "الغ"];
/** Functions that read the waiting orders of a trade. */
exports.WAITING_FNS = ["waiting_buy", "waiting_sell"];
/** Most trades of an expert that may have orders waiting at one time. */
exports.MAX_WAITING = 50;
const noOrders = () => ({ buy: null, sell: null, last: null });
exports.noOrders = noOrders;
const anyWaiting = (o) => o.buy !== null || o.sell !== null;
exports.anyWaiting = anyWaiting;
/** An order as written, or null when it cannot wait (no price, or no bar to wait on). */
function newWaiting(side, type, price, size, expires, bar) {
    if (price === null || !(price > 0) || !Number.isFinite(price))
        return null;
    if (expires === null)
        return null;
    const bars = expires === undefined ? null : Math.floor(expires);
    if (bars !== null && !(bars >= 1))
        return null;
    return { side, type, price, size, stop: null, target: null, bar, until: bars === null ? null : bar + bars };
}
function place(o, w) { o[w.side] = w; o.last = w; }
/** Takes away one side's order, or both. */
function drop(o, side) {
    if (side !== "sell")
        o.buy = null;
    if (side !== "buy")
        o.sell = null;
    if (o.last && o[o.last.side] !== o.last)
        o.last = o.buy ?? o.sell;
}
/** After bar `i`: orders whose time is over. */
function expire(o, i) {
    for (const w of [o.buy, o.sell])
        if (w && w.until !== null && i >= w.until)
            drop(o, w.side);
}
/** Moves the price through one bar and does, in the order it meets them, the trade's stop and target and its waiting orders. */
function walk(h, o, b, small) {
    let cur = b.open;
    /** Whether a price is reached when the market stands at `p`: `up` waits for it from below, else from above. */
    const events = () => {
        const q = h.held(), out = [];
        if (q !== 0) {
            const s = h.stop(), t = h.target();
            if (s !== null)
                out.push({ price: s, up: q < 0, run: (p) => h.close(p, "stop") });
            if (t !== null)
                out.push({ price: t, up: q > 0, run: (p) => h.close(p, "target") });
        }
        for (const w of [o.buy, o.sell]) {
            // A trade that is already long has no use for another buy.
            if (!w || (w.side === "buy" ? q > 0 : q < 0))
                continue;
            out.push({ price: w.price, up: (w.side === "buy") === (w.type === "stop"), run: (p) => {
                    drop(o);
                    if (h.held() !== 0)
                        h.close(p, "order");
                    h.open(w, p);
                } });
        }
        return out;
    };
    const go = (to) => {
        for (;;) {
            const list = events();
            // Already past its price: at the market, now.
            const here = list.find((e) => (e.up ? cur >= e.price : cur <= e.price));
            if (here) {
                here.run(cur);
                continue;
            }
            let next = null;
            for (const e of list)
                if (e.up === to > cur && (e.up ? e.price <= to : e.price >= to) && (!next || Math.abs(e.price - cur) < Math.abs(next.price - cur)))
                    next = e;
            if (!next)
                break;
            cur = next.price;
            next.run(cur);
        }
        cur = to;
    };
    const both = (c) => {
        const q = h.held(), s = h.stop(), t = h.target();
        let lowFirst = cur - c.low <= c.high - cur;
        const inside = (p) => p !== null && p >= c.low && p <= c.high;
        if (q !== 0 && inside(s) && inside(t))
            lowFirst = q > 0;
        go(lowFirst ? c.low : c.high);
        go(lowFirst ? c.high : c.low);
    };
    if (!events().some((e) => (e.up ? b.high >= e.price : b.low <= e.price)))
        return;
    go(cur);
    let hi = b.open, lo = b.open;
    for (const c of small?.() ?? []) {
        // Never further than the bar itself went.
        const k = { high: Math.min(c.high, b.high), low: Math.max(c.low, b.low) };
        if (!(k.high >= k.low))
            continue;
        both(k);
        hi = Math.max(hi, k.high);
        lo = Math.min(lo, k.low);
    }
    if (hi < b.high || lo > b.low)
        both({ high: hi < b.high ? b.high : cur, low: lo > b.low ? b.low : cur });
    go(b.close);
}
