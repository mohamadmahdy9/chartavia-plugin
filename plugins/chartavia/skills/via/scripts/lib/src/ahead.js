"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.stepAhead = stepAhead;
exports.shiftAhead = shiftAhead;
/** The answer one candle after `r`, which must be the answer for the candle before `s`. `r` is left as it was. */
function stepAhead(r, s) {
    const at = s.bar - 1;
    const add = (was, prev, now) => {
        let k = was.length;
        while (k && was[k - 1].bar >= at)
            k--;
        return [...was.slice(0, k), ...prev, ...now];
    };
    const byId = new Map(r.drawings.map((d) => [d.id, d]));
    for (const id of s.del)
        byId.delete(id);
    for (const d of s.set)
        byId.set(d.id, d);
    const out = {
        ...r,
        plots: r.plots.map((p, k) => {
            const values = p.values.slice(0, at), colors = p.colors.slice(0, at);
            values.push(s.prev.row[k][0], s.row[k][0]);
            colors.push(s.prev.row[k][1], s.row[k][1]);
            return { ...p, color: s.colors[k], values, colors };
        }),
        marks: add(r.marks, s.prev.marks, s.marks), paints: add(r.paints, s.prev.paints, s.paints), alerts: add(r.alerts, s.prev.alerts, s.alerts),
        // Creation order, the order they are painted in.
        drawings: [...byId.values()].sort((a, b) => a.id - b.id),
    };
    if (s.panel !== undefined)
        out.panel = s.panel;
    if (s.panels !== undefined) {
        if (s.panels)
            out.panels = s.panels;
        else
            delete out.panels;
    }
    return out;
}
/** The same step for a candle list with `by` more candles in front. */
function shiftAhead(s, by) {
    const up = (list) => list.map((m) => ({ ...m, bar: m.bar + by }));
    return {
        ...s, bar: s.bar + by, marks: up(s.marks), paints: up(s.paints), alerts: up(s.alerts),
        prev: { row: s.prev.row, marks: up(s.prev.marks), paints: up(s.prev.paints), alerts: up(s.prev.alerts) },
        set: s.set.map((d) => ({ ...d, x1: d.x1 + by, x2: d.x2 + by })),
    };
}
