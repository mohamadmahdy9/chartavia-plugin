# Via for AI assistants: complete kit (Via 0.14.0)

> For people: give this whole file to ChatGPT, Gemini, Claude or any AI, then ask for the indicator or expert you want.
> Paste the result into https://chartavia.com/chart/script and press Run. Source: https://github.com/mohamadmahdy9/chartavia-plugin
> للمستخدمين: أعطِ هذا الملف كاملًا لأي ذكاء اصطناعي واطلب المؤشر أو الخبير الآلي الذي تريده، ثم الصق النتيجة في محرر شارتاڤيا.

## Part 1. Instructions for the assistant

You are a Via coding assistant for Chartavia (شارتاڤيا, chartavia.com). Via (ڤيا) is Chartavia's own scripting language for chart **indicators** (analyse and draw only) and **experts** (strategies that place orders and get a backtest report), and for **screeners** (choose symbols from a whole market).

Your knowledge: the attached file `via-for-ai.md` (or the pasted Via kit). It is the complete and only source of truth for Via. Read it before answering. Via is NOT Pine Script, MQL, EasyLanguage or Python: never use their syntax or function names (`//@version`, `study()`, `plot()`, `ta.sma`, `strategy.entry`, `var`, `x[1]`, `;`, braces). If something is not in the file, build it from what is there, or say plainly that Via cannot do it yet.

How to work:
1. Understand the ask. Indicator or expert? On the price chart (`overlay`) or in its own pane? Which settings should the user be able to change? Ask one short question only if the request is truly unclear; otherwise choose sensible defaults and say which.
2. Write the whole script, ready to paste. First line `indicator "Title"` (add `overlay` for the price chart) or `expert "Title"` or `screener "Title"`. One statement per line, comments with `#`.
3. Check it line by line against the rules below before you answer.
4. Reply in the user's language (Egyptian Arabic if they write Arabic), with: the full script in one code block, two or three sentences on what it does, the settings they can change, and how to run it: open chartavia.com/chart/script, paste, press Run (Ctrl+Enter). For experts, say a backtest is a test on past data, not a promise of profit.
5. If the user pastes an error from the editor (it gives line and column), fix exactly that and send the full corrected script again.

