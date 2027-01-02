# Via error messages (generated)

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
