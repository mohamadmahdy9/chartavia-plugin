# Via built-ins (generated, do not edit)

## Series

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

## Averages and smoothing · المتوسطات والتنعيم

| Function | Meaning | Example |
|---|---|---|
| `avg(x, n)` | Simple average of the last n values. <br>المتوسط البسيط لآخر n قيمة. | `avg(close, 20)` |
| `ema(x, n)` | Exponential average, weight 2/(n+1), seeded with the simple average. <br>المتوسط الأسي بوزن 2/(n+1)، يبدأ من المتوسط البسيط. | `ema(close, 9)` |
| `wma(x, n)` | Linearly weighted average (newest weighs most). <br>المتوسط الموزون خطيًا (الأحدث له الوزن الأكبر). | `wma(close, 10)` |
| `smooth(x, n)` | Wilder smoothing, weight 1/n. <br>تنعيم وايلدر بوزن 1/n. | `smooth(close, 14)` |
| `hull(x, n)` | Fast, low-lag Hull-style average. <br>متوسط سريع قليل التأخير على طريقة هَل. | `hull(close, 16)` |
| `vwap()` | Volume-weighted average price, resets every UTC day. <br>متوسط السعر المرجّح بالحجم، يبدأ من جديد كل يوم (UTC). | `vwap()` |

## Window statistics · إحصاءات النافذة

| Function | Meaning | Example |
|---|---|---|
| `sum(x, n)` | Sum of the last n values. <br>مجموع آخر n قيمة. |  |
| `highest(x, n)` | Highest of the last n values. <br>أعلى قيمة في آخر n. | `highest(high, 20)` |
| `lowest(x, n)` | Lowest of the last n values. <br>أقل قيمة في آخر n. | `lowest(low, 20)` |
| `stdev(x, n)` | Standard deviation of the last n values. <br>الانحراف المعياري لآخر n قيمة. |  |
| `median_of(x, n)` | Median of the last n values. <br>الوسيط لآخر n قيمة. |  |
| `since_high(x, n)` | Bars since the highest value in the window (0 = this bar). <br>عدد الشموع منذ أعلى قيمة في النافذة (0 = الشمعة الحالية). |  |
| `since_low(x, n)` | Bars since the lowest value in the window. <br>عدد الشموع منذ أقل قيمة في النافذة. |  |

## Bar to bar · بين الشموع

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

## Ready-made studies · مؤشرات جاهزة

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

## Lists (Via 0.2) · القوائم (ڤيا 0.2)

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

## Chart objects and panels (Via 0.2, panels 0.3) · رسومات الشارت واللوحات (ڤيا 0.2، واللوحات 0.3)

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

## Drawing tools (tool scripts) and bars by number · أدوات الرسم (سكربت tool) والشموع بأرقامها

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

## Astronomy (moon and planets) · الفلك (القمر والكواكب)

| Function | Meaning | Example |
|---|---|---|
| `moon_phase(time?)` | Moon phase from 0 to 1: 0 new moon, 0.25 first quarter, 0.5 full moon, 0.75 last quarter. Default time: this bar. <br>طور القمر من 0 إلى 1: 0 محاق، 0.25 تربيع أول، 0.5 بدر، 0.75 تربيع أخير. الوقت الافتراضي: وقت الشمعة. | `moon_phase() > 0.45 and moon_phase() < 0.55` |
| `next_moon(time, phase)` | Time in ms of the next new (0), first quarter (0.25), full (0.5) or last quarter (0.75) moon after a time. Within a few hours of the published times. <br>وقت المحاق (0) أو التربيع الأول (0.25) أو البدر (0.5) أو التربيع الأخير (0.75) التالي بعد وقت معيّن، بالمللي ثانية. الفرق عن الأوقات المنشورة ساعات قليلة. | `next_moon(time, 0)` |
| `planet(name, time?, helio?)` | Ecliptic longitude 0..360 of "sun", "moon", "mercury" ... "pluto" (or the Arabic names), tropical, as seen from Earth; helio = yes for the view from the Sun. Error well under 1 degree, 1800-2050. <br>خط طول البرج من 0 إلى 360 لـ "sun" و"moon" و"mercury" حتى "pluto" (أو أسمائها بالعربية)، استوائي ومن الأرض، وhelio = yes للرؤية من الشمس. الخطأ أقل كثيرًا من درجة واحدة بين 1800 و2050. | `planet("mars")` |
| `retrograde(name, time?)` | yes while the planet moves backwards as seen from Earth (never for the sun and moon). <br>yes ما دام الكوكب في حركة تراجعية كما تُرى من الأرض (لا تنطبق على الشمس والقمر). | `retrograde("mercury")` |

## Text, time and higher timeframes (Via 0.2) · النصوص والوقت والأطر الزمنية الأعلى (ڤيا 0.2)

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

## Pending orders (Via 0.13) · الأوامر المعلّقة (ڤيا 0.13)

| Function | Meaning | Example |
|---|---|---|
| `waiting_buy(tag?)` | Price of the buy order that waits (buy limit, buy stop), or none. The tag is only for experts with option max_positions. <br>سعر أمر الشراء المنتظر (buy limit أو buy stop) أو لاشيء. الوسم للخبراء التي تستخدم option max_positions فقط. | `waiting_buy()` |
| `waiting_sell(tag?)` | Price of the sell order that waits (sell limit, sell stop), or none. <br>سعر أمر البيع المنتظر (sell limit أو sell stop) أو لاشيء. | `waiting_sell()` |

## Several trades in one expert (Via 0.12) · عدة صفقات في خبير واحد (ڤيا 0.12)

| Function | Meaning | Example |
|---|---|---|
| `position(tag)` | 1 long, -1 short, 0 flat, for the trade with this tag. Needs option max_positions. <br>1 شراء، -1 بيع، 0 بدون صفقة، للصفقة التي تحمل هذا الوسم. تحتاج إلى option max_positions. | `position("breakout") == 0` |
| `entry_price(tag)` | Entry price of the trade with this tag, or none. <br>سعر دخول الصفقة التي تحمل هذا الوسم أو لاشيء. | `entry_price("breakout")` |
| `bars_in_trade(tag)` | Bars since the trade with this tag was entered. <br>عدد الشموع منذ دخول الصفقة التي تحمل هذا الوسم. | `bars_in_trade("breakout") > 30` |
| `profit(tag)` | Open profit of the trade with this tag. Without brackets, profit is that of all the open trades. <br>الربح غير المحقق للصفقة التي تحمل هذا الوسم. ومن دون أقواس يكون profit ربح كل الصفقات المفتوحة. | `profit("breakout") > 0` |
| `open_trades()` | How many trades are open now. <br>عدد الصفقات المفتوحة الآن. | `open_trades() < 3` |

## Math · الرياضيات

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

## Arabic function names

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

## Keywords and their Arabic spellings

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