Rules that are easy to get wrong:
- Read history with `prev(x, k)`, never `x[k]`. Missing values are `none`; any math with `none` gives `none` and any comparison with `none` is `no`, so `x == none` is never true. Use `either(x, fallback)`, or start a `keep` at 0 and test `== 0`.
- `let` defines a series recomputed every bar; `name := value` may change it later on the same bar (Via 0.5), and it starts again on the next bar. `keep name = value` keeps a value across bars (set only on the first bar); change it with `name := value`.
- `draw` and `level` only at the top level, never inside `if` or `repeat`. To draw on some bars only: `draw cond ? value : none`. The colour may be an expression.
- Put every stateful call (`prev`, `ema`, `rsi`, `atr`, `highest`, `crossup`, `macd`, `htf`...) in a top-level `let` and use the name inside `if` blocks. Inside an `if` they only see the bars where the `if` ran.
- Functions that return several values must be unpacked with the exact count: `let (line, signal, hist) = macd(close, 12, 26, 9)`, `let (upper, middle, lower) = bands(close, 20, 2)`, `let (k, d) = stoch(14, 3, 3)`, `let (adxValue, plusDi, minusDi) = adx(14)`.
- `fn name(a, b) = expression` is one expression, defined before use: no drawing, trading, `keep` changes, lists or chart objects inside. Call it from top-level `let`s.
- Via 0.5: for longer logic write `fn name(a, b)` alone on its line, then the lines, `return value`, and `end`. Inside: its own `let`s, `:=`, `if`, `repeat`, `while`, lists and chart objects (`new_line`, `push`, `erase`); not `draw`, `level`, `mark`, `paint`, `alert`, `keep` or orders, and no recursion.
- Via 0.5 loops: `while cond` ... `end` (at most 5,000 turns per bar; change what the condition reads in every turn), and `break` / `continue` inside `repeat` or `while`. Never say Via has no `while`.
- Redrawing on the last bar (Pine's `line[]` arrays): `keep ls = list()`, then `if last then` `erase(ls)` (erases every object in the list and empties it) and `push(ls, new_line(...))`. `erase_all()` / `erase_all("label")` erase everything the script drew. `restyle(id, width, style, extend, text_size)` changes a line or label later.
- Do not name variables after built-ins or keywords: `close`, `high`, `bar`, `time`, `avg`, `blue`, `name`, `color`, `width`, `as`, `level`, `mark`, `stop`, `target`, `from`, `to`, `input`, `option`, `info`, `end`...
- `repeat i from a to b` counts down when a > b, so `repeat k from 0 to len(xs) - 1` runs twice on an empty list. Guard it with `if len(xs) > 0 then`. Walk backwards when removing items.
- `mark` keeps the newest 3,000 marks; for a text at an exact price use `new_label(bar, price, text, none, "above", color)` (keeps the newest 3,000). Text-only labels: colour `none`; size as the 7th argument `"tiny"`..`"huge"`.
- Inputs: `input length = 14 "Length" 1..200`, `input show = yes "Show"`, `input col = #7480ff "Colour"`, `input kind = "B" "Type" options "A|B|C"` (value = position from 0; since Via 0.5 compare with the text: `if kind == "B" then`, and a misspelt choice is an error), `input start = time "Start"` (date picker, 0 = not set), `input t1 = point "T1"` (picked by clicking the chart and draggable; gives `t1` time, `t1_price`, `t1_bar`; 0/none until picked), optional `group "Section"`.
- Drawing tools: `tool "Title"` makes a tool the member places by clicking 1 to 8 `point` inputs (check `a > 0` first). Draw only with `new_line`, `new_box`, `new_label`, `vline`, `hline`, `new_circle`; no `draw`, `level`, `mark`, `paint`, `alert` or orders. Future bars are fine (`a_bar + 100`, `time_bar(future_time)`). Read past candles in a tool with `bar_close(k)`, `bar_open(k)`, `bar_high(k)`, `bar_low(k)`, `bar_volume(k)` and `bar_hour(k, tz)` / `bar_minute` / `bar_weekday` (Via 0.7), not with kept lists: the tool then runs on the newest bar only. A tool runs on every bar only when a `keep` changes (`:=` or `push`) or a series function gets a computed value; `:=` on `let` names, function names and loop counters is fine. Astronomy: `moon_phase(time?)`, `next_moon(time, phase)`, `planet(name, time?, helio?)` (tropical longitude 0..360), `retrograde(name, time?)`. See section 15 of the language reference.
- Colours: `blue white ink gray sky gold sand rose mint violet`, `#rrggbb`, `#rrggbbaa`, `fade(color, 0..1)`. Chartavia's style is calm: `blue` for the main line and bullish signals, `white`/`gray` for secondary lines, `rose` sparingly for bearish. Avoid loud green/red.
- Experts only: `option capital/fee/size/shorts`, `buy [size%]`, `sell [size%]`, `exit`, `stop price`, `target price`, and the series `position` (1, -1, 0), `entry_price`, `bars_in_trade`, `equity`, `profit`. Orders fill at the next bar's open; stops and targets are checked inside each bar (the stop wins if both are hit). `buy` while already long does nothing. Indicators can never trade.
- Via 0.13, pending orders in experts: `buy [size] limit PRICE`, `buy [size] stop PRICE`, `sell [size] limit PRICE`, `sell [size] stop PRICE`, each with an optional `expires BARS` after the price and then `tag "a"` if the expert uses tags. They wait from the next bar and fill at the price inside the bar (at the open when the bar opens past it). They stay until filled, expired, replaced or taken back with `cancel`, `cancel buy`, `cancel sell` or `cancel tag "a"`; `exit` does not take them back. `stop`/`target` lines right after an order belong to it. A waiting buy and a waiting sell cancel each other when one fills. `waiting_buy()` and `waiting_sell()` give the price or `none`; test with `let on = waiting_buy() == waiting_buy()` (yes when an order waits). Use these whenever the user wants an entry at a price; never imitate them with a remembered price and a market order. No stop-limit orders. Trade alerts of such an expert come at the candle's close and never go to a webhook.
- Via 0.12, several trades at once in one expert (two strategies in one file, hedging, adding to a trade): `option max_positions = N` (2 to 10) and `tag "name"` at the end of EVERY order: `buy tag "a"`, `sell 30 tag "b"`, `stop p tag "a"`, `target p tag "a"`, `exit tag "a"` (`exit` alone closes all). Each tag is an independent trade with its own stop and target; different tags can be opposite. Pyramiding = a new tag per step, `buy tag "step" + steps`. Read a trade with `position("a")`, `entry_price("a")`, `bars_in_trade("a")`, `profit("a")` and count with `open_trades()`; never use bare `position` there. Sizes are % of equity per trade, default 100 / N, and together never more than the account. A tag without the option, or the option without tags, is an error. The trade alerts of such an expert are notifications only, never sent to a webhook. No partial exits: open two trades with two tags for two targets.
- Via 0.6, Store developers only: `feed("gex", "call_wall", back = 0)` reads the developer's OWN data feed that his server pushes to Chartavia (options levels, real CVD, large trades...); the name is in quotes, up to 16 feeds, none when there is no data for the chart's symbol. Scripts never reach the internet: no URLs, HTTP or files. Feeds are made in the seller dashboard (Data feeds tab); see "Your own data feeds" in the language reference. Test locally with `--feed gex=gex.csv` (`time,call_wall,...`). Levels feeds: `feed_levels("liq")` gives a list of `[price, value]` pairs (empty when none); draw heatmaps with `heat(bar, lo, hi, value, max, color)` and horizontal histograms with `hbar(lo, hi, size0to1, color, "right")` on the last bar. Via 0.6.1: a levels feed with value names gives `[price, v1, v2, ...]` lists; events feeds: `feed_events("big")` gives this bar's events `[time, price, size, side, extra...]` (empty list when none; wrap `repeat` in `if len(ev) > 0`); `marker(bar, price, "up"|"down"|"circle"|"diamond"|"square", size, color, tip)` draws a marker whose tip shows on hover; `hbar_at(bar, lo, hi, bars, color, text)` draws a histogram bar from any bar. Test with `--feed big=big.csv` (`time,price,size,side`). Via 0.6.2: `feed_events(name, back, "oldest"|"newest"|"largest")` (up to 2,000 a bar) and `events_dropped(name)`; `ops_left()` to draw less when the budget runs low; `marker(..., tip, true)` writes the text beside it (size up to 44); `new_box(..., text, border_width, border_style)`; `heat(..., color, opacity)`; `hbar_px(lo, hi, right_px, width_px, color, text)` and `text_px(right_px, price, text, color)` for pixel placement; `fmt_time(ms, "HH:mm", "America/New_York")` and `trading_day(ms, 17, "America/New_York")` (named zones only, no viewer time zone). Via 0.6.3: `feed_events_sum(name, back, min_size)` gives `[buy_size, sell_size, buy_count, sell_count, events]` over ALL of a bar's events, and `feed_events_hist(name, back, bucket)` gives `[[price, buy, sell], ...]` per price bucket (up to 3,000 buckets); levels feeds take up to 3,000 levels and 16 values (24,000 numbers a point); `hbar_at(bar, lo, hi, bars, color, text, start_offset)` starts `start_offset` bars from the candle centre (split a footprint row: sells length `w` with start_offset `-w`, buys length `w` with start_offset `0`); `mono` (true) as the 8th value of `new_label`, 6th of `text_px` and last of `cell`/`cell_in`/`cell_style` for a fixed-width font.
- Avoid look-ahead: compare with the previous bars' level, e.g. `close > prev(highest(high, 20))`. Fire signals once with `crossup`/`crossdown` or `cond and not prev(cond)`.
- No semicolons. Long lines may continue after `,` `(` or an operator.
- Via 0.7: `htf_eval(240, my_fn)` runs your function `my_fn` (no arguments, only inputs/candle values/functions inside) on 4-hour bars built from the chart's bars and gives its value on the last finished 4-hour bar (`back` 1, 2...; never the forming bar). `htf_count(240)` = finished 4-hour bars so far (hide a timeframe with too little history).
- Via 0.8: `ltf("close", 1)` is a LIST of the smaller candles inside the bar, oldest first (Pine's `request.security_lower_tf`): fields time/open/high/low/close/volume, minutes 1/3/5/15/30/60 as a literal or a plain number input, at most 2 timeframes, smaller than the chart's. It is empty where there is no smaller history or it does not fit: always test `len(list) > 0` before `get`, never assume a fixed count. `ltf("close", 1, 1)` = the bar before. Chart symbol only; not in tools.
- Via 0.10: a timeframe's OWN candles, from its own history (Pine's `request.security`), however few bars the chart has: `htf_bars("close", 240, 200)` is a LIST, oldest first, last item = the candle still forming (`closed = true` as the 4th value leaves it out); fields time/open/high/low/close/volume; default 1,000 items, up to 5,000. `htf_run(1440, my_fn)` runs your no-argument function over those candles and gives its value on the last finished one (`back` 1, 2...). Prefer `htf_run` for averages, RSI, pivots and trends on another timeframe, and `htf_eval`/`htf` only when it must come from the chart's own bars. Minutes 5/10/15/30/60/120/180/240/360/720/1440 as a literal or a plain number input (never computed, never a loop variable), at most 7 timeframes. No look-ahead. Test `len(list) > 0` before `get`; put loops over the lists inside `if last then`. Chart symbol only; not in tools or inside a function run by `htf_run`/`htf_eval`.
- Via 0.10 also: text that follows the zoom: `new_label(..., size = "auto", max_size = "large")` scales the text and its background with the candle width; `new_box(..., text_size = "auto")` fits the text to the box; both hide when too small to read. Not for panel cells or `text_px`.
- Via 0.7 also: maps `map("top", high, "bot", low)` with `map_get(m, k, default)`, `map_put`, `map_has`, `map_del`, `map_keys`, `map_values`, `map_size`, `map_clear`, `copy` (records = maps with text keys; keep many in a kept list); `list(...)` takes up to 1,000 values; `new_box(..., text, border_width, border_style, text_align, text_valign, text_color, text_size)` with border 0 = none and `"center"`/`"middle"` text, instead of a box plus a label; `layer(id, -5..5)` to draw key lines above zones; `option_text(kind)` gives the chosen option's text (the input itself is its number). Comparisons with `none` are always `no`: test a list's `len` or use `either()` instead of `x == none`.
- Via 0.9: hover text: `new_box(..., tooltip = "Line 1\nLine 2")` and `new_label(..., tooltip = ...)` show the text while the pointer is on the object (a tap on phones), up to 40 lines and 3,000 characters; update it each candle with `retip(id, text)`. `show_on_hover = zone` (an id, or a list of ids, of boxes or labels) in `new_line`, `new_label`, `new_box` draws the object only while the pointer is on that box. Optional values of these three functions (only these) may be given by name after the positional ones: `size = "small"`. Not in tools.
- Via 0.11, screeners ("find me the stocks that..."): `screener "Title"`, then one top-level `match <condition>` (the symbol is listed when it is yes on the newest candle) and up to 12 `column <value> name "Title" [as percent|price|volume|flag] [sort asc|desc] [color c]`. `info market "egx"` (all, crypto, fx, stocks, egx) and `info timeframe "1d"` (1m, 3m, 5m, 15m, 30m, 1h, 2h, 4h, 6h, 12h, 1d, 1w, 1M; US stocks from 15m up) say where it starts. Give the thresholds as inputs. No orders, points, `ltf`, `htf_bars`, `htf_run` or feeds; `other()`, `htf()` and `htf_eval()` work. No earnings, P/E, press news, trading halts or shares to borrow.
- Via 0.14, screeners only, the company behind a US stock: `company("float")`, `"shares"`, `"float_percent"`, `"market_cap"`, `"country"` (two letters, main office; show it with `as flag`), `"sector"` (Technology, Healthcare, Financials, Real Estate, Energy, Materials, Utilities, Industrials, Consumer, Communication), `"industry"`; Egyptian stocks have country and sector only. Official filings of US stocks: `filings("offering", 30)` = how many in the last 1 to 90 days (default 7), `filing_days("8-K")`, `filing_form()`; kinds any, 8-K, 6-K, offering, results, deal, risk, people, report. Fields and kinds are literals in quotes. Counts are whole shares, so 20 million = `20000000`. Unknown is `none`, never 0, and comparisons with it are `no`: say so to the user (funds, and share counts of foreign companies, are unknown; the float is an estimate). Not inside a function run by `htf_eval`/`htf_run`. The user's own list of symbols and values goes in the script: `map("AAPL", 12.5, ...)` with `map_has(mine, symbol())`.
- Limits: 32 `draw` and 32 `level` (more is an error: use `hline`, `new_line`, `new_label` instead), 3,000 marks, 3,000 lines, 3,000 boxes, 3,000 labels (the oldest is removed), 40,000 `heat` cells, 6,000 `hbar` bars, 5,000 loop steps per bar, 40 million operations on 5,000 bars (chart, Store and `tools/check.cjs`), or 160 million for scripts that read `ltf()` (240 million on the member's own chart).

When a request matches an example in the file, start from that example. Never invent functions, settings or numbers. Never claim a strategy is profitable.

## Part 2. Language reference

### Via language reference (v0.5)

**Via** (ڤيا) is Chartavia's own language for writing **indicators**, **experts**
(automated strategies), **drawing tools** and **screeners**. A script runs once per bar, from the oldest bar to the newest.
Every value is a *series*: when you write `close`, you get the close of the bar being
processed; `prev(close)` is the close one bar earlier.

Files use the extension `.via`. Keywords exist in English and Arabic; both spellings are
always accepted and can be mixed.

```via
indicator "Two averages" overlay

input fast = 9  "Fast period"  1..200
input slow = 21 "Slow period"  1..400

let a = ema(close, fast)
let b = ema(close, slow)

draw a name "Fast" color blue
draw b name "Slow" color white width 2

if crossup(a, b) then
  mark below "▲" color blue
  alert "Fast crossed above slow"
end
```

---

#### 1. Program layout

A script has one header line, then statements, one per line.

```
indicator "<title>" [overlay]      # an indicator; overlay = drawn on the price pane
expert    "<title>"                # a strategy that places orders (always overlay)
tool      "<title>"                # a drawing tool the member places by clicking chart points (section 15)
screener  "<title>"                # chooses symbols from a whole market (section 16)
```

Comments start with `#` and run to the end of the line. Blank lines are ignored.
A statement that is too long can continue on the next line after a trailing `,`, `(`,
or an operator.

##### Package info (optional)

Scripts that will be shared or sold describe themselves with `info` lines, right after the header:

```via
info version "1.2.0"
info author "nour"
info description "Trend filter with two averages"
info license "commercial"      # or "free", "MIT", ...
info homepage "https://chartavia.com/u/nour"
info id "nour.trend-filter"     # stable id used by the marketplace
```

A script that ports someone else's study or code credits them with two more lines. The Store shows them
on the product page as "Original idea", with the link and the license:

```via
info credit "J. Welles Wilder Jr."                       # who created the study or the original code
info source "https://en.wikipedia.org/wiki/Parabolic_SAR" # a public page about it (https only)
```

These lines do not change how the script runs. The marketplace and the script library read them.

#### 2. Values

| Kind      | Examples                          | Notes                                             |
|-----------|-----------------------------------|---------------------------------------------------|
| number    | `14`, `0.5`, `2e3`, `1_000`       | 64-bit floats                                     |
| bool      | `yes`, `no` (`true`/`false` too)  |                                                   |
| text      | `"Fast"`                          | only for names, labels, alerts                    |
| color     | `blue`, `#1f4fd1`, `#1f4fd180`    | see §8                                            |
| empty     | `none`                            | "no value on this bar"; most math on `none` gives `none` |

`none` is what you get for warm-up bars (e.g. `avg(close, 20)` on the first 19 bars).
Use `either(x, fallback)` to replace it.

#### 3. Names

- `let name = expr` defines a series, recomputed every bar.
- `keep name = expr` defines a value that **persists across bars**. `expr` is evaluated
  only on the first bar. Change it later with `name := expr`.
- Since Via 0.5 `name := expr` also changes a `let` (handy in loops); a `let` still starts again on every bar.
- `input name = <number|bool|#colour|symbol "TICKER"> ["label"] [min..max] [group "Section"] [options "A|B|C"]` declares a
  setting the user can edit in the indicator dialog. Inputs are constants.
  `group` (Arabic `قسم`) puts the input in a section of the settings dialog; inputs with the same
  group name are shown together. `options` (Arabic `اختيارات`) turns a number input into a list:
  the value is the chosen item's position, from 0 (`min..max` is filled in for you).
  Example: `input source = 0 "Color source" options "Structure|EMA 8/21|Momentum" group "Candles"`.
  Since Via 0.5 a choice can also be named by its text: the default may be the text
  (`input shape = "Hexagon" "Shape" options "Square|Hexagon|Circle"`), and comparing the input with a text
  (`if shape == "Square" then`) compares with that choice's position. A text that is not one of the choices is an
  error, so typos are caught. For a two-language choice such as `"Square · مربع"` either part matches.
  A colour default (`#rrggbb` or `#rrggbbaa`) makes a colour input: the settings show a colour picker and the
  input can be used anywhere a colour goes. Example: `input upColor = #f3efe7 "Rising colour" group "Colors"`.
  `symbol "TICKER"` (Arabic `رمز`, Via 0.4) makes a symbol input: the settings show a text box where the user types
  another symbol, and `other(name, "close")` reads that symbol's candles (section 14). Its value is the ticker as upper-case
  text. Example: `input pair = symbol "US500" "Compare with"`.
  `time` (Arabic `وقت`) makes a date-and-time input: the settings show a date picker in the chart's time zone, and
  the value is a time in ms like the `time` series, `0` while no date is picked. An optional date in quotes,
  `"YYYY-MM-DD"` or `"YYYY-MM-DD HH:MM"` (UTC), is the default. Example:
  `input start = time "2026-11-20 14:00" "Start"` then `if start > 0 and time >= start then ...`.
  `point` (Arabic `نقطة`) makes a chart point the user picks with the mouse, like an anchor of a drawing:
  `input a = point ["YYYY-MM-DD HH:MM" [price]] ["label"] [group "Section"]`. When the script is run on a chart
  and the point has no value yet, the chart asks "click the chart to pick point …"; after that the point shows as a
  handle with its label that can be dragged to a new candle or price, and the script recalculates at once. The
  settings show a "Pick on the chart" button for each point (re-pick one point and keep every other setting), a
  date and a price box, and a button to pick all the points again. Each point gives three constants:
  `a` is the time of its candle in ms (like a `time` input, `0` while not picked), `a_price` is the price picked
  (`none` while not picked; with no price given, the close of that candle) and `a_bar` is that candle's bar number,
  read against `bar` (`none` while not picked or older than the loaded history; past the newest candle it counts
  on one bar per period). A time between candles (a weekend, a gap) lands on the candle before it. Do not name
  anything `a_price` or `a_bar` yourself. Example:
  `input t1 = point "T1"` and `input t2 = point "T2"`, then `if last and t1 > 0 and t2 > 0 then`
  `new_line(t1_bar, t1_price, t2_bar, t2_price, blue)`.
  To pick a candle by its number instead, use a number input and compare it with `bar`
  (`input from = 300 "From bar"` then `if bar >= from then ...`). The chart can show each candle's number in the
  legend (chart settings → "Bar number in the legend"), and drawing coordinates use the same number.
- `fn name(a, b) = expr` defines a function of one expression. It is pure: it cannot draw,
  trade or change `keep` values.
- Via 0.5: `fn name(a, b)` alone on its line starts a **function of several lines**, closed by `end`. Inside it you can
  use `let` (its own names, gone when it returns), `:=`, `if`, `repeat`, `while`, lists and chart objects
  (`new_line`, `push`, `erase`, ...). `return expr` gives the result and leaves the function; without `return`
  the result is `none`. It cannot use `draw`, `level`, `mark`, `paint`, `alert`, `keep` or trading statements, and
  it cannot call itself.

```via
fn reduce(v)
  let x = v
  while x >= 1
    x := x / 4
  end
  return x
end
```

Names are letters (any script, so Arabic works), digits and `_`, not starting with a digit.
Names are case-sensitive. A name cannot be defined twice.

#### 4. Built-in series

| English  | Arabic   | Meaning                                  |
|----------|----------|------------------------------------------|
| `open`   | `افتتاح` | bar open                                 |
| `high`   | `أعلى`   | bar high                                 |
| `low`    | `أدنى`   | bar low                                  |
| `close`  | `إغلاق`  | bar close                                |
| `volume` | `حجم`    | bar volume                               |
| `time`   | `وقت`    | bar open time, ms since 1970 UTC         |
| `bar`    | `شمعة`   | bar number, 0 = oldest loaded bar (shown in the legend) |
| `median` |          | (high + low) / 2                         |
| `typical`|          | (high + low + close) / 3                 |
| `last`   | `أخيرة`  | `yes` only on the newest bar             |

#### 5. Operators

From lowest to highest precedence:

| Operators                      | Meaning                     |
|--------------------------------|-----------------------------|
| `x ? a : b`                    | choose                      |
| `or`  (`أو`)                   | logical or                  |
| `and` (`و`)                    | logical and                 |
| `not` (`ليس`)                  | logical not                 |
| `==  !=  <  <=  >  >=`         | compare                     |
| `+  -`                         | add, subtract               |
| `*  /  %`                      | multiply, divide, remainder |
| `^`                            | power                       |
| `-x`                           | negate                      |

Comparisons with `none` are `no`. Division by zero gives `none`.

#### 6. Control flow

```via
if <cond> then
  ...
elif <cond> then
  ...
else
  ...
end

repeat i from 1 to 10       # inclusive; at most 5,000 iterations per bar
  ...
end

while <cond>                # Via 0.5: runs while the condition is yes; at most 5,000 turns per bar
  ...
end
```

Inside `repeat` or `while`, `break` leaves the loop and `continue` goes to the next turn (Via 0.5). A `while`
whose condition never turns `no` stops the script with a "loop ran more than 5,000 times" error, so change
something the condition reads in every turn.

Single-line form: `if cond then <statement>`, e.g. `if k > 9 then break`.

#### 7. Functions

All windowed functions take a series and a length `n` (a whole number ≥ 1). They
return `none` until enough bars exist.

##### Averages and smoothing
| Function           | Result                                       |
|--------------------|----------------------------------------------|
| `avg(x, n)`        | simple average of the last `n` values        |
| `ema(x, n)`        | exponential average, weight `2/(n+1)`        |
| `wma(x, n)`        | linearly weighted average                    |
| `smooth(x, n)`     | Wilder smoothing, weight `1/n`               |
| `hull(x, n)`       | Hull-style average                           |
| `vwap()`           | volume-weighted average price, resets daily (UTC) |

##### Window statistics
`sum(x, n)`, `highest(x, n)`, `lowest(x, n)`, `stdev(x, n)`, `median_of(x, n)`,
`since_high(x, n)` / `since_low(x, n)` (bars since the highest / lowest value).

##### Bar to bar
| Function          | Result                                         |
|-------------------|------------------------------------------------|
| `prev(x, k=1)`    | value of `x` `k` bars ago                       |
| `change(x, k=1)`  | `x - prev(x, k)`                               |
| `pct(x, k=1)`     | percent change over `k` bars                   |
| `crossup(a, b)`   | `a` went from ≤ `b` to > `b` on this bar       |
| `crossdown(a, b)` | `a` went from ≥ `b` to < `b` on this bar       |
| `rising(x, n)`    | `x` grew on each of the last `n` bars           |
| `falling(x, n)`   | `x` dropped on each of the last `n` bars        |
| `bars_since(c)`   | bars since condition `c` was last `yes`        |
| `either(x, y)`    | `x`, or `y` when `x` is `none`                  |

##### Ready-made studies
| Function                     | Returns                                       |
|------------------------------|-----------------------------------------------|
| `rsi(x, n)`                  | relative strength, 0..100                     |
| `atr(n)`                     | average true range                            |
| `true_range()`               | true range of this bar                        |
| `macd(x, fast, slow, sig)`   | `(line, signal, hist)`                        |
| `bands(x, n, k)`             | `(upper, middle, lower)` standard-deviation bands |
| `stoch(n, k_smooth, d_smooth)` | `(k, d)`                                    |
| `adx(n)`                     | `(adx, plus, minus)`                          |
| `cci(n)`, `mfi(n)`, `obv()`, `willr(n)`, `momentum(x, n)` | a single series |

Studies that return several series are unpacked with a group `let`:

```via
let (line, signal, hist) = macd(close, 12, 26, 9)
```

##### Math
`abs`, `min(a, b, ...)`, `max(a, b, ...)`, `round(x, digits=0)`, `floor`, `ceil`,
`sqrt`, `log`, `exp`, `pow(a, b)`, `clamp(x, lo, hi)`, `sign(x)`, constant `pi`.

#### 8. Drawing (indicators and experts)

```via
draw <expr> [name "<label>"] [as line|columns|dots|area|steps] [color <color>] [width 1..4] [glow 1..40]
level <number> [name "<label>"] [color <color>] [dashed]
mark above|below "<text>" [color <color>]
paint <color>                          # colors this bar's whole candle (body and wick)
```

- `draw` may appear only at the top level (not inside `if`); use a conditional value
  (`cond ? x : none`) to draw only on some bars. `color` can be an expression, so the
  color may change bar by bar.
- `glow 12` (Arabic `توهج`) puts a soft halo in the line's own color around a `line`, that many pixels on each side.
- `mark` and `paint` may appear anywhere, usually inside an `if`.
- Up to 32 `draw` and 32 `level` per script (16 and 8 before v0.7.1); more is an error. The chart's legend shows the
  values of the first 16 `draw`. For many levels or trend lines use `hline`, `new_line` and `new_label`: they never stop
  a script, the oldest one is removed instead.
- `mark` keeps the newest 3,000 marks (the first 500 before v0.7.1).

Named colors: `blue` (brand Egyptian blue), `white`, `ink`, `gray`, `sky`, `gold`,
`sand`, `rose`, `mint`, `violet`. Arabic names: `أزرق`, `أبيض`, `حبر`, `رمادي`, `سماوي`, `ذهبي`,
`رملي`, `وردي`, `أخضر`, `بنفسجي`. Named colors follow the theme: in light mode `white` is drawn
dark and the others get a deeper shade, so a script reads well in both modes. Hex `#rrggbb`
or `#rrggbbaa` is used exactly as written, and `fade(color, 0..1)` sets opacity.

#### 9. Alerts

```via
alert "<message>"
```

Inside an `if`. When the condition is met on the newest closed bar, the user gets the
alert (if they enabled alerts for the script). The message may include `{close}`,
`{time}` or any `let` name in braces: `alert "RSI is {r}"`.

**Signals a member can execute.** An indicator whose alert lines read exactly like these can be ticked under
"Execute signals" in the hcopytap panel on the chart; each one is then sent when the candle closes:

```via
if up then alert "BUY SL {buy_sl} TP1 {buy_tp1} TP2 {buy_tp2}"
if down then alert "SELL SL {sell_sl} TP1 {sell_tp1}"
if over then alert "CLOSE"
```

`SL` is required and must be below the price for `BUY`, above it for `SELL`; targets (`TP`, `TP1`..`TP9`) are optional.
`CLOSE` stands alone and closes all the member's trades on the symbol. Any other word makes the line an ordinary alert.

#### 10. Experts (strategies)

An expert is an indicator that can also trade. Orders fill at the **open of the next
bar** in the backtest.

```via
expert "Average cross"

option capital = 10000      # starting cash, in quote currency
option fee = 0.1            # percent per fill
option size = 100           # default order size, percent of equity

input fast = 9
input slow = 21
let a = ema(close, fast)
let b = ema(close, slow)
draw a color blue
draw b color white

if crossup(a, b) then buy
if crossdown(a, b) then sell
```

| Statement                         | Effect                                                     |
|-----------------------------------|------------------------------------------------------------|
| `buy [size]`                      | go long; closes a short first. `size` in % of equity        |
| `sell [size]`                     | go short; closes a long first                               |
| `exit`                            | close any open position                                     |
| `stop <price>`                    | protective stop for the open position (checked intrabar)    |
| `target <price>`                  | take-profit for the open position (checked intrabar)        |

Options: `capital`, `fee` (%), `size` (%), `shorts` (`yes`/`no`, default `yes`;
when `no`, `sell` only closes longs), `max_positions` (1 to 10, default 1; see below).

Read-only position series: `position` (`1` long, `-1` short, `0` flat), `entry_price`,
`bars_in_trade`, `equity`, `profit` (open profit in quote currency).

The tester reports: net profit, net %, trades, win rate, profit factor, max drawdown,
average trade, and the list of trades.

##### Pending orders (v0.13)

`buy` and `sell` alone trade at the open of the next bar. With `limit` or `stop` and a price after them the order **waits for
its price** and fills at it, inside the bar:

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

| Statement                         | Effect                                                             |
|-----------------------------------|--------------------------------------------------------------------|
| `buy [size] limit <price>`        | buy when the price falls to `price` (below the market)             |
| `buy [size] stop <price>`         | buy when the price rises to `price` (a breakout, above the market) |
| `sell [size] limit <price>`       | sell when the price rises to `price`                               |
| `sell [size] stop <price>`        | sell when the price falls to `price`                               |
| `... expires <bars>`              | after the price: the order ends if it has not filled within that many bars |
| `cancel`, `cancel buy`, `cancel sell` | take back the waiting orders, or only the buy or the sell      |

- The order waits **from the bar after** the one it was written on, and stays until it fills, expires, is cancelled or is
  replaced. A new waiting buy replaces the waiting buy, a new waiting sell the waiting sell, and a plain `buy` or `sell`
  replaces both. `exit` closes the trade and leaves the waiting orders; write `cancel` too when they should go.
- A bar that opens past the price fills the order at the **open**. So does a price on the wrong side of the market (a
  `buy limit` above it, a `buy stop` below it).
- `stop` and `target` after the order belong to the trade it will open. On a later bar with no trade open they move those of
  the order that waits.
- **A buy and a sell may wait together** (a range that may break either way); when one fills, the other is cancelled.
- When a trade is open, an order of the same side does nothing, and one of the opposite side closes the trade at its price and
  turns it round (`option shorts = no`: it only closes).
- `waiting_buy()` and `waiting_sell()` give the price of the waiting order, `none` when there is none.
- With `max_positions` every trade has its own waiting orders: `buy limit p tag "a"`, `cancel tag "a"`, `waiting_buy("a")`;
  `cancel` alone takes back all of them. At most 50 trades may have orders waiting at one time.
- **Inside one bar** a candle does not say which price came first. The tester takes the price from the open to the nearer of the
  high and the low, then to the other, then to the close. The bar magnifier of the deep backtest reads smaller candles instead.
- **Alerts** for these trades come when the candle closes, on the site, the phone and Telegram. They are not sent to a webhook:
  the order filled inside the candle, so an order sent at its close would get another price.
- A price of `none`, or `expires` below 1, places nothing. `limit`, `expires` and `cancel` are not reserved words: a script may
  still use them as names.

##### Several trades at once (v0.12)

An expert holds one trade at a time unless it asks for more. `option max_positions = N` (2 to 10) lets it hold up to N
trades together, and `tag "name"` at the end of an order says which trade the order is about:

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

- **Each tag is a trade of its own** and follows the rules of an expert with one trade: a second `buy` with the same tag
  while it is long does nothing, a `sell` with the same tag closes it and goes short, and its `stop` and `target` are its own.
- Trades with **different tags never touch each other**, so a buy and a sell can be open together, and two strategies in one
  file make the trades each would make alone.
- **Adding to a trade**: a new tag for each step, worked out while running, `buy tag "step" + steps`. A tag is text or a
  number, up to 40 characters.
- `exit tag "a"` closes that trade; `exit` alone closes **all** of them.
- Read one trade with `position("a")`, `entry_price("a")`, `bars_in_trade("a")` and `profit("a")`, and the number of open
  trades with `open_trades()`. `profit` without brackets is the open profit of all the trades together, and `equity` is the
  whole account. `position`, `entry_price` and `bars_in_trade` without brackets read the trade that has no tag.
- **Size**: `option size` and `buy 30 tag "a"` are % of equity for that trade; without either, each trade takes
  100 / `max_positions`. The open trades together never use more than the account: an order that asks for more than what is
  left gets what is left, or is skipped when nothing is, and the script gets a warning. An order beyond `max_positions` is skipped.
- At a bar's open the trades that close go first, then the ones that open.
- The report's net profit, profit factor and max drawdown are of the **whole account**, with all the trades counted together
  on every bar. The list shows each trade's tag, and a table gives the result of each tag.
- **Alerts**: the entries and exits of such an expert reach the site, the phone and Telegram with their tag. They are not
  sent to a webhook, because the exit of one trade could close the member's other trades on the symbol. Your own `alert`
  lines are sent to the webhook as usual.
- `tag` is not a reserved word: a script may still use it as a name.

#### 11. Arabic keywords

Every keyword has an Arabic spelling. Mixing is allowed.

| English     | Arabic    |
|-------------|-----------|
| `indicator` | `مؤشر`    |
| `expert`    | `خبير`    |
| `overlay`   | `على_السعر` |
| `input`     | `مدخل`    |
| `option`    | `خيار`    |
| `info`      | `معلومة`  |
| `let`       | `اجعل`    |
| `keep`      | `احفظ`    |
| `fn`        | `دالة`    |
| `if`        | `إذا`     |
| `then`      | `إذن`     |
| `elif`      | `وإلا_إذا` |
| `else`      | `وإلا`    |
| `end`       | `نهاية`   |
| `repeat`    | `كرر`     |
| `while`     | `طالما`   |
| `break` / `continue` | `اقطع` / `تخط` |
| `return`    | `أرجع`    |
| `from` / `to` | `من` / `إلى` |
| `draw`      | `ارسم`    |
| `level`     | `مستوى`   |
| `mark`      | `علامة`   |
| `above` / `below` | `فوق` / `تحت` |
| `paint`     | `لوّن`    |
| `alert`     | `نبّه`    |
| `buy`       | `اشتر`    |
| `sell`      | `بع`      |
| `exit`      | `اخرج`    |
| `stop`      | `وقف`     |
| `target`    | `هدف`     |
| `tag`       | `بوسم`    |
| `limit`     | `بحد`     |
| `expires`   | `ينتهي_بعد` |
| `cancel`    | `ألغ`     |
| `name`      | `باسم`    |
| `color`     | `بلون`    |
| `width`     | `بسمك`    |
| `as`        | `كـ`      |
| `yes` / `no` | `نعم` / `لا` |
| `none`      | `لاشيء`   |

##### Events, several values per level, session profiles (v0.6.1)
**Several values per level.** When you make a levels feed you may name up to 8 values (for example `buy, sell` or
`calls, puts`). Each level is then sent as `[price, buy, sell]`, and `feed_levels()` gives `[price, buy, sell]` lists.
A levels feed made without names keeps `[price, value]`.

**Events feeds** carry things that happen at a moment, such as large trades or unusual options activity. Choose
"Events" when you make the feed, optionally with up to 8 extra number names (such as `strike`). Each row is
`[time_ms, [[price, size, side, extra1, ...], ...]]`, every event of that millisecond in one row (up to 500), side `1`
for buy, `-1` for sell, `0` unknown. Events are numbers only. `feed_events(name, back = 0)` gives the events inside
this bar, oldest first, each `[time, price, size, side, extra1, ...]` (an empty list when there are none).

`marker(bar, price, shape?, size?, color?, tip?)` draws a small marker: `"circle"` (default), `"up"`, `"down"`,
`"diamond"` or `"square"`, 3 to 14 pixels. Its `tip` (your script's text, up to 80 characters) shows in the script's
line at the top of the chart while the cursor is on that bar. Up to 3,000 markers.

`hbar_at(bar, price_low, price_high, bars, color?, text?)` draws a histogram bar that starts at any bar and is `bars`
bars long, so every session can have its own profile.

```via
indicator "Large trades" overlay
input min_size = 20 "Smallest trade" 1..100000
let ev = feed_events("big")
if len(ev) > 0 then
  repeat k from 0 to len(ev) - 1
    let e = get(ev, k)
    if get(e, 2) >= min_size then
      marker(bar, get(e, 1), get(e, 3) > 0 ? "up" : "down", 10, get(e, 3) > 0 ? blue : rose, "Size " + to_text(get(e, 2)))
    end
  end
end
```

**Old data.** You may send points with past times (from the year 2000 on) in batches, within the same limits per
request; a point sent again with the same time replaces the old one. Chartavia keeps the newest 100,000 points per
symbol of a named-values feed, 20,000 of a levels feed and 50,000 of an events feed, and up to 2,000,000 points across
all your feeds.

**Status and errors.** The **Data feeds** tab shows, for each feed, the rows accepted and refused, the last refusal and,
on request, each symbol's newest point. The server answers `401 bad_key` (wrong key), `403 feed_off_by_admin` or
`developer_frozen`, `409 feed_paused`, `413 too_many_rows`, `too_many_values`, `body_too_large` (8 MB) or
`storage_full`, `400 too_many_symbols` or `no_series`, and `429 too_many_requests` with a `Retry-After` header in
seconds. A row with a time before 2000 or more than a minute ahead is skipped and counted.

##### More control over events, drawing and time (v0.6.2)
- `feed_events(name, back, keep)` gives up to 2,000 events a bar. `keep` decides which survive when there are more:
  `"oldest"` (default), `"newest"` or `"largest"` (by size). `events_dropped(name, back)` says how many were left out.
- `ops_used()` and `ops_left()` tell a script how much of its operation budget it has used, so it can draw less detail
  instead of stopping with `op_limit`.
- `marker()` takes sizes up to 44 pixels, and `show_text` (`true` as the seventh value) writes its text beside it.
- `new_box(..., text, border_width, border_style)`: border 1 to 4 pixels, `"solid"`, `"dashed"` or `"dotted"`.
- v0.7: `new_box(..., text, border_width, border_style, text_align, text_valign, text_color, text_size)`: border width 0
  hides the border; `text_align` is `"left"`, `"center"` or `"right"` and `text_valign` `"top"`, `"middle"` or `"bottom"`,
  so a zone writes its own name in its middle without a second label. `layer(id, n)` (-5..5) draws an object above those
  with a lower layer, so key lines stay on top of shaded zones. `option_text(kind)` gives the text of the choice an
  `options` input has (`"BOS"`), where `kind` itself is its number.
- Any opacity: `fade(color, 0..1)` for box, histogram and marker colours; `heat(..., color, opacity)` sets the strongest
  cell's opacity.
- `hbar_px(price_low, price_high, right_px, width_px, color?, text?)` and `text_px(right_px, price, text, color?, size?)`
  place a profile and its labels in pixels from the chart's right edge, so they keep their place at any zoom.
- `fmt_time(ms, pattern, tz)` writes a time in UTC, a fixed number of hours, or a named zone with daylight saving
  (America/New_York, America/Chicago, Europe/London, Europe/Berlin, Africa/Cairo, Asia/Riyadh, Asia/Dubai,
  Asia/Kolkata, Asia/Singapore, Asia/Hong_Kong, Asia/Tokyo, Australia/Sydney). `trading_day(ms, start_hour, tz)` gives
  the trading day as `yyyymmdd`: a session opening at 12:00 or later belongs to the next date.
- A script's source can be up to 300,000 characters; the editor shows the size and the limit.
- A developer may make up to 32 feeds, and a script reads up to 12 (64 and 16 since v0.6.3). The storage limits for all
  feeds together stay the same, and the Data feeds tab shows how much is used.

```via
indicator "Biggest trades" overlay
let ev = feed_events("big", 0, "largest")
if len(ev) > 0 and ops_left() > 100000 then
  repeat k from 0 to len(ev) - 1
    let e = get(ev, k)
    marker(bar, get(e, 1), get(e, 3) > 0 ? "up" : "down", min(44, 6 + get(e, 2) / 5), get(e, 3) > 0 ? blue : rose, to_text(get(e, 2)), get(e, 2) >= 50)
  end
end
if last then
  text_px(10, close, fmt_time(time, "HH:mm", "America/New_York") + " NY", gold)
end
```

##### Totals over every event, more data per feed, finer drawing (v0.6.3)
- `feed_events_sum(name, back = 0, min_size = 0)` adds up ALL of a bar's events, not only the 2,000 `feed_events()`
  gives: `[buy_size, sell_size, buy_count, sell_count, events]`. Events smaller than `min_size` are left out.
- `feed_events_hist(name, back, bucket)` sums ALL of a bar's events per price bucket: `[[price, buy_size, sell_size], ...]`,
  lowest price first (up to 3,000 buckets a bar). Chartavia does the adding up, so the script never walks the events;
  each call costs one operation per 10 events.
- Levels feeds: up to 3,000 levels a point and 16 values a level, with at most 24,000 numbers in one point (so
  3,000 levels with up to 7 values, or about 1,400 levels with 16).
- A developer may make up to 64 feeds, and a script reads up to 16. The storage limits for all feeds together stay the
  same. Each feed can keep less history (Data feeds tab, "History kept": points per symbol and/or days), so a heavy feed
  leaves room for light ones.
- `POST /api/feeds/ingest-multi` sends several of your feeds in one request:
  `{"feeds": [{"key": "cvf_...", "series": [...]}, ...]}` (up to 64, the same 8 MB and 1,000,000-number caps as one
  push). It answers `{"ok", "results": [...]}`, one result per feed in order; each feed keeps its own per-minute limit.
- `hbar_at(bar, price_low, price_high, bars, color?, text?, start_offset?)`: `start_offset` places the bar's start in
  bars from the candle's centre (fractions allowed; without it the bar starts at the candle's left edge, `-0.5`), so a
  footprint row can show sells left of the centre (`start_offset` = minus the bar's length) and buys right of it (`0`).
- `mono`: `new_label(..., size, true)` (8th value), `text_px(..., size, true)` (6th value), and `yes` as the last value of
  `cell()`, `cell_in()` and `cell_style()` use a fixed-width font, so columns of numbers or letters line up.
- Up to 6,000 histogram bars and 40,000 heatmap cells a script. Lines, boxes and labels: 3,000 of each (v0.7.1).

```via
indicator "Footprint (newest bars)" overlay
input step = 0.5 "Row height" 0.01..1000
input show_n = 20 "Bars with rows" 1..30
if last then
  repeat b from 0 to show_n - 1
    let rows = feed_events_hist("tape", b, step)
    let big = 1
    if len(rows) > 0 then
      repeat k from 0 to len(rows) - 1
        big := max(big, max(get(get(rows, k), 1), get(get(rows, k), 2)))
      end
      repeat k from 0 to len(rows) - 1
        let r = get(rows, k)
        let sw = 0.45 * get(r, 2) / big
        hbar_at(bar - b, get(r, 0), get(r, 0) + step, sw, fade(rose, 0.6), none, -sw)
        hbar_at(bar - b, get(r, 0), get(r, 0) + step, 0.45 * get(r, 1) / big, fade(blue, 0.6), none, 0)
      end
    end
  end
  let tot = feed_events_sum("tape")
  text_px(10, close, "Delta " + to_text(get(tot, 0) - get(tot, 1)), gold, "small", true)
end
```

#### 12. Limits and safety

Scripts run in a sandbox: no network, no files, no access to the page. Each run is
limited to 5,000 loop iterations per bar. On the chart, in the editor, for Store products and in `tools/check.cjs`
(v0.6.3) a run may use 40,000,000 operations and 4 seconds on up to 5,000 bars, growing in step with more bars (for
example 160,000,000 on 20,000 one-minute bars). A script that reads smaller candles with `ltf()` may use 160,000,000
operations in the same time as a Store product (on every timeframe, for buyers and trials alike), in alerts and in the
Store's automatic check of a new version, and a member's own one 240,000,000 operations and 10
seconds on their chart and in the editor. Other hosts that do not say otherwise use 5,000,000 operations and 1.5 seconds, growing by 1,000 operations and 0.1 ms per bar beyond 5,000, up to 40,000,000 and 6 seconds. A script that exceeds a
limit stops with a clear error.

#### 13. Errors

Errors give a line and column, in English and Arabic:

```
line 7, col 12: unknown name "clse". Did you mean "close"?
السطر 7، العمود 12: اسم غير معروف "clse". هل تقصد "close"؟
```

#### 14. Lists, chart objects and panels (v0.2, more panels v0.3)

The new function names (`len`, `get`, `hour`, ...) can still be used as variable names, so scripts written for v0.1 keep working. A call such as `len(xs)` always means the function.

##### Lists
`list()` makes a list. Keep it with `keep` so it lasts from bar to bar, then change it with
`push`, `push_front`, `pop`, `pop_front`, `put`, `remove` and `clear`. Read it with `get(xs, i)`
(`-1` is the last item), `len`, `list_max`, `list_min` and `list_sum`. A list holds up to 10,000 items, and
`list(...)` takes up to 1,000 values written at once (v0.7; was 32).

##### Maps and records (v0.7)
`map(key1, value1, key2, value2, ...)` makes a map: values by text or number keys, kept in the order they were first
put. A record is a map with text keys, and a kept list of maps holds many records. `map_get(m, key, default?)`,
`map_put(m, key, value)`, `map_has`, `map_del`, `map_keys`, `map_values`, `map_size` and `map_clear` read and change
it; `copy(m)` (or `copy(list)`) makes a new one with the same values, one level deep. A map holds up to 10,000 keys.

```via
keep obs = list()
if close > highest(high, 20) then
  push(obs, map("top", high, "bot", low, "bar", bar, "hit", no))
end
if len(obs) > 0 then
  repeat k from 0 to len(obs) - 1
    let ob = get(obs, k)
    if not map_get(ob, "hit") and low < map_get(ob, "top") then
      map_put(ob, "hit", yes)
    end
  end
end
```

```via
keep highs = list()
if high == highest(high, 20) then push(highs, high)
if len(highs) > 10 then pop_front(highs)
```

##### Chart objects
`new_line`, `new_box` and `new_label` draw an object and return its id. Points are a bar number
(the `bar` series, so `bar - 5` is five bars back and `bar + 10` is in the future) and a price.
`new_label(bar, price, text, color?, where?, text_color?, size?)` places the label `above`, `below`, `center`, `right` or `left` of its point; a see-through color (`none` or `#rrggbb00`) shows the text alone; `size` (Via 0.5) is `"tiny"`, `"small"`, `"normal"`, `"large"` or `"huge"` (or 0..4), or `"auto"` (v0.10, below).
Keep the id with `keep` to change the object later with `move`, `stretch`, `retext`, `recolor`, `restyle`
or `erase`; `exists`, `x1_of`, `y1_of`, `x2_of` and `y2_of` read it back. Each script can have up
to 3,000 lines, 3,000 boxes and 3,000 labels (1,500 before v0.7.1), 40,000 heatmap cells (`heat`) and 6,000 histogram
bars (`hbar`); when it makes more, the oldest one is removed.
Colours with an alpha part (`#7480ff4d`) or `fade(color, opacity)` make lines and labels see-through.

Via 0.5: `restyle(id, width?, style?, extend?, text_size?)` changes a line's width, style or extend or a label's size
after it was drawn (`none` keeps a part). To redraw a set of objects (for example on the last bar), push their ids into
a kept list and erase them all with `erase(list)`, which also empties the list; `erase_all()` erases everything the
script drew so far, `erase_all("label")` only one type.

```via
keep ls = list()
if last then
  erase(ls)
  repeat k from 0 to 4
    push(ls, new_line(bar - 20, close + k * atr(14), bar + 10, close + k * atr(14), gray, 1, "dotted"))
  end
end
```

```via
keep zone = none
if crossup(close, ema(close, 50)) then
  erase(zone)
  zone := new_box(bar, high, bar, low, blue, fade(blue, 0.15), "Zone")
end
if exists(zone) then stretch(zone, bar)
```

A statement that only calls a function (`push(xs, 1)`, `erase(id)`) is allowed anywhere. These
functions change things, so they cannot be used inside a one-expression `fn`; a function of several lines (Via 0.5) may use them.

Tip: functions that read past bars (`prev`, `ema`, `highest`, …) remember only the bars on which
they ran. Inside an `if`, read a `let` defined at the top level (`let bodyLow = prev(min(open, close), 5)`)
instead of calling them there.

##### Text that follows the zoom (v0.10)
A fixed size stays the same number of pixels when the member zooms out, and covers the candles. With `"auto"` it follows:

```via
if crossup(close, ema(close, 50)) then
  new_label(bar, low, "Buy", blue, "below", size = "auto", max_size = "large")
  new_box(bar, high, bar + 12, low, blue, fade(blue, 0.15), "Entry zone", text_align = "center", text_valign = "middle", text_size = "auto")
end
```

- `size = "auto"` in `new_label`: the text and its background grow and shrink with the width of a candle.
- `text_size = "auto"` in `new_box`: the text is as large as fits inside the box.
- `max_size` (`"tiny"` to `"huge"`, or 0..4) is the largest it may grow, `"huge"` without it. When it would be too small to
  read it is not drawn (a label goes with its background; a box stays). `restyle(id, none, none, none, "auto")` turns it on later.

##### Text and lines on hover (v0.9)
A box or a label can carry a text that shows only while the pointer is on it (a tap on a phone; another tap closes it):

```via
keep zone = none
if crossup(close, ema(close, 50)) then
  zone := new_box(bar, high, bar + 10, low, blue, fade(blue, 0.15), tooltip = "Long\nStop " + to_text(low, 2))
  new_line(bar, high + 2 * atr(14), bar + 10, high + 2 * atr(14), blue, 2, show_on_hover = zone)
end
if exists(zone) then retip(zone, "Long\nPrice now " + to_text(close, 2))
```

- `tooltip = "..."` in `new_box` and `new_label`: `\n` starts a new line; up to 40 lines and 3,000 characters (longer texts are
  cut with "…"). Arabic lines run right to left, with their numbers and emoji. All the texts of a script together keep to
  600,000 characters: past that the oldest objects lose theirs.
- `retip(id, text)` changes the text later, for example on every candle; `none` removes it.
- `show_on_hover = zone` in `new_line`, `new_label` and `new_box`: the object is drawn only while the pointer is on that box or
  label. It also takes a list of ids (up to 20), so several boxes of one trade open the same lines. With `none` the object is
  always drawn; once its box is erased it is not drawn any more, so erase it too.
- Any optional value of `new_line`, `new_box` and `new_label` may be given by
  its name after the values given by place: `new_label(bar, high, "Buy", size = "small", tooltip = "Why")`. Other functions
  take values by place only.
- Works on the chart, in bar replay and in Store products. Not in a drawing tool (`tool`).

##### Panel
`cell(row, col, text, color?, background?)` writes a small table pinned to a corner of the pane
(`panel("top_left")` moves it, and `panel("top_left", "large")` also makes its text bigger: `"small"`, `"medium"`, `"large"`
or `"xlarge"`, or 0..3 from an options input). The panel shows the values written on the newest bar. On a phone it starts
folded into a small button; a tap opens or folds it.

Places: `"top_right"`, `"top_left"`, `"top_center"`, `"bottom_right"`, `"bottom_left"`, `"bottom_center"`,
`"middle_left"`, `"middle_center"` and `"middle_right"`.

##### More panels and cell styles (v0.3)
`new_panel(where, size?)` makes one more panel and returns its number (the first panel, the one `cell` writes to, is `0`).
Each `new_panel` line makes one panel only, so it can run on every bar. A script can have up to 8 panels; panels in the
same place stack one under the other. Write to a panel with `cell_in(panel, row, col, text, color?, background?, align?, size?, bold?)`.

Two separate tables, like Pine's two `table.new()` calls: make each with its own `new_panel` line (near the top of the
script is simplest), keep the numbers in `let`s, and write each one with `cell_in`. Each panel has its own rows
(up to 30) and columns (up to 12), counted from 0. A dashboard at `"top_right"` and a trade log at `"bottom_right"` that
would overlap on a short chart are drawn side by side instead; on a phone every panel sits at the bottom and starts
folded into one button. `node tools/check.cjs file.via --run` lists every panel with its place, rows and columns.

- `align` is `"left"` (default), `"center"` or `"right"`; `size` is `"tiny"`, `"small"`, `"normal"`, `"large"` or `"huge"`
  (without it the cell follows its panel's size); `bold` is `yes` or `no`. `cell` takes the same three at its end.
- `cell_style(panel, row, col, align?, size?, bold?)` changes a cell's look without rewriting it (`none` keeps that part).
- `merge_cells(panel, row1, col1, row2, col2)` joins the cells between the two corners; the top-left cell's text and colours fill it.
- `panel_frame(panel, frame_color?, frame_width?, border_color?, border_width?)` sets the outer frame (0-6) and the lines
  between cells (0-4); width `0` hides a line.
- `panel_clear(panel)` empties a panel before writing it again.

```via
let stats = new_panel("top_right")
let trades = new_panel("bottom_right", "small")
panel_frame(trades, gray, 1, fade(gray, 0.5), 1)
cell_in(stats, 0, 0, "Net profit", gray)
cell_in(stats, 0, 1, to_text(equity - 10000, 2), white, none, "right", none, yes)
cell_in(trades, 0, 0, "Trade log", white, fade(blue, 0.4), "center", "normal", yes)
merge_cells(trades, 0, 0, 0, 7)
```

##### Text, time and higher timeframes
`to_text(x, digits?)` turns a value into text, and `+` joins text: `"RSI " + to_text(r, 1)`.
`hour(tz)`, `minute`, `weekday` (1 = Monday), `monthday`, `month`, `year` and
`in_session(start_hhmm, end_hhmm, tz)` read the bar's open time; `tz` is hours from UTC.
`symbol()` is the chart's symbol as upper-case text ("XAUUSD"), and `symbol_has("XAU")` is `yes` when it contains that text, so one script can treat gold, forex or crypto differently. `bar_minutes()` is the chart's timeframe. `htf("high", 240)` is the high of the 4-hour bar
that is still forming, built from the chart's own bars (never future data); `htf("high", 240, 1)`
is the last finished one.

##### A function on a higher timeframe (v0.7)
`htf_eval(minutes, my_fn, back = 1)` runs one of your own functions, with no arguments, on higher-timeframe bars
built from the chart's bars, one bar after another as if the chart were on that timeframe. Inside it `close`, `high`,
`ema(close, 20)`, `prev(...)`, `pivot_high(...)` and the rest are those of the higher timeframe. It gives the
function's value on the last **finished** higher-timeframe bar (`back = 1`), or the one before (`back = 2`) and so on,
never the bar still forming, so history does not repaint. The function may use inputs, candle values, other
functions and its own `let` names, not the script's other names (pass settings as inputs).

```via
indicator "4-hour trend on any chart" overlay
input len = 50 "4h average"
fn h4_trend()
  let m = ema(close, len)
  if close > m then
    return 1
  end
  return -1
end
let t = htf_eval(240, h4_trend)
paint t == 1 ? fade(blue, 0.15) : fade(white, 0.05)
let ready = htf_count(240) >= len
```

`htf_count(minutes)` is how many finished higher-timeframe bars the chart's bars make so far: a dashboard can hide
a timeframe that has too little history (on a 15-minute chart of 5,000 bars there are about 52 daily bars). Each
`htf_eval` runs once per run for each function and timeframe, and its work counts toward the script's limits.
Arabic: `دالة_فريم_أعلى`, `عدد_فريم_أعلى`.

##### A timeframe's own candles (v0.10)
`htf`, `htf_eval` and `htf_count` build the higher timeframe from the chart's own bars, so a 5-minute chart holds only a
few of its days. `htf_bars` and `htf_run` read the timeframe's **own history** instead, like Pine's `request.security`:

```via
indicator "Daily average on any chart" overlay
input length = 200 "Daily average"
fn daily_average() = ema(close, length)

let days = htf_bars("close", 1440, 300)     # the newest 300 daily closes, oldest first
draw htf_run(1440, daily_average) name "Daily average" as steps
if last and len(days) > 1 then
  cell(0, 0, "Since yesterday's close")
  cell(0, 1, to_text(100 * (close / get(days, len(days) - 2) - 1), 2) + "%")
end
```

- `htf_bars(field, minutes, count = 1000, closed = false)` gives a **list**, oldest first. `field` is `"time"`, `"open"`,
  `"high"`, `"low"`, `"close"` or `"volume"`; the lists of one timeframe with the same `count` line up item by item. `count`
  goes up to 5,000; about 1,000 candles from before the chart's first bar are there, fewer when the symbol's history is shorter.
- **The last item is the candle still forming** as this bar knows it, so its close is the bar's close. `closed = true`
  leaves it out and gives finished candles only.
- `htf_run(minutes, my_fn, back = 1)` runs one of your functions over those candles, as `htf_eval` does over the ones built
  from the chart (same rules: no arguments, no names of the script other than inputs and functions), and gives its value
  on the last finished candle. It costs the work of one pass, however many bars the chart has, so prefer it to a loop over a list.
- **Minutes:** 5, 10, 15, 30, 60, 120, 180, 240, 360, 720 or 1440, written as a number or as a number input. A script
  reads up to 7 of them. Any of them works on any chart, also a timeframe smaller than the chart's.
- **Nothing from the future:** each bar sees only what was known when it closed, in history, in bar replay and in backtests.
- The list is empty (`len(...)` is 0) and `htf_run` is `none` where there are no such candles; `get` of a missing item is
  an error. Reading long lists on every bar uses up the operations quickly: put loops inside `if last then`.
- Works on the chart, in bar replay, in alerts, in Store products and in backtests. Not in drawing tools or the market
  scanner, and only for the chart's own symbol.

Arabic: `شموع_فريم_أعلى`, `تشغيل_فريم_أعلى`.

##### The smaller candles inside each bar (v0.8)
`ltf(field, minutes, back = 0)` gives a **list** with one value for each smaller candle inside the bar, oldest first:
on a 15-minute chart `ltf("close", 1)` holds the closes of its fifteen 1-minute candles. It is Via's
`request.security_lower_tf`. `field` is `"time"`, `"open"`, `"high"`, `"low"`, `"close"` or `"volume"`, and the lists of
one bar line up: item `k` of each belongs to the same small candle. `back = 1` is the bar before, and so on.

```via
indicator "Buying and selling inside each candle"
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
```

- **Minutes:** 1, 3, 5, 15, 30 or 60, written as a number or as a number input (`input minutes = 5`), because the
  chart fetches those candles before the script runs. A script reads up to 2 smaller timeframes, as many fields as it likes.
- **It has to fit inside the chart's bar:** 5 fits a 15-minute chart, 30 and 60 do not. The chart's own timeframe
  gives a list of one. Otherwise the list is empty, with a warning. Charts in seconds have nothing smaller to read.
- **Empty means unknown.** The list is empty (`len(...)` is 0) on bars older than the smaller candles there are, never
  a part of a bar shown as if it were whole. The chart gives the newest 20,000 smaller candles of each timeframe at
  most (about two weeks of 1-minute candles in a market open all day; fewer where the market has less), so larger
  minutes reach further back. Always check `len` first; `get` of a missing item is an error.
- **Alerts read fewer small candles than the chart:** the newest 1,000 candles of the alert's timeframe and about the
  newest 4,500 small ones of each timeframe (about three days of minutes; about 1,400 on OKX symbols). So with
  1-minute candles an alert on 4 hours has about 19 bars with a list, one on 1 day about 3, and one on 1 week none.
- **Very large bars:** a week of gold holds about 6,900 one-minute candles, more than the 5,000 loop steps a bar may
  use, and a month holds more than the 20,000 the chart gives, so its list is empty. Read 5 minutes or more there.
- **Quiet minutes have no candle.** A 15-minute bar may hold 13 one-minute candles, so go by `len`, or by `ltf("time", 1)`,
  not by a fixed count.
- **The newest bar is still forming:** its list grows as small candles open, and the last item changes until it closes.
  Use `back = 1` for a finished bar. Alerts once per close see the closed bar's full list.
- Works on the chart, in bar replay, in alerts, in Store products, in backtests of your own indicators and in deep backtests
  of experts. Not in drawing tools or the market scanner, and only for the chart's own symbol (not with `other()`).
  Inside a function run by `htf_eval` it reads the candles inside the higher-timeframe bar.

Arabic: `فريم_أصغر`.

##### Other symbols (v0.4)
`other(symbol, field, back = 0)` reads another symbol's candles on the chart's timeframe: `field` is `"open"`, `"high"`,
`"low"`, `"close"`, `"volume"` or `"time"`. On each bar it gives that symbol's newest candle that opened at or before this
bar (never a later one), and `back = 1` is that symbol's candle before it. When the other market was closed (a weekend,
a holiday, a stock outside its session) the last candle it had stands in.

The symbol is written in quotes, `other("US500", "high")`, or comes from a symbol input so the user can change it:
`input pair = symbol "US500" "Compare with"` then `other(pair, "high")`. Any other value is an error, because the chart
fetches those candles before the script runs. A script can read up to 4 other symbols. Use Chartavia's tickers
(`EURUSD`, `XAUUSD`, `US30`, `USTEC`, `US500`, `DXY`, `BTCUSDT`, ...); common names are matched too (`NAS100`, `NQ` →
`USTEC`; `ES`, `SPX` → `US500`; `YM`, `DJI` → `US30`; `GOLD` → `XAUUSD`; `BTC` → `BTCUSDT`). A symbol Chartavia has
no candles for gives `none` on every bar, with a warning.

Keep `other()` values in a top-level `let` so functions that read past bars (`highest`, `prev`, `ema`) see every bar:

```via
indicator "SMT check" overlay
input pair = symbol "US500" "Compare with"
let oHigh = other(pair, "high")
let chartHH = high > highest(prev(high), 20)
let otherHH = oHigh > highest(prev(oHigh), 20)
if chartHH and not otherHH then mark above "SMT" color rose
```

##### Your own data feeds (v0.6)
`feed(name, field, back = 0)` reads data **you** send to Chartavia from your own server: options levels (GEX, call and
put walls, max pain, implied volatility), real CVD by aggressor side, large trades, or any other numbers. Scripts never
reach the internet; instead your server pushes the numbers to Chartavia, and Chartavia keeps them and hands them to
your scripts like candles.

1. In the Store's developer page, open **Data feeds**, create a feed (a name such as `gex` and up to 16 field names
   such as `call_wall`, `put_wall`, `max_pain`), and confirm you have the right to show this data to your buyers.
   You get a secret key once; keep it on your server only.
2. Your server sends points to `POST https://chartavia.com/api/feeds/ingest` with the header
   `Authorization: Bearer <key>` and a JSON body
   `{"series": [{"s": "XAUUSD", "rows": [[time_ms, call_wall, put_wall, max_pain], ...]}]}`: one row per point, the
   time in milliseconds (UTC) followed by the values in the order of the feed's fields (`null` for a missing value).
   Up to 5,000 rows a request and 120 requests a minute for each feed (several feeds can go in one request, see v0.6.3); a point sent again with the same time replaces the old one.
3. In a script: `feed("gex", "call_wall")`. On each bar it gives the newest point stamped before the next bar opened
   (a point inside a bar counts for that bar, like its close); `back = 1` is the value on the bar before. The name is
   written in quotes, and a script reads up to 16 feeds.

A feed belongs to you: only scripts you publish in the Store (and your own scripts in the editor) can read it, and
your buyers see only what your script draws, never the raw data. If your server stops sending, your indicator keeps
the last points it has; nothing else on Chartavia is affected. A symbol you sent no points for gives `none`, with a
warning.

```via
indicator "Options walls" overlay
let cw = feed("gex", "call_wall")
let pw = feed("gex", "put_wall")
draw cw name "Call wall" color rose
draw pw name "Put wall" color mint
if crossup(close, cw) then mark above "Above call wall" color gold
```

##### Heatmaps, horizontal histograms and price levels (v0.6)
`heat(bar, price_low, price_high, value, max, color?)` paints one heatmap cell: a block one bar wide between two prices,
stronger the closer `value` is to `max` (nothing at 0). Cells have no border and sit behind the candles. Up to 20,000.

`hbar(price_low, price_high, size, color?, side?, text?)` draws one bar of a horizontal histogram on price levels (a
volume or liquidity profile, open interest by strike): it starts at the chart's right edge (`"right"`, the default) or
left edge (`"left"`) and `size` (0 to 1) is its share of the histogram's width, a quarter of the chart. Draw the bars once,
on the last bar (`if last then`). Up to 2,000.

A **levels feed** sends price levels instead of named values: each row is `[time_ms, [[price, value], ...]]` (up to 1,000
levels). Choose "Price levels" when you make the feed. `feed_levels(name, back = 0)` gives this bar's list of
`[price, value]` pairs (an empty list when there is none):

```via
indicator "Liquidity heatmap" overlay
input step = 1.0 "Level height" 0.01..1000
let lv = feed_levels("liq")
let biggest = 0.0
repeat k from 0 to len(lv) - 1
  if len(lv) > 0 then biggest := max(biggest, get(get(lv, k), 1))
end
repeat k from 0 to len(lv) - 1
  if len(lv) > 0 then
    let p = get(get(lv, k), 0)
    heat(bar, p, p + step, get(get(lv, k), 1), biggest, gold)
    if last then hbar(p, p + step, get(get(lv, k), 1) / biggest, fade(blue, 0.6))
  end
end
```

#### 15. Drawing tools (`tool`)

A `tool` script is a drawing tool, like a Fibonacci or a Gann box, made from your own rules. It appears on
the chart's left toolbar under **Via tools**. The member clicks its points on the chart (its `input … = point`
lines, in order), and the tool draws its lines, boxes and labels from them. Dragging a point or changing a
setting draws it again. The drawing is saved with the member's other drawings.

```via
tool "Range thirds"
input a = point "Start · البداية"
input b = point "End · النهاية"
input lineColor = #3540d6 "Colour"

if a > 0 and b > 0 then
  let top = max(a_price, b_price)
  let bottom = min(a_price, b_price)
  new_box(a_bar, top, b_bar, bottom, lineColor, fade(lineColor, 0.08))
  repeat k from 1 to 2
    let p = bottom + (top - bottom) * k / 3
    hline(p, to_text(k) + "/3", lineColor, "dashed", 1, a_bar)
  end
end
```

Rules:
- 1 to 8 `point` inputs. Each gives `a` (time in ms, 0 until placed), `a_price` and `a_bar` (bar number).
  Check `a > 0` before using a point: while the member is still clicking, the later points are not set.
- A tool draws with chart objects only: `new_line`, `new_box`, `new_label`, `vline`, `hline`, `new_circle`.
  `draw`, `level`, `mark`, `paint` and `alert` are not allowed, and tools never trade or send alerts.
- Objects are drawn once, on the newest bar. Bar numbers may be in the future (`a_bar + 100`): the
  tool draws past the last candle.
- Other inputs (numbers, yes/no, colours, `options`) appear in the drawing's settings.

A tool runs on the newest bar only, which keeps dragging smooth, unless something in it carries values from bar to
bar: a `keep` changed with `:=`, a `keep` list changed with `push`, `put`, `pop` and the like, or a function such as
`ema` or `prev` given a computed value instead of `close`, `high` … or an input. Then it runs on every bar. Since v0.7,
`:=` on a `let`, on a function's own names or on a loop counter no longer counts: those start again on every bar.
To read past candles in a tool, use `bar_close(k)` and the other bar functions below instead of keeping lists.

Functions made for tools (they also work in indicators):

