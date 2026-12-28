"use strict";
// Chartavia free indicator library: classic studies written in Via.
//
// Every script here is written from the published formula of the study, not copied from another
// product's code. Each one credits the person who created the study (`credit`) and links to a
// public description of it (`source`). Our Via code is released under the MIT license (see
// LICENSE.md next to this file); community ports that start from someone else's open-source code keep
// that author's license instead and are listed in NOTICE.md.
//
// The Store reads this list (scripts/seed-library.mjs publishes it as free, open-source products).
Object.defineProperty(exports, "__esModule", { value: true });
exports.LIBRARY = exports.LIBRARY_LICENSE = exports.LIBRARY_AUTHOR = void 0;
exports.librarySource = librarySource;
exports.LIBRARY_AUTHOR = "Chartavia Library";
exports.LIBRARY_LICENSE = "MIT";
const CS = "https://chartschool.stockcharts.com/table-of-contents/technical-indicators-and-overlays";
const WP = "https://en.wikipedia.org/wiki";
const TL = "https://ta-lib.org/functions";
/** The full Via source of a library script, header and `info` lines included. */
function librarySource(s) {
    const q = (v) => v.replace(/"/g, "'");
    return [
        `indicator "${q(s.titleEn)}"${s.overlay ? " overlay" : ""}`,
        `info id "library.${s.id}"`,
        `info version "${s.version}"`,
        `info author "${exports.LIBRARY_AUTHOR}"`,
        `info credit "${q(s.credit)}"`,
        `info source "${s.source}"`,
        `info license "${s.license}"`,
        `info description "${q(s.summaryEn)}"`,
        "",
        s.body.trim(),
        "",
    ].join("\n");
}
const v1 = { license: exports.LIBRARY_LICENSE, version: "1.0.0" };
exports.LIBRARY = [
    // ---------------------------------------------------------------- averages
    { id: "sma", category: "averages", overlay: true, ...v1,
        titleEn: "Simple Moving Average", titleAr: "المتوسط المتحرك البسيط",
        summaryEn: "Plain average of the last N closes. The most basic trend line.",
        summaryAr: "متوسط آخر N إغلاق. أبسط خط اتجاه.",
        credit: "Classic study (public domain)", source: `${CS}/technical-overlays/moving-averages-simple-and-exponential`,
        body: `
input length = 20 "Length" 1..500
draw avg(close, length) name "SMA" color blue width 2
` },
    { id: "ema", category: "averages", overlay: true, ...v1,
        titleEn: "Exponential Moving Average", titleAr: "المتوسط المتحرك الأسي",
        summaryEn: "Average that gives more weight to recent closes, so it reacts faster than the simple one.",
        summaryAr: "متوسط يعطي وزنًا أكبر للشموع الأخيرة، فيتحرك أسرع من البسيط.",
        credit: "Classic study (public domain)", source: `${CS}/technical-overlays/moving-averages-simple-and-exponential`,
        body: `
input length = 20 "Length" 1..500
draw ema(close, length) name "EMA" color blue width 2
` },
    { id: "wma", category: "averages", overlay: true, ...v1,
        titleEn: "Weighted Moving Average", titleAr: "المتوسط المتحرك الموزون",
        summaryEn: "Linearly weighted average: the newest close counts N times, the oldest once.",
        summaryAr: "متوسط موزون خطيًا: يُحسب آخر إغلاق N مرة وأقدمها مرة واحدة.",
        credit: "Classic study (public domain)", source: `${WP}/Moving_average#Weighted_moving_average`,
        body: `
input length = 20 "Length" 1..500
draw wma(close, length) name "WMA" color blue width 2
` },
    { id: "hma", category: "averages", overlay: true, ...v1,
        titleEn: "Hull Moving Average", titleAr: "متوسط هَل المتحرك",
        summaryEn: "Fast, smooth average built from weighted averages to cut most of the lag.",
        summaryAr: "متوسط سريع وناعم مبني من متوسطات موزونة لتقليل التأخير.",
        credit: "Alan Hull", source: `${CS}/technical-overlays/hull-moving-average-hma`,
        body: `
input length = 21 "Length" 2..500
let h = hull(close, length)
draw h name "HMA" color h > prev(h) ? white : blue width 2
` },
    { id: "dema", category: "averages", overlay: true, ...v1,
        titleEn: "Double Exponential Moving Average", titleAr: "المتوسط الأسي المزدوج (DEMA)",
        summaryEn: "2 x EMA minus the EMA of the EMA: less lag than a plain EMA of the same length.",
        summaryAr: "ضعف الـ EMA ناقص الـ EMA الخاص به: تأخير أقل من EMA بالطول نفسه.",
        credit: "Patrick Mulloy", source: `${WP}/Double_exponential_moving_average`,
        body: `
input length = 20 "Length" 1..500
let e1 = ema(close, length)
let e2 = ema(e1, length)
draw 2 * e1 - e2 name "DEMA" color blue width 2
` },
    { id: "tema", category: "averages", overlay: true, ...v1,
        titleEn: "Triple Exponential Moving Average", titleAr: "المتوسط الأسي الثلاثي (TEMA)",
        summaryEn: "Three stacked EMAs combined to follow price closely with little lag.",
        summaryAr: "ثلاثة متوسطات أسية مركّبة تتبع السعر بتأخير قليل.",
        credit: "Patrick Mulloy", source: `${WP}/Triple_exponential_moving_average`,
        body: `
input length = 20 "Length" 1..500
let e1 = ema(close, length)
let e2 = ema(e1, length)
let e3 = ema(e2, length)
draw 3 * e1 - 3 * e2 + e3 name "TEMA" color blue width 2
` },
    { id: "kama", category: "averages", overlay: true, ...v1,
        titleEn: "Kaufman Adaptive Moving Average", titleAr: "متوسط كوفمان التكيفي (KAMA)",
        summaryEn: "Speeds up when price trends cleanly and slows down in noise, using the efficiency ratio.",
        summaryAr: "يتسارع عندما يتحرك السعر في اتجاه واضح ويهدأ وقت التذبذب، باستخدام نسبة الكفاءة.",
        credit: "Perry Kaufman", source: `${CS}/technical-overlays/kaufmans-adaptive-moving-average-kama`,
        body: `
input length = 10 "Efficiency length" 2..200
input fast = 2 "Fast period" 1..50
input slow = 30 "Slow period" 2..200

let direction = abs(change(close, length))
let noise = sum(abs(change(close)), length)
let er = noise > 0 ? direction / noise : 0
let fastSc = 2 / (fast + 1)
let slowSc = 2 / (slow + 1)
let sc = pow(er * (fastSc - slowSc) + slowSc, 2)

keep k = none
if bar == length then
  k := close
elif bar > length then
  k := k + sc * (close - k)
end
draw k name "KAMA" color blue width 2
` },
    { id: "vwap", category: "averages", overlay: true, ...v1,
        titleEn: "VWAP", titleAr: "متوسط السعر المرجح بالحجم (VWAP)",
        summaryEn: "Average price weighted by volume, restarting every day (UTC).",
        summaryAr: "متوسط السعر مرجّحًا بالحجم، ويبدأ من جديد كل يوم (بتوقيت UTC).",
        credit: "Classic study (public domain)", source: `${WP}/Volume-weighted_average_price`,
        body: `
draw vwap() name "VWAP" color gold width 2
` },
    // ---------------------------------------------------------------- channels
    { id: "bollinger", category: "channels", overlay: true, ...v1,
        titleEn: "Bollinger Bands", titleAr: "نطاقات بولينجر",
        summaryEn: "A moving average with bands K standard deviations above and below it.",
        summaryAr: "متوسط متحرك وحوله نطاقان على بُعد K انحراف معياري.",
        credit: "John Bollinger", source: `${WP}/Bollinger_Bands`,
        body: `
input length = 20 "Length" 2..500
input mult = 2 "Deviations" 0.1..10
let (upper, middle, lower) = bands(close, length, mult)
draw upper name "Upper" color fade(blue, 0.8)
draw middle name "Basis" color gray
draw lower name "Lower" color fade(blue, 0.8)
` },
    { id: "keltner", category: "channels", overlay: true, ...v1,
        titleEn: "Keltner Channels", titleAr: "قنوات كيلتنر",
        summaryEn: "An EMA with bands set a multiple of the average true range away.",
        summaryAr: "متوسط أسي وحوله نطاقان على بُعد مضاعف من متوسط المدى الحقيقي.",
        credit: "Chester Keltner (ATR version popularised by Linda Bradford Raschke)", source: `${CS}/technical-overlays/keltner-channels`,
        body: `
input length = 20 "EMA length" 1..500
input atrLength = 10 "ATR length" 1..500
input mult = 2 "ATR multiple" 0.1..10
let mid = ema(close, length)
let a = atr(atrLength)
draw mid + mult * a name "Upper" color fade(blue, 0.8)
draw mid name "Middle" color gray
draw mid - mult * a name "Lower" color fade(blue, 0.8)
` },
    { id: "donchian", category: "channels", overlay: true, ...v1,
        titleEn: "Donchian Channels", titleAr: "قنوات دونشيان",
        summaryEn: "Highest high and lowest low of the last N bars, with the midpoint.",
        summaryAr: "أعلى قمة وأدنى قاع في آخر N شمعة، والمنتصف بينهما.",
        credit: "Richard Donchian", source: `${WP}/Donchian_channel`,
        body: `
input length = 20 "Length" 1..500
let up = highest(high, length)
let dn = lowest(low, length)
draw up name "Upper" color blue
draw (up + dn) / 2 name "Middle" color gray
draw dn name "Lower" color blue
` },
    { id: "envelopes", category: "channels", overlay: true, ...v1,
        titleEn: "Moving Average Envelopes", titleAr: "أغلفة المتوسط المتحرك",
        summaryEn: "A moving average with lines a fixed percentage above and below it.",
        summaryAr: "متوسط متحرك وخطان فوقه وتحته بنسبة مئوية ثابتة.",
        credit: "Classic study (public domain)", source: `${CS}/technical-overlays`,
        body: `
input length = 20 "Length" 1..500
input percent = 2.5 "Percent" 0.1..50
input exponential = no "Use EMA"
let mid = exponential ? ema(close, length) : avg(close, length)
draw mid * (1 + percent / 100) name "Upper" color fade(blue, 0.8)
draw mid name "Basis" color gray
draw mid * (1 - percent / 100) name "Lower" color fade(blue, 0.8)
` },
    // ---------------------------------------------------------------- trend
    { id: "smt-divergence", category: "trend", overlay: true, ...v1,
        titleEn: "SMT divergence", titleAr: "دايفرجنس SMT",
        summaryEn: "Marks swings where this chart and a related symbol disagree: one makes a new high or low and the other does not.",
        summaryAr: "يحدد القمم والقيعان التي يختلف فيها هذا الشارت عن رمز مرتبط به: أحدهما يصنع قمة أو قاعًا جديدًا والآخر لا يفعل.",
        credit: "Smart Money Technique (SMT) divergence, a concept taught by Michael J. Huddleston", source: "https://www.equiti.com/uae-en/news/trading-ideas/ict-smt-divergence-correlated-markets/",
        body: `
input pair = symbol "US500" "Compare with" group "Symbols"
input inverse = no "Inverse pair (e.g. EURUSD against DXY)" group "Symbols"
input side = 5 "Bars on each side of a swing" 1..30 group "Swings"
input maxGap = 60 "Most bars between the two swings" 5..500 group "Swings"
input showBear = yes "Bearish SMT at highs" group "Show"
input showBull = yes "Bullish SMT at lows" group "Show"
input bearColor = #ff6a8c "Bearish colour" group "Colors"
input bullColor = #5fc9a8 "Bullish colour" group "Colors"

# The other symbol's candle lined up with each bar. On an inverse pair its lows stand for our highs.
let oHigh = other(pair, "high")
let oLow = other(pair, "low")
let refHigh = inverse ? -oLow : oHigh
let refLow = inverse ? -oHigh : oLow

# A swing is confirmed side bars later; the other symbol's extreme is taken over the same window.
let win = side * 2 + 1
let isHigh = prev(high, side) == highest(high, win)
let isLow = prev(low, side) == lowest(low, win)
let swingHigh = prev(high, side)
let swingLow = prev(low, side)
let refAtHigh = highest(refHigh, win)
let refAtLow = lowest(refLow, win)

keep hBar = -1
keep hPrice = 0
keep hRef = none
keep lBar = -1
keep lPrice = 0
keep lRef = none

if isHigh then
  # One made a higher high and the other did not (a comparison with none is no, so missing data draws nothing).
  let bear = (swingHigh > hPrice and refAtHigh <= hRef) or (swingHigh < hPrice and refAtHigh > hRef)
  if showBear and hBar >= 0 and bar - side - hBar <= maxGap and bear then
    new_line(hBar, hPrice, bar - side, swingHigh, bearColor, 2)
    new_label(bar - side, swingHigh, "SMT", none, "above", bearColor)
    alert "Bearish SMT against {pair}"
  end
  hBar := bar - side
  hPrice := swingHigh
  hRef := refAtHigh
end

if isLow then
  let bull = (swingLow < lPrice and refAtLow >= lRef) or (swingLow > lPrice and refAtLow < lRef)
  if showBull and lBar >= 0 and bar - side - lBar <= maxGap and bull then
    new_line(lBar, lPrice, bar - side, swingLow, bullColor, 2)
    new_label(bar - side, swingLow, "SMT", none, "below", bullColor)
    alert "Bullish SMT against {pair}"
  end
  lBar := bar - side
  lPrice := swingLow
  lRef := refAtLow
end

if last then
  let oc = other(pair, "close")
  cell(0, 0, "SMT vs " + pair, gray)
  cell(0, 1, oc > 0 or oc < 0 ? to_text(oc, oc < 50 ? 5 : 2) : "no data", white)
end
`,
    },
    { id: "parabolic-sar", category: "trend", overlay: true, ...v1,
        titleEn: "Parabolic SAR", titleAr: "البارابوليك سار",
        summaryEn: "Stop-and-reverse dots that trail price and speed up as the trend extends.",
        summaryAr: "نقاط وقف وانعكاس تتبع السعر وتتسارع كلما طال الاتجاه.",
        credit: "J. Welles Wilder Jr.", source: `${WP}/Parabolic_SAR`,
        body: `
input start = 0.02 "Start" 0.001..1
input step = 0.02 "Increment" 0.001..1
input maxAf = 0.2 "Maximum" 0.01..1

keep up = yes
keep sar = none
keep ep = none
keep af = 0
keep next = none

if bar == 1 then
  up := close >= prev(close)
  sar := up ? min(low, prev(low)) : max(high, prev(high))
  ep := up ? high : low
  af := start
elif bar > 1 then
  next := sar + af * (ep - sar)
  if up then
    next := min(next, prev(low), prev(low, 2))
    if low < next then
      up := no
      next := ep
      ep := low
      af := start
    elif high > ep then
      ep := high
      af := min(af + step, maxAf)
    end
  else
    next := max(next, prev(high), prev(high, 2))
    if high > next then
      up := yes
      next := ep
      ep := high
      af := start
    elif low < ep then
      ep := low
      af := min(af + step, maxAf)
    end
  end
  sar := next
end

draw sar name "SAR" as dots color up ? white : blue width 2
if bar > 2 and up and not prev(up) then alert "Parabolic SAR flipped up at {close}"
if bar > 2 and not up and prev(up) then alert "Parabolic SAR flipped down at {close}"
` },
    { id: "supertrend", category: "trend", overlay: true, ...v1,
        titleEn: "SuperTrend", titleAr: "سوبر ترند",
        summaryEn: "ATR bands around the bar midpoint; the line flips sides when price closes through it.",
        summaryAr: "نطاقات ATR حول منتصف الشمعة؛ ينقلب الخط إلى الجهة الأخرى عندما يُغلق السعر متجاوزًا إياه.",
        credit: "Olivier Seban", source: "https://www.barchart.com/education/technical-indicators/supertrend",
        body: `
input period = 10 "ATR period" 1..200
input mult = 3 "ATR multiple" 0.1..20

let a = atr(period)
let upBasic = median + mult * a
let dnBasic = median - mult * a

keep started = no
keep fu = none
keep fl = none
keep pfu = none
keep pfl = none
keep trend = 1

if either(a, -1) >= 0 then
  if not started then
    fu := upBasic
    fl := dnBasic
    started := yes
  else
    pfu := fu
    pfl := fl
    fu := (upBasic < pfu or prev(close) > pfu) ? upBasic : pfu
    fl := (dnBasic > pfl or prev(close) < pfl) ? dnBasic : pfl
    if trend == -1 and close > pfu then
      trend := 1
    elif trend == 1 and close < pfl then
      trend := -1
    end
  end
end

draw started and trend == 1 ? fl : none name "Up trend" as steps color white width 2
draw started and trend == -1 ? fu : none name "Down trend" as steps color blue width 2
if trend == 1 and prev(trend) == -1 then
  mark below "▲" color white
  alert "SuperTrend turned up at {close}"
end
if trend == -1 and prev(trend) == 1 then
  mark above "▼" color blue
  alert "SuperTrend turned down at {close}"
end
` },
    // Ported from the author's own open-source script (MPL-2.0, sent to us by the author); see NOTICE.md
    { id: "rmi-trend", category: "trend", overlay: true, ...v1,
        titleEn: "RMI Trend", titleAr: "اتجاه الزخم RMI",
        summaryEn: "Follows momentum from RSI and money flow together: a glowing line under price while buyers lead and above it while sellers lead, coloured candles, and a buy or sell mark when the side changes.",
        summaryAr: "يتابع الزخم من RSI وتدفق الأموال معًا: خط متوهج تحت السعر حين تكون الغلبة للمشترين وفوقه حين تكون للبائعين، وشموع ملوّنة، وعلامة شراء أو بيع عند تبدّل الاتجاه.",
        credit: "TZack88", source: "https://www.tradingview.com/script/rtD9lc5D-RMI-Trend-Sniper/",
        body: `
input momentumLength = 14 "Momentum length" 2..200 group "Momentum"
input upperLevel = 65 "Upper level" 50..95 group "Momentum"
input lowerLevel = 30 "Lower level" 5..50 group "Momentum"

input averageLength = 20 "Average length" 2..300 group "Trend line"
input atrLength = 50 "ATR length" 1..300 group "Trend line"
input bandWidth = 2 "Band width (ATRs)" 0.1..10 group "Trend line"
input showLine = yes "Show line" group "Trend line"
input lineUp = #22d3ee "Line colour, up" group "Trend line"
input lineDown = #ff4d6d "Line colour, down" group "Trend line"

input colourCandles = yes "Colour candles" group "Candles and marks"
input candleUp = #26a65b "Up colour (candles and BUY)" group "Candles and marks"
input candleDown = #e03c3c "Down colour (candles and SELL)" group "Candles and marks"

# Momentum: the middle of RSI and money flow, or RSI alone when there is no volume
let strength = rsi(close, momentumLength)
let flow = mfi(momentumLength)
let windowVolume = sum(volume, momentumLength)
let momentumNow = windowVolume > 0 ? (strength + flow) / 2 : strength

# Average of candle middles, where a wide candle counts more than a narrow one
let range = high - low
let rangeTotal = sum(range, averageLength)
let weightedTotal = sum(median * range, averageLength)
let plainAverage = avg(median, averageLength)
let base = rangeTotal > 0 ? weightedTotal / rangeTotal : plainAverage
let noise = atr(atrLength)

# Side: 1 up, -1 down, 0 before the first turn.
# It waits until the average and the ATR have enough candles.
let ready = noise >= 0 and abs(base) >= 0
let fast = ema(close, 5)
let fastStep = change(fast)
let brokeUp = crossup(momentumNow, upperLevel)
keep side = 0
if ready and brokeUp and fastStep > 0 then
  side := 1
elif ready and momentumNow < lowerLevel and fastStep < 0 then
  side := -1
end
let sideBefore = either(prev(side), 0)
let turnedUp = side == 1 and sideBefore != 1
let turnedDown = side == -1 and sideBefore != -1

# The line sits a band away from the average: below it when up, above it when down
let trendLine = side == 0 ? none : base - side * bandWidth * noise
let lineColour = side == 1 ? lineUp : lineDown
draw showLine ? trendLine : none name "RMI Trend" color lineColour width 2 glow 12

if colourCandles and side != 0 then paint side == 1 ? candleUp : candleDown

# One mark and one alert at each turn, half an ATR outside the line
if turnedUp then
  marker(bar, trendLine - noise / 2, "up", 12, candleUp, "BUY", true)
  alert "RMI Trend turned up at {close}"
end
if turnedDown then
  marker(bar, trendLine + noise / 2, "down", 12, candleDown, "SELL", true)
  alert "RMI Trend turned down at {close}"
end
` },
    { id: "atr-fibonacci-trend", category: "trend", overlay: true, ...v1,
        titleEn: "ATR Fibonacci Trend", titleAr: "اتجاه فيبوناتشي مع ATR",
        summaryEn: "A trend channel of a moving average and ATR, with a Fibonacci pullback zone inside it (0.618 to 0.786), a forward projection and a panel of four timeframes.",
        summaryAr: "قناة اتجاه من متوسط متحرك وATR، وبداخلها منطقة ارتداد فيبوناتشي (من 0.618 إلى 0.786)، مع امتداد للأمام ولوحة لأربعة أطر زمنية.",
        credit: "BigBeluga", source: "https://www.tradingview.com/script/16toJPAD-ATR-Fibonacci-Trend-Envelopes-BigBeluga/",
        body: `
input ma_type = "EMA" "Average type" options "EMA|SMA|WMA|Hull|Wilder" group "Trend"
input length = 50 "Average length" 2..300 group "Trend"
input atr_len = 50 "ATR length" 2..300 group "Trend"
input mult = 2 "ATR multiple" 0.2..10 group "Trend"
input near = 0.618 "Zone starts at" 0..1 group "Fibonacci zone"
input far = 0.786 "Zone ends at" 0..1 group "Fibonacci zone"
input ahead = 5 "Projection, bars" 0..100 group "Projection"
input slope_len = 10 "Projection slope, bars" 1..100 group "Projection"
input show_panel = yes "Show the panel" group "Panel"
input place = "Top right" "Panel place" options "Top right|Top left|Bottom right|Bottom left" group "Panel"
input tf2 = 0 "Timeframe 2, minutes (0 = automatic)" 0..43200 group "Panel"
input tf3 = 0 "Timeframe 3, minutes (0 = automatic)" 0..43200 group "Panel"
input tf4 = 0 "Timeframe 4, minutes (0 = automatic)" 0..43200 group "Panel"

fn base_line()
  let e = ema(close, length)
  let s = avg(close, length)
  let w = wma(close, length)
  let h = hull(close, length)
  let r = smooth(close, length)
  return ma_type == "EMA" ? e : ma_type == "SMA" ? s : ma_type == "WMA" ? w : ma_type == "Hull" ? h : r
end

# 1 = up, -1 = down; 2 or -2 when the close is also inside the zone; 0 = no trend yet
fn state()
  let b = base_line()
  let w = mult * atr(atr_len)
  let up = either(bars_since(close > b + w), 1000000)
  let dn = either(bars_since(close < b - w), 1000000)
  if up == dn then
    return 0
  end
  let d = up < dn ? 1 : -1
  let p1 = b + d * w * (1 - 2 * near)
  let p2 = b + d * w * (1 - 2 * far)
  return close <= max(p1, p2) and close >= min(p1, p2) ? 2 * d : d
end

let st = state()
let base = base_line()
let wide = mult * atr(atr_len)
let dir = sign(st)
let on = dir != 0
# 0 is the envelope on the trend's side, 1 is the opposite envelope, where the trend ends
let l50 = on ? base : none
let l618 = on ? base + dir * wide * (1 - 2 * near) : none
let l786 = on ? base + dir * wide * (1 - 2 * far) : none
let l100 = on ? base - dir * wide : none
let l0 = on ? base + dir * wide : none
let tint = dir == 1 ? blue : rose
let turned = on and prev(dir) != dir

draw l100 name "Trend line 1.0" color turned ? none : tint width 2
draw l0 name "Outer edge" color turned ? none : fade(tint, 0.35)
draw l50 name "Middle 0.5" color turned ? none : fade(tint, 0.5)

# The zone gets stronger as the price comes closer to its middle
if on then
  let mid = (l618 + l786) / 2
  let closeness = clamp(1 - abs(close - mid) / (2 * wide), 0, 1)
  heat(bar, min(l618, l786), max(l618, l786), 0.08 + 0.3 * closeness, 1, tint)
end

let first = turned and either(prev(dir), 0) != 0
if first and dir == 1 then
  mark below "▲" color blue
  alert "ATR Fibonacci Trend turned up at {close}"
end
if first and dir == -1 then
  mark above "▼" color rose
  alert "ATR Fibonacci Trend turned down at {close}"
end
let in_zone = abs(st) == 2
let entered = in_zone and not either(prev(in_zone), no) and not turned
if entered then
  alert "Price entered the Fibonacci zone at {close}"
end

# Projection: each level carried forward at the average's recent slope
let slope = either(change(base, slope_len), 0) / slope_len
keep parts = list()
if last then
  erase(parts)
  if on and ahead > 0 then
    let go = slope * ahead
    push(parts, new_line(bar, l50, bar + ahead, l50 + go, fade(tint, 0.6), 1, "dotted"))
    push(parts, new_line(bar, l618, bar + ahead, l618 + go, fade(tint, 0.6), 1, "dotted"))
    push(parts, new_line(bar, l786, bar + ahead, l786 + go, fade(tint, 0.6), 1, "dotted"))
    push(parts, new_line(bar, l100, bar + ahead, l100 + go, tint, 2, "dotted"))
    push(parts, new_label(bar + ahead, l50 + go, "0.5", none, "above", tint, "small"))
    push(parts, new_label(bar + ahead, l618 + go, to_text(near), none, "above", tint, "small"))
    push(parts, new_label(bar + ahead, l786 + go, to_text(far), none, "above", tint, "small"))
    push(parts, new_label(bar + ahead, l100 + go, "1.0", none, "above", tint, "small"))
  end
end

fn tf_name(m)
  if m >= 1440 then
    return to_text(round(m / 1440, 1)) + "D"
  elif m >= 60 then
    return to_text(round(m / 60, 1)) + "h"
  end
  return to_text(m) + "m"
end

# The chart's timeframe, then three higher ones on their last finished bar
let m1 = bar_minutes()
let m2 = max(m1, tf2 > 0 ? tf2 : m1 * 2)
let m3 = max(m1, tf3 > 0 ? tf3 : m1 * 4)
let m4 = max(m1, tf4 > 0 ? tf4 : m1 * 8)
if show_panel then
  panel(place == "Top right" ? "top_right" : place == "Top left" ? "top_left" : place == "Bottom right" ? "bottom_right" : "bottom_left", "small")
  let s2 = htf_eval(m2, state)
  let s3 = htf_eval(m3, state)
  let s4 = htf_eval(m4, state)
  if last then
    let names = list(m1, m2, m3, m4)
    let states = list(st, s2, s3, s4)
    cell(0, 0, "Timeframe", gray)
    cell(0, 1, "Trend", gray)
    cell(0, 2, "Zone", gray)
    repeat i from 0 to 3
      let v = either(get(states, i), 0)
      cell(i + 1, 0, tf_name(get(names, i)), white)
      cell(i + 1, 1, v > 0 ? "Up" : v < 0 ? "Down" : "-", v > 0 ? blue : v < 0 ? rose : gray)
      cell(i + 1, 2, abs(v) == 2 ? "Inside" : "-", abs(v) == 2 ? gold : gray)
    end
  end
end
` },
    { id: "ichimoku", category: "trend", overlay: true, ...v1,
        titleEn: "Ichimoku Cloud", titleAr: "سحابة إيشيموكو",
        summaryEn: "Conversion and base lines plus the cloud, drawn where it lands after the forward shift.",
        summaryAr: "خط التحويل وخط الأساس والسحابة، مرسومة في مكانها بعد الإزاحة للأمام.",
        credit: "Goichi Hosoda", source: `${WP}/Ichimoku_Kink%C5%8D_Hy%C5%8D`,
        body: `
input convLength = 9 "Conversion length" 1..200
input baseLength = 26 "Base length" 1..200
input spanBLength = 52 "Leading span B length" 1..400
input shift = 26 "Displacement" 1..200

fn mid(n) = (highest(high, n) + lowest(low, n)) / 2
let conv = mid(convLength)
let base = mid(baseLength)
let spanA = (conv + base) / 2
let spanB = mid(spanBLength)
# The cloud is projected forward: the value on this bar was computed shift - 1 bars ago.
let cloudA = prev(spanA, shift - 1)
let cloudB = prev(spanB, shift - 1)

draw conv name "Conversion" color sky
draw base name "Base" color gold
draw cloudA name "Leading span A" color fade(white, 0.6)
draw cloudB name "Leading span B" color fade(blue, 0.8)
` },
    { id: "adx", category: "trend", ...v1,
        titleEn: "ADX and DMI", titleAr: "مؤشر ADX وخطوط الاتجاه DMI",
        summaryEn: "Trend strength (ADX) with the plus and minus directional lines.",
        summaryAr: "قوة الاتجاه (ADX) مع خطي الاتجاه الموجب والسالب.",
        credit: "J. Welles Wilder Jr.", source: `${WP}/Average_directional_movement_index`,
        body: `
input length = 14 "Length" 1..200
input threshold = 25 "Trend threshold" 0..100
let (a, plus, minus) = adx(length)
draw a name "ADX" color gold width 2
draw plus name "+DI" color white
draw minus name "-DI" color blue
level threshold name "Trend" color gray dashed
` },
    { id: "aroon", category: "trend", ...v1,
        titleEn: "Aroon", titleAr: "أرون",
        summaryEn: "How recently the highest high and lowest low happened, as 0 to 100.",
        summaryAr: "منذ متى حدثت أعلى قمة وأدنى قاع، من 0 إلى 100.",
        credit: "Tushar Chande", source: `${CS}/technical-indicators/aroon`,
        body: `
input length = 14 "Length" 1..500
let up = 100 * (length - since_high(high, length + 1)) / length
let dn = 100 * (length - since_low(low, length + 1)) / length
draw up name "Aroon up" color white width 2
draw dn name "Aroon down" color blue width 2
level 70 color fade(gray, 0.5) dashed
level 30 color fade(gray, 0.5) dashed
` },
    // ---------------------------------------------------------------- levels
    { id: "murrey-math", category: "levels", overlay: true, ...v1,
        titleEn: "Murrey Math Lines", titleAr: "خطوط موري ماث",
        summaryEn: "Splits the current price range into eighths: 8/8 and 0/8 act as the strongest resistance and support, 4/8 is the balance line, and the lines beyond them show overshoot. With shaded zones, a name on each line and alerts.",
        summaryAr: "يقسم النطاق السعري الحالي إلى أثمان: 8/8 و0/8 أقوى مقاومة ودعم، و4/8 خط التوازن، وما بعدهما خطوط التجاوز. مع مناطق مظللة واسم على كل خط وتنبيهات.",
        credit: "T. Henning Murrey", source: "https://www.bonniehill.net/pages.aux/murrey/TKnotes.1.html",
        body: `
input frame = 64 "Candles in the frame" 8..500 group "Frame"
input beyond = 2 "Overshoot lines on each side" 0..3 group "Frame"
input showZones = yes "Shade the zones" group "Look"
input names = "Number and meaning" "Line names" options "Number and meaning|Number only|None" group "Look"
input ahead = 0 "Extend to the right, bars" 0..100 group "Look"
input edgeColour = #4f6bff "8/8 and 0/8" group "Colours"
input middleColour = #d9a21b "4/8" group "Colours"
input lineColour = #8a93a6 "Other lines" group "Colours"
input overColour = #a06bff "Overshoot lines" group "Colours"
input topZone = #e0607e "Upper zone" group "Colours"
input balanceZone = #4aa8e8 "Balance zone" group "Colours"
input lowZone = #35b58a "Lower zone" group "Colours"

# The scale a price belongs to: 100 for 25 to 250, 1,000 for 250 to 2,500 and so on
fn scale_of(p)
  if p > 25 then
    let s = 100
    repeat k from 1 to 12
      if p > s * 2.5 then s := s * 10
    end
    return s
  end
  return p > 6.25 ? 12.5 : p > 3.125 ? 6.25 : p > 1.5625 ? 3.125 : p > 0.390625 ? 1.5625 : 0.1953125
end

# One step of the grid: an eighth of the scale, divided by 8 until the range covers more than 1.25 steps
fn step_of(p, range)
  let s = scale_of(p) / 8
  repeat k from 1 to 20
    if range < 1.25 * s then s := s / 8
  end
  return s
end

let top = highest(high, frame)
let low0 = lowest(low, frame)
let ready = bar >= frame - 1 and top > low0 and low0 > 0
let grid = ready ? step_of(top, top - low0) : none
let steps = ready ? (top - low0) / grid : none
# The frame is 2, 4 or 8 steps tall and starts on a line of the same family
let tall = ready ? (steps < 3 ? 2 : steps < 5 ? 4 : 8) * grid : none
let hop = ready ? (steps < 3 ? 1 : steps < 5 ? 2 : 4) * grid : none
let under = ready ? floor(low0 / hop) * hop : none
let missUnder = abs(top - under - tall) + abs(low0 - under)
let missOver = abs(top - under - hop - tall) + abs(low0 - under - hop)
let base = ready ? (missOver < missUnder ? under + hop : under) : none
let eighth = ready ? tall / 8 : none

let sameFrame = ready and either(prev(ready), no) and either(prev(base), -1) == base and either(prev(eighth), -1) == eighth
let newFrame = ready and not sameFrame

# A line starts again where the frame moves, so two frames are never joined
draw sameFrame ? base + 8 * eighth : none name "8/8" color edgeColour width 2
draw sameFrame ? base + 4 * eighth : none name "4/8" color middleColour width 2
draw sameFrame ? base : none name "0/8" color edgeColour width 2

fn colour_of(k)
  return k < 0 or k > 8 ? overColour : k == 0 or k == 8 ? edgeColour : k == 4 ? middleColour : lineColour
end
fn number_of(k)
  return k > 8 ? "+" + to_text(k - 8) + "/8" : to_text(k) + "/8"
end
fn meaning_of(k)
  if k >= 10 or k <= -2 then
    return "Extreme"
  end
  if k == 9 or k == -1 then
    return "Overshoot"
  end
  return k == 8 ? "Resistance" : k == 5 ? "Range top" : k == 4 ? "Balance" : k == 3 ? "Range low" : k == 0 ? "Support" : k == 6 or k == 2 ? "Pivot" : "Weak"
end

keep parts = list()
if newFrame then
  clear(parts)
  repeat k from 0 - beyond to 8 + beyond
    let y = base + k * eighth
    let key = k == 0 or k == 4 or k == 8
    push(parts, new_line(bar, y, bar, y, key ? colour_of(k) : fade(colour_of(k), 0.7), key ? 2 : 1, k < 0 or k > 8 ? "dotted" : "solid"))
  end
  if showZones then
    push(parts, new_box(bar, base + 9 * eighth, bar, base + 7 * eighth, none, fade(topZone, 0.1), "", 0))
    push(parts, new_box(bar, base + 5 * eighth, bar, base + 3 * eighth, none, fade(balanceZone, 0.08), "", 0))
    push(parts, new_box(bar, base + eighth, bar, base - eighth, none, fade(lowZone, 0.1), "", 0))
  end
end
if ready and len(parts) > 0 then
  repeat i from 0 to len(parts) - 1
    stretch(get(parts, i), last ? bar + ahead : bar)
  end
end

keep ends = list()
if last then
  erase(ends)
  if ready and names != "None" then
    repeat k from 0 - beyond to 8 + beyond
      push(ends, new_label(bar + ahead, base + k * eighth, names == "Number only" ? number_of(k) : number_of(k) + " " + meaning_of(k), none, "right", colour_of(k), "small"))
    end
  end
end

# Which eighth the close is in, before and now, on the same frame
let place = ready ? floor((close - base) / eighth) : none
let placeBefore = sameFrame ? prev(place) : none
let crossed = sameFrame and place != placeBefore
let lineNow = crossed ? (place > placeBefore ? place : placeBefore) : none
let lineName = crossed ? number_of(lineNow) : ""
if crossed and lineNow >= 0 - beyond and lineNow <= 8 + beyond then
  alert "Price crossed the {lineName} line at {close}"
end
if crossed and place >= 8 and placeBefore < 8 then
  alert "Price rose above 8/8 at {close}"
end
if crossed and place < 0 and placeBefore >= 0 then
  alert "Price fell below 0/8 at {close}"
end
if newFrame and either(prev(ready), no) then
  alert "Murrey Math lines moved to a new frame at {close}"
end
` },
    { id: "pivots-classic", category: "levels", overlay: true, ...v1,
        titleEn: "Classic Pivot Points (daily)", titleAr: "نقاط الارتكاز الكلاسيكية (يومي)",
        summaryEn: "Floor-trader pivot, three resistances and three supports from the previous day (UTC).",
        summaryAr: "نقطة الارتكاز وثلاث مقاومات وثلاثة دعوم من اليوم السابق (بتوقيت UTC).",
        credit: "Classic floor-trader pivots (public domain)", source: `${WP}/Pivot_point_(technical_analysis)`,
        body: `
let day = floor(time / 86400000)
keep curDay = -1
keep dh = none
keep dl = none
keep pp = none
keep r1 = none
keep r2 = none
keep r3 = none
keep s1 = none
keep s2 = none
keep s3 = none

if day != curDay then
  if curDay >= 0 then
    pp := (dh + dl + prev(close)) / 3
    r1 := 2 * pp - dl
    s1 := 2 * pp - dh
    r2 := pp + (dh - dl)
    s2 := pp - (dh - dl)
    r3 := dh + 2 * (pp - dl)
    s3 := dl - 2 * (dh - pp)
  end
  curDay := day
  dh := high
  dl := low
else
  dh := max(dh, high)
  dl := min(dl, low)
end

draw r3 name "R3" as steps color fade(gray, 0.6)
draw r2 name "R2" as steps color fade(gray, 0.8)
draw r1 name "R1" as steps color gray
draw pp name "Pivot" as steps color gold width 2
draw s1 name "S1" as steps color blue
draw s2 name "S2" as steps color fade(blue, 0.8)
draw s3 name "S3" as steps color fade(blue, 0.6)
` },
    // ---------------------------------------------------------------- momentum
    { id: "rsi", category: "momentum", ...v1,
        titleEn: "Relative Strength Index", titleAr: "مؤشر القوة النسبية (RSI)",
        summaryEn: "Wilder's 0 to 100 momentum oscillator with overbought and oversold zones.",
        summaryAr: "مذبذب الزخم لوايلدر من 0 إلى 100، مع منطقتي تشبّع شرائي وبيعي.",
        credit: "J. Welles Wilder Jr.", source: `${WP}/Relative_strength_index`,
        body: `
input length = 14 "Length" 2..200
input upper = 70 "Overbought" 50..100
input lower = 30 "Oversold" 0..50
let r = rsi(close, length)
draw r name "RSI" color blue width 2
level upper name "Overbought" color gray dashed
level 50 color fade(gray, 0.4)
level lower name "Oversold" color gray dashed
if crossdown(r, upper) then alert "RSI left overbought: {r}"
if crossup(r, lower) then alert "RSI left oversold: {r}"
` },
    { id: "stochastic", category: "momentum", ...v1,
        titleEn: "Stochastic Oscillator", titleAr: "الاستوكاستيك",
        summaryEn: "Where the close sits inside the recent high-low range, with a signal line.",
        summaryAr: "موضع الإغلاق داخل مدى القمة والقاع الأخير، مع خط إشارة.",
        credit: "George Lane", source: `${WP}/Stochastic_oscillator`,
        body: `
input length = 14 "%K length" 1..200
input kSmooth = 1 "%K smoothing" 1..50
input dSmooth = 3 "%D length" 1..50
let (k, d) = stoch(length, kSmooth, dSmooth)
draw k name "%K" color blue width 2
draw d name "%D" color gold
level 80 color gray dashed
level 20 color gray dashed
` },
    { id: "stoch-rsi", category: "momentum", ...v1,
        titleEn: "Stochastic RSI", titleAr: "ستوكاستيك RSI",
        summaryEn: "The stochastic formula applied to RSI instead of price, for a faster oscillator.",
        summaryAr: "معادلة الاستوكاستيك مطبقة على الـ RSI بدلًا من السعر، فينتج مذبذب أسرع.",
        credit: "Tushar Chande and Stanley Kroll", source: `${CS}/technical-indicators`,
        body: `
input rsiLength = 14 "RSI length" 2..200
input stochLength = 14 "Stochastic length" 1..200
input kSmooth = 3 "%K smoothing" 1..50
input dSmooth = 3 "%D length" 1..50
let r = rsi(close, rsiLength)
let lo = lowest(r, stochLength)
let hi = highest(r, stochLength)
let raw = hi > lo ? 100 * (r - lo) / (hi - lo) : 50
let k = avg(raw, kSmooth)
let d = avg(k, dSmooth)
draw k name "%K" color blue width 2
draw d name "%D" color gold
level 80 color gray dashed
level 20 color gray dashed
` },
    { id: "macd", category: "momentum", ...v1,
        titleEn: "MACD", titleAr: "الماكد (MACD)",
        summaryEn: "Difference of two EMAs, its signal line and the histogram between them.",
        summaryAr: "الفرق بين متوسطين أسيين، وخط الإشارة، والمدرّج التكراري بينهما.",
        credit: "Gerald Appel", source: `${WP}/MACD`,
        body: `
input fast = 12 "Fast length" 1..200
input slow = 26 "Slow length" 1..400
input signal = 9 "Signal length" 1..100
let (line, sig, hist) = macd(close, fast, slow, signal)
draw hist name "Histogram" as columns color hist >= 0 ? fade(white, 0.6) : fade(blue, 0.7)
draw line name "MACD" color blue width 2
draw sig name "Signal" color gold
level 0 color fade(gray, 0.5)
if crossup(line, sig) then alert "MACD crossed above signal"
if crossdown(line, sig) then alert "MACD crossed below signal"
` },
    { id: "cci", category: "momentum", ...v1,
        titleEn: "Commodity Channel Index", titleAr: "مؤشر قناة السلع (CCI)",
        summaryEn: "Distance of the typical price from its average, scaled by mean deviation.",
        summaryAr: "بُعد السعر النموذجي عن متوسطه، مقسومًا على متوسط الانحراف.",
        credit: "Donald Lambert", source: `${WP}/Commodity_channel_index`,
        body: `
input length = 20 "Length" 2..500
draw cci(length) name "CCI" color blue width 2
level 100 color gray dashed
level 0 color fade(gray, 0.4)
level -100 color gray dashed
` },
    { id: "williams-r", category: "momentum", ...v1,
        titleEn: "Williams %R", titleAr: "وليامز %R",
        summaryEn: "Close relative to the recent high-low range, from 0 down to -100.",
        summaryAr: "الإغلاق بالنسبة إلى مدى القمة والقاع الأخير، من 0 إلى -100.",
        credit: "Larry Williams", source: `${WP}/Williams_%25R`,
        body: `
input length = 14 "Length" 1..500
draw willr(length) name "%R" color blue width 2
level -20 color gray dashed
level -80 color gray dashed
` },
    { id: "roc", category: "momentum", ...v1,
        titleEn: "Rate of Change", titleAr: "معدل التغير (ROC)",
        summaryEn: "Percent change of the close over N bars.",
        summaryAr: "نسبة تغير الإغلاق على مدار N شمعة.",
        credit: "Classic study (public domain)", source: `${WP}/Momentum_(technical_analysis)`,
        body: `
input length = 9 "Length" 1..500
draw pct(close, length) name "ROC %" color blue width 2
level 0 color fade(gray, 0.5)
` },
    { id: "awesome", category: "momentum", ...v1,
        titleEn: "Awesome Oscillator", titleAr: "المذبذب الرائع (AO)",
        summaryEn: "5-bar minus 34-bar simple average of the bar midpoint, as columns.",
        summaryAr: "متوسط 5 شموع ناقص متوسط 34 شمعة لمنتصف الشمعة، على شكل أعمدة.",
        credit: "Bill Williams", source: `${CS}/technical-indicators`,
        body: `
input fast = 5 "Fast" 1..100
input slow = 34 "Slow" 2..400
let ao = avg(median, fast) - avg(median, slow)
draw ao name "AO" as columns color ao >= prev(ao) ? fade(white, 0.7) : fade(blue, 0.8)
level 0 color fade(gray, 0.5)
` },
    { id: "ultimate", category: "momentum", ...v1,
        titleEn: "Ultimate Oscillator", titleAr: "المذبذب النهائي",
        summaryEn: "Buying pressure averaged over three windows (7, 14 and 28 bars) and weighted 4:2:1.",
        summaryAr: "متوسط ضغط الشراء على ثلاث فترات (7 و14 و28) موزونًا 4:2:1.",
        credit: "Larry Williams", source: `${WP}/Ultimate_oscillator`,
        body: `
input short = 7 "Short" 1..100
input medium = 14 "Medium" 1..200
input long = 28 "Long" 1..400
let pc = prev(close)
let bp = close - min(low, pc)
let tr = max(high, pc) - min(low, pc)
fn ratio(n) = sum(bp, n) / sum(tr, n)
let uo = 100 * (4 * ratio(short) + 2 * ratio(medium) + ratio(long)) / 7
draw uo name "UO" color blue width 2
level 70 color gray dashed
level 30 color gray dashed
` },
    { id: "trix", category: "momentum", ...v1,
        titleEn: "TRIX", titleAr: "تريكس (TRIX)",
        summaryEn: "One-bar percent change of a triple-smoothed EMA, with a signal line.",
        summaryAr: "نسبة التغير لشمعة واحدة لمتوسط أسي منعّم ثلاث مرات، مع خط إشارة.",
        credit: "Jack Hutson", source: `${WP}/Trix_(technical_analysis)`,
        body: `
input length = 15 "Length" 1..200
input signal = 9 "Signal" 1..100
let e3 = ema(ema(ema(close, length), length), length)
let t = pct(e3)
draw t name "TRIX %" color blue width 2
draw ema(t, signal) name "Signal" color gold
level 0 color fade(gray, 0.5)
` },
    { id: "cmo", category: "momentum", ...v1,
        titleEn: "Chande Momentum Oscillator", titleAr: "مذبذب تشاندي للزخم",
        summaryEn: "Sum of up moves minus sum of down moves over their total, from -100 to 100.",
        summaryAr: "مجموع الصعود ناقص مجموع الهبوط مقسومًا على إجماليهما، من -100 إلى 100.",
        credit: "Tushar Chande", source: `${CS}/technical-indicators`,
        body: `
input length = 9 "Length" 1..200
let ch = change(close)
let ups = sum(max(ch, 0), length)
let downs = sum(max(-ch, 0), length)
let c = ups + downs > 0 ? 100 * (ups - downs) / (ups + downs) : 0
draw c name "CMO" color blue width 2
level 50 color gray dashed
level 0 color fade(gray, 0.4)
level -50 color gray dashed
` },
    { id: "elder-ray", category: "momentum", ...v1,
        titleEn: "Elder Ray (Bull and Bear Power)", titleAr: "إلدر راي (قوة الثيران والدببة)",
        summaryEn: "High minus EMA (bull power) and low minus EMA (bear power).",
        summaryAr: "القمة ناقص المتوسط الأسي (قوة الثيران) والقاع ناقصه (قوة الدببة).",
        credit: "Alexander Elder", source: `${CS}/technical-indicators`,
        body: `
input length = 13 "EMA length" 1..200
let e = ema(close, length)
draw high - e name "Bull power" as columns color fade(white, 0.6)
draw low - e name "Bear power" as columns color fade(blue, 0.7)
level 0 color fade(gray, 0.5)
` },
    { id: "coppock", category: "momentum", ...v1,
        titleEn: "Coppock Curve", titleAr: "منحنى كوبوك",
        summaryEn: "Weighted average of two rates of change; designed for long-term bottoms on monthly charts.",
        summaryAr: "متوسط موزون لمعدلَي تغيّر؛ صُمّم للقيعان الطويلة على الشارت الشهري.",
        credit: "Edwin Coppock", source: `${WP}/Coppock_curve`,
        body: `
input longRoc = 14 "Long ROC" 1..200
input shortRoc = 11 "Short ROC" 1..200
input wmaLength = 10 "WMA length" 1..200
let c = wma(pct(close, longRoc) + pct(close, shortRoc), wmaLength)
draw c name "Coppock" color blue width 2
level 0 color fade(gray, 0.5)
` },
    // ---------------------------------------------------------------- volatility
    { id: "atr", category: "volatility", ...v1,
        titleEn: "Average True Range", titleAr: "متوسط المدى الحقيقي (ATR)",
        summaryEn: "Wilder-smoothed average of the true range: how much price usually moves per bar.",
        summaryAr: "متوسط المدى الحقيقي بتنعيم وايلدر: مقدار تحرك السعر المعتاد في الشمعة.",
        credit: "J. Welles Wilder Jr.", source: `${WP}/Average_true_range`,
        body: `
input length = 14 "Length" 1..500
draw atr(length) name "ATR" color blue width 2
` },
    { id: "choppiness", category: "volatility", ...v1,
        titleEn: "Choppiness Index", titleAr: "مؤشر التذبذب العرضي (Choppiness)",
        summaryEn: "High values mean sideways chop, low values mean a directional move.",
        summaryAr: "القيم المرتفعة تعني سوقًا عرضيًا، والمنخفضة تعني حركة في اتجاه.",
        credit: "E. W. Dreiss", source: "https://www.barchart.com/trader/help/studies/chop.php",
        body: `
input length = 14 "Length" 2..500
let range = highest(high, length) - lowest(low, length)
let chop = range > 0 ? 100 * log(sum(true_range(), length) / range) / log(length) : none
draw chop name "CHOP" color blue width 2
level 61.8 color gray dashed
level 38.2 color gray dashed
` },
    { id: "historical-volatility", category: "volatility", ...v1,
        titleEn: "Historical Volatility", titleAr: "التذبذب التاريخي",
        summaryEn: "Annualised standard deviation of log returns, in percent.",
        summaryAr: "الانحراف المعياري للعوائد اللوغاريتمية على أساس سنوي، كنسبة مئوية.",
        credit: "Classic study (public domain)", source: `${WP}/Volatility_(finance)`,
        body: `
input length = 20 "Length" 2..500
input perYear = 365 "Bars per year" 1..100000
let r = log(close / prev(close))
draw 100 * stdev(r, length) * sqrt(perYear) name "HV %" color blue width 2
` },
    // ---------------------------------------------------------------- volume
    { id: "obv", category: "volume", ...v1,
        titleEn: "On Balance Volume", titleAr: "حجم التوازن (OBV)",
        summaryEn: "Running total that adds volume on up closes and subtracts it on down closes.",
        summaryAr: "مجموع تراكمي يضيف الحجم عندما يرتفع الإغلاق ويطرحه عندما ينخفض.",
        credit: "Joseph Granville", source: `${WP}/On-balance_volume`,
        body: `
input signal = 20 "Signal EMA" 1..500
let o = obv()
draw o name "OBV" color blue width 2
draw ema(o, signal) name "Signal" color gold
` },
    { id: "mfi", category: "volume", ...v1,
        titleEn: "Money Flow Index", titleAr: "مؤشر تدفق الأموال (MFI)",
        summaryEn: "A volume-weighted RSI built from the typical price.",
        summaryAr: "RSI مرجّح بالحجم ومبني على السعر النموذجي.",
        credit: "Gene Quong and Avrum Soudack", source: `${WP}/Money_flow_index`,
        body: `
input length = 14 "Length" 1..500
draw mfi(length) name "MFI" color blue width 2
level 80 color gray dashed
level 20 color gray dashed
` },
    { id: "cmf", category: "volume", ...v1,
        titleEn: "Chaikin Money Flow", titleAr: "تدفق أموال تشايكن (CMF)",
        summaryEn: "Money flow volume summed over N bars and divided by total volume.",
        summaryAr: "حجم تدفق الأموال على N شمعة مقسوم على إجمالي الحجم.",
        credit: "Marc Chaikin", source: `${CS}/technical-indicators`,
        body: `
input length = 20 "Length" 1..500
let mfm = high > low ? ((close - low) - (high - close)) / (high - low) : 0
let vsum = sum(volume, length)
let c = vsum > 0 ? sum(mfm * volume, length) / vsum : 0
draw c name "CMF" as area color c >= 0 ? fade(white, 0.5) : fade(blue, 0.6)
level 0 color fade(gray, 0.5)
` },
    { id: "accumulation-distribution", category: "volume", ...v1,
        titleEn: "Accumulation / Distribution", titleAr: "التجميع والتوزيع (A/D)",
        summaryEn: "Running total of money flow volume: where in the bar's range the close lands, times volume.",
        summaryAr: "مجموع تراكمي لحجم تدفق الأموال: موضع الإغلاق في مدى الشمعة مضروبًا في الحجم.",
        credit: "Marc Chaikin", source: `${WP}/Accumulation/distribution_index`,
        body: `
let mfm = high > low ? ((close - low) - (high - close)) / (high - low) : 0
keep ad = 0
ad := ad + mfm * volume
draw ad name "A/D" color blue width 2
` },
    { id: "chaikin-oscillator", category: "volume", ...v1,
        titleEn: "Chaikin Oscillator", titleAr: "مذبذب تشايكن",
        summaryEn: "3-bar EMA minus 10-bar EMA of the accumulation/distribution line.",
        summaryAr: "متوسط أسي 3 ناقص متوسط أسي 10 لخط التجميع والتوزيع.",
        credit: "Marc Chaikin", source: `${CS}/technical-indicators`,
        body: `
input fast = 3 "Fast" 1..100
input slow = 10 "Slow" 2..200
let mfm = high > low ? ((close - low) - (high - close)) / (high - low) : 0
keep ad = 0
ad := ad + mfm * volume
let osc = ema(ad, fast) - ema(ad, slow)
draw osc name "Chaikin Osc" color blue width 2
level 0 color fade(gray, 0.5)
` },
    { id: "force-index", category: "volume", ...v1,
        titleEn: "Elder Force Index", titleAr: "مؤشر القوة لإلدر",
        summaryEn: "Price change times volume, smoothed with an EMA.",
        summaryAr: "تغيّر السعر مضروبًا في الحجم، ومنعّمًا بمتوسط أسي.",
        credit: "Alexander Elder", source: `${CS}/technical-indicators/force-index`,
        body: `
input length = 13 "EMA length" 1..200
let f = ema(change(close) * volume, length)
draw f name "Force" color blue width 2
level 0 color fade(gray, 0.5)
` },
    { id: "volume-ma", category: "volume", ...v1,
        titleEn: "Volume with Moving Average", titleAr: "الحجم مع متوسطه",
        summaryEn: "Volume columns with their simple average; bars above average are highlighted.",
        summaryAr: "أعمدة الحجم مع متوسطها البسيط؛ وتظهر الأعمدة التي فوق المتوسط أوضح.",
        credit: "Classic study (public domain)", source: `${CS}/technical-indicators`,
        body: `
input length = 20 "Average length" 1..500
let va = avg(volume, length)
draw volume name "Volume" as columns color volume > va ? fade(white, 0.6) : fade(blue, 0.5)
draw va name "Average" color gold
` },
    // ---------------------------------------------------------------- open library, batch 1 (2026-12-23)
    { id: "vwma", category: "averages", overlay: true, ...v1,
        titleEn: "Volume Weighted Moving Average", titleAr: "المتوسط المتحرك الموزون بالحجم (VWMA)",
        summaryEn: "Moving average where bars with more volume count more.",
        summaryAr: "متوسط متحرك يزيد فيه وزن الشمعة كلما زاد حجم تداولها.",
        credit: "Classic study (public domain)", source: `${TL}/vwma.html`,
        body: `
input length = 20 "Length" 1..500
let v = sum(volume, length)
draw v > 0 ? sum(close * volume, length) / v : none name "VWMA" color blue width 2
` },
    { id: "mcginley", category: "averages", overlay: true, ...v1,
        titleEn: "McGinley Dynamic", titleAr: "متوسط ماكغينلي الديناميكي",
        summaryEn: "A moving line that speeds up or slows down with the market, so it hugs price better than a fixed average.",
        summaryAr: "خط متحرك يسرع ويبطئ مع حركة السوق، فيلتصق بالسعر أكثر من المتوسط الثابت.",
        credit: "John R. McGinley", source: `${TL}/mcgd.html`,
        body: `
input length = 14 "Length" 1..500
keep md = none
if either(md, 0) == 0 then
  md := close
else
  md := md + (close - md) / max(length * pow(close / md, 4), 1)
end
draw md name "McGinley" color blue width 2
` },
    { id: "t3-average", category: "averages", overlay: true, ...v1,
        titleEn: "T3 Moving Average", titleAr: "متوسط T3",
        summaryEn: "Six chained EMAs combined into a very smooth line with little lag.",
        summaryAr: "ستة متوسطات أسية متتابعة تُدمج في خط شديد النعومة قليل التأخر.",
        credit: "Tim Tillson", source: `${TL}/t3.html`,
        body: `
input length = 5 "Length" 1..200
input v = 0.7 "Volume factor" 0..1
let e1 = ema(close, length)
let e2 = ema(e1, length)
let e3 = ema(e2, length)
let e4 = ema(e3, length)
let e5 = ema(e4, length)
let e6 = ema(e5, length)
let c1 = -v * v * v
let c2 = 3 * v * v + 3 * v * v * v
let c3 = -6 * v * v - 3 * v - 3 * v * v * v
let c4 = 1 + 3 * v + v * v * v + 3 * v * v
draw c1 * e6 + c2 * e5 + c3 * e4 + c4 * e3 name "T3" color blue width 2
` },
    { id: "linear-regression", category: "channels", overlay: true, ...v1,
        titleEn: "Linear Regression Channel", titleAr: "قناة الانحدار الخطي",
        summaryEn: "The end of the best-fit straight line through the last N closes, with bands at a chosen distance from the fit.",
        summaryAr: "نهاية أفضل خط مستقيم يمر بآخر N إغلاق، مع نطاقين على بُعد تختاره من الخط.",
        credit: "Classic statistics (public domain)", source: `${TL}/linearreg.html`,
        body: `
input length = 50 "Length" 3..500
input k = 2 "Deviations" 0.1..10
let a = avg(close, length)
let w = wma(close, length)
let sd = stdev(close, length)
let slope = (w - a) * 6 / (length - 1)
let mid = 3 * w - 2 * a
let err = sqrt(max(sd * sd - slope * slope * (length * length - 1) / 12, 0))
draw mid + k * err name "Upper" color blue
draw mid name "Regression" color gray
draw mid - k * err name "Lower" color blue
` },
    { id: "alligator", category: "trend", overlay: true, ...v1,
        titleEn: "Alligator", titleAr: "التمساح (Alligator)",
        summaryEn: "Three smoothed averages shifted forward: jaw, teeth and lips. Tangled lines mean no trend; spread lines mean a trend.",
        summaryAr: "ثلاثة متوسطات منعّمة مزاحة إلى الأمام: الفك والأسنان والشفاه. تشابكها يعني غياب الاتجاه، وتباعدها يعني وجود اتجاه.",
        credit: "Bill Williams", source: `${TL}/alligator.html`,
        body: `
input jaw = 13 "Jaw" 1..200
input teeth = 8 "Teeth" 1..200
input lips = 5 "Lips" 1..200
draw prev(smooth(median, jaw), 8) name "Jaw" color blue width 2
draw prev(smooth(median, teeth), 5) name "Teeth" color rose
draw prev(smooth(median, lips), 3) name "Lips" color mint
` },
    { id: "chande-kroll", category: "trend", overlay: true, ...v1,
        titleEn: "Chande Kroll Stop", titleAr: "وقف تشاندي وكرول",
        summaryEn: "Two trailing lines set an ATR distance from recent highs and lows, often used to place stops.",
        summaryAr: "خطان متحركان على مسافة من ATR عن أحدث القمم والقيعان، يُستعملان كثيرًا لتحديد مكان الوقف.",
        credit: "Tushar Chande and Stanley Kroll", source: `${TL}/cksp.html`,
        body: `
input length = 10 "ATR length" 1..200
input mult = 1 "ATR multiple" 0.1..20
input smoothing = 9 "Stop length" 1..200
let a = atr(length)
draw highest(highest(high, length) - mult * a, smoothing) name "High stop" color blue
draw lowest(lowest(low, length) + mult * a, smoothing) name "Low stop" color rose
` },
    { id: "fisher", category: "momentum", ...v1,
        titleEn: "Fisher Transform", titleAr: "تحويل فيشر",
        summaryEn: "Turns the place of price inside its recent range into a sharp curve, so turning points stand out.",
        summaryAr: "يحوّل موضع السعر داخل مداه الأخير إلى منحنى حاد، فتظهر نقاط الانعطاف بوضوح.",
        credit: "John F. Ehlers", source: "https://www.mesasoftware.com/papers/UsingTheFisherTransform.pdf",
        body: `
input length = 10 "Length" 2..200
keep v = 0
keep f = 0
keep trig = none
let hh = highest(median, length)
let ll = lowest(median, length)
if hh >= ll then
  v := 0.66 * ((hh > ll ? (median - ll) / (hh - ll) : 0.5) - 0.5) + 0.67 * v
  v := v > 0.99 ? 0.999 : v < -0.99 ? -0.999 : v
  trig := f
  f := 0.5 * log((1 + v) / (1 - v)) + 0.5 * f
end
draw hh >= ll ? f : none name "Fisher" color blue width 2
draw trig name "Trigger" color rose
level 0 color fade(gray, 0.5)
` },
    { id: "schaff", category: "momentum", ...v1,
        titleEn: "Schaff Trend Cycle", titleAr: "دورة شاف للاتجاه (STC)",
        summaryEn: "MACD passed twice through a stochastic: a fast 0 to 100 cycle that shows trend turns early.",
        summaryAr: "ماكد يمر مرتين في معادلة ستوكاستيك: دورة سريعة من 0 إلى 100 تُظهر تحوّل الاتجاه مبكرًا.",
        credit: "Doug Schaff", source: `${TL}/stc.html`,
        body: `
input fast = 23 "Fast" 2..200
input slow = 50 "Slow" 3..400
input cycle = 10 "Cycle" 2..100
keep k1 = 0
keep d1 = none
keep k2 = 0
keep d2 = none
let m = ema(close, fast) - ema(close, slow)
let lo1 = lowest(m, cycle)
let hi1 = highest(m, cycle)
if hi1 >= lo1 then
  if hi1 > lo1 then k1 := (m - lo1) / (hi1 - lo1) * 100
  d1 := either(d1, k1) + 0.5 * (k1 - either(d1, k1))
end
let lo2 = lowest(d1, cycle)
let hi2 = highest(d1, cycle)
if hi2 >= lo2 then
  if hi2 > lo2 then k2 := (d1 - lo2) / (hi2 - lo2) * 100
  d2 := either(d2, k2) + 0.5 * (k2 - either(d2, k2))
end
draw d2 name "STC" color blue width 2
level 75 color fade(gray, 0.5)
level 25 color fade(gray, 0.5)
` },
    { id: "kst", category: "momentum", ...v1,
        titleEn: "Know Sure Thing (KST)", titleAr: "مؤشر KST",
        summaryEn: "Four smoothed rates of change, short to long, added with growing weights into one momentum line.",
        summaryAr: "أربعة معدلات تغيّر منعّمة من القصير إلى الطويل، تُجمع بأوزان متزايدة في خط زخم واحد.",
        credit: "Martin Pring", source: `${CS}/technical-indicators/prings-know-sure-thing-kst`,
        body: `
input signal = 9 "Signal length" 1..100
let k = avg(pct(close, 10), 10) + 2 * avg(pct(close, 15), 10) + 3 * avg(pct(close, 20), 10) + 4 * avg(pct(close, 30), 15)
draw k name "KST" color blue width 2
draw avg(k, signal) name "Signal" color rose
level 0 color fade(gray, 0.5)
` },
    { id: "squeeze", category: "volatility", ...v1,
        titleEn: "Volatility Squeeze", titleAr: "انضغاط التذبذب",
        summaryEn: "Shows when Bollinger bands sit inside a Keltner channel (a quiet market), with a momentum histogram for the move that follows.",
        summaryAr: "يُظهر دخول نطاقات بولينجر داخل قناة كيلتنر، أي هدوء السوق، مع أعمدة زخم للحركة التي تليه.",
        credit: "John Carter", source: `${CS}/technical-indicators/ttm-squeeze`,
        body: `
input length = 20 "Length" 5..200
input bb = 2 "Bollinger deviations" 0.5..5
input kc = 1.5 "Channel ATR multiple" 0.5..5
let (upper, mid, lower) = bands(close, length, bb)
let r = avg(true_range(), length) * kc
let on = upper < mid + r and lower > mid - r
let x = close - ((highest(high, length) + lowest(low, length)) / 2 + mid) / 2
let mom = 3 * wma(x, length) - 2 * avg(x, length)
draw mom name "Momentum" as columns color mom >= 0 ? fade(blue, 0.3) : fade(rose, 0.3)
draw mid > 0 ? 0 : none name "Squeeze" as dots color on ? gold : fade(gray, 0.5)
` },
    { id: "vix-fix", category: "volatility", ...v1,
        titleEn: "Williams Vix Fix", titleAr: "مؤشر الخوف لويليامز (Vix Fix)",
        summaryEn: "How far the low has dropped below the highest recent close. Tall columns mark fear, which often shows near bottoms.",
        summaryAr: "مقدار هبوط القاع عن أعلى إغلاق حديث. الأعمدة العالية علامة خوف، وتظهر كثيرًا قرب القيعان.",
        credit: "Larry Williams", source: "https://easylanguagemastery.com/indicators/will-a-synthetic-vix-help-your-trading/",
        body: `
input length = 22 "Length" 2..200
input band = 20 "Band length" 5..200
input dev = 2 "Band deviations" 0.5..5
let top = highest(close, length)
let v = top > 0 ? (top - low) / top * 100 : none
let (upper, mid, lower) = bands(v, band, dev)
draw v name "Vix Fix" as columns color v >= upper ? gold : fade(blue, 0.5)
draw upper name "Upper band" color rose
` },
    { id: "fractals", category: "levels", overlay: true, ...v1,
        titleEn: "Fractals", titleAr: "الفراكتلات (Fractals)",
        summaryEn: "Marks a high with lower highs on both sides and a low with higher lows on both sides, and keeps the last two as levels. A mark appears once the bars after it have closed.",
        summaryAr: "يعلّم القمة التي على جانبيها قمم أدنى منها والقاع الذي على جانبيه قيعان أعلى منه، ويُبقي آخر قمة وقاع مستويين. وتظهر العلامة بعد إغلاق الشموع التي تليها.",
        credit: "Bill Williams", source: `${TL}/fractal.html`,
        body: `
input side = 2 "Bars each side" 1..20
let hi = prev(high, side)
let lo = prev(low, side)
let after_hi = highest(high, side)
let after_lo = lowest(low, side)
let before_hi = prev(after_hi, side + 1)
let before_lo = prev(after_lo, side + 1)
keep top = none
keep bottom = none
if hi > after_hi and hi > before_hi then
  top := hi
  marker(bar - side, hi, "down", 9, blue, "Fractal high")
end
if lo < after_lo and lo < before_lo then
  bottom := lo
  marker(bar - side, lo, "up", 9, rose, "Fractal low")
end
draw top name "Last high" color fade(blue, 0.4)
draw bottom name "Last low" color fade(rose, 0.4)
` },
];
