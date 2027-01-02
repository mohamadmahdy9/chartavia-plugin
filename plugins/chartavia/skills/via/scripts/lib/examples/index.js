"use strict";
// Example scripts. Source of truth for the editor, the docs and the Claude plugin
// (`npm run via:examples` writes them out as .via files).
Object.defineProperty(exports, "__esModule", { value: true });
exports.EXAMPLES = void 0;
exports.EXAMPLES = [
    {
        id: "two-averages",
        en: "Two moving averages with cross marks",
        ar: "متوسطان متحركان مع علامات التقاطع",
        source: `indicator "Two averages" overlay

input fast = 9  "Fast period"  1..200
input slow = 21 "Slow period"  1..400

let a = ema(close, fast)
let b = ema(close, slow)

draw a name "Fast" color blue
draw b name "Slow" color white width 2

if crossup(a, b) then
  mark below "▲" color blue
  alert "Fast average crossed above slow at {close}"
end
if crossdown(a, b) then
  mark above "▼" color gray
  alert "Fast average crossed below slow at {close}"
end
`,
    },
    {
        id: "rsi-zones",
        en: "RSI with zones and colored line",
        ar: "مؤشر القوة النسبية مع مناطق وتلوين",
        source: `indicator "RSI zones"

input length = 14 "Length" 2..100
input upper = 70 "Overbought" 50..100
input lower = 30 "Oversold" 0..50

let r = rsi(close, length)

draw r name "RSI" color r > upper ? rose : r < lower ? mint : blue width 2
level upper name "Overbought" color gray dashed
level 50 color fade(gray, 0.4)
level lower name "Oversold" color gray dashed

if crossdown(r, upper) then alert "RSI left the overbought zone: {r}"
if crossup(r, lower) then alert "RSI left the oversold zone: {r}"
`,
    },
    {
        id: "bands-squeeze",
        en: "Volatility bands with squeeze highlight",
        ar: "نطاقات التذبذب مع إبراز الانضغاط",
        source: `indicator "Bands squeeze" overlay

input length = 20 "Length" 5..200
input dev = 2 "Width (deviations)"

let (up, mid, dn) = bands(close, length, dev)
let spread = (up - dn) / mid * 100
let tight = spread < lowest(spread, 120) * 1.1

draw up name "Upper" color fade(blue, 0.8)
draw mid name "Middle" color gray
draw dn name "Lower" color fade(blue, 0.8)

if tight then paint fade(gold, 0.35)
if tight and not prev(tight) then mark above "squeeze" color gold
`,
    },
    {
        id: "macd-columns",
        en: "MACD with colored histogram",
        ar: "ماكد مع مدرّج تكراري ملوّن",
        source: `indicator "MACD columns"

input fast = 12
input slow = 26
input signal = 9

let (line, sig, hist) = macd(close, fast, slow, signal)
let growing = hist > prev(hist)

draw hist name "Histogram" as columns color hist >= 0 ? (growing ? blue : fade(blue, 0.5)) : (growing ? fade(rose, 0.5) : rose)
draw line name "MACD" color white
draw sig name "Signal" color gold
level 0 color fade(gray, 0.5)
`,
    },
    {
        id: "trailing-trend",
        en: "ATR trailing trend line (uses keep)",
        ar: "خط اتجاه متحرك بالـ ATR (باستخدام keep)",
        source: `indicator "Trailing trend" overlay

input length = 10 "ATR length" 1..100
input mult = 3 "Multiplier"

let band = atr(length) * mult
keep trail = close
keep dir = 1

# band is none until the ATR has enough bars; wait for it, or trail would become none too
if band > 0 then
  if dir == 1 then
    trail := max(trail, close - band)
    if close < trail then
      dir := -1
      trail := close + band
      mark above "▼" color rose
    end
  else
    trail := min(trail, close + band)
    if close > trail then
      dir := 1
      trail := close - band
      mark below "▲" color blue
    end
  end
end

draw bar > length ? trail : none name "Trail" as steps color dir == 1 ? blue : rose width 2
`,
    },
    {
        id: "arabic",
        en: "A full script written in Arabic",
        ar: "سكربت كامل مكتوب بالعربية",
        source: `مؤشر "اتجاه السعر" على_السعر

مدخل الفترة = 50 "فترة المتوسط" 5..400

اجعل المتوسط = متوسط(إغلاق, الفترة)
اجعل فوقه = إغلاق > المتوسط

ارسم المتوسط باسم "المتوسط" بلون فوقه ? أزرق : رمادي بسمك 2

إذا تقاطع_صاعد(إغلاق, المتوسط) إذن
  علامة تحت "صعود" بلون أزرق
  نبّه "تجاوز السعر المتوسط صعودًا عند {إغلاق}"
نهاية
`,
    },
    {
        id: "swing-structure",
        en: "Swing structure with zones and a panel (Via 0.2)",
        ar: "هيكل القمم والقيعان مع مناطق ولوحة (ڤيا 0.2)",
        source: `indicator "Swing structure" overlay

input n = 5 "Swing strength" 2..30
input maxZones = 5 "Zones to keep" 1..20

# a swing high is the highest high of 2n+1 bars, found n bars after it happened
let ph = prev(high, n)
let pl = prev(low, n)
let bodyLow = prev(min(open, close), n)
let isHigh = bar >= 2 * n and highest(high, 2 * n + 1) == ph
let isLow = bar >= 2 * n and lowest(low, 2 * n + 1) == pl

keep lastHigh = none
keep lastLow = none
keep highLine = none
keep lowLine = none
keep trend = 0
keep zones = list()

if isHigh then
  new_label(bar - n, ph, ph > either(lastHigh, ph) ? "HH" : "LH", ph > either(lastHigh, ph) ? white : gray, "above")
  lastHigh := ph
  erase(highLine)
  highLine := new_line(bar - n, ph, bar, ph, gray, 1, "dashed", "right")
end

if isLow then
  new_label(bar - n, pl, pl < either(lastLow, pl) ? "LL" : "HL", pl < either(lastLow, pl) ? rose : blue, "below")
  lastLow := pl
  erase(lowLine)
  lowLine := new_line(bar - n, pl, bar, pl, gray, 1, "dashed", "right")
  # demand zone: from the swing low up to that candle's body
  push(zones, new_box(bar - n, bodyLow, bar, pl, blue, fade(blue, 0.12)))
  if len(zones) > maxZones then erase(pop_front(zones))
end

# keep zones running to the current bar until price closes below them
if len(zones) > 0 then
  repeat k from len(zones) - 1 to 0
    if close < y2_of(get(zones, k)) then
      erase(remove(zones, k))
    else
      stretch(get(zones, k), bar)
    end
  end
end

if close > lastHigh and trend != 1 then
  trend := 1
  mark below "▲" color white
  alert "Broke above the last swing high at {close}"
end
if close < lastLow and trend != -1 then
  trend := -1
  mark above "▼" color rose
  alert "Broke below the last swing low at {close}"
end

cell(0, 0, "Trend", gray)
cell(0, 1, trend == 1 ? "Up" : trend == -1 ? "Down" : "-", white, trend == 1 ? fade(blue, 0.5) : trend == -1 ? fade(rose, 0.5) : none)
cell(1, 0, "Last high", gray)
cell(1, 1, to_text(lastHigh, 2))
cell(2, 0, "Last low", gray)
cell(2, 1, to_text(lastLow, 2))
cell(3, 0, "Zones", gray)
cell(3, 1, len(zones))
`,
    },
    {
        id: "gann-two-points",
        en: "Gann angles from two points you pick on the chart",
        ar: "زوايا جان من نقطتين تختارهما على الشارت",
        source: `indicator "Gann angles from two points" overlay

input t1 = point "T1" group "Points"
input t2 = point "T2" group "Points"
input star = yes "Gann star (angles both ways)" group "Drawing"
input showBox = yes "Price box between the points" group "Drawing"
input bars = 0 "Line length in bars (0 = to the right edge)" 0..5000 group "Drawing"
input fanColor = #7480ff "Angles colour" group "Colours"
input mainColor = #f3efe7 "1x1 colour" group "Colours"

# 1x1 = the move from T1 to T2, in price per bar. Other angles are multiples of it.
keep ratios = list(0.125, 0.25, 0.333333, 0.5, 1, 2, 3, 4, 8)
keep names = list("1x8", "1x4", "1x3", "1x2", "1x1", "2x1", "3x1", "4x1", "8x1")

if last and t1 > 0 and t2 > 0 and t2_bar != t1_bar then
  let dx = t2_bar - t1_bar
  let unit = (t2_price - t1_price) / dx
  let len = bars > 0 ? bars : max(abs(dx), bar - t1_bar)
  let dir = dx > 0 ? 1 : -1
  let ways = star ? 2 : 1
  repeat w from 1 to ways
    let side = w == 1 ? 1 : -1
    repeat k from 0 to len(ratios) - 1
      let r = get(ratios, k)
      let endBar = t1_bar + dir * len
      let endPrice = t1_price + side * unit * r * dir * len
      new_line(t1_bar, t1_price, endBar, endPrice, r == 1 ? mainColor : fade(fanColor, 0.35), r == 1 ? 2 : 1, w == 1 ? "solid" : "dashed", bars > 0 ? "none" : "right")
      new_label(endBar, endPrice, get(names, k), none, "right", r == 1 ? mainColor : fanColor)
    end
  end
  if showBox then
    new_box(t1_bar, t1_price, t2_bar, t2_price, fanColor, fade(fanColor, 0.08))
  end
  new_label(t1_bar, t1_price, "T1 " + to_text(t1_price, 2), none, "left", mainColor)
  new_label(t2_bar, t2_price, "T2 " + to_text(t2_price, 2), none, "left", mainColor)
  new_label(t2_bar, t2_price, to_text(abs(dx), 0) + " bars", none, "below", fanColor)
end

# Until both points are picked, say so on the newest candle.
if last and (t1 == 0 or t2 == 0) then
  new_label(bar, high, "Pick T1 and T2 on the chart · اختر T1 وT2 على الشارت", none, "above", gray)
end
`,
    },
    {
        id: "tool-time-cycles",
        en: "Drawing tool: Fibonacci time cycles from a low and a high",
        ar: "أداة رسم: دورات فيبوناتشي الزمنية من قاع وقمة",
        source: `tool "Fibonacci time cycles"
# A drawing tool: the member clicks the two points, then drags them; everything below is redrawn.

input a = point "Start · البداية"
input b = point "End · النهاية"
input showDates = yes "Show dates · إظهار التواريخ"
input tz = 2 "Time zone, hours from UTC · المنطقة الزمنية بالساعات من UTC" -12..14
input lineColor = #3540d6 "Lines colour · لون الخطوط"

keep ratios = list(1, 1.618, 2, 2.618, 3.618, 4.236)

if a > 0 and b > 0 and b_bar != a_bar then
  let span = b_bar - a_bar
  new_box(a_bar, a_price, b_bar, b_price, lineColor, fade(lineColor, 0.08))
  repeat k from 0 to len(ratios) - 1
    let r = get(ratios, k)
    let x = a_bar + round(span * r)
    let tag = to_text(r) + (showDates ? "  " + bar_date(x, tz) : "")
    vline(x, tag, r == 1 or r == 2 ? lineColor : fade(lineColor, 0.6), r == 1 or r == 2 ? "solid" : "dashed")
  end
  new_label(b_bar, b_price, to_text(abs(span), 0) + " bars", none, "above", lineColor)
end
`,
    },
    {
        id: "tool-swing-levels",
        en: "Drawing tool: your own retracement levels from a swing",
        ar: "أداة رسم: مستويات تصحيح تختارها أنت من موجة",
        source: `tool "Swing levels"
# Two clicks on a swing; the levels are read from the highest high and lowest low between them.

input a = point "Swing start · بداية الموجة"
input b = point "Swing end · نهاية الموجة"
input levels = 0 "Levels · المستويات" options "Fibonacci · فيبوناتشي|Thirds · الأثلاث|Quarters · الأرباع"
input upColor = #3540d6 "Colour · اللون"

if a > 0 and b > 0 then
  let top = high_between(a_bar, b_bar)
  let bottom = low_between(a_bar, b_bar)
  let up = b_price > a_price
  let fibs = list(0, 0.236, 0.382, 0.5, 0.618, 0.786, 1)
  let thirds = list(0, 0.333333, 0.666667, 1)
  let quarters = list(0, 0.25, 0.5, 0.75, 1)
  let ratios = levels == 0 ? fibs : levels == 1 ? thirds : quarters
  repeat k from 0 to len(ratios) - 1
    let r = get(ratios, k)
    let price = up ? top - (top - bottom) * r : bottom + (top - bottom) * r
    hline(price, to_text(r * 100, 1) + "%  " + to_text(price, 2), upColor, r == 0 or r == 1 ? "solid" : "dashed", 1, min(a_bar, b_bar))
  end
end
`,
    },
    {
        id: "tool-square-of-nine",
        en: "Drawing tool: square-of-nine price levels from one point",
        ar: "أداة رسم: مستويات مربع التسعة من نقطة واحدة",
        source: `tool "Square of nine levels"
# One click on a high or low. Levels are a full turn (360°) of the square root apart, split into steps.

input a = point "Pivot · المحور"
input step = 45 "Step in degrees · الخطوة بالدرجات" 5..360
input turns = 1 "Turns up and down · عدد الدورات صعودًا وهبوطًا" 1..4
input lineColor = #3540d6 "Colour · اللون"

if a > 0 and a_price > 0 then
  let root = sqrt(a_price)
  let n = floor(360 / step) * turns
  repeat k from 1 to n
    let deg = k * step
    let up = pow(root + deg / 180, 2)
    let dn = pow(max(root - deg / 180, 0), 2)
    let main = deg % 90 == 0
    hline(up, to_text(deg) + "°  " + to_text(up, 2), main ? lineColor : fade(lineColor, 0.55), main ? "solid" : "dotted", 1, a_bar)
    hline(dn, to_text(deg) + "°  " + to_text(dn, 2), main ? lineColor : fade(lineColor, 0.55), main ? "solid" : "dotted", 1, a_bar)
  end
  new_label(a_bar, a_price, "0°  " + to_text(a_price, 2), lineColor, "left")
end
`,
    },
    {
        id: "tool-moon-cycles",
        en: "Drawing tool: new and full moons and Mercury retrograde from one point",
        ar: "أداة رسم: المحاق والبدر وتراجع عطارد من نقطة واحدة",
        source: `tool "Moon cycles"
# One click on a candle. Vertical lines mark the next new and full moons from there, also in the future,
# and boxes shade the times Mercury moves backwards. Built-in astronomy, a few hours from the published times.

input a = point "Start · البداية"
input count = 6 "Moon cycles · عدد دورات القمر" 1..24
input showNew = yes "New moons · المحاق"
input showFull = yes "Full moons · البدر"
input showRx = yes "Mercury retrograde · تراجع عطارد"
input tz = 2 "Time zone, hours from UTC · المنطقة الزمنية بالساعات من UTC" -12..14
input fullColor = #c9a227 "Full moon colour · لون البدر"
input newColor = #7480ff "New moon colour · لون المحاق"

let day = 86400000
if a > 0 then
  # The first new and full moons after the click, then one lunation (29.53 days) apart, each found exactly.
  let firstNew = next_moon(a, 0)
  let firstFull = next_moon(a, 0.5)
  repeat k from 0 to count - 1
    let nm = next_moon(firstNew + k * 29.530589 * day - 3 * day, 0)
    let fm = next_moon(firstFull + k * 29.530589 * day - 3 * day, 0.5)
    if showNew then vline(time_bar(nm), "● " + bar_date(time_bar(nm), tz), newColor, "dashed")
    if showFull then vline(time_bar(fm), "○ " + bar_date(time_bar(fm), tz), fullColor, "solid")
  end
  # Mercury retrograde: find each day it turns backwards, then the day it turns forward again, and shade between.
  if showRx then
    let top = high_between(a_bar - 100, a_bar) * 1.02
    let bottom = low_between(a_bar - 100, a_bar) * 0.98
    repeat d from 0 to round(count * 29.53)
      let t = a + d * day
      if retrograde("mercury", t) and not retrograde("mercury", t - day) then
        repeat e from 1 to 30
          let u = t + e * day
          if not retrograde("mercury", u) and retrograde("mercury", u - day) then
            new_box(time_bar(t), top, time_bar(u), bottom, fade(rose, 0.5), fade(rose, 0.06), "☿ R")
          end
        end
      end
    end
  end
end
`,
    },
    {
        id: "smt-divergence",
        en: "SMT divergence against another symbol (other())",
        ar: "دايفرجنس SMT مقارنة برمز آخر (other())",
        source: `indicator "SMT divergence" overlay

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
    {
        id: "screener-strong-volume",
        en: "Screener: Egyptian stocks rising with strong volume",
        ar: "مرشّح: أسهم مصرية صاعدة بحجم تداول قوي",
        source: `screener "Rising with strong volume"
# Lists the stocks above their average while trading more than usual. Runs on any market; it starts on the Egyptian one.
info market "egx"
info timeframe "1d"

input length = 50 "Average length · طول المتوسط" 5..200
input times = 1.5 "Volume against its average · الحجم مقابل متوسطه" 0.5..20

let trend = avg(close, length)
let busy = volume / avg(volume, 20)

match close > trend and close > prev(close) and busy > times

column pct(close, 5) name "5 candles" as percent
column busy name "Volume x" sort desc
column (close / trend - 1) * 100 name "Above average" as percent
column rsi(close, 14) name "RSI" color rsi(close, 14) > 70 ? rose : blue
`,
    },
    {
        id: "screener-pullback",
        en: "Screener: oversold inside a rising trend",
        ar: "مرشّح: تشبع بيعي داخل اتجاه صاعد",
        source: `screener "Oversold in a rising trend"
# The trend is up on the long average, and RSI has fallen low: a pullback, not a falling market.
info market "stocks"
info timeframe "1d"

input long = 100 "Trend average · متوسط الاتجاه" 20..300
input low_rsi = 40 "RSI below · مؤشر القوة أقل من" 5..60

let trend = ema(close, long)
let r = rsi(close, 14)
let top = highest(high, 50)

match close > trend and trend > prev(trend, 10) and r < low_rsi

column r name "RSI" sort asc
column (close / top - 1) * 100 name "From the high" as percent
column trend name "Trend average" as price
`,
    },
    {
        id: "screener-breakout",
        en: "Screener: closing above the highest high",
        ar: "مرشّح: إغلاق فوق أعلى قمة",
        source: `screener "Breakout"
# The close is above the highest high of the candles before it, for the first time.
info market "crypto"
info timeframe "4h"

input candles = 50 "Candles · عدد الشموع" 10..300
input fresh = yes "Only the first candle · أول شمعة فقط"

let ceiling = prev(highest(high, candles))
let broke = close > ceiling

match broke and (not fresh or not prev(broke))

column (close / ceiling - 1) * 100 name "Above the high" as percent sort desc
column ceiling name "Old high" as price
column volume / avg(volume, 20) name "Volume x"
column close > open ? "Up" : "Down" name "Candle"
`,
    },
    {
        id: "screener-small-float",
        en: "Screener: small float with no recent offering",
        ar: "مرشّح: أسهم حرة قليلة دون طرح حديث",
        source: `screener "Small float, no recent offering"
# company() is what is known about the company, filings() its official filings. Both give none when unknown, never 0.
info market "stocks"
info timeframe "1d"

input most = 50 "Most free shares, millions · أقصى أسهم حرة بالمليون" 1..1000
input quiet = 30 "No offering in the last days · دون طرح خلال أيام" 1..90

let free = company("float") / 1000000

match free <= most and filings("offering", quiet) == 0

column free name "Float (M)" sort asc
column volume / avg(volume, 20) name "Volume x"
column filing_form() name "Last filing"
column filing_days() name "Days ago"
column company("sector") name "Sector"
column company("country") name "Country" as flag
`,
    },
    {
        id: "expert-average-cross",
        en: "Expert: trade the average cross",
        ar: "خبير: تداول تقاطع المتوسطات",
        source: `expert "Average cross"

option capital = 10000
option fee = 0.1
option size = 100

input fast = 9 "Fast" 1..200
input slow = 21 "Slow" 2..400

let a = ema(close, fast)
let b = ema(close, slow)
draw a name "Fast" color blue
draw b name "Slow" color white

if crossup(a, b) then buy
if crossdown(a, b) then sell
`,
    },
    {
        id: "expert-rsi-reversion",
        en: "Expert: RSI mean reversion with stop and target",
        ar: "خبير: الارتداد بمؤشر القوة النسبية مع وقف وهدف",
        source: `expert "RSI reversion"

option capital = 10000
option fee = 0.1
option shorts = no

input length = 14
input entry = 30 "Buy below" 5..50
input stop_pct = 3 "Stop %" 0.5..20
input target_pct = 6 "Target %" 0.5..50

let r = rsi(close, length)

if position == 0 and crossup(r, entry) then
  buy
  stop close * (1 - stop_pct / 100)
  target close * (1 + target_pct / 100)
  mark below "buy" color blue
end

if position == 1 and r > 70 then exit
`,
    },
    {
        id: "trade-report-on-hover",
        en: "Trade report on hover",
        ar: "تقرير الصفقة عند المرور عليها",
        source: `indicator "Trade report on hover" overlay

input fast = 10 "Fast average" 2..200
input slow = 30 "Slow average" 3..400
input stopAtr = 1.5 "Stop (x ATR)" 0.5..10

let risk = atr(14) * stopAtr
let signal = crossup(ema(close, fast), ema(close, slow))

keep zone = none
keep entry = 0
keep r = 0
keep best = 0
keep open_trade = no

if signal and risk > 0 and not open_trade then
  entry := close
  r := risk
  best := 0
  open_trade := yes
  zone := new_box(bar, entry, bar + 1, entry - r, blue, fade(blue, 0.18), tooltip = "Long")
  repeat k from 1 to 3
    new_line(bar, entry + k * r, bar + 20, entry + k * r, blue, 2, show_on_hover = zone)
    new_label(bar + 20, entry + k * r, "Target " + k, blue, "right", show_on_hover = zone)
  end
end

if open_trade then
  best := max(best, (high - entry) / r)
  let stopped = low <= entry - r
  let done = best >= 3
  stretch(zone, bar + 1)
  retip(zone, "Long, " + bar_date(x1_of(zone)) + "\\nEntry " + to_text(entry, 2) + ", stop " + to_text(entry - r, 2) + "\\nBest so far: " + to_text(best, 2) + "R\\n" + (stopped ? "🔴 Stopped" : done ? "🟢 All targets reached" : "🟡 Still open"))
  if stopped or done then open_trade := no
end
`,
    },
    {
        id: "inside-each-candle",
        en: "Buying and selling inside each candle",
        ar: "الشراء والبيع داخل كل شمعة",
        source: `indicator "Buying and selling inside each candle"
input minutes = 5 "Smaller candles (minutes)"

let o = ltf("open", minutes)
let c = ltf("close", minutes)
let v = ltf("volume", minutes)

let delta = none
if len(c) > 0 then
  delta := 0
  repeat k from 0 to len(c) - 1
    if get(c, k) > get(o, k) then delta := delta + get(v, k)
    if get(c, k) < get(o, k) then delta := delta - get(v, k)
  end
end
draw delta name "Delta" as columns color delta >= 0 ? blue : rose
`,
    },
    {
        id: "timeframes-dashboard",
        en: "Seven timeframes on one dashboard",
        ar: "سبعة أطر زمنية في لوحة واحدة",
        source: `indicator "Seven timeframes dashboard" overlay
input length = 50 "Average length" 5..300

fn trend()
  let m = ema(close, length)
  if m == none then return 0
  return close > m ? 1 : -1
end
fn strength() = rsi(close, 14)

fn show(r, title, t, s, opens)
  let o = len(opens) > 0 ? get(opens, 0) : none
  let move = 100 * (close - o) / o
  cell(r, 0, title, gray)
  cell(r, 1, t == 1 ? "Up" : t == -1 ? "Down" : "-", t == 1 ? blue : t == -1 ? rose : gray, none, "center")
  cell(r, 2, to_text(s, 0), white, none, "right")
  cell(r, 3, to_text(move, 2) + "%", either(move, 0) >= 0 ? blue : rose, none, "right")
  return r
end

if last then
  cell(0, 0, "Timeframe", gray)
  cell(0, 1, "Trend", gray, none, "center")
  cell(0, 2, "RSI", gray, none, "right")
  cell(0, 3, "Candle", gray, none, "right")
  show(1, "10m", htf_run(10, trend), htf_run(10, strength), htf_bars("open", 10, 1))
  show(2, "30m", htf_run(30, trend), htf_run(30, strength), htf_bars("open", 30, 1))
  show(3, "1h", htf_run(60, trend), htf_run(60, strength), htf_bars("open", 60, 1))
  show(4, "2h", htf_run(120, trend), htf_run(120, strength), htf_bars("open", 120, 1))
  show(5, "3h", htf_run(180, trend), htf_run(180, strength), htf_bars("open", 180, 1))
  show(6, "4h", htf_run(240, trend), htf_run(240, strength), htf_bars("open", 240, 1))
  show(7, "1D", htf_run(1440, trend), htf_run(1440, strength), htf_bars("open", 1440, 1))
end
`,
    },
    {
        id: "text-follows-zoom",
        en: "Text that follows the zoom",
        ar: "نص يتبع تكبير الشارت",
        source: `indicator "Text that follows the zoom" overlay
input side = 5 "Candles on each side" 2..20

let top = prev(high, side)
let low_point = prev(low, side)
let size_of = atr(14)

if top == highest(high, 2 * side + 1) then
  new_label(bar - side, top, "High", blue, "above", size = "auto", max_size = "large")
  new_box(bar - side, top, bar + side, top - size_of / 2, blue, fade(blue, 0.12), "Supply", text_align = "center", text_valign = "middle", text_size = "auto")
end
if low_point == lowest(low, 2 * side + 1) then new_label(bar - side, low_point, "Low", rose, "below", size = "auto", max_size = "large")
`,
    },
    {
        id: "expert-two-strategies",
        en: "Two strategies in one expert, each with its own trade",
        ar: "استراتيجيتان في خبير واحد، لكل منهما صفقتها",
        source: `expert "Two strategies"

# Two strategies in one account. Each has its own tag, so each keeps its own trade, stop and target.
option max_positions = 2
option size = 50
option fee = 0.02

input swing = 5 "Swing bars" 2..20
input breakRR = 1 "Break of structure: target (x risk)" 0.5..5
input gapRR = 2 "Fair value gap: target (x risk)" 0.5..5
input maxRisk = 3 "Largest risk (x ATR)" 1..10

let vol = atr(14)

# 1) Break of structure: the first close beyond the last confirmed swing
keep hiPrice = none
keep loPrice = none
keep hiOpen = no
keep loOpen = no
if prev(high, swing) == highest(high, swing * 2 + 1) then
  hiPrice := prev(high, swing)
  hiOpen := yes
end
if prev(low, swing) == lowest(low, swing * 2 + 1) then
  loPrice := prev(low, swing)
  loOpen := yes
end
let breakUp = hiOpen and close > hiPrice
let breakDown = loOpen and close < loPrice
if breakUp then hiOpen := no
if breakDown then loOpen := no

if breakUp and position("break") == 0 and close - loPrice < vol * maxRisk then
  buy tag "break"
  stop loPrice tag "break"
  target close + (close - loPrice) * breakRR tag "break"
end
if breakDown and position("break") == 0 and hiPrice - close < vol * maxRisk then
  sell tag "break"
  stop hiPrice tag "break"
  target close - (hiPrice - close) * breakRR tag "break"
end

# 2) Fair value gap: three candles that leave a gap, entered as soon as it forms
let gapUp = low > prev(high, 2) and low - prev(high, 2) > vol * 0.3
let gapDown = high < prev(low, 2) and prev(low, 2) - high > vol * 0.3
let gapStop = gapUp ? prev(low, 2) : prev(high, 2)

if gapUp and position("gap") == 0 then
  buy tag "gap"
  stop gapStop tag "gap"
  target close + (close - gapStop) * gapRR tag "gap"
end
if gapDown and position("gap") == 0 then
  sell tag "gap"
  stop gapStop tag "gap"
  target close - (gapStop - close) * gapRR tag "gap"
end

draw hiPrice name "Swing high" color gray as steps
draw loPrice name "Swing low" color gray as steps
if breakUp then mark below "Break" color blue
if breakDown then mark above "Break" color rose
if gapUp then mark below "Gap" color sky
if gapDown then mark above "Gap" color gold
`,
    },
    {
        id: "expert-pending-breakout",
        en: "Expert: pending orders on both sides of a range",
        ar: "خبير: أوامر معلّقة على جهتي النطاق",
        source: `expert "Range breakout with pending orders"

# When the price goes quiet, a buy waits above the range and a sell below it.
# The one that fills cancels the other; both end by themselves after a while.
option capital = 10000
option fee = 0.05

input length = 20 "Range length" 5..200
input quiet = 4 "Quiet range: at most (x ATR)" 1..20
input wait = 10 "Cancel after (bars)" 1..200
input reward = 1.5 "Target (x range height)" 0.5..10

let top = highest(high, length)
let bottom = lowest(low, length)
let height = top - bottom
let idle = waiting_buy() == waiting_buy() or waiting_sell() == waiting_sell()

draw waiting_buy() name "Waiting buy" color blue as steps
draw waiting_sell() name "Waiting sell" color rose as steps

if position == 0 and not idle and height < atr(14) * quiet then
  buy stop top expires wait
  stop bottom
  target top + height * reward
  sell stop bottom expires wait
  stop top
  target bottom - height * reward
end
`,
    },
    {
        id: "expert-breakout",
        en: "Expert: channel breakout with ATR stop",
        ar: "خبير: اختراق القناة مع وقف بالـ ATR",
        source: `expert "Channel breakout"

option capital = 10000
option fee = 0.1

input length = 20 "Channel length" 5..200
input risk = 2 "ATR stop multiple"

let top = prev(highest(high, length))
let bottom = prev(lowest(low, length))
let range = atr(14)

draw top name "Top" color fade(blue, 0.7) as steps
draw bottom name "Bottom" color fade(rose, 0.7) as steps

if close > top and position <= 0 then
  buy
  stop close - range * risk
end
if close < bottom and position >= 0 then
  sell
  stop close + range * risk
end
`,
    },
    {
        id: "expert-macd-cross",
        en: "Expert: MACD signal-line cross",
        ar: "خبير: تقاطع MACD مع خط الإشارة",
        source: `expert "MACD cross"

option capital = 10000
option fee = 0.1

input fast = 12 "Fast" 2..100
input slow = 26 "Slow" 3..200
input signal = 9 "Signal" 2..50

let (line, sig, hist) = macd(close, fast, slow, signal)

if crossup(line, sig) then
  buy
  mark below "▲" color blue
end
if crossdown(line, sig) then
  sell
  mark above "▼" color rose
end
`,
    },
    {
        id: "expert-bollinger-reversion",
        en: "Expert: Bollinger Bands reversion",
        ar: "خبير: الارتداد من نطاقات بولينجر",
        source: `expert "Bollinger reversion"

option capital = 10000
option fee = 0.1

input length = 20 "Length" 5..200
input dev = 2 "Std dev" 0.5..5

let (upper, middle, lower) = bands(close, length, dev)
draw upper name "Upper" color fade(blue, 0.6)
draw lower name "Lower" color fade(blue, 0.6)

if crossup(close, lower) then buy
if crossdown(close, upper) then sell
`,
    },
    {
        id: "expert-stoch-cross",
        en: "Expert: Stochastic cross in the zones",
        ar: "خبير: تقاطع الاستوكاستيك في مناطق التشبع",
        source: `expert "Stochastic cross"

option capital = 10000
option fee = 0.1

input length = 14 "Length" 2..100
input low_zone = 20 "Oversold" 5..50
input high_zone = 80 "Overbought" 50..95

let (k, d) = stoch(length, 3, 3)

if crossup(k, d) and k < low_zone then
  buy
  mark below "▲" color blue
end
if crossdown(k, d) and k > high_zone then
  sell
  mark above "▼" color rose
end
`,
    },
    {
        id: "expert-keltner-breakout",
        en: "Expert: Keltner channel breakout",
        ar: "خبير: اختراق قناة كيلتنر",
        source: `expert "Keltner breakout"

option capital = 10000
option fee = 0.1

input length = 20 "Length" 5..200
input mult = 1.5 "ATR multiple" 0.5..5

let mid = ema(close, length)
let top = mid + atr(10) * mult
let bottom = mid - atr(10) * mult
draw top name "Top" color fade(blue, 0.6)
draw bottom name "Bottom" color fade(blue, 0.6)

if crossup(close, top) then buy
if crossdown(close, bottom) then sell
`,
    },
    {
        id: "expert-momentum",
        en: "Expert: momentum turns",
        ar: "خبير: تحول الزخم",
        source: `expert "Momentum"

option capital = 10000
option fee = 0.1

input length = 12 "Length" 2..200

let m = momentum(close, length)

if crossup(m, 0) then
  buy
  mark below "▲" color blue
end
if crossdown(m, 0) then
  sell
  mark above "▼" color rose
end
`,
    },
    {
        id: "expert-inside-bar",
        en: "Expert: inside bar breakout",
        ar: "خبير: اختراق الشمعة الداخلية",
        source: `expert "Inside bar"

option capital = 10000
option fee = 0.1

let inside = high < prev(high) and low > prev(low)

if prev(inside) and close > prev(high) then
  buy
  mark below "▲" color blue
end
if prev(inside) and close < prev(low) then
  sell
  mark above "▼" color rose
end
`,
    },
    {
        id: "expert-outside-bar",
        en: "Expert: outside bar",
        ar: "خبير: الشمعة الخارجية",
        source: `expert "Outside bar"

option capital = 10000
option fee = 0.1

let outside = high > prev(high) and low < prev(low)

if outside and close > open then
  buy
  mark below "▲" color blue
end
if outside and close < open then
  sell
  mark above "▼" color rose
end
`,
    },
    {
        id: "expert-consecutive",
        en: "Expert: consecutive up and down closes",
        ar: "خبير: الإغلاقات المتتالية صعودًا وهبوطًا",
        source: `expert "Consecutive closes"

option capital = 10000
option fee = 0.1

input count = 3 "Closes in a row" 1..10

let ups = bars_since(close <= prev(close))
let downs = bars_since(close >= prev(close))

if ups >= count then
  buy
  mark below "▲" color blue
end
if downs >= count then
  sell
  mark above "▼" color rose
end
`,
    },
    {
        id: "expert-price-channel",
        en: "Expert: price channel",
        ar: "خبير: القناة السعرية",
        source: `expert "Price channel"

option capital = 10000
option fee = 0.1

input length = 20 "Length" 5..200

let top = prev(highest(high, length))
let bottom = prev(lowest(low, length))
draw top name "Top" color fade(blue, 0.7) as steps
draw bottom name "Bottom" color fade(rose, 0.7) as steps

if close > top then buy
if close < bottom then sell
`,
    },
    {
        id: "expert-ma-price",
        en: "Expert: price crosses its average",
        ar: "خبير: تقاطع السعر مع متوسطه",
        source: `expert "Price and average"

option capital = 10000
option fee = 0.1

input length = 50 "Average length" 2..400

let a = avg(close, length)
draw a name "Average" color blue

if crossup(close, a) then buy
if crossdown(close, a) then sell
`,
    },
    {
        id: "expert-rsi-midline",
        en: "Expert: RSI crosses 50",
        ar: "خبير: تقاطع مؤشر القوة النسبية مع 50",
        source: `expert "RSI midline"

option capital = 10000
option fee = 0.1

input length = 14 "Length" 2..100

let r = rsi(close, length)

if crossup(r, 50) then
  buy
  mark below "▲" color blue
end
if crossdown(r, 50) then
  sell
  mark above "▼" color rose
end
`,
    },
    {
        id: "expert-pivot-reversal",
        en: "Expert: pivot reversal",
        ar: "خبير: الارتداد من القمم والقيعان",
        source: `expert "Pivot reversal"

option capital = 10000
option fee = 0.1

input side = 4 "Bars each side" 1..20

let swing_high = prev(highest(high, side * 2 + 1), side)
let swing_low = prev(lowest(low, side * 2 + 1), side)
let hi_level = prev(high, side) == swing_high ? prev(high, side) : prev(high, side + 1)
let lo_level = prev(low, side) == swing_low ? prev(low, side) : prev(low, side + 1)

if close > hi_level and position <= 0 then
  buy
  mark below "▲" color blue
end
if close < lo_level and position >= 0 then
  sell
  mark above "▼" color rose
end
`,
    },
    {
        id: "expert-adx-trend",
        en: "Expert: ADX trend filter",
        ar: "خبير: الاتجاه بفلتر ADX",
        source: `expert "ADX trend"

option capital = 10000
option fee = 0.1

input length = 14 "Length" 2..100
input strength = 25 "Min ADX" 10..60

let (plus, minus, strength_now) = adx(length)
draw ema(close, 50) name "Trend average" color fade(blue, 0.6)

if strength_now > strength and crossup(plus, minus) then
  buy
  mark below "▲" color blue
end
if strength_now > strength and crossdown(plus, minus) then
  sell
  mark above "▼" color rose
end
`,
    },
];
