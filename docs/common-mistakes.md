# Common mistakes in Via (and the fix)

Every item below was checked against the real Via engine. When a script fails, the editor shows
the line and column of the problem, in English and Arabic.

## Syntax from other languages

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

## Missing values (`none`)

- The first bars of a window have no value: `avg(close, 20)` is `none` on the first 19 bars.
- Any math with `none` gives `none`; any comparison with `none` gives `no`.
- So `x == none` is **never** true. To test for a missing value use `not (x == x)`, or fill it
  with `either(x, fallback)`, or start a `keep` at `0` and test `== 0`.

## Where statements may go

- `draw` and `level` must be at the top level, never inside `if` or `repeat`.
  To draw only on some bars: `draw cond ? value : none`.
- `input`, `option`, `info` and `fn` must be at the top level too.
- `mark`, `paint`, `alert`, orders and chart-object calls may go anywhere (usually inside `if`).
- Trading (`buy`, `sell`, `exit`, `stop`, `target`, `option`, `position`...) works only in an `expert`.
  An `indicator` can never trade.

## Stateful functions inside `if`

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

## Several return values

`macd`, `bands`, `stoch` and `adx` return several series. Unpack them with exactly that many names:

```via
let (line, signal, hist) = macd(close, 12, 26, 9)
let (upper, middle, lower) = bands(close, 20, 2)      # upper first
let (k, d) = stoch(14, 3, 3)
let (adxValue, plusDi, minusDi) = adx(14)             # adx first
```

## Names

- A name cannot be defined twice, and cannot reuse a built-in or keyword: `close`, `high`, `low`,
  `open`, `volume`, `time`, `bar`, `last`, `median`, `typical`, `avg`, `ema`, `blue`, `gold`...
- Words that are keywords even though they look like names: `name`, `color`, `width`, `as`,
  `dashed`, `level`, `mark`, `paint`, `alert`, `stop`, `target`, `exit`, `from`, `to`, `end`,
  `input`, `option`, `info`, `above`, `below`. Use `stopPrice`, `targetPrice`, `lineWidth`...
- Names are case-sensitive. Arabic names work.
- `fn` must be defined before the line that uses it.

## Loops and lists

- `repeat i from a to b` includes both ends and **counts down when a > b**. On an empty list,
  `repeat k from 0 to len(xs) - 1` runs for `k = 0` and `k = -1`. Guard it:
  `if len(xs) > 0 then` ... `end`.
- When you remove items while walking a list, walk backwards: `repeat k from len(xs) - 1 to 0`.
- Make lists with `keep xs = list()` (a `let` list would be new on every bar).
- At most 5,000 loop steps per bar and 5 million operations per run.

## Marks, labels and objects

- `mark`, lines, boxes and labels each keep the **newest** 3,000 and remove the oldest; they never stop a script.
- `draw` and `level` are different: more than 32 of either is an error. For many lines or price levels use
  `new_line(...)`, `hline(...)` and `new_label(...)`, in a loop if needed.
- Keep an object's id with `keep id = none` so you can `move`, `stretch`, `retext`, `recolor` or
  `erase` it later. Calls on an erased or `none` id do nothing, and `exists(id)` tells you if it is still there.
- Points are a bar number and a price. `bar` is this bar, `bar - 5` five bars back, `bar + 10`
  ten bars into the future.

## Signals that fire every bar

`close > lvl` is yes on every bar above the level. For a one-time signal use
`crossup(close, lvl)` or `cond and not prev(cond)`.

## Look-ahead

`close > highest(high, 20)` can never be true: this bar's own high is in the window. Compare with
the window that ends one bar earlier: `close > prev(highest(high, 20))`. `htf(field, minutes, 1)`
is the last finished higher-timeframe bar; `htf(field, minutes)` is the bar still forming.

## Another timeframe with too little history

`htf()`, `htf_eval()` and `htf_count()` build the higher timeframe from the chart's bars: a 5-minute chart holds only a few
days, so a daily `ema(close, 50)` there stays `none`. Read the timeframe's own candles instead with `htf_run()` or `htf_bars()`:

```via
fn average() = ema(close, 50)
draw htf_run(1440, average) name "Daily average" as steps
```

The minutes are a number or a number input, never a computed value or a loop's counter: `htf_bars("close", 60 * k)` is an error.
The last item of `htf_bars()` is the candle still forming; pass `true` as the 4th value for finished candles only.

## Reading the smaller candles inside a bar

`ltf("close", 1)` is a list, not a number, and it can be empty (old bars, or a timeframe that does not fit the chart).
`get(ltf("close", 1), 14)` stops the script when a quiet bar holds fewer candles. Go by the length:

```via
let c = ltf("close", 1)
let first = len(c) > 0 ? get(c, 0) : none
```

## Experts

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

## Colours

Named colours (`blue white ink gray sky gold sand rose mint violet`) adapt to light and dark mode.
Hex colours (`#1f4fd1`, `#1f4fd180` with opacity) are used exactly as written. `fade(color, 0.3)`
sets opacity. `none` or `#rrggbb00` is see-through.
