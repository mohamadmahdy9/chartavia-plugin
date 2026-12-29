# Moving from Pine Script to Via

Many traders already know Pine Script. This page maps the common Pine ideas to Via so you (or your AI
assistant) can rewrite an idea in Via. Via is a different, smaller language: rewrite the logic, do not
copy lines. Only port code you wrote yourself or code whose licence allows it.

## Script header and settings

| Pine | Via |
|---|---|
| `//@version=5` | not needed |
| `indicator("My study", overlay=true)` | `indicator "My study" overlay` |
| `strategy("My strategy", initial_capital=10000, commission_value=0.1, default_qty_type=strategy.percent_of_equity, default_qty_value=100)` | `expert "My strategy"` then `option capital = 10000`, `option fee = 0.1`, `option size = 100` |
| `input.int(14, "Length", minval=1, maxval=100)` | `input length = 14 "Length" 1..100` |
| `input.float(2.0, "Mult")` | `input mult = 2 "Mult"` |
| `input.bool(true, "Show")` | `input show = yes "Show"` |
| `input.color(color.blue, "Colour")` | `input lineColor = #7480ff "Colour"` |
| `input.string("EMA", "Type", options=["SMA","EMA"])` | `input kind = "EMA" "Type" options "SMA\|EMA"` then `if kind == "EMA" then ...` (Via 0.5: compare with the choice's text; the value itself is its position 0, 1..., so `kind == 1` works too) |
| `input.time(timestamp("2024-01-01"), "Start")` | `input start = time "2024-01-01" "Start"` (0 when empty) |
| `input.time(..., "T1", confirm=true)` + `input.price(..., "P1", confirm=true)` (picked on the chart) | `input t1 = point "T1"`: picked with the mouse and draggable; gives `t1` (time), `t1_price` and `t1_bar` (bar number) |
| `input.source(close, "Source")` | `input src = 3 "Source" options "Open\|High\|Low\|Close"` then pick with `?:` |
| `group="Section"` | `group "Section"` |

## Values and variables

| Pine | Via |
|---|---|
| `x = ta.sma(close, 20)` | `let x = avg(close, 20)` |
| `var float count = 0` | `keep count = 0` |
| `count := count + 1` | `count := count + 1` (on `keep` and, since Via 0.5, on `let`; a `let` starts again on every bar) |
| `close[1]`, `x[3]` | `prev(close)`, `prev(x, 3)` |
| `na`, `nz(x, 0)` | `none`, `either(x, 0)` |
| `na(x)` | `not (x == x)` |
| `true`, `false` | `yes`, `no` (or `true`, `false`) |
| `and`, `or`, `not` | same |
| `math.pow(a, b)` | `a ^ b` or `pow(a, b)` |
| `cond ? a : b` | same |
| `f(x) => x * 2` | `fn f(x) = x * 2` (one expression, defined before use) |
| a function of several lines: `f(x) =>` + indented lines, last line is the result | `fn f(x)` on its own line, the lines, `return result`, then `end` (Via 0.5). It may use `let`, `:=`, `if`, loops, lists and chart objects |
| `if c` ... (indent) / `else if` / `else` | `if c then` ... `elif c2 then` ... `else` ... `end` |
| `for i = 0 to 9` | `repeat i from 0 to 9` ... `end` |
| `switch` | nested `?:` or `if / elif` |
| `while x >= 1` ... | `while x >= 1` ... `end` (Via 0.5; at most 5,000 turns on one bar) |
| `break` / `continue` | `break` / `continue` (Via 0.5, inside `repeat` or `while`) |
| `for i = 0 to n by 2` | `repeat k from 0 to n / 2` and use `k * 2` |
| `for x in arr` | `repeat k from 0 to len(arr) - 1` then `let x = get(arr, k)` |
| `float`, `int`, `bool`, `string` types | no type names; values just have a kind |

## Built-in data

| Pine | Via |
|---|---|
| `open high low close volume` | same |
| `time` | `time` (bar open time, ms since 1970 UTC) |
| `bar_index` | `bar` (0 = oldest loaded bar) |
| `hl2`, `hlc3` | `median`, `typical` |
| `barstate.islast` | `last` |
| `timeframe.multiplier` / `timeframe.in_seconds()` | `bar_minutes()` |
| `syminfo.ticker` / `str.contains(syminfo.ticker, "XAU")` | `symbol()` / `symbol_has("XAU")` |
| `hour`, `minute`, `dayofmonth`, `month`, `year` | `hour(tz)`, `minute(tz)`, `monthday(tz)`, `month(tz)`, `year(tz)`; `tz` = hours from UTC |
| `dayofweek` (Sunday = 1) | `weekday(tz)` (**Monday = 1** ... Sunday = 7) |
| `time(timeframe.period, "0700-0800")` | `in_session(700, 800, tz)` |
| `request.security(syminfo.tickerid, "D", high[1], lookahead=barmerge.lookahead_on)` | `htf("high", 1440, 1)` (same symbol, open/high/low/close only) |
| `request.security(syminfo.tickerid, "D", ta.ema(close, 200)[1], lookahead=barmerge.lookahead_on)` | `fn avg() = ema(close, 200)` then `htf_run(1440, avg)` (the daily's own history, last finished candle) |
| `request.security(syminfo.tickerid, "240", close)` | `htf_bars("close", 240)` (a list of its own candles, oldest first, the forming one last; up to 7 timeframes) |
| `size.auto` (box text) | `text_size = "auto"` in `new_box`; labels have `size = "auto"` too, which follows the candle width |
| `request.security_lower_tf(syminfo.tickerid, "1", close)` | `ltf("close", 1)` (a list, oldest first; minutes 1, 3, 5, 15, 30 or 60; empty where there are no smaller candles) |
| `request.security("CME_MINI:ES1!", timeframe.period, high)` | `other("US500", "high")` (another symbol on the chart's timeframe; Chartavia's tickers or common names such as `ES`, `NQ`, `YM`) |
| `input.symbol("OANDA:GBPUSD", "Compare with")` | `input pair = symbol "GBPUSD" "Compare with"` then `other(pair, "close")` |

## Technical functions

| Pine | Via | Note |
|---|---|---|
| `ta.sma` `ta.ema` `ta.wma` `ta.rma` `ta.hma` | `avg` `ema` `wma` `smooth` `hull` | |
| `ta.vwap` | `vwap()` | resets each UTC day |
| `ta.highest` `ta.lowest` `ta.stdev` `ta.median` `math.sum` | `highest` `lowest` `stdev` `median_of` `sum` | |
| `ta.highestbars(x, n)` | `-since_high(x, n)` | Via counts bars back as a positive number |
| `ta.change(x, n)` / `ta.roc(x, n)` / `ta.mom(x, n)` | `change(x, n)` / `pct(x, n)` / `momentum(x, n)` | |
| `ta.crossover` / `ta.crossunder` | `crossup` / `crossdown` | |
| `ta.rising` / `ta.falling` | `rising` / `falling` | |
| `ta.barssince(c)` | `bars_since(c)` | |
| `ta.rsi(x, n)` `ta.atr(n)` `ta.tr` | `rsi(x, n)` `atr(n)` `true_range()` | |
| `[m, s, h] = ta.macd(x, 12, 26, 9)` | `let (m, s, h) = macd(x, 12, 26, 9)` | |
| `[mid, up, lo] = ta.bb(x, 20, 2)` | `let (up, mid, lo) = bands(x, 20, 2)` | **order differs: upper first** |
| `[plus, minus, a] = ta.dmi(14, 14)` | `let (a, plus, minus) = adx(14)` | **order differs: adx first** |
| `ta.stoch` + smoothing | `let (k, d) = stoch(14, 3, 3)` | Via returns the smoothed %K and %D |
| `ta.cci` `ta.mfi` `ta.obv` `ta.wpr` | `cci(n)` `mfi(n)` `obv()` `willr(n)` | `cci` uses the typical price |
| `math.abs/min/max/round/floor/ceil/sqrt/log/exp/sign` | `abs min max round floor ceil sqrt log exp sign` | `round(x, digits)` |
| `str.tostring(x, "#.##")` | `to_text(x, 2)` | join text with `+` |

## Drawing

| Pine | Via |
|---|---|
| `plot(x, "Name", color.blue, 2)` | `draw x name "Name" color blue width 2` (top level only) |
| `plot(..., style=plot.style_columns / histogram)` | `as columns` |
| `style_circles` / `style_area` / `style_stepline` | `as dots` / `as area` / `as steps` |
| `plot(cond ? x : na)` | `draw cond ? x : none` |
| `hline(70, "OB")` | `level 70 name "OB" dashed` |
| `plotshape(cond, location=location.belowbar, text="B")` | `if cond then mark below "B" color blue` |
| `barcolor(c)` | `paint c` |
| `color.new(c, 80)` (80 = transparency) | `fade(c, 0.2)` (0.2 = opacity) |
| `line.new(x1, y1, x2, y2)` with `bar_index` | `new_line(bar1, price1, bar2, price2, color, width, style, extend)` |
| `label.new(..., tooltip = "text")`, `label.set_tooltip(id, "text")` | `new_label(..., tooltip = "text")`, `retip(id, "text")`; boxes take `tooltip` too |
| (nothing like it) | `new_line(..., show_on_hover = zone)`: drawn only while the pointer is on that box |
| `box.new(left, top, right, bottom)` | `new_box(bar1, top, bar2, bottom, color, fill, text)` |
| `label.new(bar_index, high, "T")` | `new_label(bar, high, "T", color, "above", textColor)` |
| `label.new(..., style=label.style_none, size=size.small)` (text only) | `new_label(bar, high, "T", none, "right", textColor, "small")` (`none` colour = no box; sizes `"tiny"`..`"huge"`) |
| `label.style_label_left` / `_right` / `_up` / `_down` | where `"right"` / `"left"` / `"below"` / `"above"` (the side of the point the text sits on) |
| `color.new(c, 70)` on a line or label | `fade(c, 0.3)` or a colour with alpha such as `#7480ff4d` |
| `line.set_width` / `line.set_style` / `line.set_extend` / `label.set_size` | `restyle(id, width, style, extend, text_size)` (Via 0.5; `none` keeps a part) |
| `line.set_xy2` / `box.set_right` | `move(id, ...)` / `stretch(id, bar)` |
| `label.set_text` / `*.set_color` / `*.delete` | `retext` / `recolor` / `erase` |
| `var line[] ls = array.new_line()` + `array.push(ls, line.new(...))` | `keep ls = list()` + `push(ls, new_line(...))` (ids are numbers in a list) |
| `for l in ls` + `line.delete(l)` + `array.clear(ls)` (rebuild on the last bar) | `erase(ls)` (Via 0.5: erases every object in the list and empties it) |
| delete everything the script drew: loop over `line.all` / `label.all` | `erase_all()` or `erase_all("label")` (Via 0.5) |
| `max_lines_count=500`, `max_labels_count=500` | not needed: 3,000 of each type, the oldest goes first |
| `line.get_price`-style reads | `x1_of y1_of x2_of y2_of` |
| `table.new(position.top_right, ...)` + `table.cell(t, column, row, text, text_size=size.large)` | `panel("top_right", "large")` + `cell(row, column, text, color, background)` (**row first**) |
| a second `table.new(position.bottom_right, ...)` | `let trades = new_panel("bottom_right")` + `cell_in(trades, row, column, text, color, background)` |
| `text_halign=text.align_center`, `text_size=size.tiny`, bold | `cell_in(t, row, column, text, color, background, "center", "tiny", yes)` or `cell_style(t, row, column, "center", "tiny", yes)` |
| `table.merge_cells(t, c1, r1, c2, r2)` | `merge_cells(t, r1, c1, r2, c2)` (**rows first**) |
| `frame_color`, `frame_width`, `border_color`, `border_width` | `panel_frame(t, frame_color, frame_width, border_color, border_width)` |
| `table.clear(t, ...)` | `panel_clear(t)` |
| `position.top_center` / `bottom_center` / `middle_*` | `"top_center"`, `"bottom_center"`, `"middle_left"`, `"middle_center"`, `"middle_right"` |
| `bgcolor`, `fill` | not available yet; use `paint` or a box |

## Lists (arrays)

| Pine | Via |
|---|---|
| `var a = array.new_float()` | `keep a = list()` |
| `array.push` / `array.unshift` | `push` / `push_front` |
| `array.pop` / `array.shift` | `pop` / `pop_front` |
| `array.get(a, i)` / `array.set` / `array.remove` | `get(a, i)` (`-1` = last) / `put` / `remove` |
| `array.size` / `array.clear` | `len` / `clear` |
| `array.max` / `array.min` / `array.sum` | `list_max` / `list_min` / `list_sum` |

## Alerts

| Pine | Via |
|---|---|
| `alertcondition(cond, "T", "msg")` / `alert("msg")` | `if cond then alert "msg {close}"` |
| `str.tostring(close)` inside the message | `{close}` or `{anyLetName}` placeholders |

## Strategies (experts)

| Pine | Via |
|---|---|
| `strategy.entry("L", strategy.long)` | `buy` (or `buy 50` for 50% of equity) |
| `strategy.entry("S", strategy.short)` | `sell` |
| `strategy.close_all()` / `strategy.close("L")` | `exit` / `exit tag "L"` (tags need `option max_positions`, below) |
| `strategy.exit("x", stop=s, limit=t)` | `stop s` and `target t` |
| `strategy.position_size > 0` / `< 0` / `== 0` | `position == 1` / `-1` / `0` |
| `strategy.position_avg_price` | `entry_price` |
| `strategy.equity` / `strategy.openprofit` | `equity` / `profit` |
| `pyramiding = 3`, `strategy.entry(id)`, `strategy.exit(..., from_entry = id)` | `option max_positions = 3` and a tag for each trade (Via 0.12): `buy tag "a"`, `stop s tag "a"`, `target t tag "a"`, `position("a")`. Unlike Pine, a buy and a sell with different tags stay open together |
| `strategy.opentrades` | `open_trades()` |
| `strategy.entry("L", strategy.long, limit = p)` | `buy limit p` (Via 0.13), with `expires 10` to end it after 10 bars |
| `strategy.entry("L", strategy.long, stop = p)` | `buy stop p` (Via 0.13) |
| `strategy.entry(..., stop = a, limit = b)` (stop-limit) | not available |
| `strategy.cancel("L")` / `strategy.cancel_all()` | `cancel buy`, `cancel sell` or `cancel tag "L"` / `cancel` |
| `strategy.oca.cancel` | built in: a waiting buy and a waiting sell of one trade cancel each other when one fills |
| partial exits | not available: a trade closes whole. For two targets open two trades with two tags |

## Not available in Via (yet)

Another symbol on a different timeframe than the chart (`other()` reads the chart's timeframe, `ltf()`, `htf_bars()` and `htf_run()` the chart's symbol), tick data, `bgcolor`/`fill`, plot offsets, polylines, matrices and maps,
user-defined types and methods, libraries/imports, recursion (a function calling itself), and changing a past bar's plot.
Write around them or keep the idea simpler.

## Example: a Pine indicator with `while`, functions, drawing arrays and text options (Via 0.5)

Pine (shortened):

```
shape = input.string("Square", "Shape", options=["Square", "Hexagon"])
var line[] ls = array.new_line()
f_space(v) =>
    x = v
    while x >= 1
        x := x / 4
    x
if barstate.islast
    for l in ls
        line.delete(l)
    array.clear(ls)
    a = 0.0
    while a <= 360
        ls.push(line.new(bar_index - 30, p(a), bar_index + 10, p(a), style=line.style_dotted))
        a += shape == "Square" ? 90 : 60
```

Via:

```
indicator "Angles" overlay
input shape = "Square" "Shape" options "Square|Hexagon"
keep ls = list()
fn space(v)
  let x = v
  while x >= 1
    x := x / 4
  end
  return x
end
if last then
  erase(ls)
  let a = 0
  while a <= 360
    let p = (sqrt(close) + a / 180) ^ 2
    push(ls, new_line(bar - 30, p, bar + 10, p, gray, 1, "dotted"))
    a := a + (shape == "Square" ? 90 : 60)
  end
end
```
