# Via in 10 short lessons

Via (ڤيا) is the language of [Chartavia](https://chartavia.com) for your own **indicators** (they
analyse and draw) and **experts** (strategies that place orders and get a backtest report).
Each lesson is a complete script: open the editor at https://chartavia.com/chart/script, paste it,
and press **Run** (Ctrl+Enter).

## 1. Your first indicator

```via
indicator "My first average" overlay

let fast = ema(close, 20)
draw fast name "EMA 20" color blue width 2
```

- The first line says what the script is: `indicator`, its title, and `overlay` to draw on the price
  chart (without `overlay` it gets its own pane under the chart).
- A script runs once for every bar, from the oldest to the newest. `close` is the close of the bar
  being processed, so `fast` is a whole line, one value per bar.
- `let` gives a name to a value. `draw` puts it on the chart.

## 2. Settings the user can change

```via
indicator "Two averages" overlay

input fastLen = 20 "Fast length" 1..200
input slowLen = 50 "Slow length" 1..400
input showSlow = yes "Show the slow average"

let fast = ema(close, fastLen)
let slow = ema(close, slowLen)

draw fast name "Fast" color blue width 2
draw showSlow ? slow : none name "Slow" color white
```

`input` makes a setting in the indicator's settings dialog: a number with an optional range, `yes`/`no`,
a colour such as `#7480ff`, a list (`options "A|B|C"`) or a date (`time`). `cond ? a : b` picks a value;
`none` means "nothing on this bar".

## 3. Conditions, marks and alerts

```via
indicator "Cross signals" overlay

let fast = ema(close, 20)
let slow = ema(close, 50)
let upCross = crossup(fast, slow)
let downCross = crossdown(fast, slow)

draw fast name "Fast" color blue
draw slow name "Slow" color white

if upCross then
  mark below "▲" color blue
  alert "Fast crossed above slow at {close}"
end
if downCross then
  mark above "▼" color gray
  alert "Fast crossed below slow at {close}"
end
```

- `if ... then` ... `end`. One-line form: `if upCross then mark below "▲"`.
- `crossup(a, b)` is `yes` only on the bar where `a` crosses above `b`, so the signal fires once.
- `alert` sends a notification when it happens on the newest closed bar (if the user turned alerts
  on). `{close}` or `{anyName}` puts a value in the message.
- Tip: compute `crossup`, `ema` and other window functions in top-level `let` lines, and use the
  names inside the `if`.

## 4. An indicator in its own pane

```via
indicator "RSI with zones"

input length = 14 "Length" 2..100

let r = rsi(close, length)

draw r name "RSI" color r > 70 ? rose : r < 30 ? mint : blue width 2
level 70 name "Overbought" color gray dashed
level 30 name "Oversold" color gray dashed
```

No `overlay`, so it gets its own pane. `level` draws a horizontal line. The colour of a `draw` can change
bar by bar.

## 5. Remembering values across bars: `keep`

```via
indicator "Up bars in a row"

keep streak = 0

if close > open then
  streak := streak + 1
else
  streak := 0
end

draw streak name "Up bars in a row" as columns color blue
```

A `let` is recomputed on every bar and cannot be changed. A `keep` starts with its value on the first bar
and keeps whatever you set with `:=`. To read an older value of anything, use `prev(x, k)`: `prev(close)`
is the previous close, `prev(close, 5)` the close five bars ago. Missing values (the first bars of a
window) are `none`; `either(x, 0)` replaces them.

## 6. Lines, boxes and labels

```via
indicator "Breakout boxes" overlay

input length = 20 "Range length" 5..200

let top = prev(highest(high, length))
let bottom = prev(lowest(low, length))
let breakUp = crossup(close, top)

keep lastBox = none

if breakUp then
  erase(lastBox)
  lastBox := new_box(bar - length, top, bar, bottom, blue, fade(blue, 0.12), "Range")
  new_label(bar, high, "Break", none, "above", blue)
end
```

- Points are a bar number and a price. `bar` is the current bar, `bar - 20` is twenty bars back.
- `new_box`, `new_line` and `new_label` return an id. Keep it in a `keep` to `move`, `stretch`,
  `retext`, `recolor` or `erase` the object later.
- `prev(highest(high, length))` is the high of the bars *before* this one, so the current bar can break it.

### Details that show on hover

```via
indicator "Range with details" overlay

let top = prev(highest(high, 20))
let bottom = prev(lowest(low, 20))

if crossup(close, top) then
  let zone = new_box(bar - 20, top, bar, bottom, blue, fade(blue, 0.12), tooltip = "Range broken up\nHeight " + to_text(top - bottom, 2))
  new_line(bar, top + (top - bottom), bar + 20, top + (top - bottom), blue, 2, show_on_hover = zone)
end
```

