"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ASTRO_FUNC_AR = exports.ASTRO_FUNCS = exports.moonPhase = exports.BODIES = void 0;
exports.longitude = longitude;
exports.nextMoon = nextMoon;
exports.isRetrograde = isRetrograde;
const RAD = Math.PI / 180;
const norm = (x) => ((x % 360) + 360) % 360;
const isNum = (v) => typeof v === "number" && Number.isFinite(v);
/** Julian centuries since J2000 for a time in ms. */
const cent = (ms) => (ms / 864e5 + 2440587.5 - 2451545) / 36525;
const EL = {
    mercury: [0.38709927, 0.00000037, 0.20563593, 0.00001906, 7.00497902, -0.00594749, 252.2503235, 149472.67411175, 77.45779628, 0.16047689, 48.33076593, -0.12534081],
    venus: [0.72333566, 0.0000039, 0.00677672, -0.00004107, 3.39467605, -0.0007889, 181.9790995, 58517.81538729, 131.60246718, 0.00268329, 76.67984255, -0.27769418],
    earth: [1.00000261, 0.00000562, 0.01671123, -0.00004392, -0.00001531, -0.01294668, 100.46457166, 35999.37244981, 102.93768193, 0.32327364, 0, 0],
    mars: [1.52371034, 0.00001847, 0.0933941, 0.00007882, 1.84969142, -0.00813131, -4.55343205, 19140.30268499, -23.94362959, 0.44441088, 49.55953891, -0.29257343],
    jupiter: [5.202887, -0.00011607, 0.04838624, -0.00013253, 1.30439695, -0.00183714, 34.39644051, 3034.74612775, 14.72847983, 0.21252668, 100.47390909, 0.20469106],
    saturn: [9.53667594, -0.0012506, 0.05386179, -0.00050991, 2.48599187, 0.00193609, 49.95424423, 1222.49362201, 92.59887831, -0.41897216, 113.66242448, -0.28867794],
    uranus: [19.18916464, -0.00196176, 0.04725744, -0.00004397, 0.77263783, -0.00242939, 313.23810451, 428.48202785, 170.9542763, 0.40805281, 74.01692503, 0.04240589],
    neptune: [30.06992276, 0.00026291, 0.00859048, 0.00005105, 1.77004347, 0.00035372, -55.12002969, 218.45945325, 44.96476227, -0.32241464, 131.78422574, -0.00508664],
    pluto: [39.48211675, -0.00031596, 0.2488273, 0.0000517, 17.14001206, 0.00004818, 238.92903833, 145.20780515, 224.06891629, -0.04062942, 110.30393684, -0.01183482],
};
/** Heliocentric ecliptic position (J2000 axes, AU). */
function helio(name, T) {
    const k = EL[name];
    const a = k[0] + k[1] * T, e = k[2] + k[3] * T, I = (k[4] + k[5] * T) * RAD, L = k[6] + k[7] * T;
    const peri = k[8] + k[9] * T, node = k[10] + k[11] * T;
    const w = (peri - node) * RAD, O = node * RAD;
    const M = norm(L - peri) * RAD;
    let E = M + e * Math.sin(M);
    for (let i = 0; i < 8; i++)
        E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
    const x = a * (Math.cos(E) - e), y = a * Math.sqrt(1 - e * e) * Math.sin(E);
    const cw = Math.cos(w), sw = Math.sin(w), cO = Math.cos(O), sO = Math.sin(O), cI = Math.cos(I), sI = Math.sin(I);
    return [
        (cw * cO - sw * sO * cI) * x + (-sw * cO - cw * sO * cI) * y,
        (cw * sO + sw * cO * cI) * x + (-sw * sO + cw * cO * cI) * y,
        sw * sI * x + cw * sI * y,
    ];
}
/** From the J2000 equinox to the equinox of the date (general precession, ~50.3" a year). */
const precess = (lon, T) => norm(lon + 1.396971 * T);
function moonLon(T) {
    const s = (x) => Math.sin(x * RAD);
    const L = 218.3164477 + 481267.88123421 * T, D = 297.8501921 + 445267.1114034 * T, M = 357.5291092 + 35999.0502909 * T;
    const m = 134.9633964 + 477198.8675055 * T, F = 93.272095 + 483202.0175233 * T;
    return norm(L + 6.288774 * s(m) + 1.274027 * s(2 * D - m) + 0.658314 * s(2 * D) + 0.213618 * s(2 * m) - 0.185116 * s(M)
        - 0.114332 * s(2 * F) + 0.058793 * s(2 * D - 2 * m) + 0.057066 * s(2 * D - M - m) + 0.053322 * s(2 * D + m) + 0.045758 * s(2 * D - M)
        - 0.040923 * s(M - m) - 0.03472 * s(D) - 0.030383 * s(M + m) + 0.015327 * s(2 * D - 2 * F) - 0.012528 * s(m + 2 * F)
        + 0.01098 * s(m - 2 * F) + 0.010675 * s(4 * D - m) + 0.010034 * s(3 * m) + 0.008548 * s(4 * D - 2 * m) - 0.007888 * s(2 * D + M - m)
        - 0.006766 * s(2 * D + M) - 0.005163 * s(D - m) + 0.004987 * s(D + M) + 0.004036 * s(2 * D - M + m) + 0.003994 * s(2 * D + 2 * m)
        + 0.003861 * s(4 * D) + 0.003665 * s(2 * D - 3 * m) - 0.002689 * s(M - 2 * m) - 0.002602 * s(2 * D - m + 2 * F) + 0.002390 * s(2 * D - M - 2 * m)
        - 0.002348 * s(D + m) + 0.002236 * s(2 * D - 2 * M) - 0.00212 * s(M + 2 * m) - 0.002069 * s(2 * M));
}
exports.BODIES = ["sun", "moon", "mercury", "venus", "mars", "jupiter", "saturn", "uranus", "neptune", "pluto"];
const BODY_AR = {
    "الشمس": "sun", "شمس": "sun", "القمر": "moon", "قمر": "moon", "عطارد": "mercury", "الزهرة": "venus", "الزهره": "venus", "زهرة": "venus",
    "المريخ": "mars", "مريخ": "mars", "المشتري": "jupiter", "مشتري": "jupiter", "زحل": "saturn", "أورانوس": "uranus", "اورانوس": "uranus",
    "نبتون": "neptune", "بلوتو": "pluto",
};
/** Ecliptic longitude in degrees (equinox of date) of a body seen from Earth, or from the Sun with helio. */
function longitude(body, ms, helioView = false) {
    const T = cent(ms);
    if (body === "moon")
        return moonLon(T);
    if (helioView) {
        if (body === "sun")
            return 0;
        const [x, y] = helio(body === "earth" ? "earth" : body, T);
        return precess(Math.atan2(y, x) / RAD, T);
    }
    const [ex, ey] = helio("earth", T);
    if (body === "sun")
        return precess(Math.atan2(-ey, -ex) / RAD, T);
    const [x, y] = helio(body, T);
    return precess(Math.atan2(y - ey, x - ex) / RAD, T);
}
/** 0 = new moon, 0.25 first quarter, 0.5 full moon, 0.75 last quarter. */
const moonPhase = (ms) => norm(longitude("moon", ms) - longitude("sun", ms)) / 360;
exports.moonPhase = moonPhase;
const SYNODIC = 29.530589 * 864e5;
/** The first time after `ms` when the moon reaches `phase` (0..1). */
function nextMoon(ms, phase) {
    const want = ((phase % 1) + 1) % 1;
    let t = ms + (((want - (0, exports.moonPhase)(ms)) % 1 + 1) % 1) * SYNODIC;
    for (let i = 0; i < 6; i++) {
        let d = (0, exports.moonPhase)(t) - want;
        d -= Math.round(d);
        t -= d * SYNODIC;
    }
    if (t <= ms)
        return nextMoon(ms + 3 * 864e5, phase);
    return t;
}
/** Apparent motion from Earth is backwards (only planets; the Sun and Moon never are). */
function isRetrograde(body, ms) {
    if (body === "sun" || body === "moon")
        return false;
    let d = longitude(body, ms + 432e5) - longitude(body, ms - 432e5);
    d -= 360 * Math.round(d / 360);
    return d < 0;
}
function body(c, v) {
    const s = typeof v === "string" ? v.trim().toLowerCase() : "";
    const b = BODY_AR[s] ?? s;
    if (!exports.BODIES.includes(b))
        return c.fx.fail("bad_planet", { got: typeof v === "string" ? v : String(v) });
    return b;
}
const at = (c, v) => (isNum(v) && v > 0 ? v : c.bars.time[c.i]);
exports.ASTRO_FUNCS = {
    // moon_phase(time?): 0 new, 0.25 first quarter, 0.5 full, 0.75 last quarter (default: this bar's time)
    moon_phase: { min: 0, max: 1, f: (a, c) => (0, exports.moonPhase)(at(c, a[0])) },
    // next_moon(time, phase): time in ms of the next new (0), first quarter (0.25), full (0.5) or last quarter (0.75) moon
    next_moon: { min: 2, max: 2, f: (a, c) => (isNum(a[1]) ? nextMoon(at(c, a[0]), a[1]) : null) },
    // planet(name, time?, helio?): ecliptic longitude in degrees, 0..360 (tropical, from the equinox of the date)
    planet: { min: 1, max: 3, f: (a, c) => longitude(body(c, a[0]), at(c, a[1]), a[2] === true) },
    // retrograde(name, time?): yes while the planet moves backwards as seen from Earth
    retrograde: { min: 1, max: 2, f: (a, c) => isRetrograde(body(c, a[0]), at(c, a[1])) },
};
exports.ASTRO_FUNC_AR = {
    "طور_القمر": "moon_phase", "القمر_التالي": "next_moon", "كوكب": "planet", "تراجع": "retrograde",
};
