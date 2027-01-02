"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SCREENER_TIMEFRAMES = exports.SCREENER_MARKETS = exports.MAX_COLUMNS = exports.AS_WORDS = exports.DIR_WORDS = exports.SORT_WORDS = exports.COLUMN_WORDS = exports.MATCH_WORDS = exports.SCREENER_WORDS = void 0;
exports.columnsOf = columnsOf;
exports.SCREENER_WORDS = ["screener", "مرشّح", "مرشح", "ماسح"];
exports.MATCH_WORDS = ["match", "طابق"];
exports.COLUMN_WORDS = ["column", "عمود"];
exports.SORT_WORDS = ["sort", "رتب"];
exports.DIR_WORDS = { asc: "asc", desc: "desc", "تصاعدي": "asc", "تنازلي": "desc" };
exports.AS_WORDS = { percent: "percent", price: "price", volume: "volume", flag: "flag", "علم": "flag", "نسبة": "percent", "سعر": "price", "حجم": "volume" };
/** Most columns a screener may add beside the symbol, its price and its change. */
exports.MAX_COLUMNS = 12;
/** What `info market` and `info timeframe` may name: where the screener starts; the member can change both. */
exports.SCREENER_MARKETS = ["all", "crypto", "fx", "stocks", "egx"];
exports.SCREENER_TIMEFRAMES = ["1m", "3m", "5m", "15m", "30m", "1h", "2h", "4h", "6h", "12h", "1d", "1w", "1M"];
function columnsOf(p) {
    return p.body.filter((s) => s.k === "column")
        .map((s) => ({ name: s.label, ...(s.as ? { as: s.as } : {}), ...(s.sort ? { sort: s.sort } : {}) }));
}
