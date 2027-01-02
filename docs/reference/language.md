# Via language reference (v0.5)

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

## 1. Program layout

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

### Package info (optional)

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

## 2. Values

| Kind      | Examples                          | Notes                                             |
|-----------|-----------------------------------|---------------------------------------------------|
| number    | `14`, `0.5`, `2e3`, `1_000`       | 64-bit floats                                     |
| bool      | `yes`, `no` (`true`/`false` too)  |                                                   |
| text      | `"Fast"`                          | only for names, labels, alerts                    |
| color     | `blue`, `#1f4fd1`, `#1f4fd180`    | see §8                                            |
| empty     | `none`                            | "no value on this bar"; most math on `none` gives `none` |

`none` is what you get for warm-up bars (e.g. `avg(close, 20)` on the first 19 bars).
Use `either(x, fallback)` to replace it.

## 3. Names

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

## 4. Built-in series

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

## 5. Operators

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

## 6. Control flow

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

## 7. Functions

All windowed functions take a series and a length `n` (a whole number ≥ 1). They
return `none` until enough bars exist.

### Averages and smoothing
| Function           | Result                                       |
|--------------------|----------------------------------------------|
| `avg(x, n)`        | simple average of the last `n` values        |
| `ema(x, n)`        | exponential average, weight `2/(n+1)`        |
| `wma(x, n)`        | linearly weighted average                    |
| `smooth(x, n)`     | Wilder smoothing, weight `1/n`               |
| `hull(x, n)`       | Hull-style average                           |
| `vwap()`           | volume-weighted average price, resets daily (UTC) |

### Window statistics
`sum(x, n)`, `highest(x, n)`, `lowest(x, n)`, `stdev(x, n)`, `median_of(x, n)`,
`since_high(x, n)` / `since_low(x, n)` (bars since the highest / lowest value).

### Bar to bar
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

### Ready-made studies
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

### Math
`abs`, `min(a, b, ...)`, `max(a, b, ...)`, `round(x, digits=0)`, `floor`, `ceil`,
`sqrt`, `log`, `exp`, `pow(a, b)`, `clamp(x, lo, hi)`, `sign(x)`, constant `pi`.

## 8. Drawing (indicators and experts)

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

## 9. Alerts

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

## 10. Experts (strategies)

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

### Pending orders (v0.13)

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

### Several trades at once (v0.12)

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

## 11. Arabic keywords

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

### Events, several values per level, session profiles (v0.6.1)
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

### More control over events, drawing and time (v0.6.2)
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

### Totals over every event, more data per feed, finer drawing (v0.6.3)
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

## 12. Limits and safety

Scripts run in a sandbox: no network, no files, no access to the page. Each run is
limited to 5,000 loop iterations per bar. On the chart, in the editor, for Store products and in `tools/check.cjs`
(v0.6.3) a run may use 40,000,000 operations and 4 seconds on up to 5,000 bars, growing in step with more bars (for
example 160,000,000 on 20,000 one-minute bars). A script that reads smaller candles with `ltf()` may use 160,000,000
operations in the same time as a Store product (on every timeframe, for buyers and trials alike), in alerts and in the
Store's automatic check of a new version, and a member's own one 240,000,000 operations and 10
seconds on their chart and in the editor. Other hosts that do not say otherwise use 5,000,000 operations and 1.5 seconds, growing by 1,000 operations and 0.1 ms per bar beyond 5,000, up to 40,000,000 and 6 seconds. A script that exceeds a
limit stops with a clear error.

## 13. Errors

Errors give a line and column, in English and Arabic:

```
line 7, col 12: unknown name "clse". Did you mean "close"?
السطر 7، العمود 12: اسم غير معروف "clse". هل تقصد "close"؟
```

## 14. Lists, chart objects and panels (v0.2, more panels v0.3)

The new function names (`len`, `get`, `hour`, ...) can still be used as variable names, so scripts written for v0.1 keep working. A call such as `len(xs)` always means the function.

### Lists
`list()` makes a list. Keep it with `keep` so it lasts from bar to bar, then change it with
`push`, `push_front`, `pop`, `pop_front`, `put`, `remove` and `clear`. Read it with `get(xs, i)`
(`-1` is the last item), `len`, `list_max`, `list_min` and `list_sum`. A list holds up to 10,000 items, and
`list(...)` takes up to 1,000 values written at once (v0.7; was 32).

### Maps and records (v0.7)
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

### Chart objects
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

### Text that follows the zoom (v0.10)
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

### Text and lines on hover (v0.9)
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

### Panel
`cell(row, col, text, color?, background?)` writes a small table pinned to a corner of the pane
(`panel("top_left")` moves it, and `panel("top_left", "large")` also makes its text bigger: `"small"`, `"medium"`, `"large"`
or `"xlarge"`, or 0..3 from an options input). The panel shows the values written on the newest bar. On a phone it starts
folded into a small button; a tap opens or folds it.

Places: `"top_right"`, `"top_left"`, `"top_center"`, `"bottom_right"`, `"bottom_left"`, `"bottom_center"`,
`"middle_left"`, `"middle_center"` and `"middle_right"`.

### More panels and cell styles (v0.3)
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

### Text, time and higher timeframes
`to_text(x, digits?)` turns a value into text, and `+` joins text: `"RSI " + to_text(r, 1)`.
`hour(tz)`, `minute`, `weekday` (1 = Monday), `monthday`, `month`, `year` and
`in_session(start_hhmm, end_hhmm, tz)` read the bar's open time; `tz` is hours from UTC.
`symbol()` is the chart's symbol as upper-case text ("XAUUSD"), and `symbol_has("XAU")` is `yes` when it contains that text, so one script can treat gold, forex or crypto differently. `bar_minutes()` is the chart's timeframe. `htf("high", 240)` is the high of the 4-hour bar
that is still forming, built from the chart's own bars (never future data); `htf("high", 240, 1)`
is the last finished one.

### A function on a higher timeframe (v0.7)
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

### A timeframe's own candles (v0.10)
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

### The smaller candles inside each bar (v0.8)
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

### Other symbols (v0.4)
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

### Your own data feeds (v0.6)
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

### Heatmaps, horizontal histograms and price levels (v0.6)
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

## 15. Drawing tools (`tool`)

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

### Astronomy (moon and planets)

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

## 16. Screeners (`screener`, v0.11)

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

### The company behind a stock (v0.14)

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
