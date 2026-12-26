"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.THEME_DARK = exports.THEME_LIGHT = void 0;
exports.themeColor = themeColor;
// Script colors in the light and dark theme. Alone in this file, so a page can use it without loading the language.
exports.THEME_LIGHT = {
    "#7480ff": "#3540d6", "#f3efe7": "#17161a", "#17161a": "#17161a", "#8c8578": "#8f8676", "#6fa8ff": "#2f6fd6",
    "#ffb547": "#b36b00", "#c9b48a": "#8a7444", "#ff6a8c": "#c2366b", "#5fc9a8": "#1e8a6a", "#a08cff": "#6a4fd6",
};
exports.THEME_DARK = { "#17161a": "#f3efe7" };
/** Maps a script color to the active theme (keeps any alpha suffix). */
function themeColor(c, theme) {
    if (!/^#[0-9a-f]{6}/i.test(c))
        return c;
    const base = c.slice(0, 7).toLowerCase(), alpha = c.slice(7);
    const map = theme === "light" ? exports.THEME_LIGHT : exports.THEME_DARK;
    return (map[base] ?? base) + alpha;
}