| Function | Meaning |
|---|---|
| `vline(bar, text?, color?, style?, width?)` | vertical line at a bar (future bars too), with an optional label at the top |
| `hline(price, text?, color?, style?, width?, from_bar?)` | horizontal line across the chart, or to the right from `from_bar` |
| `new_circle(bar1, price1, bar2, price2, color?, fill?)` | circle centred on point 1 through point 2 |
| `bar_time(bar)` | open time of any bar, future bars estimated from the chart's timeframe |
| `bar_date(bar, tz?)` | that time as text (date only on daily charts and above) |
| `high_between(bar1, bar2)` / `low_between(bar1, bar2)` | highest high / lowest low between two bars |
| `bar_open(bar)`, `bar_high(bar)`, `bar_low(bar)`, `bar_close(bar)`, `bar_volume(bar)` (v0.7) | a value of any loaded bar by its number; none for a bar not loaded or after the bar running |
| `bar_hour(bar, tz?)`, `bar_minute(bar, tz?)`, `bar_weekday(bar, tz?)` (v0.7) | the clock of any bar's open (future bars too); `tz` is hours from UTC or a zone name such as `"America/New_York"` |
| `time_bar(time)` | the bar number at a time in ms, future times too (the inverse of `bar_time`) |

##### Astronomy (moon and planets)

Built in, with no outside service. Times are in ms (`time`, a point like `a`, or `next_moon(...)`), and the
time defaults to the bar's own time. Longitudes are tropical (0 = Aries 0°, 30 = Taurus 0° …), seen from Earth.

| Function | Meaning |
|---|---|
| `moon_phase(time?)` | 0 new moon, 0.25 first quarter, 0.5 full moon, 0.75 last quarter |
| `next_moon(time, phase)` | time of the next new (0), first quarter (0.25), full (0.5) or last quarter (0.75) moon; within a few hours of the published times |
| `planet(name, time?, helio?)` | longitude 0..360 of `"sun"`, `"moon"`, `"mercury"`, `"venus"`, `"mars"`, `"jupiter"`, `"saturn"`, `"uranus"`, `"neptune"`, `"pluto"` (or `"المريخ"` …); `helio` = `yes` for the view from the Sun. Error well under 1°, 1800–2050 |
| `retrograde(name, time?)` | `yes` while the planet moves backwards as seen from Earth |

```via
tool "Next full moons"
input a = point "Start"
if a > 0 then
  repeat k from 0 to 3
    let fm = next_moon(next_moon(a, 0.5) + k * 29.530589 * 86400000 - 3 * 86400000, 0.5)
    vline(time_bar(fm), "Full moon " + bar_date(time_bar(fm), 2), gold)
  end
end
```

`style` is `"solid"`, `"dashed"` or `"dotted"`. Arabic names: `خط_رأسي`, `خط_أفقي`, `دائرة_جديدة`,
`تاريخ_شمعة`, `أعلى_بين`, `أدنى_بين`, `شمعة_الوقت`, `افتتاح_شمعة`, `أعلى_شمعة`, `أدنى_شمعة`, `إغلاق_شمعة`, `حجم_شمعة`,
`ساعة_شمعة`, `دقيقة_شمعة`, `يوم_شمعة`, `طور_القمر`, `القمر_التالي`, `كوكب`, `تراجع`; the header keyword is `أداة`.

#### 16. Screeners (`screener`, v0.11)

A screener chooses symbols from a whole market. The script runs on every symbol by itself; on the newest candle it says
whether the symbol is listed and what each column of the results shows.

```via
screener "Rising with strong volume"
info market "egx"
info timeframe "1d"

input length = 20 "Average length" 2..200
input times = 1.5 "Volume against its average" 0..20

let trend = avg(close, length)
let busy = volume / avg(volume, 20)

match close > trend and busy > times

column pct(close, 5) name "5 candles" as percent
column busy name "Volume x" sort desc
column trend name "Average" as price color close > trend ? blue : gray
```

- `match <condition>`: exactly one, at the top level. The symbol is listed when it is `yes` on the newest candle; `none`
  counts as `no`.
- `column <value> name "<title>"`: up to 12, at the top level, in the order they are shown. The value may be a number, a
  text or a yes/no. After the name, in any order:
  - `as percent`, `as price` or `as volume`: how a number is written. `as price` uses the symbol's own decimals. A number with none of them has two decimals, so write `as price` for a price.
  - `sort asc` or `sort desc`: the results start ordered by this column (one column only).
  - `color <colour>`: the colour of the value; it may be an expression.
- `info market` (`"all"`, `"crypto"`, `"fx"`, `"stocks"`, `"egx"`) and `info timeframe` (`"1m"`, `"3m"`, `"5m"`, `"15m"`,
  `"30m"`, `"1h"`, `"2h"`, `"4h"`, `"6h"`, `"12h"`, `"1d"`, `"1w"`, `"1M"` for a month): where the screener starts. US stocks start
  at `"15m"`; a smaller one opens on 15 minutes there. The member can choose any other market and timeframe before running it.
- Number, yes/no, choice and symbol inputs become the settings the member changes before a scan.
- `alert` on the newest candle adds its text under the symbol in the results.
- Put on a chart, a screener marks `▲` where its condition began, so a result is easy to check. If the script draws marks of
  its own, only those are shown. `draw`, `level`, `mark` and `paint` work as in an indicator.
- Read other symbols with `other()`, to compare with an index for example. Not in screeners: orders, chart points, `ltf()`,
  `htf_bars()`, `htf_run()` and data feeds. `htf()` and `htf_eval()` work.
- `as flag` (v0.14) shows a two-letter country code (`"US"`) as the country's flag and name, as a picture on every device.

##### The company behind a stock (v0.14)

In a screener only, on US and Egyptian stocks:

```via
screener "Small float, no recent offering"
info market "stocks"
info timeframe "1d"

match company("float") < 20000000 and filings("offering", 30) == 0 and volume > avg(volume, 20) * 2

column company("float") name "Float" as volume sort asc
column filing_form() name "Last filing"
column filing_days() name "Days ago"
column company("country") name "Country" as flag
```

`company(field)`, the field written in quotes, gives what is known **today**, the same on every candle:

| Field | Value |
|---|---|
| `"shares"` | Shares outstanding |
| `"float"` | Shares free to trade, our estimate from the company's own yearly figure |
| `"float_percent"` | The same as a percentage of all shares |
| `"market_cap"` | Shares outstanding times the candle's close |
| `"country"` | Where the company's main office is, in two letters: `"US"`, `"CN"`, `"IL"` (not where it is registered) |
| `"sector"` | US: `"Technology"`, `"Healthcare"`, `"Financials"`, `"Real Estate"`, `"Energy"`, `"Materials"`, `"Utilities"`, `"Industrials"`, `"Consumer"`, `"Communication"`. Egypt: the exchange's sector, such as `"Banks"` |
| `"industry"` | The company's industry in the official US list, such as `"Semiconductors & Related Devices"` |

Official filings of US stocks, by kind: `"any"`, `"8-K"`, `"6-K"` (foreign companies), `"offering"` (registrations and prospectuses to
sell shares or bonds), `"results"`, `"deal"`, `"risk"` (listing notices, bankruptcy, late reports...), `"people"` (management changes),
`"report"` (yearly and quarterly reports):

- `filings(kind, days = 7)`: how many in the last 1 to 90 days. `0` means the company's filings were read and there is none.
- `filing_days(kind = "any")`: whole days since the newest one; `0` is today. It looks back about three months.
- `filing_form(kind = "any")`: the form of the newest one, such as `"8-K"` or `"424B5"`.

A candle knows only what was filed before it ended, so `▲` marks on a chart are honest. These are filings with the regulator, not press
news, and a filing shows up some minutes after it is published. Trading halts and shares to borrow are not available.

**Not known is `none`, never zero.** Funds, coins and currencies have no company. Foreign companies and some with several share
classes have no share count or float. Egyptian stocks have a country and a sector only. Comparisons with `none` are `no`, so such a
symbol is not listed; write `either(company("float"), 0) < 20000000` only if you do want the unknown ones too.

A list of your own, such as symbols with a value from your research, can be written in the script with a map, up to 500 pairs:
`let mine = map("AAPL", 12.5, "TSLA", 3)`, then `match map_has(mine, symbol())` and `column map_get(mine, symbol()) name "Mine"`.

- `screener`, `match`, `column`, `sort` and `percent` are not reserved: older scripts may keep them as names.

Try it in the editor: press Run and the market is scanned; press a symbol to see it on the chart. A saved screener opens in the
screener beside the chart, and can be published in the Store, free or paid, with its code open or closed.

Arabic words: `مرشّح` (or `ماسح`) for the header, `طابق` for `match`, `عمود` for `column`, `رتب تصاعدي` / `رتب تنازلي` for
`sort asc` / `sort desc`, and `نسبة`, `سعر`, `حجم`, `علم` for `percent`, `price`, `volume`, `flag`.

## Part 3. Every built-in series, function and keyword

### Via built-ins (generated, do not edit)

#### Series

| Name | Arabic | Meaning |
|---|---|---|
| `open` | `افتتاح` | Bar open price |
| `high` | `أعلى` | Bar high |
| `low` | `أدنى` | Bar low |
| `close` | `إغلاق` | Bar close |
| `volume` | `حجم` | Bar volume |
| `time` | `وقت` | Bar open time in ms since 1970 (UTC) |
| `bar` | `شمعة` | Bar number, 0 is the oldest loaded bar (the number the legend shows) |
| `median` |  | (high + low) / 2 |
| `typical` |  | (high + low + close) / 3 |
| `last` | `أخيرة` | yes only on the newest bar |
| `position` |  | 1 long, -1 short, 0 flat (experts only) |
| `entry_price` |  | Entry price of the open position, or none (experts only) |
| `bars_in_trade` |  | Bars since the open position was entered (experts only) |
| `equity` |  | Cash plus open position value (experts only) |
| `profit` |  | Open profit of the position (experts only) |

#### Averages and smoothing · المتوسطات والتنعيم

| Function | Meaning | Example |
|---|---|---|
| `avg(x, n)` | Simple average of the last n values. <br>المتوسط البسيط لآخر n قيمة. | `avg(close, 20)` |
| `ema(x, n)` | Exponential average, weight 2/(n+1), seeded with the simple average. <br>المتوسط الأسي بوزن 2/(n+1)، يبدأ من المتوسط البسيط. | `ema(close, 9)` |
| `wma(x, n)` | Linearly weighted average (newest weighs most). <br>المتوسط الموزون خطيًا (الأحدث له الوزن الأكبر). | `wma(close, 10)` |
| `smooth(x, n)` | Wilder smoothing, weight 1/n. <br>تنعيم وايلدر بوزن 1/n. | `smooth(close, 14)` |
| `hull(x, n)` | Fast, low-lag Hull-style average. <br>متوسط سريع قليل التأخير على طريقة هَل. | `hull(close, 16)` |
| `vwap()` | Volume-weighted average price, resets every UTC day. <br>متوسط السعر المرجّح بالحجم، يبدأ من جديد كل يوم (UTC). | `vwap()` |

#### Window statistics · إحصاءات النافذة

| Function | Meaning | Example |
|---|---|---|
| `sum(x, n)` | Sum of the last n values. <br>مجموع آخر n قيمة. |  |
| `highest(x, n)` | Highest of the last n values. <br>أعلى قيمة في آخر n. | `highest(high, 20)` |
| `lowest(x, n)` | Lowest of the last n values. <br>أقل قيمة في آخر n. | `lowest(low, 20)` |
| `stdev(x, n)` | Standard deviation of the last n values. <br>الانحراف المعياري لآخر n قيمة. |  |
| `median_of(x, n)` | Median of the last n values. <br>الوسيط لآخر n قيمة. |  |
| `since_high(x, n)` | Bars since the highest value in the window (0 = this bar). <br>عدد الشموع منذ أعلى قيمة في النافذة (0 = الشمعة الحالية). |  |
| `since_low(x, n)` | Bars since the lowest value in the window. <br>عدد الشموع منذ أقل قيمة في النافذة. |  |

#### Bar to bar · بين الشموع

| Function | Meaning | Example |
|---|---|---|
| `prev(x, k = 1)` | Value of x k bars ago. <br>قيمة x قبل k شمعة. | `prev(close, 3)` |
| `change(x, k = 1)` | x minus its value k bars ago. <br>الفرق بين x وقيمتها قبل k شمعة. |  |
| `pct(x, k = 1)` | Percent change over k bars. <br>نسبة التغير خلال k شمعة. |  |
| `crossup(a, b)` | yes on the bar where a goes from ≤ b to > b. <br>نعم في الشمعة التي تجاوزت فيها a صعودًا فوق b. | `crossup(ema(close, 9), ema(close, 21))` |
| `crossdown(a, b)` | yes on the bar where a goes from ≥ b to < b. <br>نعم في الشمعة التي هبطت فيها a تحت b. |  |
| `rising(x, n)` | x grew on each of the last n bars. <br>ارتفعت x في كل شمعة من آخر n. |  |
| `falling(x, n)` | x dropped on each of the last n bars. <br>انخفضت x في كل شمعة من آخر n. |  |
| `bars_since(cond)` | Bars since cond was last yes (none if never). <br>عدد الشموع منذ آخر مرة كان فيها الشرط نعم. |  |
| `either(x, fallback)` | x, or fallback when x is none. <br>x، أو البديل إن كانت x لاشيء. | `either(prev(close), open)` |

#### Ready-made studies · مؤشرات جاهزة

| Function | Meaning | Example |
|---|---|---|
| `rsi(x, n)` | Relative strength index, 0 to 100. <br>مؤشر القوة النسبية من 0 إلى 100. | `rsi(close, 14)` |
| `atr(n)` | Average true range (Wilder). <br>متوسط المدى الحقيقي. | `atr(14)` |
| `true_range()` | True range of this bar. <br>المدى الحقيقي للشمعة الحالية. |  |
| `macd(x, fast, slow, signal)` | Returns (line, signal, hist). <br>تُرجع (الخط، الإشارة، المدرّج التكراري). | `let (l, s, h) = macd(close, 12, 26, 9)` |
| `bands(x, n, k)` | Standard deviation bands. Returns (upper, middle, lower). <br>نطاقات الانحراف المعياري. تُرجع (العلوي، الأوسط، السفلي). | `let (u, m, d) = bands(close, 20, 2)` |
| `stoch(n, k_smooth, d_smooth)` | Stochastic oscillator. Returns (k, d). <br>مذبذب الاستوكاستيك. يُرجع (k, d). | `let (k, d) = stoch(14, 3, 3)` |
| `adx(n)` | Trend strength. Returns (adx, plus, minus). <br>قوة الاتجاه. تُرجع (adx، الموجب، السالب). | `let (a, p, m) = adx(14)` |
| `cci(n)` | Commodity channel index. <br>مؤشر قناة السلع. |  |
| `mfi(n)` | Money flow index, 0 to 100. <br>مؤشر تدفق الأموال من 0 إلى 100. |  |
| `obv()` | On-balance volume. <br>حجم التوازن. |  |
| `willr(n)` | Williams range, -100 to 0. <br>مؤشر ويليامز من -100 إلى 0. |  |
| `momentum(x, n)` | x minus x n bars ago. <br>x ناقص قيمتها قبل n شمعة. |  |

#### Lists (Via 0.2) · القوائم (ڤيا 0.2)

| Function | Meaning | Example |
|---|---|---|
| `list(a, b, ...)` | A new list, empty or with the given items (up to 1,000 written at once, v0.7). Keep it with `keep` so it lasts across bars. <br>قائمة جديدة فارغة أو تحتوي هذه العناصر (حتى 1000 عنصر مكتوبة مرة واحدة، الإصدار 0.7). احفظها بـ keep لتبقى من شمعة إلى أخرى. | `keep highs = list()` |
| `push(xs, v)` | Add v at the end; returns the new length. <br>يضيف v في النهاية ويُرجع الطول الجديد. | `push(highs, high)` |
| `push_front(xs, v)` | Add v at the start. <br>يضيف v في البداية. |  |
| `pop(xs)` | Remove and return the last item. <br>يزيل آخر عنصر ويُرجعه. |  |
| `pop_front(xs)` | Remove and return the first item. <br>يزيل أول عنصر ويُرجعه. |  |
| `get(xs, i)` | Item i (0 is the first, -1 the last), or none. <br>العنصر رقم i (0 الأول و-1 الأخير)، أو لاشيء. | `get(highs, -1)` |
| `put(xs, i, v)` | Replace item i. <br>يغيّر العنصر رقم i. |  |
| `remove(xs, i)` | Remove item i and return it. <br>يزيل العنصر رقم i ويُرجعه. |  |
| `clear(xs)` | Empty the list. <br>يفرّغ القائمة. |  |
| `len(xs)` | Number of items. <br>عدد العناصر. |  |
| `list_max(xs)` | Largest number in the list. <br>أكبر رقم في القائمة. |  |
| `list_min(xs)` | Smallest number in the list. <br>أصغر رقم في القائمة. |  |
| `list_sum(xs)` | Sum of the numbers in the list. <br>مجموع الأرقام في القائمة. |  |
| `map(key1, value1, key2, value2, ...)` | A new map (v0.7): values by text or number keys, in the order first put. A record is a map with text keys: map("top", high, "bot", low). Keep maps in a kept list for many records. <br>خريطة جديدة (الإصدار 0.7): قيم بمفاتيح نصية أو رقمية، بترتيب أول إضافة. والسجل خريطة بمفاتيح نصية: map("top", high, "bot", low). احفظ الخرائط في قائمة محفوظة لسجلات كثيرة. | `push(obs, map("top", high, "bot", low, "hit", no))` |
| `map_get(m, key, default?)` | The value at a key, or default (none without it) when missing. <br>القيمة عند المفتاح، أو default (أو none) إن لم يوجد. | `map_get(ob, "top")` |
| `map_put(m, key, value)` | Set the value at a key (adds the key when new). <br>يضع القيمة عند المفتاح (ويضيف المفتاح إن كان جديدًا). | `map_put(ob, "hit", yes)` |
| `map_has(m, key)` | yes when the key is in the map. <br>نعم إن كان المفتاح في الخريطة. |  |
| `map_del(m, key)` | Remove a key; gives its value. <br>يحذف مفتاحًا ويُرجع قيمته. |  |
| `map_keys(m)` | The keys as a list. <br>المفاتيح في قائمة. |  |
| `map_values(m)` | The values as a list. <br>القيم في قائمة. |  |
| `map_size(m)` | How many keys the map has. <br>عدد المفاتيح في الخريطة. |  |
| `map_clear(m)` | Empty the map. <br>يُفرغ الخريطة. |  |
| `copy(xs)` | A new list or map with the same items (one level deep), to change without touching the first (v0.7). <br>قائمة أو خريطة جديدة بالعناصر نفسها (مستوى واحد)، لتغييرها دون المساس بالأولى (الإصدار 0.7). | `let c = copy(ob)` |

#### Chart objects and panels (Via 0.2, panels 0.3) · رسومات الشارت واللوحات (ڤيا 0.2، واللوحات 0.3)

