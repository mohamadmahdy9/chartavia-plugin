"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TRADE_FNS = exports.TAG_WORDS = exports.MAX_TAG = exports.MAX_POSITIONS = void 0;
exports.reportOf = reportOf;
exports.newBook = newBook;
const waiting_1 = require("./waiting");
/** Most trades `option max_positions` may ask for. */
exports.MAX_POSITIONS = 10;
/** Longest tag, in characters. */
exports.MAX_TAG = 40;
/** The word before a tag. Not reserved: scripts may still use it as a name. */
exports.TAG_WORDS = ["tag", "بوسم"];
/** Functions that read one trade by its tag; the names without brackets read the trade that has no tag. */
exports.TRADE_FNS = ["position", "entry_price", "bars_in_trade", "profit"];
/** The figures of a finished test. `list` is in the order the trades closed; `equity` is the whole account at each close. */
function reportOf(capital, list, equity, opens) {
    const wins = list.filter((t) => t.profit > 0);
    let peak = capital, dd = 0, ddPct = 0;
    for (const e of equity) {
        peak = Math.max(peak, e);
        if (peak - e > dd) {
            dd = peak - e;
            ddPct = ((peak - e) / peak) * 100;
        }
    }
    const final = equity[equity.length - 1] ?? capital;
    return {
        capital, netProfit: final - capital, netPct: ((final - capital) / capital) * 100,
        trades: list.length, wins: wins.length, winRate: list.length ? (wins.length / list.length) * 100 : 0,
        profitFactor: factorOf(list),
        maxDrawdown: dd, maxDrawdownPct: ddPct,
        avgTrade: list.length ? list.reduce((s, t) => s + t.profit, 0) / list.length : 0,
        list, equity, open: opens[0] ?? null,
    };
}
function factorOf(list) {
    const gp = list.filter((t) => t.profit > 0).reduce((s, t) => s + t.profit, 0);
    const gl = list.filter((t) => t.profit < 0).reduce((s, t) => s - t.profit, 0);
    return gl === 0 ? (gp > 0 ? null : 0) : gp / gl;
}
/** Closed trades by tag, in the order the tags first appear. */
function byTag(list) {
    const groups = new Map();
    for (const t of list) {
        const g = groups.get(t.tag ?? "");
        if (g)
            g.push(t);
        else
            groups.set(t.tag ?? "", [t]);
    }
    return [...groups].map(([tag, g]) => {
        const wins = g.filter((t) => t.profit > 0).length;
        return { tag, trades: g.length, wins, winRate: (wins / g.length) * 100, netProfit: g.reduce((s, t) => s + t.profit, 0), profitFactor: factorOf(g) };
    });
}
/** `onCut`: an order got less of the account than it asked for, or nothing, because the open trades already use it (`size_cut`), or too many wait (`waiting_full`). */
function newBook(o, n, magnify, onCut) {
    let cash = o.capital, curBar = 0, lastClose = 0;
    /** Tags with a trade open, an order waiting, or a stop or target given on this bar; in the order they came. */
    const slots = new Map();
    const list = [];
    const equity = new Array(n).fill(o.capital);
    const fee = (notional) => (Math.abs(notional) * o.feePct) / 100;
    const eq = (price) => { let v = cash; for (const s of slots.values())
        v += s.qty * price; return v; };
    const slotOf = (tag) => {
        let s = slots.get(tag);
        if (!s)
            slots.set(tag, (s = { tag, qty: 0, entryPrice: 0, entryBar: -1, entryTime: 0, share: 0, stop: null, target: null, pending: null, pendingStop: null, pendingTarget: null, orders: (0, waiting_1.noOrders)(), about: null }));
        return s;
    };
    const tradeOf = (s, price, bar, time, reason) => {
        const q = Math.abs(s.qty), long = s.qty > 0;
        const profit = (long ? price - s.entryPrice : s.entryPrice - price) * q - fee(q * s.entryPrice) - fee(q * price);
        return {
            side: long ? "long" : "short", qty: q, entryBar: s.entryBar, entryTime: s.entryTime, entryPrice: s.entryPrice,
            exitBar: bar, exitTime: time, exitPrice: price, profit, pct: (profit / (q * s.entryPrice)) * 100, reason, ...(s.tag ? { tag: s.tag } : {}), ...(s.by ? { by: s.by } : {}),
        };
    };
    const close = (s, price, bar, time, reason) => {
        if (s.qty === 0)
            return;
        list.push(tradeOf(s, price, bar, time, reason));
        cash += s.qty * price - fee(s.qty * price);
        s.qty = 0;
        s.share = 0;
        s.by = undefined;
        s.stop = s.target = null;
    };
    const open = (s, side, size, price, bar, time) => {
        let count = 0, used = 0;
        for (const x of slots.values())
            if (x.qty !== 0) {
                count++;
                used += x.share;
            }
        if (count >= o.max)
            return;
        // No borrowing: all the open trades together take at most the whole account.
        const want = Math.min(size, 100), share = Math.min(want, 100 - used);
        if (!(want > 0))
            return;
        if (share < want - 1e-9)
            onCut("size_cut");
        const e = eq(price);
        if (share <= 1e-9 || e <= 0 || price <= 0)
            return;
        const q = (e * share) / 100 / price;
        s.qty = side === "buy" ? q : -q;
        cash -= s.qty * price + fee(q * price);
        s.share = share;
        s.entryPrice = price;
        s.entryBar = bar;
        s.entryTime = time;
        s.stop = s.pendingStop;
        s.target = s.pendingTarget;
        s.pendingStop = s.pendingTarget = null;
    };
    const read = (name, tag) => {
        const s = slots.get(tag), on = !!s && s.qty !== 0;
        switch (name) {
            case "waiting_buy": return s?.orders.buy?.price ?? null;
            case "waiting_sell": return s?.orders.sell?.price ?? null;
            case "position": return on ? Math.sign(s.qty) : 0;
            case "entry_price": return on ? s.entryPrice : null;
            case "bars_in_trade": return on ? curBar - s.entryBar : 0;
            case "profit": return on ? s.qty * (lastClose - s.entryPrice) : 0;
        }
        return null;
    };
    return {
        series: {
            position: () => read("position", ""),
            entry_price: () => read("entry_price", ""),
            bars_in_trade: () => read("bars_in_trade", ""),
            equity: () => eq(lastClose),
            /** Without a tag: the open profit of all the trades together. */
            profit: () => { let v = 0; for (const s of slots.values())
                if (s.qty !== 0)
                    v += s.qty * (lastClose - s.entryPrice); return v; },
        },
        read,
        count: () => { let k = 0; for (const s of slots.values())
            if (s.qty !== 0)
                k++; return k; },
        /** `tag` null: `exit` alone, which closes every trade. */
        order(kind, size, tag) {
            if (tag === null) {
                for (const s of slots.values())
                    s.pending = { kind, size };
                return;
            }
            const s = kind === "exit" ? slots.get(tag) : slotOf(tag);
            if (!s)
                return;
            s.pending = { kind, size };
            if (kind === "exit")
                return;
            s.about = "market";
            for (const w of [s.orders.buy, s.orders.sell])
                if (w && (w.bar < curBar || w.side === kind))
                    (0, waiting_1.drop)(s.orders, w.side);
        },
        /** An order that waits for its price from the next bar on. */
        wait(w, tag) {
            if (!w)
                return;
            const had = slots.get(tag);
            if (!had || !(0, waiting_1.anyWaiting)(had.orders)) {
                let k = 0;
                for (const x of slots.values())
                    if ((0, waiting_1.anyWaiting)(x.orders))
                        k++;
                if (k >= waiting_1.MAX_WAITING) {
                    onCut("waiting_full");
                    return;
                }
            }
            const s = slotOf(tag);
            // A stop or target written just before the order, on the same bar.
            if (s.about === null && s.pending === null) {
                w.stop = s.pendingStop;
                w.target = s.pendingTarget;
                s.pendingStop = s.pendingTarget = null;
            }
            (0, waiting_1.place)(s.orders, w);
            s.about = w;
        },
        /** `tag` null: the waiting orders of every trade. */
        cancel(side, tag) {
            for (const s of slots.values()) {
                if (tag !== null && s.tag !== tag)
                    continue;
                (0, waiting_1.drop)(s.orders, side);
                if (s.about && s.about !== "market" && s.orders[s.about.side] !== s.about)
                    s.about = null;
            }
        },
        protect(kind, v, tag) {
            const s = slotOf(tag);
            if (s.about && s.about !== "market") {
                s.about[kind] = v;
                return;
            }
            if (s.qty !== 0 && !(s.pending && s.pending.kind !== "exit")) {
                if (kind === "stop")
                    s.stop = v;
                else
                    s.target = v;
            }
            else if (!s.about && s.orders.last)
                s.orders.last[kind] = v;
            else if (kind === "stop")
                s.pendingStop = v;
            else
                s.pendingTarget = v;
        },
        beforeBar(i, b) {
            curBar = i;
            lastClose = b.close[i];
            const px = b.open[i], t = b.time[i];
            // At the open: first everything that closes, so its share of the account is free, then what opens.
            const opening = [];
            for (const s of slots.values()) {
                const p = s.pending;
                s.about = null;
                if (!p)
                    continue;
                s.pending = null;
                if (p.kind === "exit") {
                    close(s, px, i, t, "exit");
                    continue;
                }
                if (p.kind === "buy" ? s.qty < 0 : s.qty > 0)
                    close(s, px, i, t, "signal");
                if (s.qty === 0 && (p.kind === "buy" || o.shorts))
                    opening.push([s, p.kind, p.size ?? o.size]);
            }
            for (const [s, side, size] of opening)
                open(s, side, size, px, i, t);
            let small;
            for (const s of slots.values()) {
                if (s.qty !== 0)
                    (0, waiting_1.drop)(s.orders, s.qty > 0 ? "buy" : "sell");
                if ((0, waiting_1.anyWaiting)(s.orders))
                    continue;
                // A tag with nothing open and nothing waiting is forgotten.
                if (s.qty === 0) {
                    slots.delete(s.tag);
                    continue;
                }
                const long = s.qty > 0, { stop, target } = s;
                const hitStop = stop !== null && (long ? b.low[i] <= stop : b.high[i] >= stop);
                const hitTarget = target !== null && (long ? b.high[i] >= target : b.low[i] <= target);
                let stopFirst = true;
                if (hitStop && hitTarget && magnify) {
                    // Both inside one bar: the smaller candles tell which came first.
                    for (const sb of (small ??= magnify(i) ?? [])) {
                        const s1 = long ? sb.low <= stop : sb.high >= stop, t1 = long ? sb.high >= target : sb.low <= target;
                        if (s1 || t1) {
                            stopFirst = s1;
                            break;
                        }
                    }
                }
                if (hitStop && stopFirst)
                    close(s, long ? Math.min(px, stop) : Math.max(px, stop), i, t, "stop");
                else if (hitTarget)
                    close(s, long ? Math.max(px, target) : Math.min(px, target), i, t, "target");
                if (s.qty === 0)
                    slots.delete(s.tag);
            }
            // Then the trades with waiting orders, so what closed above has left its share of the account.
            for (const s of slots.values()) {
                if (!(0, waiting_1.anyWaiting)(s.orders))
                    continue;
                const h = {
                    held: () => s.qty, stop: () => s.stop, target: () => s.target,
                    close: (price, reason) => close(s, price, i, t, reason),
                    open: (w, price) => {
                        if (w.side === "sell" && !o.shorts)
                            return;
                        s.pendingStop = w.stop;
                        s.pendingTarget = w.target;
                        open(s, w.side, w.size ?? o.size, price, i, t);
                        s.pendingStop = s.pendingTarget = null;
                        if (s.qty !== 0)
                            s.by = w.type;
                    },
                };
                (0, waiting_1.walk)(h, s.orders, { open: px, high: b.high[i], low: b.low[i], close: b.close[i] }, magnify && (() => (small ??= magnify(i) ?? [])));
                (0, waiting_1.expire)(s.orders, i);
                if (s.qty === 0 && !(0, waiting_1.anyWaiting)(s.orders))
                    slots.delete(s.tag);
            }
        },
        afterBar(i, b) { equity[i] = eq(b.close[i]); },
        report(b) {
            const last = b.close.length - 1;
            const opens = last < 0 ? [] : [...slots.values()].filter((s) => s.qty !== 0).map((s) => tradeOf(s, b.close[last], last, b.time[last], "end"));
            return { ...reportOf(o.capital, list, equity, opens), opens, tags: byTag(list) };
        },
    };
}
