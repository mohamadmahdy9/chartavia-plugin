# Via for AI assistants: quick version (Via 0.14.0)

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

## Part 3. Function list

- `avg(x, n)`: Simple average of the last n values.
- `ema(x, n)`: Exponential average, weight 2/(n+1), seeded with the simple average.
- `wma(x, n)`: Linearly weighted average (newest weighs most).
- `smooth(x, n)`: Wilder smoothing, weight 1/n.
- `hull(x, n)`: Fast, low-lag Hull-style average.
- `vwap()`: Volume-weighted average price, resets every UTC day.
- `sum(x, n)`: Sum of the last n values.
- `highest(x, n)`: Highest of the last n values.
- `lowest(x, n)`: Lowest of the last n values.
- `stdev(x, n)`: Standard deviation of the last n values.
- `median_of(x, n)`: Median of the last n values.
- `since_high(x, n)`: Bars since the highest value in the window (0 = this bar).
- `since_low(x, n)`: Bars since the lowest value in the window.
- `prev(x, k = 1)`: Value of x k bars ago.
- `change(x, k = 1)`: x minus its value k bars ago.
- `pct(x, k = 1)`: Percent change over k bars.
- `crossup(a, b)`: yes on the bar where a goes from ≤ b to > b.
- `crossdown(a, b)`: yes on the bar where a goes from ≥ b to < b.
- `rising(x, n)`: x grew on each of the last n bars.
- `falling(x, n)`: x dropped on each of the last n bars.
- `bars_since(cond)`: Bars since cond was last yes (none if never).
- `either(x, fallback)`: x, or fallback when x is none.
- `rsi(x, n)`: Relative strength index, 0 to 100.
- `atr(n)`: Average true range (Wilder).
- `true_range()`: True range of this bar.
- `macd(x, fast, slow, signal)`: Returns (line, signal, hist).
- `bands(x, n, k)`: Standard deviation bands. Returns (upper, middle, lower).
- `stoch(n, k_smooth, d_smooth)`: Stochastic oscillator. Returns (k, d).
- `adx(n)`: Trend strength. Returns (adx, plus, minus).
- `cci(n)`: Commodity channel index.
- `mfi(n)`: Money flow index, 0 to 100.
- `obv()`: On-balance volume.
- `willr(n)`: Williams range, -100 to 0.
- `momentum(x, n)`: x minus x n bars ago.
- `list(a, b, ...)`: A new list, empty or with the given items (up to 1,000 written at once, v0.7). Keep it with `keep` so it lasts across bars.
- `push(xs, v)`: Add v at the end; returns the new length.
- `push_front(xs, v)`: Add v at the start.
- `pop(xs)`: Remove and return the last item.
- `pop_front(xs)`: Remove and return the first item.
- `get(xs, i)`: Item i (0 is the first, -1 the last), or none.
- `put(xs, i, v)`: Replace item i.
- `remove(xs, i)`: Remove item i and return it.
- `clear(xs)`: Empty the list.
- `len(xs)`: Number of items.
- `list_max(xs)`: Largest number in the list.
- `list_min(xs)`: Smallest number in the list.
- `list_sum(xs)`: Sum of the numbers in the list.
- `map(key1, value1, key2, value2, ...)`: A new map (v0.7): values by text or number keys, in the order first put. A record is a map with text keys: map("top", high, "bot", low). Keep maps in a kept list for many records.
- `map_get(m, key, default?)`: The value at a key, or default (none without it) when missing.
- `map_put(m, key, value)`: Set the value at a key (adds the key when new).
- `map_has(m, key)`: yes when the key is in the map.
- `map_del(m, key)`: Remove a key; gives its value.
- `map_keys(m)`: The keys as a list.
- `map_values(m)`: The values as a list.
- `map_size(m)`: How many keys the map has.
- `map_clear(m)`: Empty the map.
- `copy(xs)`: A new list or map with the same items (one level deep), to change without touching the first (v0.7).
- `new_line(bar1, price1, bar2, price2, color?, width?, style?, extend?, show_on_hover?)`: Draw a line between two points and return its id. style: "solid", "dashed", "dotted"; extend: "none", "right", "left", "both". Both points may be after the last bar (bar + 10); the same bar twice gives a vertical line between two prices. At most 3,000 lines; the oldest goes first. show_on_hover = zone (v0.9): drawn only while the pointer is on that box or label.
- `new_box(bar1, top, bar2, bottom, color?, fill?, text?, border_width?, border_style?, text_align?, text_valign?, text_color?, text_size?, tooltip?, show_on_hover?, max_size?)`: Draw a filled rectangle and return its id (zones, order blocks, gaps). v0.7: border_width 0 hides the border; text_align "left", "center", "right" and text_valign "top", "middle", "bottom" place its text, so the box needs no separate label. v0.9: tooltip = "First line\nSecond line" shows that text while the pointer is on the box (a tap on phones), up to 40 lines and 3,000 characters. v0.10: text_size = "auto" makes the text fit the box at any zoom, up to max_size ("huge" without it), and hides it when it is too small to read.
- `layer(id, n)`: Draw an object above those with a lower layer (-5..5, 0 without it), v0.7. On the same layer: boxes, then lines, then labels.
- `heat(bar, price_low, price_high, value, max, color?, opacity?)`: One cell of a heatmap (v0.6): a block one bar wide from price_low to price_high, stronger the closer value is to max (none at 0). No border; it sits behind the candles and other objects. Up to 40,000 cells (v0.6.3); the oldest go first. opacity (v0.6.2, 0 to 1) sets the strongest cell's opacity, from fully clear to fully solid
- `hbar(price_low, price_high, size, color?, side?, text?)`: One bar of a horizontal histogram on price levels (v0.6), such as a volume or liquidity profile: from the chart's right edge (side "right") or left edge ("left"), size 0 to 1 of the histogram's width (a quarter of the chart). Up to 6,000 histogram bars (v0.6.3); draw them on the last bar.
- `hbar_at(bar, price_low, price_high, bars, color?, text?, start_offset?)`: A horizontal histogram bar that starts at any bar (v0.6.1) and is `bars` bars long (fractions allowed), so each session can have its own profile. start_offset (v0.6.3) moves its start, in bars from the bar's centre (fractions allowed; without it the bar starts at the candle's left edge, -0.5), so a footprint row can be split: sells with length w and start_offset -w, buys with length w and start_offset 0. A bar here counts toward the 6,000 histogram bars a script may keep.
- `marker(bar, price, shape?, size?, color?, tip?, show_text?)`: A small marker at a bar and price (v0.6.1): shape "circle", "up", "down", "diamond" or "square", size 3 to 44 pixels; show_text = true (v0.6.2) also writes the tip beside the marker all the time. Its tip (up to 80 characters) shows in the script's legend when the cursor is on its bar. Up to 3,000 markers.
- `hbar_px(price_low, price_high, right_px, width_px, color?, text?)`: A horizontal histogram bar placed in pixels (v0.6.2): its right end right_px pixels (0 to 2,000) from the chart's right edge and width_px pixels wide (0 to 1,000), so a profile keeps its place and size at any zoom or scroll.
- `text_px(right_px, price, text, color?, size?, mono?)`: A text at a price whose right end sits right_px pixels from the chart's right edge (v0.6.2), for labels next to a pixel-placed profile. size: "tiny" to "huge" or 0..4; mono = true (v0.6.3) uses a fixed-width font.
- `new_label(bar, price, text, color?, where?, text_color?, size?, mono?, tooltip?, show_on_hover?, max_size?)`: Write text at a point; where is "above", "below", "center", "right" or "left". A see-through color (none) shows the text alone. size (Via 0.5): "tiny", "small", "normal", "large", "huge" or 0..4. mono = true (v0.6.3): a fixed-width font, so columns of numbers or letters line up. tooltip and show_on_hover (v0.9) work as in new_box and new_line. v0.10: size = "auto" makes the text and its background grow and shrink with the candles, up to max_size ("huge" without it), and hides them when they are too small to read.
- `move(id, bar1, price1, bar2?, price2?)`: Move an object's points.
- `stretch(id, bar2)`: Move only the right end, e.g. keep a box running to the current bar.
- `retext(id, text)`: Change a label's or box's text.
- `retip(id, text)`: Change the hover text (tooltip) of a box or a label (v0.9), for example on every candle while a trade is open; none removes it.
- `recolor(id, color, fill?)`: Change an object's colors.
- `restyle(id, width?, style?, extend?, text_size?)`: Change a line's width (1-4), style or extend, or the text size of a label or a box, after it was drawn (Via 0.5). none leaves that part as it was.
- `erase(id or list)`: Delete an object. Given a list of ids (Via 0.5), deletes every object in it and empties the list: the way to redraw a set of lines on the last bar.
- `erase_all(type?)`: Delete every object the script drew so far, or only one type: "line", "box", "label", "vline", "hline", "circle" (Via 0.5).
- `exists(id)`: yes while the object is on the chart.
- `x1_of(id)`: Bar of an object's first point.
- `y1_of(id)`: Price of an object's first point.
- `x2_of(id)`: Bar of an object's second point.
- `y2_of(id)`: Price of an object's second point.
- `cell(row, col, text, color?, background?, align?, size?, bold?, mono?)`: Write one cell of the first dashboard panel (rows 0-29, columns 0-11). The panel shows the values from the newest bar. align: "left" (default), "center", "right"; size: "tiny", "small", "normal", "large", "huge" (default: the panel's size); bold: yes or no; mono (v0.6.3): yes for a fixed-width font.
- `panel(where, size?)`: Where the first panel sits: "top_right" (default), "top_left", "top_center", "bottom_right", "bottom_left", "bottom_center", "middle_left", "middle_center" or "middle_right"; size "small" (default), "medium", "large" or "xlarge" (or 0..3). On phones a panel starts folded into a small button the member taps to open.
- `new_panel(where, size?)`: One more panel with its own place, size and columns (up to 8 panels per script, the first one included). Returns the panel's number for cell_in() and the functions below; the first panel is 0. Each new_panel() line makes one panel, so it can run on every bar. Panels in the same place stack one under the other.
- `cell_in(panel, row, col, text, color?, background?, align?, size?, bold?, mono?)`: Like cell(), in the given panel.
- `cell_style(panel, row, col, align?, size?, bold?, mono?)`: Change one cell's look without rewriting it; none keeps a part as it was. mono (v0.6.3): yes for a fixed-width font.
- `merge_cells(panel, row1, col1, row2, col2)`: Merge the cells from (row1, col1) to (row2, col2) into one; the top-left cell's text and colours fill it, e.g. a title across all columns.
- `panel_frame(panel, frame_color?, frame_width?, border_color?, border_width?)`: The panel's outer frame (width 0-6) and the lines between its cells (width 0-4). Width 0 hides a line. Without it: a thin frame and no lines between cells.
- `panel_clear(panel)`: Empty a panel (its place, size and frame stay), e.g. before writing a trade log that may have fewer rows than before.
- `vline(bar, text?, color?, style?, width?)`: A vertical line at a bar number with its text at the top. Bars after the last one work too (time cycles).
- `hline(price, text?, color?, style?, width?, from_bar?)`: A horizontal level with its text on the right. With from_bar it starts at that bar instead of running across the chart.
- `new_circle(bar1, price1, bar2, price2, color?, fill?)`: A circle centred on the first point that passes through the second; it stays round when zooming.
- `bar_time(bar)`: Time of any bar number in ms, counted on at the chart's bar spacing after the last bar.
- `bar_date(bar, tz?)`: Date of a bar as text: "2026-11-30" on daily charts and above, "2026-11-30 14:00" below.
- `high_between(bar1, bar2)`: Highest high from bar1 to bar2 (both included).
- `low_between(bar1, bar2)`: Lowest low from bar1 to bar2 (both included).
- `bar_open(bar)`: The open of any loaded bar by its number (v0.7), read straight from the candles, so a drawing tool needs no lists of past values. none for a bar not loaded or after the bar running.
- `bar_high(bar)`: The high of any loaded bar by its number (v0.7), read straight from the candles, so a drawing tool needs no lists of past values. none for a bar not loaded or after the bar running.
- `bar_low(bar)`: The low of any loaded bar by its number (v0.7), read straight from the candles, so a drawing tool needs no lists of past values. none for a bar not loaded or after the bar running.
- `bar_close(bar)`: The close of any loaded bar by its number (v0.7), read straight from the candles, so a drawing tool needs no lists of past values. none for a bar not loaded or after the bar running.
- `bar_volume(bar)`: The volume of any loaded bar by its number (v0.7), read straight from the candles, so a drawing tool needs no lists of past values. none for a bar not loaded or after the bar running.
- `bar_hour(bar, tz?)`: The hour of any bar's open (v0.7), future bars too; tz is hours from UTC or a zone name such as "America/New_York".
- `bar_minute(bar, tz?)`: The minute of any bar's open (v0.7), future bars too; tz is hours from UTC or a zone name such as "America/New_York".
- `bar_weekday(bar, tz?)`: The day of the week (1 = Monday ... 7 = Sunday) of any bar's open (v0.7), future bars too; tz is hours from UTC or a zone name such as "America/New_York".
- `time_bar(time)`: The bar number at a time in ms (the bar it falls in), counted on past the last bar, so a future date gets a future bar.
- `moon_phase(time?)`: Moon phase from 0 to 1: 0 new moon, 0.25 first quarter, 0.5 full moon, 0.75 last quarter. Default time: this bar.
- `next_moon(time, phase)`: Time in ms of the next new (0), first quarter (0.25), full (0.5) or last quarter (0.75) moon after a time. Within a few hours of the published times.
- `planet(name, time?, helio?)`: Ecliptic longitude 0..360 of "sun", "moon", "mercury" ... "pluto" (or the Arabic names), tropical, as seen from Earth; helio = yes for the view from the Sun. Error well under 1 degree, 1800-2050.
- `retrograde(name, time?)`: yes while the planet moves backwards as seen from Earth (never for the sun and moon).
- `option_text(input)`: The text of the choice an options input has (v0.7), e.g. "BOS"; the input itself is the choice's number (0, 1, ...).
- `to_text(x, digits?)`: A number as text. "+" also joins text: "RSI " + to_text(r, 1).
- `hour(tz?)`: Hour the bar opened; tz is hours from UTC (2 for Cairo winter).
- `minute(tz?)`: Minute the bar opened.
- `weekday(tz?)`: Day of the week, 1 = Monday ... 7 = Sunday.
- `monthday(tz?)`: Day of the month.
- `month(tz?)`: Month, 1 to 12.
- `year(tz?)`: Year.
- `in_session(start, end, tz?)`: yes when the bar opens inside a daily window given as hhmm; windows may cross midnight.
- `bar_minutes()`: The chart's timeframe in minutes.
- `symbol()`: The chart's symbol as text, upper case, such as "XAUUSD".
- `symbol_has(text)`: yes when the chart's symbol contains the text (any case).
- `other(symbol, field, back = 0)`: Another symbol's "open", "high", "low", "close", "volume" or "time" on the chart's timeframe: its newest candle that opened at or before this bar (back 1 is its candle before that). The symbol is written in quotes or comes from a symbol input (input pair = symbol "US30"); up to 4 symbols. none when Chartavia has no candles for it.
- `feed(name, field, back = 0)`: A value from your own data feed (v0.6): data you push to Chartavia from your server (options walls, real CVD, large trades...) for the chart's symbol. It gives the newest point you sent before the next bar opened (back 1 is the bar before). The name is written in quotes; up to 4 feeds. Only scripts you publish read your feeds. none when there is no data for this symbol.
- `feed_levels(name, back = 0)`: Price levels from your own levels feed (v0.6): at this bar, a list of levels (up to 3,000, v0.6.3) your server sent, each [price, value] or, when the feed has several value names (v0.6.1), [price, v1, v2, ...] up to 16 values (at most 24,000 numbers a point in all), such as liquidity by price or open interest by strike. An empty list when there is no data. Read a pair with get(get(levels, k), 0) for the price and 1 for the value.
- `feed_events(name, back = 0, keep = "oldest")`: Events from your own events feed (v0.6.1): the events your server sent inside this bar, oldest first, each [time, price, size, side, extra1, ...] (side 1 buy, -1 sell, 0 unknown), at most 2,000 (v0.6.2); keep chooses which survive when the bar has more: "oldest", "newest" or "largest" by size. An empty list when there are none. Numbers only, such as large trades or unusual options activity.
- `feed_events_sum(name, back = 0, min_size = 0)`: Totals over ALL of this bar's events, not only the 2,000 feed_events() gives (v0.6.3): [buy_size, sell_size, buy_count, sell_count, events] (side 1 buy, -1 sell; events with side 0 count in events only). Events smaller than min_size are left out. Chartavia adds them up, so the script never walks the events; each call costs one operation per 10 events.
- `feed_events_hist(name, back, bucket)`: ALL of this bar's events summed per price bucket (v0.6.3): a list of [price, buy_size, sell_size], lowest price first, where price is the bucket's low end (bucket wide). Up to 3,000 buckets in one bar; use a bigger bucket if there are more. Each call costs one operation per 10 events.
- `events_dropped(name, back = 0)`: How many of this bar's events feed_events() leaves out because the bar has more than 2,000 (v0.6.2), so the script can show it.
- `company(field)`: What is known of the company behind a US or Egyptian stock (v0.14, screeners only): "shares", "float" (an estimate), "float_percent", "market_cap", "country" (two letters, where its main office is), "sector" or "industry". As of today, the same on every candle. none when it is not known, never zero: funds, and the share counts of foreign companies.
- `filings(kind, days = 7)`: How many official filings a US company made in the last 1 to 90 days (v0.14, screeners only). Kinds: "any", "8-K", "6-K", "offering", "results", "deal", "risk", "people", "report". 0 means its filings were read and there is none; none means they are not known.
- `filing_days(kind = "any")`: Whole days since the company's newest official filing of this kind (v0.14, screeners only); 0 is today. none when there is none in about three months, or when it is not known.
- `filing_form(kind = "any")`: The form of the company's newest official filing of this kind, as text such as "8-K" or "424B5" (v0.14, screeners only).
- `ops_used()`: Operations this run has used so far (v0.6.2).
- `ops_left()`: Operations left before the run's limit (v0.6.2): draw less detail when it gets low instead of stopping.
- `fmt_time(ms, pattern = "yyyy-MM-dd HH:mm", tz = "UTC")`: A time as text (v0.6.2), in UTC, a number of hours from UTC, or a named zone with daylight saving: America/New_York, America/Chicago, Europe/London, Europe/Berlin, Africa/Cairo, Asia/Riyadh, Asia/Dubai, Asia/Kolkata, Asia/Singapore, Asia/Hong_Kong, Asia/Tokyo, Australia/Sydney. Tokens: yyyy MM dd HH mm ss.
- `trading_day(ms, start_hour = 17, tz = "America/New_York")`: The trading day a time belongs to, as a number yyyymmdd (v0.6.2). A session that opens at start_hour 12 or later belongs to the next date (futures style); an earlier open belongs to the same date. Daylight saving is followed.
- `htf_eval(minutes, fn, back = 1)`: Runs one of your functions (no arguments) on higher-timeframe bars built from the chart's bars (v0.7), so its averages, prev() and pivots work on that timeframe. Gives its value on the last finished higher-timeframe bar (back 1), never the one forming. The function may use inputs, candle values and functions only.
- `htf_count(minutes)`: How many finished higher-timeframe bars the chart's bars make so far (v0.7), to hide a timeframe that has too little history.
- `htf_bars(field, minutes, count = 1000, closed = false)`: A list of the candles of another timeframe from its own history (v0.10), oldest first, however few candles the chart shows: "time", "open", "high", "low", "close" or "volume" of its 5, 10, 15, 30, 60, 120, 180, 240, 360, 720 or 1440-minute candles. The last item is the candle still forming; closed = true gives finished candles only. Never anything from the future. Up to 7 timeframes a script; check len() first.
- `htf_run(minutes, my_fn, back = 1)`: Like htf_eval, but over that timeframe's own history (v0.10): runs your function, with no arguments, on its candles and gives the value on the last finished one (back = 2 the one before). ema(close, 200) on the daily works on a 5-minute chart. The same timeframes as htf_bars.
- `ltf(field, minutes, back = 0)`: A list of the smaller candles inside each bar (v0.8), oldest first: "time", "open", "high", "low", "close" or "volume" of its 1, 3, 5, 15, 30 or 60-minute candles. On a 15-minute chart, 1 gives up to fifteen values. The list is empty where there are no smaller candles, so check len() first. Up to 2 smaller timeframes a script.
- `htf(field, minutes, back = 0)`: Open, high, low or close of a higher-timeframe bar built from the chart's bars. back 0 is the bar still forming (never future data), 1 the last finished one.
- `waiting_buy(tag?)`: Price of the buy order that waits (buy limit, buy stop), or none. The tag is only for experts with option max_positions.
- `waiting_sell(tag?)`: Price of the sell order that waits (sell limit, sell stop), or none.
- `position(tag)`: 1 long, -1 short, 0 flat, for the trade with this tag. Needs option max_positions.
- `entry_price(tag)`: Entry price of the trade with this tag, or none.
- `bars_in_trade(tag)`: Bars since the trade with this tag was entered.
- `profit(tag)`: Open profit of the trade with this tag. Without brackets, profit is that of all the open trades.
- `open_trades()`: How many trades are open now.
- `abs(x)`: Absolute value.
- `min(a, b, ...)`: Smallest value.
- `max(a, b, ...)`: Largest value.
- `round(x, digits = 0)`: Round to digits after the point.
- `floor(x)`: Round down.
- `ceil(x)`: Round up.
- `sqrt(x)`: Square root.
- `log(x)`: Natural logarithm.
- `exp(x)`: e to the power x.
- `pow(a, b)`: a to the power b (same as a ^ b).
- `clamp(x, lo, hi)`: Keep x between lo and hi.
- `sign(x)`: -1, 0 or 1.
- `fade(color, alpha)`: Same color with opacity 0..1.

Arabic keywords and names exist for everything; see the complete kit (ai/via-for-ai.md).

## Part 4. Examples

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