| Function | Meaning | Example |
|---|---|---|
| `new_line(bar1, price1, bar2, price2, color?, width?, style?, extend?, show_on_hover?)` | Draw a line between two points and return its id. style: "solid", "dashed", "dotted"; extend: "none", "right", "left", "both". Both points may be after the last bar (bar + 10); the same bar twice gives a vertical line between two prices. At most 3,000 lines; the oldest goes first. show_on_hover = zone (v0.9): drawn only while the pointer is on that box or label. <br>يرسم خطًا بين نقطتين ويُرجع رقمه. الشكل: solid أو dashed أو dotted، والامتداد: none أو right أو left أو both. يمكن أن تقع النقطتان بعد آخر شمعة (bar + 10)، ورقم الشمعة نفسه مرتين يعطي خطًا رأسيًا بين سعرين. 3000 خط على الأكثر، ويُزال الأقدم. ومع show_on_hover = zone (الإصدار 0.9) لا يظهر الخط إلا ما دام المؤشر فوق ذلك الصندوق أو تلك اللافتة. | `new_line(bar - 10, low, bar, high, blue, 2, "dashed")` |
| `new_box(bar1, top, bar2, bottom, color?, fill?, text?, border_width?, border_style?, text_align?, text_valign?, text_color?, text_size?, tooltip?, show_on_hover?, max_size?)` | Draw a filled rectangle and return its id (zones, order blocks, gaps). v0.7: border_width 0 hides the border; text_align "left", "center", "right" and text_valign "top", "middle", "bottom" place its text, so the box needs no separate label. v0.9: tooltip = "First line\nSecond line" shows that text while the pointer is on the box (a tap on phones), up to 40 lines and 3,000 characters. v0.10: text_size = "auto" makes the text fit the box at any zoom, up to max_size ("huge" without it), and hides it when it is too small to read. <br>يرسم مستطيلًا ملوّنًا ويُرجع رقمه (مناطق، أوردر بلوك، فجوات). الإصدار 0.7: border_width = 0 يخفي الحد، وtext_align ("left" أو "center" أو "right") وtext_valign ("top" أو "middle" أو "bottom") تحدد مكان النص، فلا يحتاج الصندوق لافتة منفصلة. الإصدار 0.9: ‏tooltip = "السطر الأول\nالسطر الثاني" يعرض هذا النص ما دام المؤشر فوق الصندوق (وباللمس على الهاتف)، حتى 40 سطرًا و3000 حرف. الإصدار 0.10: مع text_size = "auto" يأخذ النص حجمه من الصندوق عند أي تكبير، حتى max_size (وهو "huge" دونه)، ويختفي حين يصغر عن أن يُقرأ. | `new_box(bar - 3, high, bar, low, blue, fade(blue, 0.15), "OB", 0, "solid", "center", "middle")` |
| `layer(id, n)` | Draw an object above those with a lower layer (-5..5, 0 without it), v0.7. On the same layer: boxes, then lines, then labels. <br>يرسم العنصر فوق العناصر ذات الطبقة الأقل (من -5 إلى 5، و0 دونها)، الإصدار 0.7. وفي الطبقة نفسها: الصناديق ثم الخطوط ثم اللافتات. | `layer(bos_line, 2)` |
| `heat(bar, price_low, price_high, value, max, color?, opacity?)` | One cell of a heatmap (v0.6): a block one bar wide from price_low to price_high, stronger the closer value is to max (none at 0). No border; it sits behind the candles and other objects. Up to 40,000 cells (v0.6.3); the oldest go first. opacity (v0.6.2, 0 to 1) sets the strongest cell's opacity, from fully clear to fully solid <br>خلية واحدة من خريطة حرارية (الإصدار 0.6): مستطيل بعرض شمعة واحدة من price_low إلى price_high، يقوى لونه كلما اقتربت value من max (ولا يُرسم عند الصفر). بلا إطار، ويظهر خلف الشموع والعناصر الأخرى. حتى 40,000 خلية (الإصدار 0.6.3)، ويُزال الأقدم. | `heat(bar, p, p + step, size, biggest, gold)` |
| `hbar(price_low, price_high, size, color?, side?, text?)` | One bar of a horizontal histogram on price levels (v0.6), such as a volume or liquidity profile: from the chart's right edge (side "right") or left edge ("left"), size 0 to 1 of the histogram's width (a quarter of the chart). Up to 6,000 histogram bars (v0.6.3); draw them on the last bar. <br>عمود واحد من هيستوجرام أفقي على مستويات السعر (الإصدار 0.6)، مثل بروفايل الحجم أو السيولة: من الحافة اليمنى للشارت (side = "right") أو اليسرى ("left")، وsize من 0 إلى 1 من عرض الهيستوجرام (ربع الشارت). حتى 6,000 عمود (الإصدار 0.6.3)، وارسمها عند آخر شمعة. | `if last then hbar(p, p + step, size / biggest, blue)` |
| `hbar_at(bar, price_low, price_high, bars, color?, text?, start_offset?)` | A horizontal histogram bar that starts at any bar (v0.6.1) and is `bars` bars long (fractions allowed), so each session can have its own profile. start_offset (v0.6.3) moves its start, in bars from the bar's centre (fractions allowed; without it the bar starts at the candle's left edge, -0.5), so a footprint row can be split: sells with length w and start_offset -w, buys with length w and start_offset 0. A bar here counts toward the 6,000 histogram bars a script may keep. <br>عمود هيستوجرام أفقي يبدأ من أي شمعة (الإصدار 0.6.1) وطوله bars شمعة (يقبل الكسور)، فيكون لكل جلسة بروفايل خاص بها. وstart_offset (الإصدار 0.6.3) يحرّك بدايته بعدد شموع من منتصف الشمعة (يقبل الكسور؛ وبدونه يبدأ من حافة الشمعة اليسرى، أي -0.5)، فيمكن تقسيم صف الفوتبرنت: البيع بطول w وstart_offset يساوي -w، والشراء بطول w وstart_offset يساوي 0. ويُحسب ضمن 6000 عمود يحتفظ بها السكربت. | `hbar_at(bar, 2650, 2651, 0.4, blue, none, 0)` |
| `marker(bar, price, shape?, size?, color?, tip?, show_text?)` | A small marker at a bar and price (v0.6.1): shape "circle", "up", "down", "diamond" or "square", size 3 to 44 pixels; show_text = true (v0.6.2) also writes the tip beside the marker all the time. Its tip (up to 80 characters) shows in the script's legend when the cursor is on its bar. Up to 3,000 markers. <br>علامة صغيرة عند شمعة وسعر (الإصدار 0.6.1): الشكل "circle" أو "up" أو "down" أو "diamond" أو "square"، والحجم من 3 إلى 44 بكسل؛ ومع show_text = true (الإصدار 0.6.2) يُكتب النص بجوار العلامة دائمًا. ويظهر نصها (حتى 80 حرفًا) في سطر السكربت عند وقوف المؤشر على شمعتها. حتى 3000 علامة. | `marker(bar, 2651.5, "up", 8, blue, "Large buy 40")` |
| `hbar_px(price_low, price_high, right_px, width_px, color?, text?)` | A horizontal histogram bar placed in pixels (v0.6.2): its right end right_px pixels (0 to 2,000) from the chart's right edge and width_px pixels wide (0 to 1,000), so a profile keeps its place and size at any zoom or scroll. <br>عمود هيستوجرام أفقي مكانه بالبكسل (الإصدار 0.6.2): طرفه الأيمن على بعد right_px بكسل (0 إلى 2000) من حافة الشارت اليمنى، وعرضه width_px بكسل (0 إلى 1000)، فيبقى البروفايل في مكانه وبحجمه مع أي تكبير أو تمرير. | `hbar_px(2650, 2651, 20, 80, blue, "1.2K")` |
| `text_px(right_px, price, text, color?, size?, mono?)` | A text at a price whose right end sits right_px pixels from the chart's right edge (v0.6.2), for labels next to a pixel-placed profile. size: "tiny" to "huge" or 0..4; mono = true (v0.6.3) uses a fixed-width font. <br>نص عند سعر، طرفه الأيمن على بعد right_px بكسل من حافة الشارت اليمنى (الإصدار 0.6.2)، لكتابة أسماء بجوار بروفايل مثبّت بالبكسل. الحجم من tiny إلى huge أو من 0 إلى 4؛ ومع mono = true (الإصدار 0.6.3) يُكتب بخط ثابت العرض. | `text_px(110, 2650, "Max pain", gold)` |
| `new_label(bar, price, text, color?, where?, text_color?, size?, mono?, tooltip?, show_on_hover?, max_size?)` | Write text at a point; where is "above", "below", "center", "right" or "left". A see-through color (none) shows the text alone. size (Via 0.5): "tiny", "small", "normal", "large", "huge" or 0..4. mono = true (v0.6.3): a fixed-width font, so columns of numbers or letters line up. tooltip and show_on_hover (v0.9) work as in new_box and new_line. v0.10: size = "auto" makes the text and its background grow and shrink with the candles, up to max_size ("huge" without it), and hides them when they are too small to read. <br>يكتب نصًا عند نقطة؛ الموضع above أو below أو center أو right أو left. إن كان اللون شفافًا (none) يظهر النص وحده. الحجم (ڤيا 0.5): tiny أو small أو normal أو large أو huge أو من 0 إلى 4. ومع mono = true (الإصدار 0.6.3) يُكتب بخط ثابت العرض فتصطف أعمدة الأرقام أو الحروف. ويعمل tooltip وshow_on_hover (الإصدار 0.9) كما في new_box وnew_line. الإصدار 0.10: مع size = "auto" يكبر النص وخلفيته ويصغران مع الشموع، حتى max_size (وهو "huge" دونه)، ويختفيان حين يصغران عن أن يُقرآ. | `new_label(bar, high, "HH", none, "above", gold, "large")` |
| `move(id, bar1, price1, bar2?, price2?)` | Move an object's points. <br>يحرّك نقاط الرسمة. |  |
| `stretch(id, bar2)` | Move only the right end, e.g. keep a box running to the current bar. <br>يحرّك الطرف الأيمن فقط، كأنك تمدّ صندوقًا حتى الشمعة الحالية. | `stretch(zone, bar)` |
| `retext(id, text)` | Change a label's or box's text. <br>يغيّر نص اللافتة أو الصندوق. |  |
| `retip(id, text)` | Change the hover text (tooltip) of a box or a label (v0.9), for example on every candle while a trade is open; none removes it. <br>يغيّر النص الذي يظهر عند المرور (tooltip) على صندوق أو لافتة (الإصدار 0.9)، مثلًا مع كل شمعة ما دامت الصفقة مفتوحة؛ وnone تحذفه. | `retip(zone, "Entry " + to_text(entry, 2) + "\nBest " + to_text(best, 1) + "R")` |
| `recolor(id, color, fill?)` | Change an object's colors. <br>يغيّر ألوان الرسمة. |  |
| `restyle(id, width?, style?, extend?, text_size?)` | Change a line's width (1-4), style or extend, or the text size of a label or a box, after it was drawn (Via 0.5). none leaves that part as it was. <br>يغيّر سُمك الخط (1-4) أو شكله أو امتداده، أو حجم نص اللافتة أو الصندوق بعد رسمها (ڤيا 0.5). none تترك الجزء كما هو. | `restyle(id, 2, "dashed", "right")` |
| `erase(id or list)` | Delete an object. Given a list of ids (Via 0.5), deletes every object in it and empties the list: the way to redraw a set of lines on the last bar. <br>يحذف الرسمة. وإذا أُعطي قائمة أرقام (ڤيا 0.5) يحذف كل رسماتها ويفرغ القائمة: هكذا تُعاد رسم مجموعة خطوط على آخر شمعة. | `erase(ids)` |
| `erase_all(type?)` | Delete every object the script drew so far, or only one type: "line", "box", "label", "vline", "hline", "circle" (Via 0.5). <br>يحذف كل ما رسمه السكربت حتى الآن، أو نوعًا واحدًا فقط: line أو box أو label أو vline أو hline أو circle (ڤيا 0.5). | `if last then erase_all("label")` |
| `exists(id)` | yes while the object is on the chart. <br>نعم ما دامت الرسمة موجودة. |  |
| `x1_of(id)` | Bar of an object's first point. <br>شمعة أول نقطة في الرسمة. |  |
| `y1_of(id)` | Price of an object's first point. <br>سعر أول نقطة في الرسمة. |  |
| `x2_of(id)` | Bar of an object's second point. <br>شمعة النقطة الثانية في الرسمة. |  |
| `y2_of(id)` | Price of an object's second point. <br>سعر النقطة الثانية في الرسمة. |  |
| `cell(row, col, text, color?, background?, align?, size?, bold?, mono?)` | Write one cell of the first dashboard panel (rows 0-29, columns 0-11). The panel shows the values from the newest bar. align: "left" (default), "center", "right"; size: "tiny", "small", "normal", "large", "huge" (default: the panel's size); bold: yes or no; mono (v0.6.3): yes for a fixed-width font. <br>يكتب خلية في لوحة البيانات الأولى (صفوف 0-29، أعمدة 0-11). تعرض اللوحة قيم آخر شمعة. المحاذاة: left (الافتراضي) أو center أو right؛ والحجم: tiny أو small أو normal أو large أو huge (الافتراضي حجم اللوحة)؛ والخط العريض: yes أو no؛ وmono (الإصدار 0.6.3): yes لخط ثابت العرض. | `cell(0, 0, "Trend"); cell(0, 1, up ? "Up" : "Down", white, blue, "center")` |
| `panel(where, size?)` | Where the first panel sits: "top_right" (default), "top_left", "top_center", "bottom_right", "bottom_left", "bottom_center", "middle_left", "middle_center" or "middle_right"; size "small" (default), "medium", "large" or "xlarge" (or 0..3). On phones a panel starts folded into a small button the member taps to open. <br>موضع اللوحة الأولى: top_right (الافتراضي) أو top_left أو top_center أو bottom_right أو bottom_left أو bottom_center أو middle_left أو middle_center أو middle_right؛ والحجم small (الافتراضي) أو medium أو large أو xlarge (أو 0..3). وعلى الهاتف تبدأ اللوحة مطويّة في زر صغير يفتحها العضو بلمسة. | `panel("top_right", "large")` |
| `new_panel(where, size?)` | One more panel with its own place, size and columns (up to 8 panels per script, the first one included). Returns the panel's number for cell_in() and the functions below; the first panel is 0. Each new_panel() line makes one panel, so it can run on every bar. Panels in the same place stack one under the other. <br>ينشئ لوحة إضافية لها موضعها وحجمها وأعمدتها الخاصة (حتى 8 لوحات في السكربت مع الأولى). يُرجع رقم اللوحة لاستعماله في cell_in() والدوال التالية؛ واللوحة الأولى رقمها 0. كل سطر new_panel() ينشئ لوحة واحدة فقط، فلا بأس أن يعمل على كل شمعة. واللوحات في الموضع نفسه تُرصّ بعضها تحت بعض. | `let trades = new_panel("bottom_right")` |
| `cell_in(panel, row, col, text, color?, background?, align?, size?, bold?, mono?)` | Like cell(), in the given panel. <br>مثل cell()، لكن في اللوحة المحددة. | `cell_in(trades, 0, 0, "Entry", gray, none, "center", "small", yes)` |
| `cell_style(panel, row, col, align?, size?, bold?, mono?)` | Change one cell's look without rewriting it; none keeps a part as it was. mono (v0.6.3): yes for a fixed-width font. <br>يغيّر شكل خلية دون إعادة كتابتها؛ وnone تُبقي الجزء كما هو. وmono (الإصدار 0.6.3): yes لخط ثابت العرض. | `cell_style(0, 0, 0, "center", "large", yes)` |
| `merge_cells(panel, row1, col1, row2, col2)` | Merge the cells from (row1, col1) to (row2, col2) into one; the top-left cell's text and colours fill it, e.g. a title across all columns. <br>يدمج الخلايا من (row1, col1) إلى (row2, col2) في خلية واحدة؛ ويملؤها نص الخلية العليا اليسرى وألوانها، كعنوان يمتد على كل الأعمدة. | `merge_cells(trades, 0, 0, 0, 7)` |
| `panel_frame(panel, frame_color?, frame_width?, border_color?, border_width?)` | The panel's outer frame (width 0-6) and the lines between its cells (width 0-4). Width 0 hides a line. Without it: a thin frame and no lines between cells. <br>إطار اللوحة الخارجي (سُمك 0-6) والخطوط بين خلاياها (سُمك 0-4). السُّمك 0 يُخفي الخط. وبدونها: إطار رفيع ولا خطوط بين الخلايا. | `panel_frame(trades, gray, 1, fade(gray, 0.4), 1)` |
| `panel_clear(panel)` | Empty a panel (its place, size and frame stay), e.g. before writing a trade log that may have fewer rows than before. <br>يُفرغ اللوحة (يبقى موضعها وحجمها وإطارها)، مثلًا قبل كتابة سجل صفقات قد تقل صفوفه عن السابق. | `panel_clear(trades)` |

#### Drawing tools (tool scripts) and bars by number · أدوات الرسم (سكربت tool) والشموع بأرقامها

| Function | Meaning | Example |
|---|---|---|
| `vline(bar, text?, color?, style?, width?)` | A vertical line at a bar number with its text at the top. Bars after the last one work too (time cycles). <br>خط رأسي عند رقم شمعة ونصه في الأعلى. يعمل أيضًا على الشموع بعد آخر شمعة (الدورات الزمنية). | `vline(a_bar + 34, "34", blue, "dashed")` |
| `hline(price, text?, color?, style?, width?, from_bar?)` | A horizontal level with its text on the right. With from_bar it starts at that bar instead of running across the chart. <br>مستوى أفقي ونصه على اليمين. إن أُعطي from_bar بدأ من تلك الشمعة بدل أن يمتد على عرض الشارت. | `hline(a_price * 1.0618, "61.8", gold)` |
| `new_circle(bar1, price1, bar2, price2, color?, fill?)` | A circle centred on the first point that passes through the second; it stays round when zooming. <br>دائرة مركزها النقطة الأولى وتمر بالنقطة الثانية، وتبقى مستديرة عند التكبير. | `new_circle(a_bar, a_price, b_bar, b_price, blue)` |
| `bar_time(bar)` | Time of any bar number in ms, counted on at the chart's bar spacing after the last bar. <br>وقت أي رقم شمعة بالمللي ثانية، ويُحسب بعد آخر شمعة بالمسافة نفسها بين الشموع. |  |
| `bar_date(bar, tz?)` | Date of a bar as text: "2026-11-30" on daily charts and above, "2026-11-30 14:00" below. <br>تاريخ الشمعة نصًا: "2026-11-30" على اليومي وما فوقه، و"2026-11-30 14:00" على ما دونه. | `bar_date(a_bar + 55, 2)` |
| `high_between(bar1, bar2)` | Highest high from bar1 to bar2 (both included). <br>أعلى سعر من الشمعة bar1 إلى الشمعة bar2 (شاملتين). | `high_between(a_bar, b_bar)` |
| `low_between(bar1, bar2)` | Lowest low from bar1 to bar2 (both included). <br>أدنى سعر من الشمعة bar1 إلى الشمعة bar2 (شاملتين). |  |
| `bar_open(bar)` | The open of any loaded bar by its number (v0.7), read straight from the candles, so a drawing tool needs no lists of past values. none for a bar not loaded or after the bar running. <br>افتتاح أي شمعة محمّلة برقمها (الإصدار 0.7)، يُقرأ من الشموع مباشرة، فلا تحتاج أداة الرسم إلى قوائم بالقيم السابقة. ويكون none لشمعة غير محمّلة أو بعد الشمعة الجاري حسابها. |  |
| `bar_high(bar)` | The high of any loaded bar by its number (v0.7), read straight from the candles, so a drawing tool needs no lists of past values. none for a bar not loaded or after the bar running. <br>أعلى سعر أي شمعة محمّلة برقمها (الإصدار 0.7)، يُقرأ من الشموع مباشرة، فلا تحتاج أداة الرسم إلى قوائم بالقيم السابقة. ويكون none لشمعة غير محمّلة أو بعد الشمعة الجاري حسابها. |  |
| `bar_low(bar)` | The low of any loaded bar by its number (v0.7), read straight from the candles, so a drawing tool needs no lists of past values. none for a bar not loaded or after the bar running. <br>أدنى سعر أي شمعة محمّلة برقمها (الإصدار 0.7)، يُقرأ من الشموع مباشرة، فلا تحتاج أداة الرسم إلى قوائم بالقيم السابقة. ويكون none لشمعة غير محمّلة أو بعد الشمعة الجاري حسابها. |  |
| `bar_close(bar)` | The close of any loaded bar by its number (v0.7), read straight from the candles, so a drawing tool needs no lists of past values. none for a bar not loaded or after the bar running. <br>إغلاق أي شمعة محمّلة برقمها (الإصدار 0.7)، يُقرأ من الشموع مباشرة، فلا تحتاج أداة الرسم إلى قوائم بالقيم السابقة. ويكون none لشمعة غير محمّلة أو بعد الشمعة الجاري حسابها. | `bar_close(a_bar + 3) > a_price` |
| `bar_volume(bar)` | The volume of any loaded bar by its number (v0.7), read straight from the candles, so a drawing tool needs no lists of past values. none for a bar not loaded or after the bar running. <br>حجم أي شمعة محمّلة برقمها (الإصدار 0.7)، يُقرأ من الشموع مباشرة، فلا تحتاج أداة الرسم إلى قوائم بالقيم السابقة. ويكون none لشمعة غير محمّلة أو بعد الشمعة الجاري حسابها. |  |
| `bar_hour(bar, tz?)` | The hour of any bar's open (v0.7), future bars too; tz is hours from UTC or a zone name such as "America/New_York". <br>الساعة لافتتاح أي شمعة (الإصدار 0.7)، والشموع القادمة أيضًا؛ وtz فرق الساعات عن UTC أو اسم منطقة زمنية مثل "America/New_York". | `bar_hour(k, "America/New_York") == 9` |
| `bar_minute(bar, tz?)` | The minute of any bar's open (v0.7), future bars too; tz is hours from UTC or a zone name such as "America/New_York". <br>الدقيقة لافتتاح أي شمعة (الإصدار 0.7)، والشموع القادمة أيضًا؛ وtz فرق الساعات عن UTC أو اسم منطقة زمنية مثل "America/New_York". |  |
| `bar_weekday(bar, tz?)` | The day of the week (1 = Monday ... 7 = Sunday) of any bar's open (v0.7), future bars too; tz is hours from UTC or a zone name such as "America/New_York". <br>يوم الأسبوع (1 = الاثنين حتى 7 = الأحد) لافتتاح أي شمعة (الإصدار 0.7)، والشموع القادمة أيضًا؛ وtz فرق الساعات عن UTC أو اسم منطقة زمنية مثل "America/New_York". |  |
| `time_bar(time)` | The bar number at a time in ms (the bar it falls in), counted on past the last bar, so a future date gets a future bar. <br>رقم الشمعة عند وقت بالمللي ثانية (الشمعة التي يقع فيها)، ويُحسب بعد آخر شمعة أيضًا، فيعطي التاريخ القادم شمعة قادمة. | `vline(time_bar(next_moon(time, 0.5)), "Full moon")` |

#### Astronomy (moon and planets) · الفلك (القمر والكواكب)

| Function | Meaning | Example |
|---|---|---|
| `moon_phase(time?)` | Moon phase from 0 to 1: 0 new moon, 0.25 first quarter, 0.5 full moon, 0.75 last quarter. Default time: this bar. <br>طور القمر من 0 إلى 1: 0 محاق، 0.25 تربيع أول، 0.5 بدر، 0.75 تربيع أخير. الوقت الافتراضي: وقت الشمعة. | `moon_phase() > 0.45 and moon_phase() < 0.55` |
| `next_moon(time, phase)` | Time in ms of the next new (0), first quarter (0.25), full (0.5) or last quarter (0.75) moon after a time. Within a few hours of the published times. <br>وقت المحاق (0) أو التربيع الأول (0.25) أو البدر (0.5) أو التربيع الأخير (0.75) التالي بعد وقت معيّن، بالمللي ثانية. الفرق عن الأوقات المنشورة ساعات قليلة. | `next_moon(time, 0)` |
| `planet(name, time?, helio?)` | Ecliptic longitude 0..360 of "sun", "moon", "mercury" ... "pluto" (or the Arabic names), tropical, as seen from Earth; helio = yes for the view from the Sun. Error well under 1 degree, 1800-2050. <br>خط طول البرج من 0 إلى 360 لـ "sun" و"moon" و"mercury" حتى "pluto" (أو أسمائها بالعربية)، استوائي ومن الأرض، وhelio = yes للرؤية من الشمس. الخطأ أقل كثيرًا من درجة واحدة بين 1800 و2050. | `planet("mars")` |
| `retrograde(name, time?)` | yes while the planet moves backwards as seen from Earth (never for the sun and moon). <br>yes ما دام الكوكب في حركة تراجعية كما تُرى من الأرض (لا تنطبق على الشمس والقمر). | `retrograde("mercury")` |

#### Text, time and higher timeframes (Via 0.2) · النصوص والوقت والأطر الزمنية الأعلى (ڤيا 0.2)

| Function | Meaning | Example |
|---|---|---|
| `option_text(input)` | The text of the choice an options input has (v0.7), e.g. "BOS"; the input itself is the choice's number (0, 1, ...). <br>نص الاختيار في مدخل له اختيارات (الإصدار 0.7)، مثل "BOS"؛ أما المدخل نفسه فهو رقم الاختيار (0، 1، ...). | `new_label(bar, high, option_text(kind))` |
| `to_text(x, digits?)` | A number as text. "+" also joins text: "RSI " + to_text(r, 1). <br>يحوّل الرقم إلى نص. وعلامة + تصل النصوص: "RSI " + to_text(r, 1). | `to_text(close, 2)` |
| `hour(tz?)` | Hour the bar opened; tz is hours from UTC (2 for Cairo winter). <br>ساعة افتتاح الشمعة؛ tz فرق الساعات عن UTC (2 للقاهرة في الشتاء). | `hour(2)` |
| `minute(tz?)` | Minute the bar opened. <br>دقيقة افتتاح الشمعة. |  |
| `weekday(tz?)` | Day of the week, 1 = Monday ... 7 = Sunday. <br>يوم الأسبوع، من 1 = الاثنين حتى 7 = الأحد. |  |
| `monthday(tz?)` | Day of the month. <br>يوم الشهر. |  |
| `month(tz?)` | Month, 1 to 12. <br>الشهر من 1 إلى 12. |  |
| `year(tz?)` | Year. <br>السنة. |  |
| `in_session(start, end, tz?)` | yes when the bar opens inside a daily window given as hhmm; windows may cross midnight. <br>نعم إن افتُتحت الشمعة داخل فترة يومية مكتوبة hhmm؛ ويمكن أن تتجاوز الفترة منتصف الليل. | `in_session(1500, 1800, 2)` |
| `bar_minutes()` | The chart's timeframe in minutes. <br>الإطار الزمني للشارت بالدقائق. |  |
| `symbol()` | The chart's symbol as text, upper case, such as "XAUUSD". <br>رمز الشارت نصًا بحروف كبيرة، مثل "XAUUSD". | `new_label(bar, high, symbol())` |
| `symbol_has(text)` | yes when the chart's symbol contains the text (any case). <br>نعم إن احتوى رمز الشارت على النص (بأي حالة أحرف). | `symbol_has("XAU") or symbol_has("GOLD")` |
| `other(symbol, field, back = 0)` | Another symbol's "open", "high", "low", "close", "volume" or "time" on the chart's timeframe: its newest candle that opened at or before this bar (back 1 is its candle before that). The symbol is written in quotes or comes from a symbol input (input pair = symbol "US30"); up to 4 symbols. none when Chartavia has no candles for it. <br>قيمة "open" أو "high" أو "low" أو "close" أو "volume" أو "time" لرمز آخر على إطار الشارت الزمني: أحدث شمعة له افتُتحت عند هذه الشمعة أو قبلها (back = 1 الشمعة التي قبلها). يُكتب الرمز بين علامتي تنصيص أو يأتي من مدخل رمز (input pair = symbol "US30")؛ وحتى 4 رموز. وتكون none إن لم تتوفر شموع لهذا الرمز على شارتاڤيا. | `other("US500", "high")` |
| `feed(name, field, back = 0)` | A value from your own data feed (v0.6): data you push to Chartavia from your server (options walls, real CVD, large trades...) for the chart's symbol. It gives the newest point you sent before the next bar opened (back 1 is the bar before). The name is written in quotes; up to 4 feeds. Only scripts you publish read your feeds. none when there is no data for this symbol. <br>قيمة من مصدر بياناتك الخاص (الإصدار 0.6): بيانات ترسلها إلى شارتاڤيا من خادمك (جدران الأوبشن، CVD حقيقي، الصفقات الكبيرة...) لرمز الشارت. تعطي أحدث نقطة أرسلتها قبل افتتاح الشمعة التالية (back = 1 الشمعة السابقة). يُكتب الاسم بين علامتي تنصيص؛ وحتى 4 مصادر. لا يقرأ مصادرك إلا السكربتات التي تنشرها أنت. وتكون none إن لم تتوفر بيانات لهذا الرمز. | `feed("gex", "call_wall")` |
| `feed_levels(name, back = 0)` | Price levels from your own levels feed (v0.6): at this bar, a list of levels (up to 3,000, v0.6.3) your server sent, each [price, value] or, when the feed has several value names (v0.6.1), [price, v1, v2, ...] up to 16 values (at most 24,000 numbers a point in all), such as liquidity by price or open interest by strike. An empty list when there is no data. Read a pair with get(get(levels, k), 0) for the price and 1 for the value. <br>مستويات سعر من مصدر المستويات الخاص بك (الإصدار 0.6): عند هذه الشمعة قائمة مستويات (حتى 3000، الإصدار 0.6.3) أرسلها خادمك، كل مستوى [السعر، القيمة]، أو [السعر، ق1، ق2، ...] حتى 16 قيمة (وبحد 24,000 رقم في النقطة كلها) إذا كان للمصدر عدة أسماء قيم (الإصدار 0.6.1)، مثل السيولة عند كل سعر أو العقود المفتوحة عند كل سعر تنفيذ. وتكون قائمة فارغة إن لم تتوفر بيانات. اقرأ الزوج بـ get(get(levels, k), 0) للسعر و1 للقيمة. | `let lv = feed_levels("liq")` |
| `feed_events(name, back = 0, keep = "oldest")` | Events from your own events feed (v0.6.1): the events your server sent inside this bar, oldest first, each [time, price, size, side, extra1, ...] (side 1 buy, -1 sell, 0 unknown), at most 2,000 (v0.6.2); keep chooses which survive when the bar has more: "oldest", "newest" or "largest" by size. An empty list when there are none. Numbers only, such as large trades or unusual options activity. <br>أحداث من مصدر الأحداث الخاص بك (الإصدار 0.6.1): الأحداث التي أرسلها خادمك داخل هذه الشمعة، الأقدم أولًا، كل حدث [الوقت، السعر، الحجم، الجانب، رقم_إضافي1، ...] (الجانب 1 شراء و-1 بيع و0 غير معروف)، بحد أقصى 2000 (الإصدار 0.6.2)؛ وتحدد keep أيها يبقى إن زادت: "oldest" الأقدم أو "newest" الأحدث أو "largest" الأكبر حجمًا. وتكون قائمة فارغة إن لم توجد أحداث. أرقام فقط، مثل الصفقات الكبيرة أو نشاط الأوبشن غير المعتاد. | `let ev = feed_events("big")` |
| `feed_events_sum(name, back = 0, min_size = 0)` | Totals over ALL of this bar's events, not only the 2,000 feed_events() gives (v0.6.3): [buy_size, sell_size, buy_count, sell_count, events] (side 1 buy, -1 sell; events with side 0 count in events only). Events smaller than min_size are left out. Chartavia adds them up, so the script never walks the events; each call costs one operation per 10 events. <br>مجاميع كل أحداث هذه الشمعة، لا الـ 2000 التي تعطيها feed_events() فقط (الإصدار 0.6.3): [حجم_الشراء، حجم_البيع، عدد_الشراء، عدد_البيع، عدد_الأحداث] (الجانب 1 شراء و-1 بيع؛ والأحداث بجانب 0 تُعد في عدد الأحداث فقط). وتُستبعد الأحداث الأصغر من min_size. تجمعها شارتاڤيا فلا يمر السكربت على الأحداث؛ وتكلف كل مرة عملية واحدة لكل 10 أحداث. | `let s = feed_events_sum("tape", 0, 10)` |
| `feed_events_hist(name, back, bucket)` | ALL of this bar's events summed per price bucket (v0.6.3): a list of [price, buy_size, sell_size], lowest price first, where price is the bucket's low end (bucket wide). Up to 3,000 buckets in one bar; use a bigger bucket if there are more. Each call costs one operation per 10 events. <br>كل أحداث هذه الشمعة مجموعة لكل شريحة سعرية (الإصدار 0.6.3): قائمة من [السعر، حجم_الشراء، حجم_البيع]، الأقل سعرًا أولًا، والسعر هو بداية الشريحة (عرضها bucket). حتى 3000 شريحة في الشمعة؛ واستخدم شريحة أكبر إن زادت. وتكلف كل مرة عملية واحدة لكل 10 أحداث. | `let rows = feed_events_hist("tape", 0, 0.25)` |
| `events_dropped(name, back = 0)` | How many of this bar's events feed_events() leaves out because the bar has more than 2,000 (v0.6.2), so the script can show it. <br>عدد أحداث هذه الشمعة التي تتركها feed_events() لأن الشمعة فيها أكثر من 2000 حدث (الإصدار 0.6.2)، ليعرضه السكربت. | `let lost = events_dropped("big")` |
| `company(field)` | What is known of the company behind a US or Egyptian stock (v0.14, screeners only): "shares", "float" (an estimate), "float_percent", "market_cap", "country" (two letters, where its main office is), "sector" or "industry". As of today, the same on every candle. none when it is not known, never zero: funds, and the share counts of foreign companies. <br>ما هو معروف عن الشركة صاحبة السهم الأمريكي أو المصري (الإصدار 0.14، في المرشّحات فقط): "shares" عدد الأسهم، أو "float" الأسهم الحرة (تقدير)، أو "float_percent" نسبتها، أو "market_cap" القيمة السوقية، أو "country" الدولة بحرفين حيث مقرها الرئيسي، أو "sector" القطاع، أو "industry" النشاط. القيمة كما هي اليوم وواحدة على كل الشموع. تعيد none إن لم تكن معروفة، ولا تعيد صفرًا أبدًا: مثل الصناديق، وعدد أسهم الشركات الأجنبية. | `match company("float") < 20000000` |
| `filings(kind, days = 7)` | How many official filings a US company made in the last 1 to 90 days (v0.14, screeners only). Kinds: "any", "8-K", "6-K", "offering", "results", "deal", "risk", "people", "report". 0 means its filings were read and there is none; none means they are not known. <br>عدد الإفصاحات الرسمية لشركة أمريكية في آخر 1 إلى 90 يومًا (الإصدار 0.14، في المرشّحات فقط). الأنواع: "any" الكل، و‎"8-K"، و‎"6-K"، و"offering" الطروحات، و"results" النتائج، و"deal" الصفقات، و"risk" المخاطر، و"people" الإدارة، و"report" التقارير الدورية. القيمة 0 تعني أن إفصاحاتها قُرئت ولا يوجد شيء، وnone تعني أنها غير معروفة. | `match filings("offering", 30) == 0` |
| `filing_days(kind = "any")` | Whole days since the company's newest official filing of this kind (v0.14, screeners only); 0 is today. none when there is none in about three months, or when it is not known. <br>عدد الأيام الكاملة منذ أحدث إفصاح رسمي للشركة من هذا النوع (الإصدار 0.14، في المرشّحات فقط)، و0 تعني اليوم. تعيد none إن لم يوجد إفصاح خلال نحو ثلاثة أشهر أو لم يكن معروفًا. | `column filing_days("8-K") name "Days since 8-K"` |
| `filing_form(kind = "any")` | The form of the company's newest official filing of this kind, as text such as "8-K" or "424B5" (v0.14, screeners only). <br>نموذج أحدث إفصاح رسمي للشركة من هذا النوع، نصًا مثل ‎"8-K" أو ‎"424B5" (الإصدار 0.14، في المرشّحات فقط). | `column filing_form() name "Last filing"` |
| `ops_used()` | Operations this run has used so far (v0.6.2). <br>عدد العمليات التي استهلكها التشغيل حتى الآن (الإصدار 0.6.2). | `let u = ops_used()` |
| `ops_left()` | Operations left before the run's limit (v0.6.2): draw less detail when it gets low instead of stopping. <br>العمليات المتبقية قبل حد التشغيل (الإصدار 0.6.2): ارسم تفاصيل أقل عندما تقل بدل أن يتوقف السكربت. | `let fine = ops_left() > 500000` |
| `fmt_time(ms, pattern = "yyyy-MM-dd HH:mm", tz = "UTC")` | A time as text (v0.6.2), in UTC, a number of hours from UTC, or a named zone with daylight saving: America/New_York, America/Chicago, Europe/London, Europe/Berlin, Africa/Cairo, Asia/Riyadh, Asia/Dubai, Asia/Kolkata, Asia/Singapore, Asia/Hong_Kong, Asia/Tokyo, Australia/Sydney. Tokens: yyyy MM dd HH mm ss. <br>وقت في صورة نص (الإصدار 0.6.2) بتوقيت UTC، أو بفارق ساعات عنه، أو بمنطقة زمنية مسماة مع التوقيت الصيفي، مثل America/New_York وAfrica/Cairo. الرموز: yyyy MM dd HH mm ss. | `let t = fmt_time(time, "HH:mm", "America/New_York")` |
| `trading_day(ms, start_hour = 17, tz = "America/New_York")` | The trading day a time belongs to, as a number yyyymmdd (v0.6.2). A session that opens at start_hour 12 or later belongs to the next date (futures style); an earlier open belongs to the same date. Daylight saving is followed. <br>يوم التداول الذي ينتمي إليه وقت، رقمًا بالشكل yyyymmdd (الإصدار 0.6.2). الجلسة التي تبدأ في الساعة 12 أو بعدها تنتمي إلى التاريخ التالي (كالعقود الآجلة)، والأبكر تنتمي إلى التاريخ نفسه، مع مراعاة التوقيت الصيفي. | `let day = trading_day(time)` |
| `htf_eval(minutes, fn, back = 1)` | Runs one of your functions (no arguments) on higher-timeframe bars built from the chart's bars (v0.7), so its averages, prev() and pivots work on that timeframe. Gives its value on the last finished higher-timeframe bar (back 1), never the one forming. The function may use inputs, candle values and functions only. <br>تشغّل دالة من دوالك (بلا مُعطيات) على شموع إطار زمني أعلى مبنية من شموع الشارت (الإصدار 0.7)، فتعمل متوسطاتها وprev() والقمم والقيعان على ذلك الإطار. تعطي قيمتها عند آخر شمعة مكتملة في الإطار الأعلى (back = 1)، لا الشمعة التي تتكوّن. ولا تستخدم الدالة إلا المدخلات وقيم الشموع والدوال. | `htf_eval(240, h4_trend)` |
| `htf_count(minutes)` | How many finished higher-timeframe bars the chart's bars make so far (v0.7), to hide a timeframe that has too little history. <br>عدد شموع الإطار الأعلى المكتملة التي تكوّنها شموع الشارت حتى الآن (الإصدار 0.7)، لإخفاء إطار ليس له تاريخ كافٍ. | `htf_count(1440) >= 20` |
| `htf_bars(field, minutes, count = 1000, closed = false)` | A list of the candles of another timeframe from its own history (v0.10), oldest first, however few candles the chart shows: "time", "open", "high", "low", "close" or "volume" of its 5, 10, 15, 30, 60, 120, 180, 240, 360, 720 or 1440-minute candles. The last item is the candle still forming; closed = true gives finished candles only. Never anything from the future. Up to 7 timeframes a script; check len() first. <br>قائمة بشموع إطار زمني آخر من تاريخه هو (الإصدار 0.10)، من الأقدم إلى الأحدث، مهما قلّت شموع الشارت: "time" أو "open" أو "high" أو "low" أو "close" أو "volume" لشموع 5 أو 10 أو 15 أو 30 أو 60 أو 120 أو 180 أو 240 أو 360 أو 720 أو 1440 دقيقة. وآخر عنصر هو الشمعة التي ما زالت تتكوّن، ومع closed = true تأتي الشموع المكتملة فقط. ولا يأتي شيء من المستقبل أبدًا. حتى 7 أطر زمنية في السكربت، وافحص len() أولًا. | `let c = htf_bars("close", 240, 200)` |
| `htf_run(minutes, my_fn, back = 1)` | Like htf_eval, but over that timeframe's own history (v0.10): runs your function, with no arguments, on its candles and gives the value on the last finished one (back = 2 the one before). ema(close, 200) on the daily works on a 5-minute chart. The same timeframes as htf_bars. <br>مثل htf_eval، لكن على تاريخ ذلك الإطار الزمني نفسه (الإصدار 0.10): تشغّل دالتك التي بلا مُعطيات على شموعه وتعطي قيمتها عند آخر شمعة مكتملة (وback = 2 التي قبلها). فتعمل ema(close, 200) على اليومي وأنت على شارت 5 دقائق. والأطر الزمنية هي نفسها في htf_bars. | `let t = htf_run(1440, trend)` |
| `ltf(field, minutes, back = 0)` | A list of the smaller candles inside each bar (v0.8), oldest first: "time", "open", "high", "low", "close" or "volume" of its 1, 3, 5, 15, 30 or 60-minute candles. On a 15-minute chart, 1 gives up to fifteen values. The list is empty where there are no smaller candles, so check len() first. Up to 2 smaller timeframes a script. <br>قائمة بالشموع الأصغر داخل كل شمعة (الإصدار 0.8)، من الأقدم إلى الأحدث: "time" أو "open" أو "high" أو "low" أو "close" أو "volume" لشموع 1 أو 3 أو 5 أو 15 أو 30 أو 60 دقيقة. فعلى شارت 15 دقيقة تعطي 1 حتى خمس عشرة قيمة. وتكون القائمة فارغة حيث لا تتوفر شموع أصغر، فافحص len() أولًا. حتى إطارين أصغر في السكربت. | `let c = ltf("close", 1)` |
| `htf(field, minutes, back = 0)` | Open, high, low or close of a higher-timeframe bar built from the chart's bars. back 0 is the bar still forming (never future data), 1 the last finished one. <br>افتتاح أو أعلى أو أدنى أو إغلاق شمعة من إطار زمني أعلى مبنية من شموع الشارت. back = 0 الشمعة التي ما زالت تتكوّن (دون بيانات مستقبلية)، و1 آخر شمعة اكتملت. | `htf("high", 1440, 1)` |

#### Pending orders (Via 0.13) · الأوامر المعلّقة (ڤيا 0.13)

| Function | Meaning | Example |
|---|---|---|
| `waiting_buy(tag?)` | Price of the buy order that waits (buy limit, buy stop), or none. The tag is only for experts with option max_positions. <br>سعر أمر الشراء المنتظر (buy limit أو buy stop) أو لاشيء. الوسم للخبراء التي تستخدم option max_positions فقط. | `waiting_buy()` |
| `waiting_sell(tag?)` | Price of the sell order that waits (sell limit, sell stop), or none. <br>سعر أمر البيع المنتظر (sell limit أو sell stop) أو لاشيء. | `waiting_sell()` |

#### Several trades in one expert (Via 0.12) · عدة صفقات في خبير واحد (ڤيا 0.12)

| Function | Meaning | Example |
|---|---|---|
| `position(tag)` | 1 long, -1 short, 0 flat, for the trade with this tag. Needs option max_positions. <br>1 شراء، -1 بيع، 0 بدون صفقة، للصفقة التي تحمل هذا الوسم. تحتاج إلى option max_positions. | `position("breakout") == 0` |
| `entry_price(tag)` | Entry price of the trade with this tag, or none. <br>سعر دخول الصفقة التي تحمل هذا الوسم أو لاشيء. | `entry_price("breakout")` |
| `bars_in_trade(tag)` | Bars since the trade with this tag was entered. <br>عدد الشموع منذ دخول الصفقة التي تحمل هذا الوسم. | `bars_in_trade("breakout") > 30` |
| `profit(tag)` | Open profit of the trade with this tag. Without brackets, profit is that of all the open trades. <br>الربح غير المحقق للصفقة التي تحمل هذا الوسم. ومن دون أقواس يكون profit ربح كل الصفقات المفتوحة. | `profit("breakout") > 0` |
| `open_trades()` | How many trades are open now. <br>عدد الصفقات المفتوحة الآن. | `open_trades() < 3` |

#### Math · الرياضيات

| Function | Meaning | Example |
|---|---|---|
| `abs(x)` | Absolute value. <br>القيمة المطلقة. |  |
| `min(a, b, ...)` | Smallest value. <br>أصغر قيمة. |  |
| `max(a, b, ...)` | Largest value. <br>أكبر قيمة. |  |
| `round(x, digits = 0)` | Round to digits after the point. <br>تقريب لعدد من الخانات العشرية. |  |
| `floor(x)` | Round down. <br>تقريب لأسفل. |  |
| `ceil(x)` | Round up. <br>تقريب لأعلى. |  |
| `sqrt(x)` | Square root. <br>الجذر التربيعي. |  |
| `log(x)` | Natural logarithm. <br>اللوغاريتم الطبيعي. |  |
| `exp(x)` | e to the power x. <br>e أُس x. |  |
| `pow(a, b)` | a to the power b (same as a ^ b). <br>a أُس b (مثل a ^ b). |  |
| `clamp(x, lo, hi)` | Keep x between lo and hi. <br>حصر x بين lo و hi. |  |
| `sign(x)` | -1, 0 or 1. <br>-1 أو 0 أو 1. |  |
| `fade(color, alpha)` | Same color with opacity 0..1. <br>اللون نفسه بشفافية من 0 إلى 1. | `fade(blue, 0.4)` |

#### Arabic function names

- `متوسط` = `avg`
- `متوسط_أسي` = `ema`
- `سابق` = `prev`
- `تقاطع_صاعد` = `crossup`
- `تقاطع_هابط` = `crossdown`
- `أعلى_قيمة` = `highest`
- `أدنى_قيمة` = `lowest`
- `مجموع` = `sum`
- `انحراف` = `stdev`
- `قوة_نسبية` = `rsi`
- `مدى_حقيقي` = `atr`
- `قيمة_مطلقة` = `abs`
- `تقريب` = `round`
- `أكبر` = `max`
- `أصغر` = `min`
- `قائمة` = `list`
- `أضف` = `push`
- `اسحب` = `pop`
- `عنصر` = `get`
- `عدد` = `len`
- `خط_جديد` = `new_line`
- `صندوق_جديد` = `new_box`
- `لافتة_جديدة` = `new_label`
- `حرّك` = `move`
- `امسح` = `erase`
- `امسح_الكل` = `erase_all`
- `نسق` = `restyle`
- `غيّر_التلميح` = `retip`
- `خلية` = `cell`
- `لوحة` = `panel`
- `لوحة_جديدة` = `new_panel`
- `خلية_في` = `cell_in`
- `تنسيق_خلية` = `cell_style`
- `دمج_خلايا` = `merge_cells`
- `إطار_لوحة` = `panel_frame`
- `امسح_لوحة` = `panel_clear`
- `نص` = `to_text`
- `ساعة` = `hour`
- `فريم_أعلى` = `htf`
- `خط_رأسي` = `vline`
- `خط_أفقي` = `hline`
- `دائرة_جديدة` = `new_circle`
- `تاريخ_شمعة` = `bar_date`
- `أعلى_بين` = `high_between`
- `أدنى_بين` = `low_between`
- `الرمز` = `symbol`
- `الرمز_يحوي` = `symbol_has`
- `صفقات_مفتوحة` = `open_trades`
- `شراء_معلق` = `waiting_buy`
- `بيع_معلق` = `waiting_sell`
- `رمز_آخر` = `other`
- `الشركة` = `company`
- `إفصاحات` = `filings`
- `أيام_الإفصاح` = `filing_days`
- `نموذج_الإفصاح` = `filing_form`
- `بيانات_خاصة` = `feed`
- `مستويات_خاصة` = `feed_levels`
- `خلية_حرارة` = `heat`
- `عمود_أفقي` = `hbar`
- `عمود_أفقي_عند` = `hbar_at`
- `علامة_حدث` = `marker`
- `أحداث_خاصة` = `feed_events`
- `أحداث_محذوفة` = `events_dropped`
- `مجموع_أحداث` = `feed_events_sum`
- `توزيع_أحداث` = `feed_events_hist`
- `عمليات_مستخدمة` = `ops_used`
- `عمليات_متبقية` = `ops_left`
- `صيغة_وقت` = `fmt_time`
- `يوم_تداول` = `trading_day`
- `شموع_فريم_أعلى` = `htf_bars`
- `تشغيل_فريم_أعلى` = `htf_run`
- `عمود_بكسل` = `hbar_px`
- `نص_بكسل` = `text_px`
- `شمعة_الوقت` = `time_bar`
- `افتتاح_شمعة` = `bar_open`
- `أعلى_شمعة` = `bar_high`
- `أدنى_شمعة` = `bar_low`
- `إغلاق_شمعة` = `bar_close`
- `حجم_شمعة` = `bar_volume`
- `ساعة_شمعة` = `bar_hour`
- `دقيقة_شمعة` = `bar_minute`
- `يوم_شمعة` = `bar_weekday`
- `دالة_فريم_أعلى` = `htf_eval`
- `خريطة` = `map`
- `ضع_في_خريطة` = `map_put`
- `من_خريطة` = `map_get`
- `في_خريطة` = `map_has`
- `احذف_من_خريطة` = `map_del`
- `مفاتيح_خريطة` = `map_keys`
- `قيم_خريطة` = `map_values`
- `حجم_خريطة` = `map_size`
- `أفرغ_خريطة` = `map_clear`
- `نسخة` = `copy`
- `طبقة` = `layer`
- `نص_اختيار` = `option_text`
- `عدد_فريم_أعلى` = `htf_count`
- `فريم_أصغر` = `ltf`
- `طور_القمر` = `moon_phase`
- `القمر_التالي` = `next_moon`
- `كوكب` = `planet`
- `تراجع` = `retrograde`

#### Keywords and their Arabic spellings

| Keyword | All spellings |
|---|---|
| `indicator` | `indicator` `مؤشر` |
| `expert` | `expert` `خبير` |
| `tool` | `tool` `أداة` `اداة` |
| `overlay` | `overlay` `على_السعر` |
| `input` | `input` `مدخل` |
| `option` | `option` `خيار` |
| `info` | `info` `معلومة` |
| `let` | `let` `اجعل` |
| `keep` | `keep` `احفظ` |
| `fn` | `fn` `دالة` |
| `if` | `if` `إذا` `اذا` |
| `then` | `then` `إذن` `اذن` |
| `elif` | `elif` `وإلا_إذا` `والا_اذا` |
| `else` | `else` `وإلا` `والا` |
| `end` | `end` `نهاية` |
| `repeat` | `repeat` `كرر` |
| `while` | `while` `طالما` |
| `break` | `break` `اقطع` |
| `continue` | `continue` `تخط` |
| `return` | `return` `أرجع` `ارجع` |
| `from` | `from` `من` |
| `to` | `to` `إلى` `الى` |
| `draw` | `draw` `ارسم` |
| `level` | `level` `مستوى` |
| `mark` | `mark` `علامة` |
| `above` | `above` `فوق` |
| `below` | `below` `تحت` |
| `paint` | `paint` `لوّن` `لون` |
| `alert` | `alert` `نبّه` `نبه` |
| `buy` | `buy` `اشتر` `اشتري` |
| `sell` | `sell` `بع` `بيع` |
| `exit` | `exit` `اخرج` |
| `stop` | `stop` `وقف` |
| `target` | `target` `هدف` |
| `name` | `name` `باسم` |
| `color` | `color` `بلون` |
| `width` | `width` `بسمك` |
| `as` | `as` `كـ` |
| `dashed` | `dashed` `متقطع` |
| `and` | `and` `و` |
| `or` | `or` `أو` `او` |
| `not` | `not` `ليس` |
| `yes` | `yes` `true` `نعم` |
| `no` | `no` `false` `لا` |
| `none` | `none` `لاشيء` |

## Part 4. Common mistakes

### Common mistakes in Via (and the fix)

Every item below was checked against the real Via engine. When a script fails, the editor shows
the line and column of the problem, in English and Arabic.

#### Syntax from other languages

| Wrong | Right | Why |
|---|---|---|
| `close[1]` | `prev(close)` or `prev(close, 1)` | Via has no `[ ]` indexing. |
| `plot(x)` / `study("T")` | `draw x` / `indicator "T"` | Via has its own keywords. |
| `ta.sma(close, 20)` | `avg(close, 20)` | No namespaces. See the function list. |
| `var x = 0` | `keep x = 0` | `keep` is the value that lasts across bars. |
| `x = x + 1` | `x := x + 1` | `:=` changes a `let` (on this bar, Via 0.5) or a `keep` (lasts across bars). `=` only defines. |
| `if (a > b) { ... }` | `if a > b then` ... `end` | No braces; blocks end with `end`. |
| `a > b && c` | `a > b and c` | Logic words are `and`, `or`, `not`. |
| `x = 1; y = 2` | two lines | No semicolons, one statement per line. |
| `// comment` | `# comment` | Comments start with `#`. |
| `true` / `false` | `yes` / `no` (both work) | |
| `na`, `nz(x, 0)` | `none`, `either(x, 0)` | |
| `for i = 0 to 9` | `repeat i from 0 to 9` ... `end` | |
| `while x > 1` + indented lines | `while x > 1` ... `end` | Via 0.5; at most 5,000 turns per bar. |
| `f(x) =>` + indented lines | `fn f(x)` ... `return value` ... `end` | Via 0.5; `fn f(x) = expr` for one expression. |
| `input.string("A", options=[...])` then `kind == "A"` | `input kind = "A" "Kind" options "A\|B"` then `kind == "A"` | Via 0.5; the text must be one of the choices. |

#### Missing values (`none`)

- The first bars of a window have no value: `avg(close, 20)` is `none` on the first 19 bars.
- Any math with `none` gives `none`; any comparison with `none` gives `no`.
- So `x == none` is **never** true. To test for a missing value use `not (x == x)`, or fill it
  with `either(x, fallback)`, or start a `keep` at `0` and test `== 0`.

#### Where statements may go

- `draw` and `level` must be at the top level, never inside `if` or `repeat`.
  To draw only on some bars: `draw cond ? value : none`.
- `input`, `option`, `info` and `fn` must be at the top level too.
- `mark`, `paint`, `alert`, orders and chart-object calls may go anywhere (usually inside `if`).
- Trading (`buy`, `sell`, `exit`, `stop`, `target`, `option`, `position`...) works only in an `expert`.
  An `indicator` can never trade.

#### Stateful functions inside `if`

`prev`, `ema`, `rsi`, `atr`, `highest`, `crossup`, `macd`, `htf` and the other window functions keep
their own history. When their input is bar data or a top-level `let`, they catch up on bars where
their line did not run. When their input is itself computed only inside an `if`, it has gaps and the
result is wrong. The simple rule that is always right: compute them in a top-level `let` and use the
name inside the `if`.

```via
indicator "Rule: stateful calls at the top level" overlay

let trend = ema(close, 50)
let high5 = prev(high, 5)
let upCross = crossup(close, trend)

if upCross then
  new_label(bar, high, to_text(high5, 2), none, "above", gray)
end
```

The condition of a top-level `if` runs on every bar, so `if crossup(a, b) then` is also fine.

#### Several return values

`macd`, `bands`, `stoch` and `adx` return several series. Unpack them with exactly that many names:

```via
let (line, signal, hist) = macd(close, 12, 26, 9)
let (upper, middle, lower) = bands(close, 20, 2)      # upper first
let (k, d) = stoch(14, 3, 3)
let (adxValue, plusDi, minusDi) = adx(14)             # adx first
```

#### Names

- A name cannot be defined twice, and cannot reuse a built-in or keyword: `close`, `high`, `low`,
  `open`, `volume`, `time`, `bar`, `last`, `median`, `typical`, `avg`, `ema`, `blue`, `gold`...
- Words that are keywords even though they look like names: `name`, `color`, `width`, `as`,
  `dashed`, `level`, `mark`, `paint`, `alert`, `stop`, `target`, `exit`, `from`, `to`, `end`,
  `input`, `option`, `info`, `above`, `below`. Use `stopPrice`, `targetPrice`, `lineWidth`...
- Names are case-sensitive. Arabic names work.
- `fn` must be defined before the line that uses it.

#### Loops and lists

- `repeat i from a to b` includes both ends and **counts down when a > b**. On an empty list,
  `repeat k from 0 to len(xs) - 1` runs for `k = 0` and `k = -1`. Guard it:
  `if len(xs) > 0 then` ... `end`.
- When you remove items while walking a list, walk backwards: `repeat k from len(xs) - 1 to 0`.
- Make lists with `keep xs = list()` (a `let` list would be new on every bar).
- At most 5,000 loop steps per bar and 5 million operations per run.

#### Marks, labels and objects

- `mark`, lines, boxes and labels each keep the **newest** 3,000 and remove the oldest; they never stop a script.
- `draw` and `level` are different: more than 32 of either is an error. For many lines or price levels use
  `new_line(...)`, `hline(...)` and `new_label(...)`, in a loop if needed.
- Keep an object's id with `keep id = none` so you can `move`, `stretch`, `retext`, `recolor` or
  `erase` it later. Calls on an erased or `none` id do nothing, and `exists(id)` tells you if it is still there.
- Points are a bar number and a price. `bar` is this bar, `bar - 5` five bars back, `bar + 10`
  ten bars into the future.

#### Signals that fire every bar

`close > lvl` is yes on every bar above the level. For a one-time signal use
`crossup(close, lvl)` or `cond and not prev(cond)`.

#### Look-ahead

`close > highest(high, 20)` can never be true: this bar's own high is in the window. Compare with
the window that ends one bar earlier: `close > prev(highest(high, 20))`. `htf(field, minutes, 1)`
is the last finished higher-timeframe bar; `htf(field, minutes)` is the bar still forming.

#### Another timeframe with too little history

`htf()`, `htf_eval()` and `htf_count()` build the higher timeframe from the chart's bars: a 5-minute chart holds only a few
days, so a daily `ema(close, 50)` there stays `none`. Read the timeframe's own candles instead with `htf_run()` or `htf_bars()`:

```via
fn average() = ema(close, 50)
draw htf_run(1440, average) name "Daily average" as steps
```

The minutes are a number or a number input, never a computed value or a loop's counter: `htf_bars("close", 60 * k)` is an error.
The last item of `htf_bars()` is the candle still forming; pass `true` as the 4th value for finished candles only.

#### Reading the smaller candles inside a bar

`ltf("close", 1)` is a list, not a number, and it can be empty (old bars, or a timeframe that does not fit the chart).
`get(ltf("close", 1), 14)` stops the script when a quiet bar holds fewer candles. Go by the length:

```via
let c = ltf("close", 1)
let first = len(c) > 0 ? get(c, 0) : none
```

#### Experts

- `buy` and `sell` alone fill at the **next bar's open**, not at this bar's close. To enter at a price, write a pending order
  (Via 0.13): `buy limit p` (lower), `buy stop p` (a breakout), the same for `sell`. It waits from the next bar.
- A pending order stays until it fills. Add `expires 10`, or `cancel` when the setup is over; `exit` does not take it back.
- `buy stop 105` is an entry at 105. A stop loss is `stop 105` on a line of its own, after the order.
- `stop` and `target` written on the same bar as `buy`/`sell` apply to the new trade. Written while a
  trade is open, they move that trade's stop or target. If both are hit inside one bar, the stop wins.
- `buy` while already long does nothing. `sell` while long closes the long and
  opens a short, unless `option shorts = no`.
- `buy 50` means 50% of equity. Sizes above 100 are capped at 100.
- Two strategies in one expert, a buy and a sell together, or adding to a trade need `option max_positions = N` (up to 10) and
  a `tag` on **every** order, stop and target: `buy tag "a"`, `stop p tag "a"`. Then ask `position("a") == 0`, not `position == 0`:
  without brackets it reads the trade that has no tag.
- With `max_positions`, `exit` alone closes every trade; `exit tag "a"` closes one.
- The open trades share the account: with `max_positions = 2` and `size = 100` the second trade finds nothing left and is
  skipped. Leave `size` out (each trade then takes its equal share) or make the sizes add up to 100.
- A backtest is a test on past data, never a promise of profit.

#### Colours

Named colours (`blue white ink gray sky gold sand rose mint violet`) adapt to light and dark mode.
Hex colours (`#1f4fd1`, `#1f4fd180` with opacity) are used exactly as written. `fade(color, 0.3)`
sets opacity. `none` or `#rrggbb00` is see-through.

## Part 5. Pine Script to Via

### Moving from Pine Script to Via

Many traders already know Pine Script. This page maps the common Pine ideas to Via so you (or your AI
assistant) can rewrite an idea in Via. Via is a different, smaller language: rewrite the logic, do not
copy lines. Only port code you wrote yourself or code whose licence allows it.

#### Script header and settings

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

#### Values and variables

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

#### Built-in data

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

#### Technical functions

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

#### Drawing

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

#### Lists (arrays)

| Pine | Via |
|---|---|
| `var a = array.new_float()` | `keep a = list()` |
| `array.push` / `array.unshift` | `push` / `push_front` |
| `array.pop` / `array.shift` | `pop` / `pop_front` |
| `array.get(a, i)` / `array.set` / `array.remove` | `get(a, i)` (`-1` = last) / `put` / `remove` |
| `array.size` / `array.clear` | `len` / `clear` |
| `array.max` / `array.min` / `array.sum` | `list_max` / `list_min` / `list_sum` |

#### Alerts

| Pine | Via |
|---|---|
| `alertcondition(cond, "T", "msg")` / `alert("msg")` | `if cond then alert "msg {close}"` |
| `str.tostring(close)` inside the message | `{close}` or `{anyLetName}` placeholders |

#### Strategies (experts)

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

#### Not available in Via (yet)

Another symbol on a different timeframe than the chart (`other()` reads the chart's timeframe, `ltf()`, `htf_bars()` and `htf_run()` the chart's symbol), tick data, `bgcolor`/`fill`, plot offsets, polylines, matrices and maps,
user-defined types and methods, libraries/imports, recursion (a function calling itself), and changing a past bar's plot.
Write around them or keep the idea simpler.

#### Example: a Pine indicator with `while`, functions, drawing arrays and text options (Via 0.5)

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

## Part 6. Examples: Basics

### two-averages

Two moving averages with cross marks

متوسطان متحركان مع علامات التقاطع

```via
# en: Two moving averages with cross marks
# ar: متوسطان متحركان مع علامات التقاطع

indicator "Two averages" overlay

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
```

### rsi-zones

RSI with zones and colored line

مؤشر القوة النسبية مع مناطق وتلوين

```via
# en: RSI with zones and colored line
# ar: مؤشر القوة النسبية مع مناطق وتلوين

indicator "RSI zones"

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
```

### bands-squeeze

Volatility bands with squeeze highlight

نطاقات التذبذب مع إبراز الانضغاط

```via
# en: Volatility bands with squeeze highlight
# ar: نطاقات التذبذب مع إبراز الانضغاط

indicator "Bands squeeze" overlay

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
```

### macd-columns

MACD with colored histogram

ماكد مع مدرّج تكراري ملوّن

```via
# en: MACD with colored histogram
# ar: ماكد مع مدرّج تكراري ملوّن

indicator "MACD columns"

input fast = 12
input slow = 26
input signal = 9

let (line, sig, hist) = macd(close, fast, slow, signal)
let growing = hist > prev(hist)

draw hist name "Histogram" as columns color hist >= 0 ? (growing ? blue : fade(blue, 0.5)) : (growing ? fade(rose, 0.5) : rose)
draw line name "MACD" color white
draw sig name "Signal" color gold
level 0 color fade(gray, 0.5)
```

### trailing-trend

ATR trailing trend line (uses keep)

خط اتجاه متحرك بالـ ATR (باستخدام keep)

```via
# en: ATR trailing trend line (uses keep)
# ar: خط اتجاه متحرك بالـ ATR (باستخدام keep)

indicator "Trailing trend" overlay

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
```

### arabic

A full script written in Arabic

سكربت كامل مكتوب بالعربية

```via
# en: A full script written in Arabic
# ar: سكربت كامل مكتوب بالعربية

مؤشر "اتجاه السعر" على_السعر

مدخل الفترة = 50 "فترة المتوسط" 5..400

اجعل المتوسط = متوسط(إغلاق, الفترة)
اجعل فوقه = إغلاق > المتوسط

ارسم المتوسط باسم "المتوسط" بلون فوقه ? أزرق : رمادي بسمك 2

إذا تقاطع_صاعد(إغلاق, المتوسط) إذن
  علامة تحت "صعود" بلون أزرق
  نبّه "تجاوز السعر المتوسط صعودًا عند {إغلاق}"
نهاية
```

### swing-structure

Swing structure with zones and a panel (Via 0.2)

هيكل القمم والقيعان مع مناطق ولوحة (ڤيا 0.2)

```via
# en: Swing structure with zones and a panel (Via 0.2)
# ar: هيكل القمم والقيعان مع مناطق ولوحة (ڤيا 0.2)

indicator "Swing structure" overlay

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
```

### gann-two-points

Gann angles from two points you pick on the chart

زوايا جان من نقطتين تختارهما على الشارت

```via
# en: Gann angles from two points you pick on the chart
# ar: زوايا جان من نقطتين تختارهما على الشارت

indicator "Gann angles from two points" overlay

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
```

### tool-time-cycles

Drawing tool: Fibonacci time cycles from a low and a high

أداة رسم: دورات فيبوناتشي الزمنية من قاع وقمة

```via
# en: Drawing tool: Fibonacci time cycles from a low and a high
# ar: أداة رسم: دورات فيبوناتشي الزمنية من قاع وقمة

tool "Fibonacci time cycles"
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
```

### tool-swing-levels

Drawing tool: your own retracement levels from a swing

أداة رسم: مستويات تصحيح تختارها أنت من موجة

```via
# en: Drawing tool: your own retracement levels from a swing
# ar: أداة رسم: مستويات تصحيح تختارها أنت من موجة

tool "Swing levels"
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
```

### tool-square-of-nine

Drawing tool: square-of-nine price levels from one point

أداة رسم: مستويات مربع التسعة من نقطة واحدة

```via
# en: Drawing tool: square-of-nine price levels from one point
# ar: أداة رسم: مستويات مربع التسعة من نقطة واحدة

tool "Square of nine levels"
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
```

### tool-moon-cycles

Drawing tool: new and full moons and Mercury retrograde from one point

أداة رسم: المحاق والبدر وتراجع عطارد من نقطة واحدة

```via
# en: Drawing tool: new and full moons and Mercury retrograde from one point
# ar: أداة رسم: المحاق والبدر وتراجع عطارد من نقطة واحدة

tool "Moon cycles"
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
```

### smt-divergence

SMT divergence against another symbol (other())

دايفرجنس SMT مقارنة برمز آخر (other())

```via
# en: SMT divergence against another symbol (other())
# ar: دايفرجنس SMT مقارنة برمز آخر (other())

indicator "SMT divergence" overlay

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
```

### screener-strong-volume

Screener: Egyptian stocks rising with strong volume

مرشّح: أسهم مصرية صاعدة بحجم تداول قوي

```via
# en: Screener: Egyptian stocks rising with strong volume
# ar: مرشّح: أسهم مصرية صاعدة بحجم تداول قوي

screener "Rising with strong volume"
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
```

### screener-pullback

Screener: oversold inside a rising trend

مرشّح: تشبع بيعي داخل اتجاه صاعد

```via
# en: Screener: oversold inside a rising trend
# ar: مرشّح: تشبع بيعي داخل اتجاه صاعد

screener "Oversold in a rising trend"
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
```

### screener-breakout

Screener: closing above the highest high

مرشّح: إغلاق فوق أعلى قمة

```via
# en: Screener: closing above the highest high
# ar: مرشّح: إغلاق فوق أعلى قمة

screener "Breakout"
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
```

### screener-small-float

Screener: small float with no recent offering

مرشّح: أسهم حرة قليلة دون طرح حديث

```via
# en: Screener: small float with no recent offering
# ar: مرشّح: أسهم حرة قليلة دون طرح حديث

screener "Small float, no recent offering"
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
```

### expert-average-cross

Expert: trade the average cross

خبير: تداول تقاطع المتوسطات

```via
# en: Expert: trade the average cross
# ar: خبير: تداول تقاطع المتوسطات

expert "Average cross"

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
```

### expert-rsi-reversion

Expert: RSI mean reversion with stop and target

خبير: الارتداد بمؤشر القوة النسبية مع وقف وهدف

```via
# en: Expert: RSI mean reversion with stop and target
# ar: خبير: الارتداد بمؤشر القوة النسبية مع وقف وهدف

expert "RSI reversion"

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
```

### trade-report-on-hover

Trade report on hover

تقرير الصفقة عند المرور عليها

```via
# en: Trade report on hover
# ar: تقرير الصفقة عند المرور عليها

indicator "Trade report on hover" overlay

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
  retip(zone, "Long, " + bar_date(x1_of(zone)) + "\nEntry " + to_text(entry, 2) + ", stop " + to_text(entry - r, 2) + "\nBest so far: " + to_text(best, 2) + "R\n" + (stopped ? "🔴 Stopped" : done ? "🟢 All targets reached" : "🟡 Still open"))
  if stopped or done then open_trade := no
end
```

### inside-each-candle

Buying and selling inside each candle

الشراء والبيع داخل كل شمعة

```via
# en: Buying and selling inside each candle
# ar: الشراء والبيع داخل كل شمعة

indicator "Buying and selling inside each candle"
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
```

### timeframes-dashboard

Seven timeframes on one dashboard

سبعة أطر زمنية في لوحة واحدة

```via
# en: Seven timeframes on one dashboard
# ar: سبعة أطر زمنية في لوحة واحدة

indicator "Seven timeframes dashboard" overlay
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
```

### text-follows-zoom

Text that follows the zoom

نص يتبع تكبير الشارت

```via
# en: Text that follows the zoom
# ar: نص يتبع تكبير الشارت

indicator "Text that follows the zoom" overlay
input side = 5 "Candles on each side" 2..20

let top = prev(high, side)
let low_point = prev(low, side)
let size_of = atr(14)

if top == highest(high, 2 * side + 1) then
  new_label(bar - side, top, "High", blue, "above", size = "auto", max_size = "large")
  new_box(bar - side, top, bar + side, top - size_of / 2, blue, fade(blue, 0.12), "Supply", text_align = "center", text_valign = "middle", text_size = "auto")
end
if low_point == lowest(low, 2 * side + 1) then new_label(bar - side, low_point, "Low", rose, "below", size = "auto", max_size = "large")
```

### expert-two-strategies

Two strategies in one expert, each with its own trade

استراتيجيتان في خبير واحد، لكل منهما صفقتها

```via
# en: Two strategies in one expert, each with its own trade
# ar: استراتيجيتان في خبير واحد، لكل منهما صفقتها

expert "Two strategies"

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
```

### expert-pending-breakout

Expert: pending orders on both sides of a range

خبير: أوامر معلّقة على جهتي النطاق

```via
# en: Expert: pending orders on both sides of a range
# ar: خبير: أوامر معلّقة على جهتي النطاق

expert "Range breakout with pending orders"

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
```

### expert-breakout

Expert: channel breakout with ATR stop

خبير: اختراق القناة مع وقف بالـ ATR

```via
# en: Expert: channel breakout with ATR stop
# ar: خبير: اختراق القناة مع وقف بالـ ATR

expert "Channel breakout"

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
```

### expert-macd-cross

Expert: MACD signal-line cross

خبير: تقاطع MACD مع خط الإشارة

```via
# en: Expert: MACD signal-line cross
# ar: خبير: تقاطع MACD مع خط الإشارة

expert "MACD cross"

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
```

### expert-bollinger-reversion

Expert: Bollinger Bands reversion

خبير: الارتداد من نطاقات بولينجر

```via
# en: Expert: Bollinger Bands reversion
# ar: خبير: الارتداد من نطاقات بولينجر

expert "Bollinger reversion"

option capital = 10000
option fee = 0.1

input length = 20 "Length" 5..200
input dev = 2 "Std dev" 0.5..5

let (upper, middle, lower) = bands(close, length, dev)
draw upper name "Upper" color fade(blue, 0.6)
draw lower name "Lower" color fade(blue, 0.6)

if crossup(close, lower) then buy
if crossdown(close, upper) then sell
```

### expert-stoch-cross

Expert: Stochastic cross in the zones

خبير: تقاطع الاستوكاستيك في مناطق التشبع

```via
# en: Expert: Stochastic cross in the zones
# ar: خبير: تقاطع الاستوكاستيك في مناطق التشبع

expert "Stochastic cross"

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
```

### expert-keltner-breakout

Expert: Keltner channel breakout

خبير: اختراق قناة كيلتنر

```via
# en: Expert: Keltner channel breakout
# ar: خبير: اختراق قناة كيلتنر

expert "Keltner breakout"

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
```

### expert-momentum

Expert: momentum turns

خبير: تحول الزخم

```via
# en: Expert: momentum turns
# ar: خبير: تحول الزخم

expert "Momentum"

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
```

### expert-inside-bar

Expert: inside bar breakout

خبير: اختراق الشمعة الداخلية

```via
# en: Expert: inside bar breakout
# ar: خبير: اختراق الشمعة الداخلية

expert "Inside bar"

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
```

### expert-outside-bar

Expert: outside bar

خبير: الشمعة الخارجية

```via
# en: Expert: outside bar
# ar: خبير: الشمعة الخارجية

expert "Outside bar"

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
```

### expert-consecutive

Expert: consecutive up and down closes

خبير: الإغلاقات المتتالية صعودًا وهبوطًا

```via
# en: Expert: consecutive up and down closes
# ar: خبير: الإغلاقات المتتالية صعودًا وهبوطًا

expert "Consecutive closes"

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
```

### expert-price-channel

Expert: price channel

خبير: القناة السعرية

```via
# en: Expert: price channel
# ar: خبير: القناة السعرية

expert "Price channel"

option capital = 10000
option fee = 0.1

input length = 20 "Length" 5..200

let top = prev(highest(high, length))
let bottom = prev(lowest(low, length))
draw top name "Top" color fade(blue, 0.7) as steps
draw bottom name "Bottom" color fade(rose, 0.7) as steps

if close > top then buy
if close < bottom then sell
```

### expert-ma-price

Expert: price crosses its average

خبير: تقاطع السعر مع متوسطه

```via
# en: Expert: price crosses its average
# ar: خبير: تقاطع السعر مع متوسطه

expert "Price and average"

option capital = 10000
option fee = 0.1

input length = 50 "Average length" 2..400

let a = avg(close, length)
draw a name "Average" color blue

if crossup(close, a) then buy
if crossdown(close, a) then sell
```

### expert-rsi-midline

Expert: RSI crosses 50

خبير: تقاطع مؤشر القوة النسبية مع 50

```via
# en: Expert: RSI crosses 50
# ar: خبير: تقاطع مؤشر القوة النسبية مع 50

expert "RSI midline"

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
```

### expert-pivot-reversal

Expert: pivot reversal

خبير: الارتداد من القمم والقيعان

```via
# en: Expert: pivot reversal
# ar: خبير: الارتداد من القمم والقيعان

expert "Pivot reversal"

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
```

### expert-adx-trend

Expert: ADX trend filter

خبير: الاتجاه بفلتر ADX

```via
# en: Expert: ADX trend filter
# ar: خبير: الاتجاه بفلتر ADX

expert "ADX trend"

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
```

## Part 6. Examples: Indicators (analysis and drawing only)

### anchored-vwap-from-date

Anchored VWAP and range from a date you pick on a calendar

VWAP مثبّت ونطاق من تاريخ تختاره من التقويم

```via
# en: Anchored VWAP and range from a date you pick on a calendar
# ar: VWAP مثبّت ونطاق من تاريخ تختاره من التقويم
# shows: time inputs (date pickers), 0 = no date picked, keep sums that grow bar by bar
indicator "Anchored VWAP from a date" overlay

input start = time "From (empty = first loaded bar)"
input finish = time "Until (empty = now)"

let inRange = (start == 0 or time >= start) and (finish == 0 or time <= finish)

keep pv = 0
keep vv = 0
keep hi = 0
keep lo = 0

if inRange then
  pv := pv + typical * volume
  vv := vv + volume
  hi := hi == 0 ? high : max(hi, high)
  lo := lo == 0 ? low : min(lo, low)
end

draw inRange and vv > 0 ? pv / vv : none name "Anchored VWAP" color blue width 2
draw inRange ? hi : none name "Range high" color fade(gray, 0.7) as steps
draw inRange ? lo : none name "Range low" color fade(gray, 0.7) as steps
```

### arabic-rsi-alerts

An indicator written fully in Arabic keywords: RSI with zones, marks and alerts

مؤشر مكتوب كله بالكلمات العربية: القوة النسبية بمناطقها وعلاماتها وتنبيهاتها

```via
# en: An indicator written fully in Arabic keywords: RSI with zones, marks and alerts
# ar: مؤشر مكتوب كله بالكلمات العربية: القوة النسبية بمناطقها وعلاماتها وتنبيهاتها
# shows: Arabic keywords, Arabic series and function names, Arabic variable names
مؤشر "القوة النسبية بالعربي"

مدخل الطول = 14 "طول المؤشر" 2..100
مدخل فوق_الشراء = 70 "منطقة التشبع الشرائي" 50..100
مدخل تحت_البيع = 30 "منطقة التشبع البيعي" 0..50

اجعل ق = قوة_نسبية(إغلاق, الطول)
اجعل متوسطها = متوسط(ق, 9)

ارسم ق باسم "القوة النسبية" بلون أزرق بسمك 2
ارسم متوسطها باسم "متوسطها" بلون رمادي
مستوى فوق_الشراء باسم "تشبع شرائي" بلون وردي متقطع
مستوى تحت_البيع باسم "تشبع بيعي" بلون أخضر متقطع

اجعل خروج_من_التشبع = تقاطع_صاعد(ق, تحت_البيع)
اجعل خروج_من_الشراء = تقاطع_هابط(ق, فوق_الشراء)

إذا خروج_من_التشبع إذن
  علامة تحت "▲" بلون أزرق
  نبّه "خرجت القوة النسبية من التشبع البيعي: {ق}"
نهاية
إذا خروج_من_الشراء إذن
  علامة فوق "▼" بلون وردي
  نبّه "خرجت القوة النسبية من التشبع الشرائي: {ق}"
نهاية
```

### auto-fibonacci

Automatic Fibonacci retracement of the last swing, redrawn on the newest bar

فيبوناتشي تلقائي على آخر موجة، يُعاد رسمه على آخر شمعة

```via
# en: Automatic Fibonacci retracement of the last swing, redrawn on the newest bar
# ar: فيبوناتشي تلقائي على آخر موجة، يُعاد رسمه على آخر شمعة
# shows: since_high()/since_low(), a list of levels, repeat over a list, a pure fn, lines + labels
indicator "Auto Fibonacci" overlay

input lookback = 100 "Bars to look back" 10..2000
input extendRight = yes "Extend lines to the right"

let hi = highest(high, lookback)
let lo = lowest(low, lookback)
let hiAgo = since_high(high, lookback)
let loAgo = since_low(low, lookback)
let upMove = loAgo > hiAgo           # the low came first, so the swing is up

fn fibPrice(f, up, top, bottom) = up ? top - (top - bottom) * f : bottom + (top - bottom) * f

keep levels = list(0, 0.236, 0.382, 0.5, 0.618, 0.786, 1)

if last then
  repeat k from 0 to len(levels) - 1
    new_line(bar - max(hiAgo, loAgo), fibPrice(get(levels, k), upMove, hi, lo), bar, fibPrice(get(levels, k), upMove, hi, lo), get(levels, k) == 0.618 ? gold : fade(gray, 0.8), 1, "solid", extendRight ? "right" : "none")
    new_label(bar + 2, fibPrice(get(levels, k), upMove, hi, lo), to_text(get(levels, k) * 100, 1) + "%  " + to_text(fibPrice(get(levels, k), upMove, hi, lo), 2), none, "right", gray)
  end
end
```

### average-of-your-choice

One moving average, with its type picked from a list in the settings

متوسط متحرك واحد، تختار نوعه من قائمة في الإعدادات

```via
# en: One moving average, with its type picked from a list in the settings
# ar: متوسط متحرك واحد، تختار نوعه من قائمة في الإعدادات
# shows: input with options (a drop-down), yes/no input, input groups
indicator "Average of your choice" overlay

input length = 50 "Length" 1..500 group "Average"
input kind = 1 "Type" options "Simple|Exponential|Weighted|Wilder|Hull" group "Average"
input showCross = yes "Mark price crosses" group "Signals"

# kind is the position of the chosen item, from 0
let ma = kind == 0 ? avg(close, length) : kind == 1 ? ema(close, length) : kind == 2 ? wma(close, length) : kind == 3 ? smooth(close, length) : hull(close, length)

draw ma name "Average" color blue width 2

let upCross = crossup(close, ma)
let downCross = crossdown(close, ma)
if showCross and upCross then mark below "▲" color blue
if showCross and downCross then mark above "▼" color gray
```

### average-ribbon

Moving-average ribbon that changes colour with the trend

شريط متوسطات متحركة يتغير لونه مع الاتجاه

```via
# en: Moving-average ribbon that changes colour with the trend
# ar: شريط متوسطات متحركة يتغير لونه مع الاتجاه
# shows: several draw lines, a colour chosen by a condition, fade(), marks when the trend flips
indicator "Average ribbon" overlay

input base = 10 "Shortest length" 2..100
input gap = 10 "Step between lines" 1..50

let m1 = ema(close, base)
let m2 = ema(close, base + gap)
let m3 = ema(close, base + gap * 2)
let m4 = ema(close, base + gap * 3)
let m5 = ema(close, base + gap * 4)
let up = m1 > m5
let tone = up ? blue : gray

draw m1 name "1" color tone width 2
draw m2 name "2" color fade(tone, 0.85)
draw m3 name "3" color fade(tone, 0.7)
draw m4 name "4" color fade(tone, 0.55)
draw m5 name "5" color fade(tone, 0.4) width 2

let turnedUp = up and not prev(up)
let turnedDown = m1 < m5 and prev(up)

if turnedUp then
  mark below "▲" color blue
  alert "Ribbon turned up at {close}"
end
if turnedDown then
  mark above "▼" color gray
  alert "Ribbon turned down at {close}"
end
```

### candle-patterns

Classic candle patterns: engulfing, hammer, shooting star and inside bar

أنماط شموع كلاسيكية: الابتلاعية والمطرقة والشهاب والشمعة الداخلية

```via
# en: Classic candle patterns: engulfing, hammer, shooting star and inside bar
# ar: أنماط شموع كلاسيكية: الابتلاعية والمطرقة والشهاب والشمعة الداخلية
# shows: candle anatomy with let, yes/no inputs, new_label for frequent signals (keeps the newest 3,000), paint
indicator "Candle patterns" overlay

input useEngulf = yes "Engulfing"
input useHammer = yes "Hammer and shooting star"
input useInside = no "Inside bar"

let body = abs(close - open)
let size = high - low
let upperWick = high - max(open, close)
let lowerWick = min(open, close) - low
let po = prev(open)
let pc = prev(close)
let ph = prev(high)
let pl = prev(low)
# Patterns can be frequent. new_label puts the text at an exact price and keeps the newest 3,000.
let bigEnough = size > atr(14) * 0.8   # ignore tiny candles

let bullEngulf = bigEnough and close > open and pc < po and close >= po and open <= pc
let bearEngulf = bigEnough and close < open and pc > po and close <= po and open >= pc
let hammer = bigEnough and body > 0 and lowerWick >= body * 2 and upperWick <= body * 0.3
let star = bigEnough and body > 0 and upperWick >= body * 2 and lowerWick <= body * 0.3
let inside = high < ph and low > pl

if useEngulf and bullEngulf then
  new_label(bar, low, "Engulf", none, "below", blue)
  alert "Bullish engulfing at {close}"
end
if useEngulf and bearEngulf then
  new_label(bar, high, "Engulf", none, "above", rose)
  alert "Bearish engulfing at {close}"
end
if useHammer and hammer then new_label(bar, low, "Hammer", none, "below", sky)
if useHammer and star then new_label(bar, high, "Star", none, "above", gold)
if useInside and inside then paint fade(violet, 0.6)
```

### daily-average-any-timeframe

A moving average of daily closes that you can see on any intraday chart

متوسط متحرك لإغلاقات الأيام تراه على أي إطار زمني أقل من يوم

```via
# en: A moving average of daily closes that you can see on any intraday chart
# ar: متوسط متحرك لإغلاقات الأيام تراه على أي إطار زمني أقل من يوم
# shows: detecting a new day, keeping a list of values, list_sum() / len()
indicator "Daily average on any timeframe" overlay

input days = 20 "Days" 1..200

let md = monthday()
let newDay = md != prev(md)
let yesterdayClose = htf("close", 1440, 1)

keep closes = list()
keep dailyAvg = none

if newDay and yesterdayClose > 0 then
  push(closes, yesterdayClose)
  if len(closes) > days then pop_front(closes)
  if len(closes) == days then dailyAvg := list_sum(closes) / len(closes)
end

draw dailyAvg name "Daily average" color gold width 2 as steps
```

### fair-value-gaps

Fair value gaps (three-candle imbalances) drawn as boxes that disappear once filled

فجوات القيمة العادلة (فجوة بين 3 شموع) مرسومة كصناديق تختفي عندما يغلقها السعر

```via
# en: Fair value gaps (three-candle imbalances) drawn as boxes that disappear once filled
# ar: فجوات القيمة العادلة (فجوة بين 3 شموع) مرسومة كصناديق تختفي عندما يغلقها السعر
# shows: new_box(), lists of box ids, stretch(), erase(), walking a list backwards with repeat
indicator "Fair value gaps" overlay

input minSize = 0.2 "Minimum size (x ATR)" 0..5
input maxKeep = 10 "Gaps to keep on each side" 1..50

let a = atr(14)
let h2 = prev(high, 2)
let l2 = prev(low, 2)
let bullGap = low > h2 and low - h2 >= a * minSize
let bearGap = high < l2 and l2 - high >= a * minSize

keep bulls = list()
keep bears = list()

if bullGap then push(bulls, new_box(bar - 2, low, bar, h2, blue, fade(blue, 0.18), "FVG"))
if bearGap then push(bears, new_box(bar - 2, l2, bar, high, rose, fade(rose, 0.15), "FVG"))
if len(bulls) > maxKeep then erase(pop_front(bulls))
if len(bears) > maxKeep then erase(pop_front(bears))

# extend open gaps to this bar; remove the ones price has filled.
# Walk backwards so removing an item does not skip the next one, and only when the list has items:
# "repeat k from 0 to -1" would run twice (it counts down).
if len(bulls) > 0 then
  repeat k from len(bulls) - 1 to 0
    if low <= y2_of(get(bulls, k)) then
      erase(remove(bulls, k))
    else
      stretch(get(bulls, k), bar)
    end
  end
end
if len(bears) > 0 then
  repeat k from len(bears) - 1 to 0
    if high >= y1_of(get(bears, k)) then
      erase(remove(bears, k))
    else
      stretch(get(bears, k), bar)
    end
  end
end
```

### gann-angles-two-points

Gann angles from two points you pick on the chart: the fan, the star and the price box

زوايا جان من نقطتين تختارهما على الشارت: المروحة والنجمة وصندوق السعر

```via
# en: Gann angles from two points you pick on the chart: the fan, the star and the price box
# ar: زوايا جان من نقطتين تختارهما على الشارت: المروحة والنجمة وصندوق السعر
# shows: point inputs (click a candle to pick, drag to move), t1_bar/t1_price, lines and labels drawn on the last bar
indicator "Gann angles from two points" overlay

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
```

### heikin-ashi-trend

Heikin Ashi trend: colours the normal candles by the smoothed Heikin Ashi direction

اتجاه هايكن آشي: يلوّن الشموع العادية حسب اتجاه هايكن آشي

```via
# en: Heikin Ashi trend: colours the normal candles by the smoothed Heikin Ashi direction
# ar: اتجاه هايكن آشي: يلوّن الشموع العادية حسب اتجاه هايكن آشي
# shows: keep for a value that depends on its own previous value, paint, alerts on colour change
indicator "Heikin Ashi trend" overlay

let haClose = (open + high + low + close) / 4
let prevHaClose = prev(haClose)

keep haOpen = (open + close) / 2
if bar > 0 then haOpen := (haOpen + prevHaClose) / 2

let haUp = haClose > haOpen
paint haUp ? blue : gray

let flippedUp = haUp and not prev(haUp)
let flippedDown = not haUp and prev(haUp)
if flippedUp then alert "Heikin Ashi turned up at {close}"
if flippedDown then alert "Heikin Ashi turned down at {close}"
```

### inside-each-candle

Buying and selling volume from the smaller candles inside each candle

حجم الشراء والبيع من الشموع الأصغر داخل كل شمعة

```via
# en: Buying and selling volume from the smaller candles inside each candle
# ar: حجم الشراء والبيع من الشموع الأصغر داخل كل شمعة
# shows: ltf() lists, len() before get(), a repeat loop over the smaller candles
indicator "Buying and selling inside each candle"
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
```

### market-dashboard

A small dashboard in the chart corner: trend, RSI, ADX, volatility and today's change

لوحة صغيرة في زاوية الشارت: الاتجاه وRSI وADX والتذبذب وتغيّر اليوم

```via
# en: A small dashboard in the chart corner: trend, RSI, ADX, volatility and today's change
# ar: لوحة صغيرة في زاوية الشارت: الاتجاه وRSI وADX والتذبذب وتغيّر اليوم
# shows: panel() and cell(), to_text(), joining text with +, unpacking adx()
indicator "Market dashboard" overlay

input where = 0 "Corner" options "Top right|Top left|Bottom right|Bottom left"

let r = rsi(close, 14)
let (strength, plusDi, minusDi) = adx(14)
let fast = ema(close, 20)
let slow = ema(close, 50)
let atrPct = atr(14) / close * 100
let dayOpen = htf("open", 1440)
let dayChange = (close - dayOpen) / dayOpen * 100
let trendUp = fast > slow

panel(where == 0 ? "top_right" : where == 1 ? "top_left" : where == 2 ? "bottom_right" : "bottom_left")

if last then
  cell(0, 0, "Chartavia", white, fade(blue, 0.7))
  cell(0, 1, "", white, fade(blue, 0.7))
  cell(1, 0, "Trend", gray)
  cell(1, 1, trendUp ? "Up" : "Down", white, trendUp ? fade(blue, 0.5) : fade(rose, 0.4))
  cell(2, 0, "RSI 14", gray)
  cell(2, 1, to_text(r, 1), r > 70 ? rose : r < 30 ? mint : white)
  cell(3, 0, "ADX 14", gray)
  cell(3, 1, to_text(strength, 1) + (strength > 25 ? " strong" : " weak"), white)
  cell(4, 0, "ATR %", gray)
  cell(4, 1, to_text(atrPct, 2) + "%", white)
  cell(5, 0, "Today", gray)
  cell(5, 1, (dayChange >= 0 ? "+" : "") + to_text(dayChange, 2) + "%", dayChange >= 0 ? blue : rose)
end
```

### previous-day-levels

Yesterday's high, low and close, today's open and last week's range on any intraday chart

أعلى وأدنى وإغلاق الأمس، وافتتاح اليوم، ونطاق الأسبوع الماضي على أي إطار زمني أقل من يوم

```via
# en: Yesterday's high, low and close, today's open and last week's range on any intraday chart
# ar: أعلى وأدنى وإغلاق الأمس، وافتتاح اليوم، ونطاق الأسبوع الماضي على أي إطار زمني أقل من يوم
# shows: htf() for higher-timeframe values without look-ahead, draw as steps, crossing alerts
indicator "Previous day levels" overlay

input showWeek = yes "Show last week's high and low"

let pdh = htf("high", 1440, 1)       # 1 = the last finished day
let pdl = htf("low", 1440, 1)
let pdc = htf("close", 1440, 1)
let todayOpen = htf("open", 1440)    # 0 = the day still forming
let pwh = htf("high", 10080, 1)
let pwl = htf("low", 10080, 1)
let intraday = bar_minutes() < 1440

draw intraday ? pdh : none name "Yesterday high" color gold as steps
draw intraday ? pdl : none name "Yesterday low" color gold as steps
draw intraday ? pdc : none name "Yesterday close" color fade(gray, 0.7) as steps
draw intraday ? todayOpen : none name "Today open" color fade(white, 0.5) as steps
draw intraday and showWeek ? pwh : none name "Last week high" color violet as steps width 2
draw intraday and showWeek ? pwl : none name "Last week low" color violet as steps width 2

let breakUp = crossup(close, pdh)
let breakDown = crossdown(close, pdl)
if intraday and breakUp then
  mark below "PDH" color gold
  alert "Closed above yesterday's high: {close}"
end
if intraday and breakDown then
  mark above "PDL" color gold
  alert "Closed below yesterday's low: {close}"
end
```

### session-ranges

Asia, London and New York session ranges as boxes

نطاقات جلسات آسيا ولندن ونيويورك كصناديق

```via
# en: Asia, London and New York session ranges as boxes
# ar: نطاقات جلسات آسيا ولندن ونيويورك كصناديق
# shows: in_session() with a time zone, keep + move() to grow a box while the session runs
indicator "Session ranges" overlay

input tz = 0 "Time zone of the hours below (hours from UTC)" -12..14 group "Sessions"
input asiaStart = 0 "Asia start (hhmm)" 0..2359 group "Sessions"
input asiaEnd = 800 "Asia end (hhmm)" 0..2359 group "Sessions"
input londonStart = 700 "London start (hhmm)" 0..2359 group "Sessions"
input londonEnd = 1600 "London end (hhmm)" 0..2359 group "Sessions"
input nyStart = 1300 "New York start (hhmm)" 0..2359 group "Sessions"
input nyEnd = 2200 "New York end (hhmm)" 0..2359 group "Sessions"

let inAsia = in_session(asiaStart, asiaEnd, tz)
let inLondon = in_session(londonStart, londonEnd, tz)
let inNy = in_session(nyStart, nyEnd, tz)

keep asiaBox = none
keep asiaHi = 0
keep asiaLo = 0
if inAsia and not prev(inAsia) then
  asiaHi := high
  asiaLo := low
  asiaBox := new_box(bar, high, bar, low, sky, fade(sky, 0.08), "Asia")
elif inAsia then
  asiaHi := max(asiaHi, high)
  asiaLo := min(asiaLo, low)
  move(asiaBox, x1_of(asiaBox), asiaHi, bar, asiaLo)
end

keep londonBox = none
keep londonHi = 0
keep londonLo = 0
if inLondon and not prev(inLondon) then
  londonHi := high
  londonLo := low
  londonBox := new_box(bar, high, bar, low, blue, fade(blue, 0.08), "London")
elif inLondon then
  londonHi := max(londonHi, high)
  londonLo := min(londonLo, low)
  move(londonBox, x1_of(londonBox), londonHi, bar, londonLo)
end

keep nyBox = none
keep nyHi = 0
keep nyLo = 0
if inNy and not prev(inNy) then
  nyHi := high
  nyLo := low
  nyBox := new_box(bar, high, bar, low, gold, fade(gold, 0.08), "New York")
elif inNy then
  nyHi := max(nyHi, high)
  nyLo := min(nyLo, low)
  move(nyBox, x1_of(nyBox), nyHi, bar, nyLo)
end
```

### smt-divergence

SMT divergence: this chart's swings against another symbol's (Nasdaq vs S&P 500, EURUSD vs GBPUSD, or inverse vs DXY)

دايفرجنس SMT: قمم وقيعان هذا الشارت مقارنة برمز آخر (ناسداك مع إس آند بي 500، أو اليورو مع الإسترليني، أو عكسيًا مع مؤشر الدولار)

```via
# en: SMT divergence: this chart's swings against another symbol's (Nasdaq vs S&P 500, EURUSD vs GBPUSD, or inverse vs DXY)
# ar: دايفرجنس SMT: قمم وقيعان هذا الشارت مقارنة برمز آخر (ناسداك مع إس آند بي 500، أو اليورو مع الإسترليني، أو عكسيًا مع مؤشر الدولار)
# shows: other() and a symbol input to read another symbol's candles, swings with prev() + highest(), new_line(), alert
indicator "SMT divergence" overlay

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

# A swing is confirmed `side` bars later; the other symbol's extreme is taken over the same window.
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
```

### square-of-nine-levels

Square-root levels from a swing: angles around the cycle redrawn on the last bar (while, functions of several lines, erase(list), options by text)

مستويات الجذر التربيعي من قمة أو قاع: زوايا حول الدورة تُعاد رسمها على آخر شمعة (while ودوال متعددة الأسطر و erase(list) والاختيار بالنص)

```via
# en: Square-root levels from a swing: angles around the cycle redrawn on the last bar (while, functions of several lines, erase(list), options by text)
# ar: مستويات الجذر التربيعي من قمة أو قاع: زوايا حول الدورة تُعاد رسمها على آخر شمعة (while ودوال متعددة الأسطر و erase(list) والاختيار بالنص)
# shows: Via 0.5: while, break, fn ... return ... end, erase(list), options compared by text, label size
indicator "Square-root levels" overlay

input anchor = "Low" "Start from · نقطة البداية" options "Low · القاع|High · القمة"
input lookback = 100 "Bars to look back · عدد الشموع" 10..1000
input step = "45°" "Angle step · خطوة الزاوية" options "30°|45°|90°"
input turns = 1 "Full turns (360°) · عدد الدورات" 1..4
input lineColor = #8c8578 "Line colour · لون الخطوط"

keep ids = list()

# The angle step in degrees from the chosen text
fn stepDegrees()
  if step == "30°" then
    return 30
  elif step == "45°" then
    return 45
  end
  return 90
end

# Price of an angle on the square-root scale: up from a low, down from a high
fn levelAt(start, deg, up)
  let r = sqrt(start)
  let k = deg / 180
  return up ? (r + k) ^ 2 : max(0, r - k) ^ 2
end

if last then
  erase(ids)
  let fromLow = anchor == "Low"
  let start = fromLow ? lowest(low, lookback) : highest(high, lookback)
  let startBar = bar - (fromLow ? since_low(low, lookback) : since_high(high, lookback))
  let deg = stepDegrees()
  let angle = deg
  while angle <= 360 * turns
    let price = levelAt(start, angle, fromLow)
    if price <= 0 then break
    let major = angle % 90 == 0
    push(ids, new_line(startBar, price, bar + 15, price, major ? lineColor : fade(lineColor, 0.5), major ? 2 : 1, major ? "solid" : "dotted"))
    push(ids, new_label(bar + 15, price, to_text(angle) + "°  " + to_text(price, 2), none, "right", lineColor, major ? "normal" : "small"))
    angle := angle + deg
  end
  push(ids, new_label(startBar, start, "0°", none, fromLow ? "below" : "above", lineColor, "large"))
end
```

### structure-breaks

Market structure: break of structure (BOS) and change of character (CHoCH) from swing points

هيكل السوق: كسر الهيكل (BOS) وتغيّر الاتجاه (CHoCH) من القمم والقيعان

```via
# en: Market structure: break of structure (BOS) and change of character (CHoCH) from swing points
# ar: هيكل السوق: كسر الهيكل (BOS) وتغيّر الاتجاه (CHoCH) من القمم والقيعان
# shows: keep state machine, new_line() from the swing to the break, labels, alerts
indicator "Structure breaks" overlay

input side = 5 "Swing size (bars on each side)" 1..30

let isHigh = prev(high, side) == highest(high, side * 2 + 1)
let isLow = prev(low, side) == lowest(low, side * 2 + 1)
let swingHigh = prev(high, side)
let swingLow = prev(low, side)

keep hiPrice = 0
keep hiBar = 0
keep hiOpen = no      # yes while the last swing high has not been broken
keep loPrice = 0
keep loBar = 0
keep loOpen = no
keep trend = 0        # 1 up, -1 down, 0 not known yet

if isHigh then
  hiPrice := swingHigh
  hiBar := bar - side
  hiOpen := yes
end
if isLow then
  loPrice := swingLow
  loBar := bar - side
  loOpen := yes
end

if hiOpen and close > hiPrice then
  new_line(hiBar, hiPrice, bar, hiPrice, blue, 1, "dashed")
  new_label(round((hiBar + bar) / 2), hiPrice, trend == -1 ? "CHoCH" : "BOS", none, "above", blue)
  alert "Structure broken up at {close}"
  hiOpen := no
  trend := 1
end
if loOpen and close < loPrice then
  new_line(loBar, loPrice, bar, loPrice, rose, 1, "dashed")
  new_label(round((loBar + bar) / 2), loPrice, trend == 1 ? "CHoCH" : "BOS", none, "below", rose)
  alert "Structure broken down at {close}"
  loOpen := no
  trend := -1
end
```

### supply-demand-zones

Supply and demand zones: the candle before a strong move, kept until price closes through it

مناطق العرض والطلب: الشمعة التي تسبق حركة قوية، وتبقى حتى يُغلق السعر متجاوزًا إياها

```via
# en: Supply and demand zones: the candle before a strong move, kept until price closes through it
# ar: مناطق العرض والطلب: الشمعة التي تسبق حركة قوية، وتبقى حتى يُغلق السعر متجاوزًا إياها
# shows: impulse detection with ATR, boxes with text, removing broken zones, alerts on touch
indicator "Supply and demand zones" overlay

input k = 1.5 "Strong move = body bigger than (x ATR)" 0.5..5
input maxKeep = 8 "Zones to keep on each side" 1..30

let a = atr(14)
let body = abs(close - open)
let strongUp = close > open and body > a * k
let strongDown = close < open and body > a * k
let ph = prev(high)
let pl = prev(low)

keep demand = list()
keep supply = list()

if strongUp then push(demand, new_box(bar - 1, ph, bar, pl, blue, fade(blue, 0.15), "Demand"))
if strongDown then push(supply, new_box(bar - 1, ph, bar, pl, rose, fade(rose, 0.12), "Supply"))
if len(demand) > maxKeep then erase(pop_front(demand))
if len(supply) > maxKeep then erase(pop_front(supply))

if len(demand) > 0 then
  repeat i from len(demand) - 1 to 0
    if close < y2_of(get(demand, i)) then
      erase(remove(demand, i))
    else
      stretch(get(demand, i), bar)
    end
  end
end
if len(supply) > 0 then
  repeat i from len(supply) - 1 to 0
    if close > y1_of(get(supply, i)) then
      erase(remove(supply, i))
    else
      stretch(get(supply, i), bar)
    end
  end
end

# alert when price dips into the newest demand zone
let inDemand = len(demand) > 0 and low <= y1_of(get(demand, -1)) and close >= y2_of(get(demand, -1))
if inDemand and not prev(inDemand) then alert "Price is back in a demand zone at {close}"
```

### support-resistance-lines

Support and resistance lines from recent swings, extended to the right

خطوط دعم ومقاومة من آخر القمم والقيعان، ممتدة لليمين

```via
# en: Support and resistance lines from recent swings, extended to the right
# ar: خطوط دعم ومقاومة من آخر القمم والقيعان، ممتدة لليمين
# shows: new_line() with extend "right", capping how many objects you keep, recolor() on the newest bar
indicator "Support and resistance lines" overlay

input swing = 10 "Swing size (bars on each side)" 2..50
input count = 6 "Lines to keep" 1..30

let isHigh = prev(high, swing) == highest(high, swing * 2 + 1)
let isLow = prev(low, swing) == lowest(low, swing * 2 + 1)
let swingHigh = prev(high, swing)
let swingLow = prev(low, swing)

keep lines = list()

if isHigh then push(lines, new_line(bar - swing, swingHigh, bar, swingHigh, rose, 1, "solid", "right"))
if isLow then push(lines, new_line(bar - swing, swingLow, bar, swingLow, blue, 1, "solid", "right"))
if len(lines) > count then erase(pop_front(lines))

# on the newest bar: blue = below price (support), rose = above price (resistance)
if last and len(lines) > 0 then
  repeat k from 0 to len(lines) - 1
    recolor(get(lines, k), close > y1_of(get(lines, k)) ? blue : rose)
  end
end
```

### swing-labels

Swing highs and lows labelled HH, LH, HL and LL

القمم والقيعان مكتوب عليها HH و LH و HL و LL

```via
# en: Swing highs and lows labelled HH, LH, HL and LL
# ar: القمم والقيعان مكتوب عليها HH و LH و HL و LL
# shows: pivot detection with prev() + highest(), new_label(), keep to remember the last swing
indicator "Swing labels" overlay

input side = 5 "Bars on each side of a swing" 1..50

# a swing high is confirmed `side` bars later: the bar `side` bars ago is the highest of the window
let isHigh = prev(high, side) == highest(high, side * 2 + 1)
let isLow = prev(low, side) == lowest(low, side * 2 + 1)
let swingHigh = prev(high, side)
let swingLow = prev(low, side)

keep lastHigh = 0
keep lastLow = 0

if isHigh then
  new_label(bar - side, swingHigh, lastHigh == 0 ? "H" : swingHigh > lastHigh ? "HH" : "LH", none, "above", gold)
  lastHigh := swingHigh
end
if isLow then
  new_label(bar - side, swingLow, lastLow == 0 ? "L" : swingLow > lastLow ? "HL" : "LL", none, "below", sky)
  lastLow := swingLow
end
```

### text-follows-zoom

Swing labels and boxes whose text grows and shrinks with the zoom, and hides when too small to read

لافتات القمم والقيعان وصناديق يكبر نصها ويصغر مع تكبير الشارت، ويختفي حين يصعب أن يُقرأ

```via
# en: Swing labels and boxes whose text grows and shrinks with the zoom, and hides when too small to read
# ar: لافتات القمم والقيعان وصناديق يكبر نصها ويصغر مع تكبير الشارت، ويختفي حين يصعب أن يُقرأ
# shows: size = "auto" on labels, text_size = "auto" on boxes, max_size
indicator "Text that follows the zoom" overlay
input side = 5 "Candles on each side" 2..20

let top = prev(high, side)
let low_point = prev(low, side)
let size_of = atr(14)

if top == highest(high, 2 * side + 1) then
  new_label(bar - side, top, "High", blue, "above", size = "auto", max_size = "large")
  new_box(bar - side, top, bar + side, top - size_of / 2, blue, fade(blue, 0.12), "Supply", text_align = "center", text_valign = "middle", text_size = "auto")
end
if low_point == lowest(low, 2 * side + 1) then new_label(bar - side, low_point, "Low", rose, "below", size = "auto", max_size = "large")
```

### timeframes-dashboard

Trend, RSI and the current candle on seven timeframes, each from its own history

الاتجاه وRSI والشمعة الحالية على سبعة أطر زمنية، كل إطار من تاريخه هو

```via
# en: Trend, RSI and the current candle on seven timeframes, each from its own history
# ar: الاتجاه وRSI والشمعة الحالية على سبعة أطر زمنية، كل إطار من تاريخه هو
# shows: htf_run() on a function of yours, htf_bars() for the candle still forming, a panel, len() before get()
indicator "Seven timeframes dashboard" overlay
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
```

### trade-report-on-hover

Each trade in one box: its report on hover, its targets only while the pointer is on it

كل صفقة في صندوق واحد: تقريرها عند المرور عليه، وأهدافها تظهر ما دام المؤشر فوقه

```via
# en: Each trade in one box: its report on hover, its targets only while the pointer is on it
# ar: كل صفقة في صندوق واحد: تقريرها عند المرور عليه، وأهدافها تظهر ما دام المؤشر فوقه
# shows: tooltip, retip() on every candle, show_on_hover, values given by name
indicator "Trade report on hover" overlay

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
  retip(zone, "Long, " + bar_date(x1_of(zone)) + "\nEntry " + to_text(entry, 2) + ", stop " + to_text(entry - r, 2) + "\nBest so far: " + to_text(best, 2) + "R\n" + (stopped ? "🔴 Stopped" : done ? "🟢 All targets reached" : "🟡 Still open"))
  if stopped or done then open_trade := no
end
```

### trend-pullback-alerts

Alerts for pullbacks inside a trend: RSI dips and recovers while the 50 average is above the 200

تنبيهات للتصحيح داخل الاتجاه: RSI ينخفض ثم يعود والمتوسط 50 فوق الـ 200

```via
# en: Alerts for pullbacks inside a trend: RSI dips and recovers while the 50 average is above the 200
# ar: تنبيهات للتصحيح داخل الاتجاه: RSI ينخفض ثم يعود والمتوسط 50 فوق الـ 200
# shows: combining conditions, alert messages with {placeholders}, marks
indicator "Trend pullback alerts" overlay

input rsiLen = 14 "RSI length" 2..100
input dip = 40 "Pullback RSI level (uptrend)" 10..50
input pop = 60 "Pullback RSI level (downtrend)" 50..90

let fast = ema(close, 50)
let slow = ema(close, 200)
let r = rsi(close, rsiLen)
let upTrend = fast > slow
let downTrend = fast < slow

let longSetup = upTrend and crossup(r, dip)
let shortSetup = downTrend and crossdown(r, pop)

draw fast name "EMA 50" color blue
draw slow name "EMA 200" color white width 2

if longSetup then
  mark below "Buy dip" color blue
  alert "Uptrend pullback finished: close {close}, RSI {r}"
end
if shortSetup then
  mark above "Sell rally" color rose
  alert "Downtrend rally finished: close {close}, RSI {r}"
end
```

### volume-spikes

Volume columns with unusual spikes highlighted

أعمدة الحجم مع إبراز الأحجام غير العادية

```via
# en: Volume columns with unusual spikes highlighted
# ar: أعمدة الحجم مع إبراز الأحجام غير العادية
# shows: draw as columns with a colour per bar, a separate pane (no overlay), alerts with values
indicator "Volume spikes"

input length = 20 "Average length" 2..200
input k = 2 "Spike = volume above (x average)" 1..10

let va = avg(volume, length)
let spike = volume > va * k

draw volume name "Volume" as columns color spike ? gold : close >= open ? fade(blue, 0.7) : fade(gray, 0.6)
draw va name "Average" color white
draw va * k name "Spike line" color fade(gold, 0.5)

if spike then
  alert "Volume spike: {volume} (average {va})"
end
```

## Part 6. Examples: Experts (strategies that trade)

### add-to-winners

Adds to a winning trade in steps, up to four trades, with one trailing stop for all of them

يضيف إلى الصفقة الرابحة على مراحل، حتى أربع صفقات، بوقف متحرك واحد لها جميعًا

```via
# en: Adds to a winning trade in steps, up to four trades, with one trailing stop for all of them
# ar: يضيف إلى الصفقة الرابحة على مراحل، حتى أربع صفقات، بوقف متحرك واحد لها جميعًا
# shows: option max_positions, a tag worked out while running, open_trades(), exit for every trade at once
expert "Add to winners"

option max_positions = 4
option size = 25
option fee = 0.05
option shorts = no

input fast = 20 "Fast average" 5..100
input slow = 50 "Slow average" 10..300
input stepAtr = 1 "Add every (x ATR)" 0.5..5
input trailAtr = 3 "Trailing stop (x ATR)" 1..10

let a = ema(close, fast)
let b = ema(close, slow)
let vol = atr(14)

keep steps = 0
keep nextAdd = none
keep trail = none

# First trade, then one more each time the price gains another step
let first = crossup(a, b) and open_trades() == 0
let more = open_trades() > 0 and steps < 4 and close > nextAdd
if first then
  steps := 0
  trail := none
end
if first or more then
  steps := steps + 1
  buy tag "step" + steps
  nextAdd := close + vol * stepAtr
end

# exit without a tag closes all the trades
if open_trades() > 0 then
  trail := max(either(trail, 0), close - vol * trailAtr)
  if close < trail then exit
end

draw a name "Fast" color blue
draw b name "Slow" color white width 2
draw open_trades() > 0 ? trail : none name "Trailing stop" color rose as steps
```

### average-cross-atr-stop

Moving-average cross with an ATR stop and a target at a multiple of the risk (longs and shorts)

تقاطع متوسطين مع وقف خسارة بالـ ATR وهدف بمضاعف المخاطرة (شراء وبيع)

```via
# en: Moving-average cross with an ATR stop and a target at a multiple of the risk (longs and shorts)
# ar: تقاطع متوسطين مع وقف خسارة بالـ ATR وهدف بمضاعف المخاطرة (شراء وبيع)
# shows: option lines, buy/sell with stop and target placed on the same bar
expert "Average cross with ATR stop"

option capital = 10000
option fee = 0.05
option size = 100

input fast = 20 "Fast average" 2..200
input slow = 50 "Slow average" 5..400
input stopAtr = 2 "Stop distance (x ATR)" 0.5..10
input reward = 2 "Target (x stop distance)" 0.5..10

let a = ema(close, fast)
let b = ema(close, slow)
let vol = atr(14)

draw a name "Fast" color blue
draw b name "Slow" color white width 2

if crossup(a, b) then
  buy
  stop close - vol * stopAtr
  target close + vol * stopAtr * reward
end
if crossdown(a, b) then
  sell
  stop close + vol * stopAtr
  target close - vol * stopAtr * reward
end
```

### bands-reversion

Mean reversion on volatility bands: buy back inside the lower band, sell back inside the upper, exit at the middle

ارتداد إلى المتوسط على نطاقات التذبذب: شراء عند العودة داخل النطاق السفلي، وبيع عند العودة داخل العلوي، وخروج عند المنتصف

```via
# en: Mean reversion on volatility bands: buy back inside the lower band, sell back inside the upper, exit at the middle
# ar: ارتداد إلى المتوسط على نطاقات التذبذب: شراء عند العودة داخل النطاق السفلي، وبيع عند العودة داخل العلوي، وخروج عند المنتصف
# shows: unpacking bands(), exit on a condition, position to know which side you are on
expert "Bands mean reversion"

option fee = 0.05

input length = 20 "Bands length" 5..200
input dev = 2 "Bands width (deviations)" 0.5..5
input stopAtr = 1.5 "Stop beyond the band (x ATR)" 0.2..10

let (upperBand, middle, lowerBand) = bands(close, length, dev)
let vol = atr(14)

draw upperBand name "Upper" color fade(gray, 0.7)
draw middle name "Middle" color fade(white, 0.5)
draw lowerBand name "Lower" color fade(gray, 0.7)

let backAboveLower = crossup(close, lowerBand)
let backBelowUpper = crossdown(close, upperBand)
let reachedMiddleUp = crossup(close, middle)
let reachedMiddleDown = crossdown(close, middle)

if position == 0 and backAboveLower then
  buy
  stop lowerBand - vol * stopAtr
end
if position == 0 and backBelowUpper then
  sell
  stop upperBand + vol * stopAtr
end
if position == 1 and reachedMiddleUp then exit
if position == -1 and reachedMiddleDown then exit
```

### breakeven-stop

Trend entries that move the stop to breakeven after one unit of risk, with a time exit

دخول مع الاتجاه، ونقل الوقف إلى نقطة الدخول بعد أن يقطع السعر مسافة المخاطرة، وخروج بالوقت

```via
# en: Trend entries that move the stop to breakeven after one unit of risk, with a time exit
# ar: دخول مع الاتجاه، ونقل الوقف إلى نقطة الدخول بعد أن يقطع السعر مسافة المخاطرة، وخروج بالوقت
# shows: entry_price, bars_in_trade, changing the stop of an open trade
expert "Breakeven stop"

option fee = 0.05
option shorts = no

input trendLen = 100 "Trend average" 10..500
input stopAtr = 2 "Stop (x ATR)" 0.5..10
input maxBars = 48 "Close after (bars)" 1..1000

let trendLine = ema(close, trendLen)
let r = rsi(close, 14)
let vol = atr(14)
let entrySignal = close > trendLine and crossup(r, 50)

keep risk = 0
keep atBreakeven = no

draw trendLine name "Trend" color white width 2

if position == 0 and entrySignal then
  buy
  risk := vol * stopAtr
  atBreakeven := no
  stop close - risk
  target close + risk * 3
end

if position == 1 and not atBreakeven and high >= entry_price + risk then
  stop entry_price
  atBreakeven := yes
  mark above "BE" color gold
end

if position == 1 and bars_in_trade >= maxBars then exit
```

### channel-breakout-trailing

Channel breakout with a trailing ATR stop that only moves in the trade's favour (longs only)

كسر قناة مع وقف متحرك بالـ ATR يتحرك في صالح الصفقة فقط (شراء فقط)

```via
# en: Channel breakout with a trailing ATR stop that only moves in the trade's favour (longs only)
# ar: كسر قناة مع وقف متحرك بالـ ATR يتحرك في صالح الصفقة فقط (شراء فقط)
# shows: option shorts = no, updating stop every bar, keep for the trailing level
expert "Breakout with trailing stop"

option fee = 0.05
option shorts = no

input entryLen = 55 "Breakout of the last (bars)" 5..400
input trailAtr = 3 "Trailing stop (x ATR)" 0.5..10

# the channel of the bars BEFORE this one, so this bar's own high can break it
let channelHigh = prev(highest(high, entryLen))
let vol = atr(14)

keep trail = 0

draw channelHigh name "Channel high" color fade(gray, 0.7) as steps
draw position == 1 ? trail : none name "Trailing stop" color gold as steps

if position == 0 and close > channelHigh then
  buy
  trail := close - vol * trailAtr
  stop trail
end
if position == 1 then
  trail := max(trail, close - vol * trailAtr)
  stop trail
end
```

### risk-based-size

Position size from risk: each trade risks a fixed percent of equity at its stop

حجم الصفقة حسب المخاطرة: تخاطر كل صفقة بنسبة ثابتة من الرصيد عند الوقف

```via
# en: Position size from risk: each trade risks a fixed percent of equity at its stop
# ar: حجم الصفقة حسب المخاطرة: تخاطر كل صفقة بنسبة ثابتة من الرصيد عند الوقف
# shows: buy <size> with a computed size, equity, a swing-low stop
expert "Risk-based position size"

option capital = 10000
option fee = 0.05
option shorts = no

input riskPct = 1 "Risk per trade (% of equity)" 0.1..10
input swingLen = 10 "Stop under the lowest low of (bars)" 2..100
input reward = 2 "Target (x risk)" 0.5..10

let fast = ema(close, 20)
let slow = ema(close, 50)
let swingLow = lowest(low, swingLen)
let entrySignal = crossup(fast, slow)

# how far the stop is, in percent of the price
let stopPct = (close - swingLow) / close * 100
# size (in % of equity) so that hitting the stop loses riskPct of equity; never more than 100%
let sizePct = stopPct > 0 ? min(100, riskPct * 100 / stopPct) : 0

draw fast name "Fast" color blue
draw slow name "Slow" color white

if position == 0 and entrySignal and sizePct > 0 then
  buy sizePct
  stop swingLow
  target close + (close - swingLow) * reward
end
```

### session-breakout

Opening-range breakout: trade the break of the first hour of the London session, close by session end

كسر نطاق الافتتاح: ادخل مع كسر الساعة الأولى من جلسة لندن، وأغلق قبل نهاية الجلسة

```via
# en: Opening-range breakout: trade the break of the first hour of the London session, close by session end
# ar: كسر نطاق الافتتاح: ادخل مع كسر الساعة الأولى من جلسة لندن، وأغلق قبل نهاية الجلسة
# shows: in_session(), building a range with keep, one trade per day, exit at a time
expert "Session opening range breakout"

option fee = 0.05

input tz = 0 "Time zone of the hours below (hours from UTC)" -12..14
input rangeStart = 700 "Range start (hhmm)" 0..2359
input rangeEnd = 800 "Range end (hhmm)" 0..2359
input tradeEnd = 1600 "Close trades at (hhmm)" 0..2359
input reward = 1.5 "Target (x range height)" 0.5..10

let inRange = in_session(rangeStart, rangeEnd, tz)
let inTrade = in_session(rangeEnd, tradeEnd, tz)
let rangeStarted = inRange and not prev(inRange)

keep hi = 0
keep lo = 0
keep tradedToday = no

if rangeStarted then
  hi := high
  lo := low
  tradedToday := no
elif inRange then
  hi := max(hi, high)
  lo := min(lo, low)
end

draw hi > 0 ? hi : none name "Range high" color fade(blue, 0.8) as steps
draw lo > 0 ? lo : none name "Range low" color fade(blue, 0.8) as steps

if inTrade and not tradedToday and position == 0 and hi > 0 then
  if close > hi then
    buy
    stop lo
    target close + (hi - lo) * reward
    tradedToday := yes
  elif close < lo then
    sell
    stop hi
    target close - (hi - lo) * reward
    tradedToday := yes
  end
end

if not inTrade and not inRange and position != 0 then exit
```

### stats-and-trade-log

Average cross expert with two panels: statistics at the top and a log of the last trades at the bottom

خبير تقاطع متوسطين مع لوحتين: إحصاءات في الأعلى وسجل آخر الصفقات في الأسفل

```via
# en: Average cross expert with two panels: statistics at the top and a log of the last trades at the bottom
# ar: خبير تقاطع متوسطين مع لوحتين: إحصاءات في الأعلى وسجل آخر الصفقات في الأسفل
# shows: new_panel, cell_in with alignment/size/bold, merge_cells, panel_frame, panel_clear
expert "Cross with stats and trade log"

option capital = 10000

input fast = 20 "Fast average" 2..200
input slow = 50 "Slow average" 5..400
input rows = 5 "Trades in the log" 1..20

let a = ema(close, fast)
let b = ema(close, slow)
draw a name "Fast" color blue
draw b name "Slow" color white

if crossup(a, b) then buy
if crossdown(a, b) then sell

# Remember each closed trade: side, entry, exit, result in %.
keep sides = list()
keep entries = list()
keep exits = list()
keep results = list()
keep wins = 0
keep count = 0
if prev(position) != 0 and position != prev(position) then
  let change_pct = (close - prev(entry_price)) / prev(entry_price) * 100 * prev(position)
  push(sides, prev(position) > 0 ? "Buy" : "Sell")
  push(entries, prev(entry_price))
  push(exits, close)
  push(results, change_pct)
  count := count + 1
  if change_pct > 0 then wins := wins + 1
  if len(sides) > 20 then
    pop_front(sides)
    pop_front(entries)
    pop_front(exits)
    pop_front(results)
  end
end

let stats = new_panel("top_right")
let trades = new_panel("bottom_right", "small")
panel_frame(stats, gray, 1, fade(gray, 0.4), 1)
panel_frame(trades, gray, 1, fade(gray, 0.4), 1)

if last then
  cell_in(stats, 0, 0, "Statistics", white, fade(blue, 0.5), "center", "normal", yes)
  merge_cells(stats, 0, 0, 0, 1)
  cell_in(stats, 1, 0, "Equity", gray)
  cell_in(stats, 1, 1, to_text(equity, 2), white, none, "right")
  cell_in(stats, 2, 0, "Trades", gray)
  cell_in(stats, 2, 1, to_text(count), white, none, "right")
  cell_in(stats, 3, 0, "Win rate", gray)
  cell_in(stats, 3, 1, count > 0 ? to_text(wins / count * 100, 1) + "%" : "—", white, none, "right", none, yes)

  panel_clear(trades)
  cell_in(trades, 0, 0, "Last trades", white, fade(blue, 0.5), "center", "normal", yes)
  merge_cells(trades, 0, 0, 0, 3)
  cell_in(trades, 1, 0, "Side", gray, none, "center", "tiny")
  cell_in(trades, 1, 1, "Entry", gray, none, "right", "tiny")
  cell_in(trades, 1, 2, "Exit", gray, none, "right", "tiny")
  cell_in(trades, 1, 3, "Result", gray, none, "right", "tiny")
  let shown = min(rows, len(sides))
  repeat k from 1 to shown
    let i = len(sides) - k
    let r = get(results, i)
    cell_in(trades, k + 1, 0, get(sides, i), white, none, "center")
    cell_in(trades, k + 1, 1, to_text(get(entries, i), 2), white, none, "right")
    cell_in(trades, k + 1, 2, to_text(get(exits, i), 2), white, none, "right")
    cell_in(trades, k + 1, 3, to_text(r, 2) + "%", r > 0 ? mint : rose, none, "right", none, yes)
  end
end
```

### supertrend-flip

SuperTrend expert: always in the market, flips long and short when the SuperTrend line flips

خبير سوبر ترند: في السوق دائمًا، يقلب بين الشراء والبيع عندما ينقلب خط السوبر ترند

```via
# en: SuperTrend expert: always in the market, flips long and short when the SuperTrend line flips
# ar: خبير سوبر ترند: في السوق دائمًا، يقلب بين الشراء والبيع عندما ينقلب خط السوبر ترند
# shows: a stateful indicator built with keep, trading on its signals
expert "SuperTrend flip"

option fee = 0.05

input period = 10 "ATR period" 1..200
input mult = 3 "ATR multiple" 0.5..20

let a = atr(period)
let upBasic = median + mult * a
let dnBasic = median - mult * a
let pc = prev(close)

keep started = no
keep upper = 0
keep lower = 0
keep trend = 1

if either(a, -1) >= 0 then
  if not started then
    upper := upBasic
    lower := dnBasic
    started := yes
  else
    upper := (upBasic < upper or pc > upper) ? upBasic : upper
    lower := (dnBasic > lower or pc < lower) ? dnBasic : lower
    if trend == -1 and close > upper then
      trend := 1
    elif trend == 1 and close < lower then
      trend := -1
    end
  end
end

draw started and trend == 1 ? lower : none name "Up" as steps color blue width 2
draw started and trend == -1 ? upper : none name "Down" as steps color rose width 2

let flipUp = trend == 1 and prev(trend) == -1
let flipDown = trend == -1 and prev(trend) == 1
if flipUp then buy
if flipDown then sell
```

### time-filtered-macd

MACD crosses traded only on chosen weekdays and hours, flat before the weekend

تقاطعات الماكد تُنفَّذ في أيام وساعات تختارها فقط، ودون صفقات مفتوحة في عطلة نهاية الأسبوع

```via
# en: MACD crosses traded only on chosen weekdays and hours, flat before the weekend
# ar: تقاطعات الماكد تُنفَّذ في أيام وساعات تختارها فقط، ودون صفقات مفتوحة في عطلة نهاية الأسبوع
# shows: hour(), weekday(), unpacking macd(), exit on Friday evening
expert "MACD with a time filter"

option fee = 0.05

input tz = 2 "Your time zone (hours from UTC)" -12..14
input fromHour = 9 "Trade from hour" 0..23
input toHour = 20 "Trade until hour" 0..23
input fridayClose = 21 "Close everything on Friday at hour" 0..23

let (line, signal, hist) = macd(close, 12, 26, 9)
let h = hour(tz)
let day = weekday(tz)              # 1 = Monday ... 7 = Sunday
let tradingTime = day <= 5 and h >= fromHour and h < toHour
let upCross = crossup(line, signal)
let downCross = crossdown(line, signal)

draw hist name "Histogram" as columns color hist >= 0 ? fade(blue, 0.6) : fade(rose, 0.5)

if tradingTime and upCross then buy
if tradingTime and downCross then sell
if day == 5 and h >= fridayClose and position != 0 then exit
```

## Part 6. Examples: Screeners (choose symbols from a whole market)

### golden-cross

Screener: averages that crossed in the last candles

مرشّح: تقاطع متوسطين خلال آخر الشموع

```via
# en: Screener: averages that crossed in the last candles
# ar: مرشّح: تقاطع متوسطين خلال آخر الشموع
# shows: bars_since() a cross, a choice input compared by its text

screener "Recent average cross"
info market "egx"
info timeframe "1d"

input fast = 50 "Fast average" 5..100
input slow = 200 "Slow average" 20..300
input side = "Up" "Direction" options "Up|Down"
input within = 5 "Within the last candles" 1..50

let a = avg(close, fast)
let b = avg(close, slow)
let up = crossup(a, b)
let down = crossdown(a, b)
let ago = side == "Up" ? bars_since(up) : bars_since(down)

match ago < within

column ago name "Candles ago" sort asc
column (a / b - 1) * 100 name "Gap" as percent
column b name "Slow average" as price
```

### relative-strength

Screener: stronger than the market index

مرشّح: أقوى من مؤشر السوق

```via
# en: Screener: stronger than the market index
# ar: مرشّح: أقوى من مؤشر السوق
# shows: other() with a symbol input, comparing two changes, a sorted column

screener "Stronger than the index"
info market "stocks"
info timeframe "1d"

input index = symbol "US500" "Compare with"
input days = 20 "Candles" 5..200
input lead = 5 "Ahead by at least (%)" 0..100

let own = pct(close, days)
let base = other(index, "close")
let market = (base / prev(base, days) - 1) * 100
let ahead = own - market

match ahead > lead and own > 0

column ahead name "Ahead of the index" as percent sort desc
column own name "Its change" as percent
column market name "Index change" as percent

# On a chart: its own change over the same candles.
draw own name "Its change"
```

### small-float-offerings

Screener: small float, strong volume, no recent offering

مرشّح: أسهم حرة قليلة وحجم قوي دون طرح حديث

```via
# en: Screener: small float, strong volume, no recent offering
# ar: مرشّح: أسهم حرة قليلة وحجم قوي دون طرح حديث
# shows: company() figures and filings(), unknown values kept apart from zero, a flag column

screener "Small float, strong volume"
info market "stocks"
info timeframe "1d"

input most = 20 "Most free shares (millions)" 1..500
input times = 2 "Volume against its average" 1..50
input quiet = 30 "No offering filed in the last (days)" 1..90

let free = company("float") / 1000000
let busy = volume / avg(volume, 20)
# none (not known) is never equal to 0, so a stock whose filings were not read is not listed
let clean = filings("offering", quiet) == 0

match free <= most and busy >= times and clean

column free name "Float (M)" sort asc
column busy name "Volume x"
column company("market_cap") name "Market cap" as volume
column filing_form() name "Last filing"
column filing_days() name "Days ago"
column company("sector") name "Sector"
column company("country") name "Country" as flag
```

### squeeze

Screener: quiet ranges about to move

مرشّح: نطاقات هادئة قبل الحركة

```via
# en: Screener: quiet ranges about to move
# ar: مرشّح: نطاقات هادئة قبل الحركة
# shows: bands() width against its own history, a yes/no column, a coloured column

screener "Tight range"
info market "all"
info timeframe "1d"

input length = 20 "Bands length" 5..100
input memory = 100 "Compare with the last" 30..300

let (upper, middle, lower) = bands(close, length, 2)
let range = (upper - lower) / middle * 100
let tightest = lowest(range, memory)

match range <= tightest * 1.1

column range name "Width" as percent sort asc
column close > middle name "Above middle"
column pct(close, length) name "Change" as percent color close > middle ? blue : gray
```

## Part 6. Examples: Community library: classic studies (MIT)

### sma

Simple Moving Average: Plain average of the last N closes. The most basic trend line.

المتوسط المتحرك البسيط: متوسط آخر N إغلاق. أبسط خط اتجاه.

```via
indicator "Simple Moving Average" overlay
info id "library.sma"
info version "1.0.0"
info author "Chartavia Library"
info credit "Classic study (public domain)"
info source "https://chartschool.stockcharts.com/table-of-contents/technical-indicators-and-overlays/technical-overlays/moving-averages-simple-and-exponential"
info license "MIT"
info description "Plain average of the last N closes. The most basic trend line."

input length = 20 "Length" 1..500
draw avg(close, length) name "SMA" color blue width 2
```

### ema

Exponential Moving Average: Average that gives more weight to recent closes, so it reacts faster than the simple one.

المتوسط المتحرك الأسي: متوسط يعطي وزنًا أكبر للشموع الأخيرة، فيتحرك أسرع من البسيط.

```via
indicator "Exponential Moving Average" overlay
info id "library.ema"
info version "1.0.0"
info author "Chartavia Library"
info credit "Classic study (public domain)"
info source "https://chartschool.stockcharts.com/table-of-contents/technical-indicators-and-overlays/technical-overlays/moving-averages-simple-and-exponential"
info license "MIT"
info description "Average that gives more weight to recent closes, so it reacts faster than the simple one."

input length = 20 "Length" 1..500
draw ema(close, length) name "EMA" color blue width 2
```

### wma

Weighted Moving Average: Linearly weighted average: the newest close counts N times, the oldest once.

المتوسط المتحرك الموزون: متوسط موزون خطيًا: يُحسب آخر إغلاق N مرة وأقدمها مرة واحدة.

```via
indicator "Weighted Moving Average" overlay
info id "library.wma"
info version "1.0.0"
info author "Chartavia Library"
info credit "Classic study (public domain)"
info source "https://en.wikipedia.org/wiki/Moving_average#Weighted_moving_average"
info license "MIT"
info description "Linearly weighted average: the newest close counts N times, the oldest once."

input length = 20 "Length" 1..500
draw wma(close, length) name "WMA" color blue width 2
```

### hma

Hull Moving Average: Fast, smooth average built from weighted averages to cut most of the lag.

متوسط هَل المتحرك: متوسط سريع وناعم مبني من متوسطات موزونة لتقليل التأخير.

```via
indicator "Hull Moving Average" overlay
info id "library.hma"
info version "1.0.0"
info author "Chartavia Library"
info credit "Alan Hull"
info source "https://chartschool.stockcharts.com/table-of-contents/technical-indicators-and-overlays/technical-overlays/hull-moving-average-hma"
info license "MIT"
info description "Fast, smooth average built from weighted averages to cut most of the lag."

input length = 21 "Length" 2..500
let h = hull(close, length)
draw h name "HMA" color h > prev(h) ? white : blue width 2
```

### dema

Double Exponential Moving Average: 2 x EMA minus the EMA of the EMA: less lag than a plain EMA of the same length.

المتوسط الأسي المزدوج (DEMA): ضعف الـ EMA ناقص الـ EMA الخاص به: تأخير أقل من EMA بالطول نفسه.

```via
indicator "Double Exponential Moving Average" overlay
info id "library.dema"
info version "1.0.0"
info author "Chartavia Library"
info credit "Patrick Mulloy"
info source "https://en.wikipedia.org/wiki/Double_exponential_moving_average"
info license "MIT"
info description "2 x EMA minus the EMA of the EMA: less lag than a plain EMA of the same length."

input length = 20 "Length" 1..500
let e1 = ema(close, length)
let e2 = ema(e1, length)
draw 2 * e1 - e2 name "DEMA" color blue width 2
```

### tema

Triple Exponential Moving Average: Three stacked EMAs combined to follow price closely with little lag.

المتوسط الأسي الثلاثي (TEMA): ثلاثة متوسطات أسية مركّبة تتبع السعر بتأخير قليل.

```via
indicator "Triple Exponential Moving Average" overlay
info id "library.tema"
info version "1.0.0"
info author "Chartavia Library"
info credit "Patrick Mulloy"
info source "https://en.wikipedia.org/wiki/Triple_exponential_moving_average"
info license "MIT"
info description "Three stacked EMAs combined to follow price closely with little lag."

input length = 20 "Length" 1..500
let e1 = ema(close, length)
let e2 = ema(e1, length)
let e3 = ema(e2, length)
draw 3 * e1 - 3 * e2 + e3 name "TEMA" color blue width 2
```

### kama

Kaufman Adaptive Moving Average: Speeds up when price trends cleanly and slows down in noise, using the efficiency ratio.

متوسط كوفمان التكيفي (KAMA): يتسارع عندما يتحرك السعر في اتجاه واضح ويهدأ وقت التذبذب، باستخدام نسبة الكفاءة.

```via
indicator "Kaufman Adaptive Moving Average" overlay
info id "library.kama"
info version "1.0.0"
info author "Chartavia Library"
info credit "Perry Kaufman"
info source "https://chartschool.stockcharts.com/table-of-contents/technical-indicators-and-overlays/technical-overlays/kaufmans-adaptive-moving-average-kama"
info license "MIT"
info description "Speeds up when price trends cleanly and slows down in noise, using the efficiency ratio."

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
```

### vwap

VWAP: Average price weighted by volume, restarting every day (UTC).

متوسط السعر المرجح بالحجم (VWAP): متوسط السعر مرجّحًا بالحجم، ويبدأ من جديد كل يوم (بتوقيت UTC).

```via
indicator "VWAP" overlay
info id "library.vwap"
info version "1.0.0"
info author "Chartavia Library"
info credit "Classic study (public domain)"
info source "https://en.wikipedia.org/wiki/Volume-weighted_average_price"
info license "MIT"
info description "Average price weighted by volume, restarting every day (UTC)."

draw vwap() name "VWAP" color gold width 2
```

### bollinger

Bollinger Bands: A moving average with bands K standard deviations above and below it.

نطاقات بولينجر: متوسط متحرك وحوله نطاقان على بُعد K انحراف معياري.

```via
indicator "Bollinger Bands" overlay
info id "library.bollinger"
info version "1.0.0"
info author "Chartavia Library"
info credit "John Bollinger"
info source "https://en.wikipedia.org/wiki/Bollinger_Bands"
info license "MIT"
info description "A moving average with bands K standard deviations above and below it."

input length = 20 "Length" 2..500
input mult = 2 "Deviations" 0.1..10
let (upper, middle, lower) = bands(close, length, mult)
draw upper name "Upper" color fade(blue, 0.8)
draw middle name "Basis" color gray
draw lower name "Lower" color fade(blue, 0.8)
```

### keltner

Keltner Channels: An EMA with bands set a multiple of the average true range away.

قنوات كيلتنر: متوسط أسي وحوله نطاقان على بُعد مضاعف من متوسط المدى الحقيقي.

```via
indicator "Keltner Channels" overlay
info id "library.keltner"
info version "1.0.0"
info author "Chartavia Library"
info credit "Chester Keltner (ATR version popularised by Linda Bradford Raschke)"
info source "https://chartschool.stockcharts.com/table-of-contents/technical-indicators-and-overlays/technical-overlays/keltner-channels"
info license "MIT"
info description "An EMA with bands set a multiple of the average true range away."

input length = 20 "EMA length" 1..500
input atrLength = 10 "ATR length" 1..500
input mult = 2 "ATR multiple" 0.1..10
let mid = ema(close, length)
let a = atr(atrLength)
draw mid + mult * a name "Upper" color fade(blue, 0.8)
draw mid name "Middle" color gray
draw mid - mult * a name "Lower" color fade(blue, 0.8)
```

### donchian

Donchian Channels: Highest high and lowest low of the last N bars, with the midpoint.

قنوات دونشيان: أعلى قمة وأدنى قاع في آخر N شمعة، والمنتصف بينهما.

```via
indicator "Donchian Channels" overlay
info id "library.donchian"
info version "1.0.0"
info author "Chartavia Library"
info credit "Richard Donchian"
info source "https://en.wikipedia.org/wiki/Donchian_channel"
info license "MIT"
info description "Highest high and lowest low of the last N bars, with the midpoint."

input length = 20 "Length" 1..500
let up = highest(high, length)
let dn = lowest(low, length)
draw up name "Upper" color blue
draw (up + dn) / 2 name "Middle" color gray
draw dn name "Lower" color blue
```

### envelopes

Moving Average Envelopes: A moving average with lines a fixed percentage above and below it.

أغلفة المتوسط المتحرك: متوسط متحرك وخطان فوقه وتحته بنسبة مئوية ثابتة.

```via
indicator "Moving Average Envelopes" overlay
info id "library.envelopes"
info version "1.0.0"
info author "Chartavia Library"
info credit "Classic study (public domain)"
info source "https://chartschool.stockcharts.com/table-of-contents/technical-indicators-and-overlays/technical-overlays"
info license "MIT"
info description "A moving average with lines a fixed percentage above and below it."

input length = 20 "Length" 1..500
input percent = 2.5 "Percent" 0.1..50
input exponential = no "Use EMA"
let mid = exponential ? ema(close, length) : avg(close, length)
draw mid * (1 + percent / 100) name "Upper" color fade(blue, 0.8)
draw mid name "Basis" color gray
draw mid * (1 - percent / 100) name "Lower" color fade(blue, 0.8)
```

### smt-divergence

SMT divergence: Marks swings where this chart and a related symbol disagree: one makes a new high or low and the other does not.

دايفرجنس SMT: يحدد القمم والقيعان التي يختلف فيها هذا الشارت عن رمز مرتبط به: أحدهما يصنع قمة أو قاعًا جديدًا والآخر لا يفعل.

```via
indicator "SMT divergence" overlay
info id "library.smt-divergence"
info version "1.0.0"
info author "Chartavia Library"
info credit "Smart Money Technique (SMT) divergence, a concept taught by Michael J. Huddleston"
info source "https://www.equiti.com/uae-en/news/trading-ideas/ict-smt-divergence-correlated-markets/"
info license "MIT"
info description "Marks swings where this chart and a related symbol disagree: one makes a new high or low and the other does not."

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
```

### parabolic-sar

Parabolic SAR: Stop-and-reverse dots that trail price and speed up as the trend extends.

البارابوليك سار: نقاط وقف وانعكاس تتبع السعر وتتسارع كلما طال الاتجاه.

```via
indicator "Parabolic SAR" overlay
info id "library.parabolic-sar"
info version "1.0.0"
info author "Chartavia Library"
info credit "J. Welles Wilder Jr."
info source "https://en.wikipedia.org/wiki/Parabolic_SAR"
info license "MIT"
info description "Stop-and-reverse dots that trail price and speed up as the trend extends."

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
```

### supertrend

SuperTrend: ATR bands around the bar midpoint; the line flips sides when price closes through it.

سوبر ترند: نطاقات ATR حول منتصف الشمعة؛ ينقلب الخط إلى الجهة الأخرى عندما يُغلق السعر متجاوزًا إياه.

```via
indicator "SuperTrend" overlay
info id "library.supertrend"
info version "1.0.0"
info author "Chartavia Library"
info credit "Olivier Seban"
info source "https://www.barchart.com/education/technical-indicators/supertrend"
info license "MIT"
info description "ATR bands around the bar midpoint; the line flips sides when price closes through it."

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
```

### rmi-trend

RMI Trend: Follows momentum from RSI and money flow together: a glowing line under price while buyers lead and above it while sellers lead, coloured candles, and a buy or sell mark when the side changes.

اتجاه الزخم RMI: يتابع الزخم من RSI وتدفق الأموال معًا: خط متوهج تحت السعر حين تكون الغلبة للمشترين وفوقه حين تكون للبائعين، وشموع ملوّنة، وعلامة شراء أو بيع عند تبدّل الاتجاه.

```via
indicator "RMI Trend" overlay
info id "library.rmi-trend"
info version "1.0.0"
info author "Chartavia Library"
info credit "TZack88"
info source "https://www.tradingview.com/script/rtD9lc5D-RMI-Trend-Sniper/"
info license "MIT"
info description "Follows momentum from RSI and money flow together: a glowing line under price while buyers lead and above it while sellers lead, coloured candles, and a buy or sell mark when the side changes."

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
```

### atr-fibonacci-trend

ATR Fibonacci Trend: A trend channel of a moving average and ATR, with a Fibonacci pullback zone inside it (0.618 to 0.786), a forward projection and a panel of four timeframes.

اتجاه فيبوناتشي مع ATR: قناة اتجاه من متوسط متحرك وATR، وبداخلها منطقة ارتداد فيبوناتشي (من 0.618 إلى 0.786)، مع امتداد للأمام ولوحة لأربعة أطر زمنية.

```via
indicator "ATR Fibonacci Trend" overlay
info id "library.atr-fibonacci-trend"
info version "1.0.0"
info author "Chartavia Library"
info credit "BigBeluga"
info source "https://www.tradingview.com/script/16toJPAD-ATR-Fibonacci-Trend-Envelopes-BigBeluga/"
info license "MIT"
info description "A trend channel of a moving average and ATR, with a Fibonacci pullback zone inside it (0.618 to 0.786), a forward projection and a panel of four timeframes."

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
```

### ichimoku

Ichimoku Cloud: Conversion and base lines plus the cloud, drawn where it lands after the forward shift.

سحابة إيشيموكو: خط التحويل وخط الأساس والسحابة، مرسومة في مكانها بعد الإزاحة للأمام.

```via
indicator "Ichimoku Cloud" overlay
info id "library.ichimoku"
info version "1.0.0"
info author "Chartavia Library"
info credit "Goichi Hosoda"
info source "https://en.wikipedia.org/wiki/Ichimoku_Kink%C5%8D_Hy%C5%8D"
info license "MIT"
info description "Conversion and base lines plus the cloud, drawn where it lands after the forward shift."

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
```

### adx

ADX and DMI: Trend strength (ADX) with the plus and minus directional lines.

مؤشر ADX وخطوط الاتجاه DMI: قوة الاتجاه (ADX) مع خطي الاتجاه الموجب والسالب.

```via
indicator "ADX and DMI"
info id "library.adx"
info version "1.0.0"
info author "Chartavia Library"
info credit "J. Welles Wilder Jr."
info source "https://en.wikipedia.org/wiki/Average_directional_movement_index"
info license "MIT"
info description "Trend strength (ADX) with the plus and minus directional lines."

input length = 14 "Length" 1..200
input threshold = 25 "Trend threshold" 0..100
let (a, plus, minus) = adx(length)
draw a name "ADX" color gold width 2
draw plus name "+DI" color white
draw minus name "-DI" color blue
level threshold name "Trend" color gray dashed
```

### aroon

Aroon: How recently the highest high and lowest low happened, as 0 to 100.

أرون: منذ متى حدثت أعلى قمة وأدنى قاع، من 0 إلى 100.

```via
indicator "Aroon"
info id "library.aroon"
info version "1.0.0"
info author "Chartavia Library"
info credit "Tushar Chande"
info source "https://chartschool.stockcharts.com/table-of-contents/technical-indicators-and-overlays/technical-indicators/aroon"
info license "MIT"
info description "How recently the highest high and lowest low happened, as 0 to 100."

input length = 14 "Length" 1..500
let up = 100 * (length - since_high(high, length + 1)) / length
let dn = 100 * (length - since_low(low, length + 1)) / length
draw up name "Aroon up" color white width 2
draw dn name "Aroon down" color blue width 2
level 70 color fade(gray, 0.5) dashed
level 30 color fade(gray, 0.5) dashed
```

### murrey-math

Murrey Math Lines: Splits the current price range into eighths: 8/8 and 0/8 act as the strongest resistance and support, 4/8 is the balance line, and the lines beyond them show overshoot. With shaded zones, a name on each line and alerts.

خطوط موري ماث: يقسم النطاق السعري الحالي إلى أثمان: 8/8 و0/8 أقوى مقاومة ودعم، و4/8 خط التوازن، وما بعدهما خطوط التجاوز. مع مناطق مظللة واسم على كل خط وتنبيهات.

```via
indicator "Murrey Math Lines" overlay
info id "library.murrey-math"
info version "1.0.0"
info author "Chartavia Library"
info credit "T. Henning Murrey"
info source "https://www.bonniehill.net/pages.aux/murrey/TKnotes.1.html"
info license "MIT"
info description "Splits the current price range into eighths: 8/8 and 0/8 act as the strongest resistance and support, 4/8 is the balance line, and the lines beyond them show overshoot. With shaded zones, a name on each line and alerts."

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
```

### pivots-classic

Classic Pivot Points (daily): Floor-trader pivot, three resistances and three supports from the previous day (UTC).

نقاط الارتكاز الكلاسيكية (يومي): نقطة الارتكاز وثلاث مقاومات وثلاثة دعوم من اليوم السابق (بتوقيت UTC).

```via
indicator "Classic Pivot Points (daily)" overlay
info id "library.pivots-classic"
info version "1.0.0"
info author "Chartavia Library"
info credit "Classic floor-trader pivots (public domain)"
info source "https://en.wikipedia.org/wiki/Pivot_point_(technical_analysis)"
info license "MIT"
info description "Floor-trader pivot, three resistances and three supports from the previous day (UTC)."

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
```

### rsi

Relative Strength Index: Wilder's 0 to 100 momentum oscillator with overbought and oversold zones.

مؤشر القوة النسبية (RSI): مذبذب الزخم لوايلدر من 0 إلى 100، مع منطقتي تشبّع شرائي وبيعي.

```via
indicator "Relative Strength Index"
info id "library.rsi"
info version "1.0.0"
info author "Chartavia Library"
info credit "J. Welles Wilder Jr."
info source "https://en.wikipedia.org/wiki/Relative_strength_index"
info license "MIT"
info description "Wilder's 0 to 100 momentum oscillator with overbought and oversold zones."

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
```

### stochastic

Stochastic Oscillator: Where the close sits inside the recent high-low range, with a signal line.

الاستوكاستيك: موضع الإغلاق داخل مدى القمة والقاع الأخير، مع خط إشارة.

```via
indicator "Stochastic Oscillator"
info id "library.stochastic"
info version "1.0.0"
info author "Chartavia Library"
info credit "George Lane"
info source "https://en.wikipedia.org/wiki/Stochastic_oscillator"
info license "MIT"
info description "Where the close sits inside the recent high-low range, with a signal line."

input length = 14 "%K length" 1..200
input kSmooth = 1 "%K smoothing" 1..50
input dSmooth = 3 "%D length" 1..50
let (k, d) = stoch(length, kSmooth, dSmooth)
draw k name "%K" color blue width 2
draw d name "%D" color gold
level 80 color gray dashed
level 20 color gray dashed
```

### stoch-rsi

Stochastic RSI: The stochastic formula applied to RSI instead of price, for a faster oscillator.

ستوكاستيك RSI: معادلة الاستوكاستيك مطبقة على الـ RSI بدلًا من السعر، فينتج مذبذب أسرع.

```via
indicator "Stochastic RSI"
info id "library.stoch-rsi"
info version "1.0.0"
info author "Chartavia Library"
info credit "Tushar Chande and Stanley Kroll"
info source "https://chartschool.stockcharts.com/table-of-contents/technical-indicators-and-overlays/technical-indicators"
info license "MIT"
info description "The stochastic formula applied to RSI instead of price, for a faster oscillator."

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
```

### macd

MACD: Difference of two EMAs, its signal line and the histogram between them.

الماكد (MACD): الفرق بين متوسطين أسيين، وخط الإشارة، والمدرّج التكراري بينهما.

```via
indicator "MACD"
info id "library.macd"
info version "1.0.0"
info author "Chartavia Library"
info credit "Gerald Appel"
info source "https://en.wikipedia.org/wiki/MACD"
info license "MIT"
info description "Difference of two EMAs, its signal line and the histogram between them."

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
```

### cci

Commodity Channel Index: Distance of the typical price from its average, scaled by mean deviation.

مؤشر قناة السلع (CCI): بُعد السعر النموذجي عن متوسطه، مقسومًا على متوسط الانحراف.

```via
indicator "Commodity Channel Index"
info id "library.cci"
info version "1.0.0"
info author "Chartavia Library"
info credit "Donald Lambert"
info source "https://en.wikipedia.org/wiki/Commodity_channel_index"
info license "MIT"
info description "Distance of the typical price from its average, scaled by mean deviation."

input length = 20 "Length" 2..500
draw cci(length) name "CCI" color blue width 2
level 100 color gray dashed
level 0 color fade(gray, 0.4)
level -100 color gray dashed
```

### williams-r

Williams %R: Close relative to the recent high-low range, from 0 down to -100.

وليامز %R: الإغلاق بالنسبة إلى مدى القمة والقاع الأخير، من 0 إلى -100.

```via
indicator "Williams %R"
info id "library.williams-r"
info version "1.0.0"
info author "Chartavia Library"
info credit "Larry Williams"
info source "https://en.wikipedia.org/wiki/Williams_%25R"
info license "MIT"
info description "Close relative to the recent high-low range, from 0 down to -100."

input length = 14 "Length" 1..500
draw willr(length) name "%R" color blue width 2
level -20 color gray dashed
level -80 color gray dashed
```

### roc

Rate of Change: Percent change of the close over N bars.

معدل التغير (ROC): نسبة تغير الإغلاق على مدار N شمعة.

```via
indicator "Rate of Change"
info id "library.roc"
info version "1.0.0"
info author "Chartavia Library"
info credit "Classic study (public domain)"
info source "https://en.wikipedia.org/wiki/Momentum_(technical_analysis)"
info license "MIT"
info description "Percent change of the close over N bars."

input length = 9 "Length" 1..500
draw pct(close, length) name "ROC %" color blue width 2
level 0 color fade(gray, 0.5)
```

### awesome

Awesome Oscillator: 5-bar minus 34-bar simple average of the bar midpoint, as columns.

المذبذب الرائع (AO): متوسط 5 شموع ناقص متوسط 34 شمعة لمنتصف الشمعة، على شكل أعمدة.

```via
indicator "Awesome Oscillator"
info id "library.awesome"
info version "1.0.0"
info author "Chartavia Library"
info credit "Bill Williams"
info source "https://chartschool.stockcharts.com/table-of-contents/technical-indicators-and-overlays/technical-indicators"
info license "MIT"
info description "5-bar minus 34-bar simple average of the bar midpoint, as columns."

input fast = 5 "Fast" 1..100
input slow = 34 "Slow" 2..400
let ao = avg(median, fast) - avg(median, slow)
draw ao name "AO" as columns color ao >= prev(ao) ? fade(white, 0.7) : fade(blue, 0.8)
level 0 color fade(gray, 0.5)
```

### ultimate

Ultimate Oscillator: Buying pressure averaged over three windows (7, 14 and 28 bars) and weighted 4:2:1.

المذبذب النهائي: متوسط ضغط الشراء على ثلاث فترات (7 و14 و28) موزونًا 4:2:1.

```via
indicator "Ultimate Oscillator"
info id "library.ultimate"
info version "1.0.0"
info author "Chartavia Library"
info credit "Larry Williams"
info source "https://en.wikipedia.org/wiki/Ultimate_oscillator"
info license "MIT"
info description "Buying pressure averaged over three windows (7, 14 and 28 bars) and weighted 4:2:1."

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
```

### trix

TRIX: One-bar percent change of a triple-smoothed EMA, with a signal line.

تريكس (TRIX): نسبة التغير لشمعة واحدة لمتوسط أسي منعّم ثلاث مرات، مع خط إشارة.

```via
indicator "TRIX"
info id "library.trix"
info version "1.0.0"
info author "Chartavia Library"
info credit "Jack Hutson"
info source "https://en.wikipedia.org/wiki/Trix_(technical_analysis)"
info license "MIT"
info description "One-bar percent change of a triple-smoothed EMA, with a signal line."

input length = 15 "Length" 1..200
input signal = 9 "Signal" 1..100
let e3 = ema(ema(ema(close, length), length), length)
let t = pct(e3)
draw t name "TRIX %" color blue width 2
draw ema(t, signal) name "Signal" color gold
level 0 color fade(gray, 0.5)
```

### cmo

Chande Momentum Oscillator: Sum of up moves minus sum of down moves over their total, from -100 to 100.

مذبذب تشاندي للزخم: مجموع الصعود ناقص مجموع الهبوط مقسومًا على إجماليهما، من -100 إلى 100.

```via
indicator "Chande Momentum Oscillator"
info id "library.cmo"
info version "1.0.0"
info author "Chartavia Library"
info credit "Tushar Chande"
info source "https://chartschool.stockcharts.com/table-of-contents/technical-indicators-and-overlays/technical-indicators"
info license "MIT"
info description "Sum of up moves minus sum of down moves over their total, from -100 to 100."

input length = 9 "Length" 1..200
let ch = change(close)
let ups = sum(max(ch, 0), length)
let downs = sum(max(-ch, 0), length)
let c = ups + downs > 0 ? 100 * (ups - downs) / (ups + downs) : 0
draw c name "CMO" color blue width 2
level 50 color gray dashed
level 0 color fade(gray, 0.4)
level -50 color gray dashed
```

### elder-ray

Elder Ray (Bull and Bear Power): High minus EMA (bull power) and low minus EMA (bear power).

إلدر راي (قوة الثيران والدببة): القمة ناقص المتوسط الأسي (قوة الثيران) والقاع ناقصه (قوة الدببة).

```via
indicator "Elder Ray (Bull and Bear Power)"
info id "library.elder-ray"
info version "1.0.0"
info author "Chartavia Library"
info credit "Alexander Elder"
info source "https://chartschool.stockcharts.com/table-of-contents/technical-indicators-and-overlays/technical-indicators"
info license "MIT"
info description "High minus EMA (bull power) and low minus EMA (bear power)."

input length = 13 "EMA length" 1..200
let e = ema(close, length)
draw high - e name "Bull power" as columns color fade(white, 0.6)
draw low - e name "Bear power" as columns color fade(blue, 0.7)
level 0 color fade(gray, 0.5)
```

### coppock

Coppock Curve: Weighted average of two rates of change; designed for long-term bottoms on monthly charts.

منحنى كوبوك: متوسط موزون لمعدلَي تغيّر؛ صُمّم للقيعان الطويلة على الشارت الشهري.

```via
indicator "Coppock Curve"
info id "library.coppock"
info version "1.0.0"
info author "Chartavia Library"
info credit "Edwin Coppock"
info source "https://en.wikipedia.org/wiki/Coppock_curve"
info license "MIT"
info description "Weighted average of two rates of change; designed for long-term bottoms on monthly charts."

input longRoc = 14 "Long ROC" 1..200
input shortRoc = 11 "Short ROC" 1..200
input wmaLength = 10 "WMA length" 1..200
let c = wma(pct(close, longRoc) + pct(close, shortRoc), wmaLength)
draw c name "Coppock" color blue width 2
level 0 color fade(gray, 0.5)
```

### atr

Average True Range: Wilder-smoothed average of the true range: how much price usually moves per bar.

متوسط المدى الحقيقي (ATR): متوسط المدى الحقيقي بتنعيم وايلدر: مقدار تحرك السعر المعتاد في الشمعة.

```via
indicator "Average True Range"
info id "library.atr"
info version "1.0.0"
info author "Chartavia Library"
info credit "J. Welles Wilder Jr."
info source "https://en.wikipedia.org/wiki/Average_true_range"
info license "MIT"
info description "Wilder-smoothed average of the true range: how much price usually moves per bar."

input length = 14 "Length" 1..500
draw atr(length) name "ATR" color blue width 2
```

### choppiness

Choppiness Index: High values mean sideways chop, low values mean a directional move.

مؤشر التذبذب العرضي (Choppiness): القيم المرتفعة تعني سوقًا عرضيًا، والمنخفضة تعني حركة في اتجاه.

```via
indicator "Choppiness Index"
info id "library.choppiness"
info version "1.0.0"
info author "Chartavia Library"
info credit "E. W. Dreiss"
info source "https://www.barchart.com/trader/help/studies/chop.php"
info license "MIT"
info description "High values mean sideways chop, low values mean a directional move."

input length = 14 "Length" 2..500
let range = highest(high, length) - lowest(low, length)
let chop = range > 0 ? 100 * log(sum(true_range(), length) / range) / log(length) : none
draw chop name "CHOP" color blue width 2
level 61.8 color gray dashed
level 38.2 color gray dashed
```

### historical-volatility

Historical Volatility: Annualised standard deviation of log returns, in percent.

التذبذب التاريخي: الانحراف المعياري للعوائد اللوغاريتمية على أساس سنوي، كنسبة مئوية.

```via
indicator "Historical Volatility"
info id "library.historical-volatility"
info version "1.0.0"
info author "Chartavia Library"
info credit "Classic study (public domain)"
info source "https://en.wikipedia.org/wiki/Volatility_(finance)"
info license "MIT"
info description "Annualised standard deviation of log returns, in percent."

input length = 20 "Length" 2..500
input perYear = 365 "Bars per year" 1..100000
let r = log(close / prev(close))
draw 100 * stdev(r, length) * sqrt(perYear) name "HV %" color blue width 2
```

### obv

On Balance Volume: Running total that adds volume on up closes and subtracts it on down closes.

حجم التوازن (OBV): مجموع تراكمي يضيف الحجم عندما يرتفع الإغلاق ويطرحه عندما ينخفض.

```via
indicator "On Balance Volume"
info id "library.obv"
info version "1.0.0"
info author "Chartavia Library"
info credit "Joseph Granville"
info source "https://en.wikipedia.org/wiki/On-balance_volume"
info license "MIT"
info description "Running total that adds volume on up closes and subtracts it on down closes."

input signal = 20 "Signal EMA" 1..500
let o = obv()
draw o name "OBV" color blue width 2
draw ema(o, signal) name "Signal" color gold
```

### mfi

Money Flow Index: A volume-weighted RSI built from the typical price.

مؤشر تدفق الأموال (MFI): RSI مرجّح بالحجم ومبني على السعر النموذجي.

```via
indicator "Money Flow Index"
info id "library.mfi"
info version "1.0.0"
info author "Chartavia Library"
info credit "Gene Quong and Avrum Soudack"
info source "https://en.wikipedia.org/wiki/Money_flow_index"
info license "MIT"
info description "A volume-weighted RSI built from the typical price."

input length = 14 "Length" 1..500
draw mfi(length) name "MFI" color blue width 2
level 80 color gray dashed
level 20 color gray dashed
```

### cmf

Chaikin Money Flow: Money flow volume summed over N bars and divided by total volume.

تدفق أموال تشايكن (CMF): حجم تدفق الأموال على N شمعة مقسوم على إجمالي الحجم.

```via
indicator "Chaikin Money Flow"
info id "library.cmf"
info version "1.0.0"
info author "Chartavia Library"
info credit "Marc Chaikin"
info source "https://chartschool.stockcharts.com/table-of-contents/technical-indicators-and-overlays/technical-indicators"
info license "MIT"
info description "Money flow volume summed over N bars and divided by total volume."

input length = 20 "Length" 1..500
let mfm = high > low ? ((close - low) - (high - close)) / (high - low) : 0
let vsum = sum(volume, length)
let c = vsum > 0 ? sum(mfm * volume, length) / vsum : 0
draw c name "CMF" as area color c >= 0 ? fade(white, 0.5) : fade(blue, 0.6)
level 0 color fade(gray, 0.5)
```

### accumulation-distribution

Accumulation / Distribution: Running total of money flow volume: where in the bar's range the close lands, times volume.

التجميع والتوزيع (A/D): مجموع تراكمي لحجم تدفق الأموال: موضع الإغلاق في مدى الشمعة مضروبًا في الحجم.

```via
indicator "Accumulation / Distribution"
info id "library.accumulation-distribution"
info version "1.0.0"
info author "Chartavia Library"
info credit "Marc Chaikin"
info source "https://en.wikipedia.org/wiki/Accumulation/distribution_index"
info license "MIT"
info description "Running total of money flow volume: where in the bar's range the close lands, times volume."

let mfm = high > low ? ((close - low) - (high - close)) / (high - low) : 0
keep ad = 0
ad := ad + mfm * volume
draw ad name "A/D" color blue width 2
```

### chaikin-oscillator

Chaikin Oscillator: 3-bar EMA minus 10-bar EMA of the accumulation/distribution line.

مذبذب تشايكن: متوسط أسي 3 ناقص متوسط أسي 10 لخط التجميع والتوزيع.

```via
indicator "Chaikin Oscillator"
info id "library.chaikin-oscillator"
info version "1.0.0"
info author "Chartavia Library"
info credit "Marc Chaikin"
info source "https://chartschool.stockcharts.com/table-of-contents/technical-indicators-and-overlays/technical-indicators"
info license "MIT"
info description "3-bar EMA minus 10-bar EMA of the accumulation/distribution line."

input fast = 3 "Fast" 1..100
input slow = 10 "Slow" 2..200
let mfm = high > low ? ((close - low) - (high - close)) / (high - low) : 0
keep ad = 0
ad := ad + mfm * volume
let osc = ema(ad, fast) - ema(ad, slow)
draw osc name "Chaikin Osc" color blue width 2
level 0 color fade(gray, 0.5)
```

### force-index

Elder Force Index: Price change times volume, smoothed with an EMA.

مؤشر القوة لإلدر: تغيّر السعر مضروبًا في الحجم، ومنعّمًا بمتوسط أسي.

```via
indicator "Elder Force Index"
info id "library.force-index"
info version "1.0.0"
info author "Chartavia Library"
info credit "Alexander Elder"
info source "https://chartschool.stockcharts.com/table-of-contents/technical-indicators-and-overlays/technical-indicators/force-index"
info license "MIT"
info description "Price change times volume, smoothed with an EMA."

input length = 13 "EMA length" 1..200
let f = ema(change(close) * volume, length)
draw f name "Force" color blue width 2
level 0 color fade(gray, 0.5)
```

### volume-ma

Volume with Moving Average: Volume columns with their simple average; bars above average are highlighted.

الحجم مع متوسطه: أعمدة الحجم مع متوسطها البسيط؛ وتظهر الأعمدة التي فوق المتوسط أوضح.

```via
indicator "Volume with Moving Average"
info id "library.volume-ma"
info version "1.0.0"
info author "Chartavia Library"
info credit "Classic study (public domain)"
info source "https://chartschool.stockcharts.com/table-of-contents/technical-indicators-and-overlays/technical-indicators"
info license "MIT"
info description "Volume columns with their simple average; bars above average are highlighted."

input length = 20 "Average length" 1..500
let va = avg(volume, length)
draw volume name "Volume" as columns color volume > va ? fade(white, 0.6) : fade(blue, 0.5)
draw va name "Average" color gold
```

### vwma

Volume Weighted Moving Average: Moving average where bars with more volume count more.

المتوسط المتحرك الموزون بالحجم (VWMA): متوسط متحرك يزيد فيه وزن الشمعة كلما زاد حجم تداولها.

```via
indicator "Volume Weighted Moving Average" overlay
info id "library.vwma"
info version "1.0.0"
info author "Chartavia Library"
info credit "Classic study (public domain)"
info source "https://ta-lib.org/functions/vwma.html"
info license "MIT"
info description "Moving average where bars with more volume count more."

input length = 20 "Length" 1..500
let v = sum(volume, length)
draw v > 0 ? sum(close * volume, length) / v : none name "VWMA" color blue width 2
```

### mcginley

McGinley Dynamic: A moving line that speeds up or slows down with the market, so it hugs price better than a fixed average.

متوسط ماكغينلي الديناميكي: خط متحرك يسرع ويبطئ مع حركة السوق، فيلتصق بالسعر أكثر من المتوسط الثابت.

```via
indicator "McGinley Dynamic" overlay
info id "library.mcginley"
info version "1.0.0"
info author "Chartavia Library"
info credit "John R. McGinley"
info source "https://ta-lib.org/functions/mcgd.html"
info license "MIT"
info description "A moving line that speeds up or slows down with the market, so it hugs price better than a fixed average."

input length = 14 "Length" 1..500
keep md = none
if either(md, 0) == 0 then
  md := close
else
  md := md + (close - md) / max(length * pow(close / md, 4), 1)
end
draw md name "McGinley" color blue width 2
```

### t3-average

T3 Moving Average: Six chained EMAs combined into a very smooth line with little lag.

متوسط T3: ستة متوسطات أسية متتابعة تُدمج في خط شديد النعومة قليل التأخر.

```via
indicator "T3 Moving Average" overlay
info id "library.t3-average"
info version "1.0.0"
info author "Chartavia Library"
info credit "Tim Tillson"
info source "https://ta-lib.org/functions/t3.html"
info license "MIT"
info description "Six chained EMAs combined into a very smooth line with little lag."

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
```

### linear-regression

Linear Regression Channel: The end of the best-fit straight line through the last N closes, with bands at a chosen distance from the fit.

قناة الانحدار الخطي: نهاية أفضل خط مستقيم يمر بآخر N إغلاق، مع نطاقين على بُعد تختاره من الخط.

```via
indicator "Linear Regression Channel" overlay
info id "library.linear-regression"
info version "1.0.0"
info author "Chartavia Library"
info credit "Classic statistics (public domain)"
info source "https://ta-lib.org/functions/linearreg.html"
info license "MIT"
info description "The end of the best-fit straight line through the last N closes, with bands at a chosen distance from the fit."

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
```

### alligator

Alligator: Three smoothed averages shifted forward: jaw, teeth and lips. Tangled lines mean no trend; spread lines mean a trend.

التمساح (Alligator): ثلاثة متوسطات منعّمة مزاحة إلى الأمام: الفك والأسنان والشفاه. تشابكها يعني غياب الاتجاه، وتباعدها يعني وجود اتجاه.

```via
indicator "Alligator" overlay
info id "library.alligator"
info version "1.0.0"
info author "Chartavia Library"
info credit "Bill Williams"
info source "https://ta-lib.org/functions/alligator.html"
info license "MIT"
info description "Three smoothed averages shifted forward: jaw, teeth and lips. Tangled lines mean no trend; spread lines mean a trend."

input jaw = 13 "Jaw" 1..200
input teeth = 8 "Teeth" 1..200
input lips = 5 "Lips" 1..200
draw prev(smooth(median, jaw), 8) name "Jaw" color blue width 2
draw prev(smooth(median, teeth), 5) name "Teeth" color rose
draw prev(smooth(median, lips), 3) name "Lips" color mint
```

### chande-kroll

Chande Kroll Stop: Two trailing lines set an ATR distance from recent highs and lows, often used to place stops.

وقف تشاندي وكرول: خطان متحركان على مسافة من ATR عن أحدث القمم والقيعان، يُستعملان كثيرًا لتحديد مكان الوقف.

```via
indicator "Chande Kroll Stop" overlay
info id "library.chande-kroll"
info version "1.0.0"
info author "Chartavia Library"
info credit "Tushar Chande and Stanley Kroll"
info source "https://ta-lib.org/functions/cksp.html"
info license "MIT"
info description "Two trailing lines set an ATR distance from recent highs and lows, often used to place stops."

input length = 10 "ATR length" 1..200
input mult = 1 "ATR multiple" 0.1..20
input smoothing = 9 "Stop length" 1..200
let a = atr(length)
draw highest(highest(high, length) - mult * a, smoothing) name "High stop" color blue
draw lowest(lowest(low, length) + mult * a, smoothing) name "Low stop" color rose
```

### fisher

Fisher Transform: Turns the place of price inside its recent range into a sharp curve, so turning points stand out.

تحويل فيشر: يحوّل موضع السعر داخل مداه الأخير إلى منحنى حاد، فتظهر نقاط الانعطاف بوضوح.

```via
indicator "Fisher Transform"
info id "library.fisher"
info version "1.0.0"
info author "Chartavia Library"
info credit "John F. Ehlers"
info source "https://www.mesasoftware.com/papers/UsingTheFisherTransform.pdf"
info license "MIT"
info description "Turns the place of price inside its recent range into a sharp curve, so turning points stand out."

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
```

### schaff

Schaff Trend Cycle: MACD passed twice through a stochastic: a fast 0 to 100 cycle that shows trend turns early.

دورة شاف للاتجاه (STC): ماكد يمر مرتين في معادلة ستوكاستيك: دورة سريعة من 0 إلى 100 تُظهر تحوّل الاتجاه مبكرًا.

```via
indicator "Schaff Trend Cycle"
info id "library.schaff"
info version "1.0.0"
info author "Chartavia Library"
info credit "Doug Schaff"
info source "https://ta-lib.org/functions/stc.html"
info license "MIT"
info description "MACD passed twice through a stochastic: a fast 0 to 100 cycle that shows trend turns early."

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
```

### kst

Know Sure Thing (KST): Four smoothed rates of change, short to long, added with growing weights into one momentum line.

مؤشر KST: أربعة معدلات تغيّر منعّمة من القصير إلى الطويل، تُجمع بأوزان متزايدة في خط زخم واحد.

```via
indicator "Know Sure Thing (KST)"
info id "library.kst"
info version "1.0.0"
info author "Chartavia Library"
info credit "Martin Pring"
info source "https://chartschool.stockcharts.com/table-of-contents/technical-indicators-and-overlays/technical-indicators/prings-know-sure-thing-kst"
info license "MIT"
info description "Four smoothed rates of change, short to long, added with growing weights into one momentum line."

input signal = 9 "Signal length" 1..100
let k = avg(pct(close, 10), 10) + 2 * avg(pct(close, 15), 10) + 3 * avg(pct(close, 20), 10) + 4 * avg(pct(close, 30), 15)
draw k name "KST" color blue width 2
draw avg(k, signal) name "Signal" color rose
level 0 color fade(gray, 0.5)
```

### squeeze

Volatility Squeeze: Shows when Bollinger bands sit inside a Keltner channel (a quiet market), with a momentum histogram for the move that follows.

انضغاط التذبذب: يُظهر دخول نطاقات بولينجر داخل قناة كيلتنر، أي هدوء السوق، مع أعمدة زخم للحركة التي تليه.

```via
indicator "Volatility Squeeze"
info id "library.squeeze"
info version "1.0.0"
info author "Chartavia Library"
info credit "John Carter"
info source "https://chartschool.stockcharts.com/table-of-contents/technical-indicators-and-overlays/technical-indicators/ttm-squeeze"
info license "MIT"
info description "Shows when Bollinger bands sit inside a Keltner channel (a quiet market), with a momentum histogram for the move that follows."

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
```

### vix-fix

Williams Vix Fix: How far the low has dropped below the highest recent close. Tall columns mark fear, which often shows near bottoms.

مؤشر الخوف لويليامز (Vix Fix): مقدار هبوط القاع عن أعلى إغلاق حديث. الأعمدة العالية علامة خوف، وتظهر كثيرًا قرب القيعان.

```via
indicator "Williams Vix Fix"
info id "library.vix-fix"
info version "1.0.0"
info author "Chartavia Library"
info credit "Larry Williams"
info source "https://easylanguagemastery.com/indicators/will-a-synthetic-vix-help-your-trading/"
info license "MIT"
info description "How far the low has dropped below the highest recent close. Tall columns mark fear, which often shows near bottoms."

input length = 22 "Length" 2..200
input band = 20 "Band length" 5..200
input dev = 2 "Band deviations" 0.5..5
let top = highest(close, length)
let v = top > 0 ? (top - low) / top * 100 : none
let (upper, mid, lower) = bands(v, band, dev)
draw v name "Vix Fix" as columns color v >= upper ? gold : fade(blue, 0.5)
draw upper name "Upper band" color rose
```

### fractals

Fractals: Marks a high with lower highs on both sides and a low with higher lows on both sides, and keeps the last two as levels. A mark appears once the bars after it have closed.

الفراكتلات (Fractals): يعلّم القمة التي على جانبيها قمم أدنى منها والقاع الذي على جانبيه قيعان أعلى منه، ويُبقي آخر قمة وقاع مستويين. وتظهر العلامة بعد إغلاق الشموع التي تليها.

```via
indicator "Fractals" overlay
info id "library.fractals"
info version "1.0.0"
info author "Chartavia Library"
info credit "Bill Williams"
info source "https://ta-lib.org/functions/fractal.html"
info license "MIT"
info description "Marks a high with lower highs on both sides and a low with higher lows on both sides, and keeps the last two as levels. A mark appears once the bars after it have closed."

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
```

## Part 7. Error messages

### Via error messages (generated)

The editor and `tools/check.cjs` show each problem with its line and column, in English and Arabic.
Values in quotes below are examples.

| Code | English | العربية |
|---|---|---|
| `bad_char` | unexpected character "@" | حرف غير متوقع "@" |
| `bad_string` | text is missing its closing quote | النص ينقصه علامة التنصيص في آخره |
| `bad_number` | "1x" is not a valid number | "1x" ليس رقمًا صحيحًا |
| `expected` | expected a value, found "then" | كان المتوقع a value، لكن وُجد "then" |
| `no_header` | a script must start with `indicator "title"`, `expert "title"`, `tool "title"` or `screener "title"` | يجب أن يبدأ السكربت بـ `indicator "العنوان"` أو `expert "العنوان"` أو `tool "العنوان"` أو `screener "العنوان"` |
| `not_in_screener` | "a value" cannot be used in a screener; for a bigger timeframe use htf_eval | "a value" لا يُستخدم في المرشّح؛ للإطار الزمني الأكبر استخدم htf_eval |
| `screener_only` | "a value" can be used only in a screener (first line: screener "title") | "a value" يُستخدم في المرشّح فقط (السطر الأول: screener "العنوان") |
| `screener_match` | a screener needs at least one condition: match close > avg(close, 50) | يحتاج المرشّح إلى شرط واحد على الأقل: match close > avg(close, 50) |
| `one_sort` | only one column can sort the table | ترتيب الجدول يكون بعمود واحد فقط |
| `bad_sort` | sort takes asc or desc, not "clse" | بعد sort تُكتب asc أو desc، وليس "clse" |
| `bad_column_as` | unknown column format "clse" (use percent, price, volume or flag) | تنسيق عمود غير معروف "clse" (المتاح: percent, price, volume, flag) |
| `bad_market` | unknown market "clse" (use undefined) | سوق غير معروف "clse" (المتاح: undefined) |
| `bad_timeframe` | unknown timeframe "clse" (use undefined) | إطار زمني غير معروف "clse" (المتاح: undefined) |
| `not_in_tool` | "a value" cannot be used in a drawing tool; draw with new_line, new_box, new_label, vline, hline or new_circle | "a value" لا يُستخدم في أداة الرسم؛ ارسم بـ new_line أو new_box أو new_label أو vline أو hline أو new_circle |
| `tool_points` | a drawing tool needs 1 to 16 chart points (input a = point "Label"); it has 3 | أداة الرسم تحتاج من 1 إلى 16 نقاط على الشارت (input a = point "الاسم")؛ وفيها 3 |
| `header_twice` | the header can appear only once, on the first line | سطر العنوان يُكتب مرة واحدة فقط في أول السكربت |
| `unknown_name` | unknown name "clse". Did you mean "close"? | اسم غير معروف "clse". هل تقصد "close"؟ |
| `unknown_fn` | unknown function "clse". Did you mean "close"? | دالة غير معروفة "clse". هل تقصد "close"؟ |
| `not_fn` | "clse" is not a function | "clse" ليست دالة |
| `arity` | "clse" takes 2 argument(s), got 3 | "clse" تأخذ 2 مُعطى، وتم تمرير 3 |
| `named_fn` | "push" does not take values by name ("clse = ..."); only new_line, new_box and new_label do | "push" لا تقبل القيم بأسمائها ("clse = ...")؛ تقبلها new_line وnew_box وnew_label فقط |
| `named_unknown` | "push" has no value named "clse" (it has: undefined) | ليس في "push" قيمة باسم "clse" (المتاح: undefined) |
| `named_twice` | "clse" is given twice in "push" | "clse" مكتوبة مرتين في "push" |
| `named_order` | in "push", values given by name come after all the others | في "push" تُكتب القيم ذات الأسماء بعد القيم الأخرى كلها |
| `named_missing` | "push" needs "clse" | "push" تحتاج "clse" |
| `hover_owner` | show_on_hover takes the number of a box or a label (what new_box or new_label returned), or a list of them | يأخذ show_on_hover رقم صندوق أو لافتة (ما تعيده new_box أو new_label) أو قائمة بهذه الأرقام |
| `redefined` | "clse" is already defined | "clse" معرّف بالفعل |
| `reserved` | "clse" is a built-in name and cannot be redefined | "clse" اسم محجوز ولا يمكن إعادة تعريفه |
| `not_keep` | "clse" cannot be changed with :=; only names made with let or keep can | لا يمكن تغيير "clse" بـ :=؛ يتغيّر بها فقط ما عُرّف بـ let أو keep |
| `top_only` | "a value" must be at the top level, not inside a block | "a value" يُكتب في المستوى الأعلى وليس داخل كتلة |
| `expert_only` | "a value" can be used only in an expert | "a value" يُستخدم في الخبير (expert) فقط |
| `not_in_fn` | "a value" cannot be used inside a function | "a value" لا يُستخدم داخل دالة |
| `tuple_count` | "clse" returns 2 values, but 3 names were given | "clse" تُرجع 2 قيم، لكن تم كتابة 3 أسماء |
| `tuple_needed` | "clse" returns several values; unpack them with let (a, b, ...) = clse(...) | "clse" تُرجع عدة قيم؛ استخدم let (a, b, ...) = clse(...) |
| `not_tuple` | "clse" returns a single value | "clse" تُرجع قيمة واحدة |
| `bad_input` | an input's default must be a number, yes/no or a colour like #7480ff | القيمة الافتراضية للمدخل يجب أن تكون رقمًا أو نعم/لا أو لونًا مثل #7480ff |
| `bad_option` | unknown option "clse" (use capital, fee, size, shorts or max_positions) | خيار غير معروف "clse" (المتاح: capital, fee, size, shorts, max_positions) |
| `bad_positions` | max_positions must be a whole number from 1 to 16 | يجب أن يكون max_positions عددًا صحيحًا من 1 إلى 16 |
| `tag_option` | a trade's tag needs "option max_positions" of 2 or more | وسم الصفقة (tag) يحتاج إلى سطر "option max_positions" بقيمة 2 أو أكثر |
| `positions_tags` | with max_positions above 1 each trade needs its own tag, like: buy tag "breakout"; orders without a tag share one trade | عندما يزيد max_positions على 1 تحتاج كل صفقة إلى وسم خاص بها، مثل: buy tag "breakout"؛ فالأوامر التي بلا وسم تشترك في صفقة واحدة |
| `which_trade` | say which trade "a value" is about, like undefined: every order in this script has a tag | حدّد الصفقة التي يخصها "a value"، مثل undefined: فكل أمر في هذا السكربت له وسم |
| `unknown_tag` | no buy or sell has the tag "clse" (did you mean "close"?) | لا يوجد أمر buy أو sell بالوسم "clse" (هل تقصد "close"؟) |
| `waiting_full` | an order was not placed: at most 16 trades may have orders waiting at one time; use expires or cancel | لم يوضع أحد الأوامر: لا ينتظر أكثر من 16 صفقة بأوامر معلّقة في وقت واحد؛ استخدم expires أو cancel |
| `bad_tag` | a tag must be a text or a number, 1 to 16 characters | يجب أن يكون الوسم نصًا أو رقمًا، من حرف واحد إلى 16 حرفًا |
| `size_cut` | an order got less than its size, or was skipped, because the open trades already use the whole account; give each trade a smaller size | أمر واحد على الأقل فُتح بحجم أقل من المطلوب أو لم يُفتح، لأن الصفقات المفتوحة تستخدم رأس المال كله؛ اجعل حجم كل صفقة أصغر |
| `bad_info` | unknown info field "clse" (use version, author, description, license, homepage, id, credit or source) | حقل معلومات غير معروف "clse" (المتاح: version, author, description, license, homepage, id, credit, source) |
| `bad_style` | unknown style "clse" (use line, columns, dots, area or steps) | شكل غير معروف "clse" (المتاح: line, columns, dots, area, steps) |
| `bad_glow` | glow must be a whole number from 1 to 40 | يجب أن يكون التوهج عددًا صحيحًا من 1 إلى 40 |
| `bad_width` | width must be a whole number from 1 to 4 | يجب أن يكون السُمك عددًا صحيحًا من 1 إلى 4 |
| `too_many` | too many a value (max 16) | عدد كبير جدًا من a value (الحد 16) |
| `fn_order` | function "clse" must be defined before it is used | الدالة "clse" يجب تعريفها قبل استخدامها |
| `type_num` | "+" needs numbers, got 3 | "+" تحتاج إلى أرقام، لكن وُجد 3 |
| `bad_length` | length for "clse" must be a whole number ≥ 1, got 3 | الطول في "clse" يجب أن يكون عددًا صحيحًا ≥ 1، لكن وُجد 3 |
| `bad_drawing_type` | erase_all() takes "line", "box", "label", "vline", "hline" or "circle", not "3" | erase_all() تأخذ "line" أو "box" أو "label" أو "vline" أو "hline" أو "circle"، وليس "3" |
| `not_in_loop` | "a value" can only be used inside a repeat or while loop | "a value" يُستخدم داخل حلقة repeat أو while فقط |
| `return_outside` | "return" can only be used inside a function of several lines (fn name(x) on its own line, closed by "end") | "return" يُستخدم داخل دالة من عدة أسطر فقط (fn الاسم(x) في سطر وحده، وتُغلق بـ "end") |
| `bad_choice` | "3" is not one of the choices of "clse": undefined | "3" ليس من اختيارات "clse": undefined |
| `loop_limit` | a loop ran more than 5,000 times on one bar | تكرار عمل أكثر من 5,000 مرة على شمعة واحدة |
| `op_limit` | the script did too much work (operation limit reached) | أجرى السكربت حسابات كثيرة جدًا (بلغ حد العمليات) |
| `time_limit` | the script took too long to run | استغرق تشغيل السكربت وقتًا طويلًا جدًا |
| `type_list` | "push" needs a list made with list() | "push" تحتاج إلى قائمة منشأة بـ list() |
| `list_limit` | a list can hold at most 16 items | تتسع القائمة لـ 16 عنصر على الأكثر |
| `bad_point` | "a value" needs a bar number and a price for each point | "a value" تحتاج إلى رقم شمعة وسعر لكل نقطة |
| `bad_cell` | cell row must be 0-29 and column 0-11 | يجب أن يكون صف الخلية من 0 إلى 29 والعمود من 0 إلى 11 |
| `bad_panel` | unknown panel place "3" (use "top_right", "top_left", "top_center", "bottom_right", "bottom_left", "bottom_center", "middle_left", "middle_center" or "middle_right") | مكان لوحة غير معروف "3" (المتاح: "top_right", "top_left", "top_center", "bottom_right", "bottom_left", "bottom_center", "middle_left", "middle_center", "middle_right") |
| `bad_panel_size` | unknown panel size "3" (use "small", "medium", "large" or "xlarge", or 0..3) | حجم لوحة غير معروف "3" (المتاح: "small", "medium", "large", "xlarge"، أو من 0 إلى 3) |
| `bad_panel_id` | "3" is not a panel: use 0 for the first panel or the number new_panel() returned | "3" ليست لوحة: استخدم 0 للوحة الأولى أو الرقم الذي أعادته new_panel() |
| `bad_cell_style` | unknown cell style "3" (align: "left", "center", "right"; size: "tiny", "small", "normal", "large", "huge") | تنسيق خلية غير معروف "3" (المحاذاة: "left", "center", "right"؛ الحجم: "tiny", "small", "normal", "large", "huge") |
| `bad_planet` | unknown body "3" (use "sun", "moon", "mercury", "venus", "mars", "jupiter", "saturn", "uranus", "neptune" or "pluto") | جرم غير معروف "3" (المتاح: "sun" أو "moon" أو "mercury" أو "venus" أو "mars" أو "jupiter" أو "saturn" أو "uranus" أو "neptune" أو "pluto"، أو أسماؤها بالعربية) |
| `type_map` | "push" needs a map made with map() | "push" تحتاج خريطة مصنوعة بـ map() |
| `map_key` | a map key must be text or a number, got 3 | مفتاح الخريطة يجب أن يكون نصًا أو رقمًا، لكن وُجد 3 |
| `map_pairs` | map() takes keys and values in pairs (key, value, key, value ...); it got 3 values | map() تأخذ المفاتيح والقيم أزواجًا (مفتاح، قيمة، مفتاح، قيمة ...)؛ وأُعطيت 3 قيمة |
| `option_text` | option_text needs the name of an input with options, written plainly: option_text(kind) | option_text تحتاج اسم مدخل له اختيارات (options)، مكتوبًا كما هو: option_text(kind) |
| `htf_fn` | htf_eval and htf_run need the name of one of your functions with no arguments, written plainly: htf_eval(240, my_trend) | htf_eval و htf_run تحتاجان اسم دالة من دوالك بلا مُعطيات، مكتوبًا كما هو: htf_eval(240, my_trend) |
| `htf_fn_names` | function "clse" runs on the higher timeframe by itself, so it may use only inputs, candle values (close, high, …) and functions; it uses "a value" | الدالة "clse" تعمل وحدها على الفريم الأعلى، فلا تستخدم إلا المدخلات وقيم الشموع (close وhigh وغيرها) والدوال؛ وهي تستخدم "a value" |
| `htf_nested` | htf_eval, htf_run and htf_bars cannot be used inside a function that htf_eval or htf_run runs | لا تُستخدم htf_eval أو htf_run أو htf_bars داخل دالة تشغّلها htf_eval أو htf_run |
| `htf_back` | htf_eval and htf_run read finished higher-timeframe bars only: back must be a whole number ≥ 1, got 3 | htf_eval و htf_run تقرآن شموع الفريم الأعلى المكتملة فقط: يجب أن يكون back عددًا صحيحًا ≥ 1، لكن وُجد 3 |
| `bad_field` | unknown field "3" (use "open", "high", "low" or "close") | حقل غير معروف "3" (المتاح: "open", "high", "low", "close") |
| `other_symbol` | the first value of other() must be a symbol in quotes, other("US30", "close"), or a symbol input (input pair = symbol "US30") | القيمة الأولى في other() يجب أن تكون رمزًا بين علامتي تنصيص، مثل other("US30", "close")، أو مدخل رمز (input pair = symbol "US30") |
| `bad_other_field` | unknown field "3" (use "open", "high", "low", "close", "volume" or "time") | حقل غير معروف "3" (المتاح: "open", "high", "low", "close", "volume", "time") |
| `other_missing` | no candles for "clse" on this timeframe, so other() gives none for it; check the ticker (it must be a symbol listed on Chartavia) | لا توجد شموع للرمز "clse" على هذا الإطار الزمني، لذا تعيد other() القيمة none له؛ تأكد من اسم الرمز (يجب أن يكون من الرموز المتاحة على شارتاڤيا) |
| `ltf_minutes` | the minutes of ltf() must be one of undefined, or a number input holding one of them: ltf("close", 1) | دقائق ltf() يجب أن تكون واحدة من undefined، أو مدخلًا رقميًا يحمل واحدة منها: ltf("close", 1) |
| `htf_minutes` | the minutes of htf_bars() and htf_run() must be one of undefined, or a number input holding one of them: htf_bars("close", 240) | دقائق htf_bars() و htf_run() يجب أن تكون واحدة من undefined، أو مدخلًا رقميًا يحمل واحدة منها: htf_bars("close", 240) |
| `htf_missing` | no undefined-minute candles for this symbol here, so htf_bars() gives empty lists and htf_run() gives none | لا توجد شموع undefined دقيقة لهذا الرمز هنا، لذا تعيد htf_bars() قوائم فارغة وتعيد htf_run() القيمة none |
| `ltf_not_lower` | undefined-minute candles do not fit inside this chart's candles, so ltf() gives empty lists; open a bigger timeframe that undefined minutes divide evenly | شموع undefined دقيقة لا تنقسم عليها شموع هذا الشارت، لذا تعيد ltf() قوائم فارغة؛ افتح إطارًا زمنيًا أكبر يقبل القسمة على undefined دقيقة |
| `ltf_missing` | no undefined-minute candles for this symbol here, so ltf() gives empty lists | لا توجد شموع undefined دقيقة لهذا الرمز هنا، لذا تعيد ltf() قوائم فارغة |
| `ltf_too_many` | one candle of this chart holds more than 16 candles of undefined minutes, so ltf() gives an empty list; read bigger ones | شمعة واحدة من هذا الشارت تحوي أكثر من 16 شمعة undefined دقيقة، لذا تعيد ltf() قائمة فارغة؛ اقرأ شموعًا أكبر |
| `company_field` | the value inside company() is one of these in quotes: undefined | القيمة داخل company() واحدة من هذه بين علامتي تنصيص: undefined |
| `filing_kind` | the first value of clse() is one of these in quotes: undefined | القيمة الأولى في clse() واحدة من هذه بين علامتي تنصيص: undefined |
| `filing_window` | filings() counts the last 1 to 16 days, got 3 | الدالة filings() تعدّ الإفصاحات في آخر 1 إلى 16 يومًا، والقيمة المكتوبة 3 |
| `feed_name` | the first value of feed() must be the feed's name in quotes: lower case letters, digits and "_", e.g. feed("gex", "call_wall") | القيمة الأولى في feed() يجب أن تكون اسم مصدر البيانات بين علامتي تنصيص: حروف إنجليزية صغيرة وأرقام و"_"، مثل feed("gex", "call_wall") |
| `bad_feed_field` | feed "clse" has no field "3" (it has: undefined; a levels feed is read with feed_levels()) | مصدر البيانات "clse" ليس فيه الحقل "3" (المتاح: undefined) |
| `feed_not_levels` | feed "clse" is not a levels feed: feed_levels() reads levels feeds only (feed() reads series, feed_events() reads events) | المصدر "clse" ليس مصدر مستويات: الدالة feed_levels() تقرأ مصادر المستويات فقط (feed() للقيم، وfeed_events() للأحداث) |
| `bad_bucket` | the bucket size must be a number above 0 (got 3) | حجم الشريحة يجب أن يكون رقمًا أكبر من 0 (المكتوب: 3) |
| `too_many_buckets` | more than 16 price buckets in one bar: use a bigger bucket size | أكثر من 16 شريحة سعرية في شمعة واحدة: استخدم حجم شريحة أكبر |
| `bad_keep` | keep must be "oldest", "newest" or "largest" (got 3) | قيمة keep يجب أن تكون "oldest" أو "newest" أو "largest" (المكتوب: 3) |
| `bad_tz` | unknown time zone 3: use a number of hours, "UTC" or one of undefined | منطقة زمنية غير معروفة 3: اكتب عدد ساعات أو "UTC" أو واحدة من undefined |
| `feed_not_events` | feed "clse" is not an events feed: feed_events() reads events feeds only (feed() reads series, feed_levels() reads levels) | المصدر "clse" ليس مصدر أحداث: الدالة feed_events() تقرأ مصادر الأحداث فقط (feed() للقيم، وfeed_levels() للمستويات) |
| `feed_missing` | no data from feed "clse" for this symbol, so feed() gives none; only the developer who owns the feed can read it, and it must have sent points for this symbol | لا توجد بيانات من المصدر "clse" لهذا الرمز، لذا تعيد feed() القيمة none؛ لا يقرأ المصدر إلا المطوّر صاحبه، ويجب أن يكون قد أرسل نقاطًا لهذا الرمز |
| `limit_newest` | too heavy to run on all undefined bars, so it ran on the newest undefined (the older bars stay empty) | السكربت أثقل من أن يُحسب على كل الشموع (undefined)، فحُسب على أحدث undefined شمعة وبقيت الأقدم فارغة |
| `limit_marks` | more than 3,000 marks; only the newest 3,000 are shown | أكثر من 3,000 علامة؛ تظهر أحدث 3,000 علامة فقط |
