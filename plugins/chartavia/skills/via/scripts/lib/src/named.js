"use strict";
// Values given by name (Via 0.9): new_box(..., tooltip = "text", show_on_hover = zone). They may follow the values given
// by place, in any order; the parser puts each in its place, so the rest of the language sees an ordinary call.
Object.defineProperty(exports, "__esModule", { value: true });
exports.placeOfNamed = exports.NAMED_AR = exports.NAMED = void 0;
const LINE = { min: 4, names: ["bar1", "price1", "bar2", "price2", "color", "width", "style", "extend", "show_on_hover"] };
const BOX = {
    min: 4,
    names: ["bar1", "top", "bar2", "bottom", "color", "fill", "text", "border_width", "border_style", "text_align", "text_valign", "text_color", "text_size", "tooltip", "show_on_hover", "max_size"],
};
// A label's color `none` means see-through, so a skipped color is written out as the default one.
const LABEL = { min: 3, names: ["bar", "price", "text", "color", "where", "text_color", "size", "mono", "tooltip", "show_on_hover", "max_size"], skipped: { color: "#7480ff" } };
exports.NAMED = {
    new_line: LINE, new_box: BOX, new_label: LABEL,
    "خط_جديد": LINE, "صندوق_جديد": BOX, "لافتة_جديدة": LABEL,
};
exports.NAMED_AR = { "تلميح": "tooltip", "يظهر_عند_المرور": "show_on_hover", "أقصى_حجم": "max_size" };
/** Which value of the call holds the hover text and the hover owner (0-based); undefined when the function has none. */
const placeOfNamed = (fn, name) => {
    const k = exports.NAMED[fn]?.names.indexOf(name) ?? -1;
    return k < 0 ? undefined : k;
};
exports.placeOfNamed = placeOfNamed;