- `tooltip` is a text that shows while the pointer is on the box or label (a tap on a phone). `\n` starts a new line.
- `show_on_hover = zone` keeps the target line out of sight until the pointer is on the box.
- `retip(zone, "...")` changes the text later, on every candle if you like.

## 7. A small dashboard

```via
indicator "Mini dashboard" overlay

let r = rsi(close, 14)
let up = ema(close, 20) > ema(close, 50)

if last then
  cell(0, 0, "Trend", gray)
  cell(0, 1, up ? "Up" : "Down", white, up ? fade(blue, 0.5) : fade(rose, 0.4))
  cell(1, 0, "RSI", gray)
  cell(1, 1, to_text(r, 1), white)
end
```

`cell(row, column, text, colour, background)` writes a small table in a corner of the chart; `panel("top_left")`
moves it. `last` is `yes` only on the newest bar. `to_text(x, 1)` turns a number into text, and `+` joins text.

More panels (Via 0.3): `let trades = new_panel("bottom_right")` makes a second panel with its own columns; write to it with
`cell_in(trades, row, column, text, colour, background, align, size, bold)`. `merge_cells(trades, 0, 0, 0, 7)` makes a
title across eight columns, `cell_style` changes a cell's alignment, size or boldness, and `panel_frame` sets the frame
and the lines between cells. The first panel is number `0`.

## 8. Time and higher timeframes

```via
indicator "Yesterday's range" overlay

let yHigh = htf("high", 1440, 1)
let yLow = htf("low", 1440, 1)
let london = in_session(800, 1700, 0)

draw yHigh name "Yesterday high" color gold as steps
draw yLow name "Yesterday low" color gold as steps

if london and not prev(london) then mark below "London" color sky
```

- `htf("high", 1440, 1)` is the high of the last finished day (1440 minutes), built from the chart's own
  bars without looking into the future. With `0` (or nothing) it is the day still forming.
- `in_session(800, 1700, 0)` is `yes` from 08:00 to 17:00 at UTC+0. `hour(2)`, `weekday(2)` read the bar's
  time at UTC+2 (weekday 1 = Monday).

### Another timeframe from its own history

```via
indicator "Daily trend on any chart" overlay

fn trend()
  let m = ema(close, 50)
  if m == none then return 0
  return close > m ? 1 : -1
end

let t = htf_run(1440, trend)
let hours = htf_bars("high", 240, 6, true)

paint t == 1 ? fade(blue, 0.15) : fade(rose, 0.1)
draw len(hours) > 0 ? list_max(hours) : none name "High of the last six 4-hour candles" as steps
```

- `htf_run(1440, trend)` runs your function on the real daily candles, about 1,000 of them, even on a 5-minute chart that
  shows only a few days. It gives the value on the last finished candle.
- `htf_bars("high", 240, 6, true)` is a list of the highs of the last six finished 4-hour candles, oldest first. Without
  `true` the last item is the candle still forming.
- Minutes: 5, 10, 15, 30, 60, 120, 180, 240, 360, 720 or 1440, up to 7 timeframes in one script.

### The smaller candles inside each candle

```via
indicator "Close inside the candle"

let c = ltf("close", 1)
let ups = 0
if len(c) > 1 then
  repeat k from 1 to len(c) - 1
    if get(c, k) > get(c, k - 1) then ups := ups + 1
  end
end
draw len(c) > 1 ? 100 * ups / (len(c) - 1) : none name "Rising minutes %"
```

- On a 15-minute chart `ltf("close", 1)` is the list of the closes of the 1-minute candles inside each candle, oldest first.
  It also reads `"time"`, `"open"`, `"high"`, `"low"` and `"volume"`, and 1, 3, 5, 15, 30 or 60 minutes.
- The list is empty on old candles that the smaller timeframe does not reach, so check `len(c)` before `get`.

### Another symbol on the same chart

```via
indicator "Nasdaq vs S&P 500" overlay

input pair = symbol "US500" "Compare with"
let oHigh = other(pair, "high")

if high > highest(prev(high), 20) and not (oHigh > highest(prev(oHigh), 20)) then mark above "SMT" color rose
```

- `other(pair, "high")` is the high of another symbol's candle at the same time, on the chart's timeframe. The symbol is
  written in quotes (`other("US30", "close")`) or comes from a symbol input that the user can change in the settings.
- Up to 4 other symbols per script. A full SMT divergence indicator is in the cookbook (`smt-divergence.via`).

## 9. Your first expert

```via
expert "Average cross"

option capital = 10000
option fee = 0.1

input fastLen = 20 "Fast" 2..200
input slowLen = 50 "Slow" 5..400
input stopPct = 2 "Stop (%)" 0.1..20

let fast = ema(close, fastLen)
let slow = ema(close, slowLen)
let upCross = crossup(fast, slow)
let downCross = crossdown(fast, slow)

draw fast color blue
draw slow color white

if upCross then
  buy
  stop close * (1 - stopPct / 100)
  target close * (1 + stopPct * 2 / 100)
end
if downCross and position == 1 then exit
```

- `expert` instead of `indicator`. Only experts can trade.
- `buy` goes long, `sell` goes short (closing the opposite side first), `exit` closes. `stop` and
  `target` protect the trade. Orders fill at the next bar's open.
- `option` sets the starting capital, the fee in percent per fill, the trade size in percent of equity,
  and whether short trades are allowed (`option shorts = no`).
- `position` is 1 when long, -1 when short, 0 when flat. `entry_price`, `bars_in_trade`, `equity` and
  `profit` are there too.
- The editor shows the backtest: net profit, trades, win rate, profit factor, drawdown and every trade.
  A backtest is past data, not a promise.

### Pending orders (Via 0.13)

```via
expert "Pullback entry"

let a = ema(close, 9)
let b = ema(close, 21)
let vol = atr(14)
draw a color blue
draw b color white
draw waiting_buy() name "Waiting buy" color gold as steps

if crossup(a, b) then
  buy limit close - vol expires 10
  stop close - vol * 3
  target close + vol * 2
end
if crossdown(a, b) then
  cancel
  exit
end
```

- `buy limit p` buys when the price falls to `p`; `buy stop p` buys when it rises to `p`. `sell limit` and `sell stop` are the
  other way round. The order waits from the next bar and fills at its price.
- `expires 10` ends it after 10 bars. `cancel` takes it back. Without them it stays until it fills or a new one replaces it.
- The `stop` and `target` after the order belong to the trade it will open.
- A buy and a sell can wait together, for a range that may break either way; when one fills, the other is cancelled.
- `waiting_buy()` and `waiting_sell()` give the waiting price, so you can draw it.

### Several trades at once (Via 0.12)

```via
expert "Two strategies"

option max_positions = 2    # up to 10 trades open together; 1 when the line is not there
option size = 50            # each trade takes half of the account

let a = ema(close, 9)
let b = ema(close, 21)
let vol = atr(14)
draw a color blue
draw b color white

if crossup(a, b) then
  buy tag "trend"
  stop close - vol * 2 tag "trend"
  target close + vol * 2 tag "trend"
end
if crossdown(rsi(close, 14), 70) then
  sell tag "fade"
  stop close + vol tag "fade"
  target close - vol * 2 tag "fade"
end
if bars_in_trade("fade") >= 30 then exit tag "fade"
```

- `option max_positions` lets the expert hold up to 10 trades together. Every order then says which trade it is about with `tag`.
- Each tag has its own entry, stop, target and exit. Trades with different tags never close each other, so a buy and a sell can
  be open together, and two strategies work side by side in one file.
- To add to a winning trade, give each step a new tag: `buy tag "step" + steps`.
- `position("trend")`, `entry_price("trend")`, `bars_in_trade("trend")` and `profit("trend")` read one trade, and `open_trades()`
  counts them. `exit` alone closes them all.
- The report adds everything up for the whole account and shows the result of each tag.

## 10. Your first screener

A screener looks through a whole market and lists the symbols you want:

```via
screener "Strong volume"
info market "egx"
info timeframe "1d"

input times = 2 "Volume against its average" 1..20

let busy = volume / avg(volume, 20)
match busy > times and close > open

column busy name "Volume x" sort desc
column pct(close, 5) name "5 candles" as percent
```

- `match` is the condition. A symbol is listed when it is `yes` on the newest candle. There is exactly one.
- Each `column` adds a column to the results: a value, its name, how it is written (`as percent`, `as price`,
  `as volume`) and, on one of them, the order (`sort asc` or `sort desc`).
- On US stocks a screener can also read the company (Via 0.14): `company("float")`, `company("sector")`,
  `filings("offering", 30)`, and `column company("country") name "Country" as flag`. What is not known is `none`, never zero.
- `info market` and `info timeframe` say where it starts. You can choose any market before running it.
- Press Run in the editor to scan the market, then press a symbol to see it on the chart, where `▲` marks when the
  condition began. A saved screener opens beside the chart, and you can publish it in the Store under your name.

## 11. Arabic keywords

Every keyword also has an Arabic spelling, and names may be Arabic:

```via
مؤشر "متوسطين" على_السعر

مدخل سريع = 20 "السريع"
اجعل خط = متوسط_أسي(إغلاق, سريع)
ارسم خط باسم "المتوسط" بلون أزرق بسمك 2

إذا تقاطع_صاعد(إغلاق, خط) إذن
  علامة تحت "▲" بلون أزرق
نهاية
```

## Next steps

- [Full language reference](../reference/language.md) and [every function](../reference/functions.md).
- [Cookbook](../cookbook.md): ready scripts for SMC-style zones, sessions, dashboards, experts and more.
- [Common mistakes](../common-mistakes.md).
- [Use Via with ChatGPT, Gemini or Claude](use-with-ai.md): describe what you want, get a working script.
