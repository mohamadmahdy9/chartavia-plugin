"use strict";
// Bilingual error messages for the Via language.
Object.defineProperty(exports, "__esModule", { value: true });
exports.ViaFail = exports.ERROR_CODES = void 0;
exports.makeError = makeError;
exports.fail = fail;
exports.formatError = formatError;
exports.closest = closest;
const M = {
    bad_char: (p) => ({ en: `unexpected character "${p.ch}"`, ar: `حرف غير متوقع "${p.ch}"` }),
    bad_string: () => ({ en: "text is missing its closing quote", ar: "النص ينقصه علامة التنصيص في آخره" }),
    bad_number: (p) => ({ en: `"${p.text}" is not a valid number`, ar: `"${p.text}" ليس رقمًا صحيحًا` }),
    expected: (p) => ({ en: `expected ${p.what}, found ${p.found}`, ar: `كان المتوقع ${p.what}، لكن وُجد ${p.found}` }),
    no_header: () => ({
        en: 'a script must start with `indicator "title"`, `expert "title"`, `tool "title"` or `screener "title"`',
        ar: 'يجب أن يبدأ السكربت بـ `indicator "العنوان"` أو `expert "العنوان"` أو `tool "العنوان"` أو `screener "العنوان"`',
    }),
    not_in_screener: (p) => ({
        en: `"${p.what}" cannot be used in a screener; for a bigger timeframe use htf_eval`,
        ar: `"${p.what}" لا يُستخدم في المرشّح؛ للإطار الزمني الأكبر استخدم htf_eval`,
    }),
    screener_only: (p) => ({
        en: `"${p.what}" can be used only in a screener (first line: screener "title")`,
        ar: `"${p.what}" يُستخدم في المرشّح فقط (السطر الأول: screener "العنوان")`,
    }),
    screener_match: () => ({
        en: 'a screener needs at least one condition: match close > avg(close, 50)',
        ar: 'يحتاج المرشّح إلى شرط واحد على الأقل: match close > avg(close, 50)',
    }),
    one_sort: () => ({ en: "only one column can sort the table", ar: "ترتيب الجدول يكون بعمود واحد فقط" }),
    bad_sort: (p) => ({ en: `sort takes asc or desc, not "${p.name}"`, ar: `بعد sort تُكتب asc أو desc، وليس "${p.name}"` }),
    bad_column_as: (p) => ({ en: `unknown column format "${p.name}" (use percent, price, volume or flag)`, ar: `تنسيق عمود غير معروف "${p.name}" (المتاح: percent, price, volume, flag)` }),
    bad_market: (p) => ({ en: `unknown market "${p.name}" (use ${p.list})`, ar: `سوق غير معروف "${p.name}" (المتاح: ${p.list})` }),
    bad_timeframe: (p) => ({ en: `unknown timeframe "${p.name}" (use ${p.list})`, ar: `إطار زمني غير معروف "${p.name}" (المتاح: ${p.list})` }),
    not_in_tool: (p) => ({
        en: `"${p.what}" cannot be used in a drawing tool; draw with new_line, new_box, new_label, vline, hline or new_circle`,
        ar: `"${p.what}" لا يُستخدم في أداة الرسم؛ ارسم بـ new_line أو new_box أو new_label أو vline أو hline أو new_circle`,
    }),
    tool_points: (p) => ({
        en: `a drawing tool needs 1 to ${p.max} chart points (input a = point "Label"); it has ${p.got}`,
        ar: `أداة الرسم تحتاج من 1 إلى ${p.max} نقاط على الشارت (input a = point "الاسم")؛ وفيها ${p.got}`,
    }),
    header_twice: () => ({ en: "the header can appear only once, on the first line", ar: "سطر العنوان يُكتب مرة واحدة فقط في أول السكربت" }),
    unknown_name: (p) => ({
        en: `unknown name "${p.name}"${p.hint ? `. Did you mean "${p.hint}"?` : ""}`,
        ar: `اسم غير معروف "${p.name}"${p.hint ? `. هل تقصد "${p.hint}"؟` : ""}`,
    }),
    unknown_fn: (p) => ({
        en: `unknown function "${p.name}"${p.hint ? `. Did you mean "${p.hint}"?` : ""}`,
        ar: `دالة غير معروفة "${p.name}"${p.hint ? `. هل تقصد "${p.hint}"؟` : ""}`,
    }),
    not_fn: (p) => ({ en: `"${p.name}" is not a function`, ar: `"${p.name}" ليست دالة` }),
    arity: (p) => ({
        en: `"${p.name}" takes ${p.want} argument(s), got ${p.got}`,
        ar: `"${p.name}" تأخذ ${p.want} مُعطى، وتم تمرير ${p.got}`,
    }),
    named_fn: (p) => ({
        en: `"${p.fn}" does not take values by name ("${p.name} = ..."); only new_line, new_box and new_label do`,
        ar: `"${p.fn}" لا تقبل القيم بأسمائها ("${p.name} = ...")؛ تقبلها new_line وnew_box وnew_label فقط`,
    }),
    named_unknown: (p) => ({ en: `"${p.fn}" has no value named "${p.name}" (it has: ${p.list})`, ar: `ليس في "${p.fn}" قيمة باسم "${p.name}" (المتاح: ${p.list})` }),
    named_twice: (p) => ({ en: `"${p.name}" is given twice in "${p.fn}"`, ar: `"${p.name}" مكتوبة مرتين في "${p.fn}"` }),
    named_order: (p) => ({ en: `in "${p.fn}", values given by name come after all the others`, ar: `في "${p.fn}" تُكتب القيم ذات الأسماء بعد القيم الأخرى كلها` }),
    named_missing: (p) => ({ en: `"${p.fn}" needs "${p.name}"`, ar: `"${p.fn}" تحتاج "${p.name}"` }),
    hover_owner: () => ({
        en: "show_on_hover takes the number of a box or a label (what new_box or new_label returned), or a list of them",
        ar: "يأخذ show_on_hover رقم صندوق أو لافتة (ما تعيده new_box أو new_label) أو قائمة بهذه الأرقام",
    }),
    redefined: (p) => ({ en: `"${p.name}" is already defined`, ar: `"${p.name}" معرّف بالفعل` }),
    reserved: (p) => ({ en: `"${p.name}" is a built-in name and cannot be redefined`, ar: `"${p.name}" اسم محجوز ولا يمكن إعادة تعريفه` }),
    not_keep: (p) => ({
        en: `"${p.name}" cannot be changed with :=; only names made with let or keep can`,
        ar: `لا يمكن تغيير "${p.name}" بـ :=؛ يتغيّر بها فقط ما عُرّف بـ let أو keep`,
    }),
    top_only: (p) => ({ en: `"${p.what}" must be at the top level, not inside a block`, ar: `"${p.what}" يُكتب في المستوى الأعلى وليس داخل كتلة` }),
    expert_only: (p) => ({ en: `"${p.what}" can be used only in an expert`, ar: `"${p.what}" يُستخدم في الخبير (expert) فقط` }),
    not_in_fn: (p) => ({ en: `"${p.what}" cannot be used inside a function`, ar: `"${p.what}" لا يُستخدم داخل دالة` }),
    tuple_count: (p) => ({
        en: `"${p.name}" returns ${p.want} values, but ${p.got} names were given`,
        ar: `"${p.name}" تُرجع ${p.want} قيم، لكن تم كتابة ${p.got} أسماء`,
    }),
    tuple_needed: (p) => ({
        en: `"${p.name}" returns several values; unpack them with let (a, b, ...) = ${p.name}(...)`,
        ar: `"${p.name}" تُرجع عدة قيم؛ استخدم let (a, b, ...) = ${p.name}(...)`,
    }),
    not_tuple: (p) => ({ en: `"${p.name}" returns a single value`, ar: `"${p.name}" تُرجع قيمة واحدة` }),
    bad_input: () => ({ en: "an input's default must be a number, yes/no or a colour like #7480ff", ar: "القيمة الافتراضية للمدخل يجب أن تكون رقمًا أو نعم/لا أو لونًا مثل #7480ff" }),
    bad_option: (p) => ({ en: `unknown option "${p.name}" (use capital, fee, size, shorts or max_positions)`, ar: `خيار غير معروف "${p.name}" (المتاح: capital, fee, size, shorts, max_positions)` }),
    bad_positions: (p) => ({ en: `max_positions must be a whole number from 1 to ${p.max}`, ar: `يجب أن يكون max_positions عددًا صحيحًا من 1 إلى ${p.max}` }),
    tag_option: () => ({ en: 'a trade\'s tag needs "option max_positions" of 2 or more', ar: 'وسم الصفقة (tag) يحتاج إلى سطر "option max_positions" بقيمة 2 أو أكثر' }),
    positions_tags: () => ({
        en: 'with max_positions above 1 each trade needs its own tag, like: buy tag "breakout"; orders without a tag share one trade',
        ar: 'عندما يزيد max_positions على 1 تحتاج كل صفقة إلى وسم خاص بها، مثل: buy tag "breakout"؛ فالأوامر التي بلا وسم تشترك في صفقة واحدة',
    }),
    which_trade: (p) => ({
        en: `say which trade "${p.what}" is about, like ${p.like}: every order in this script has a tag`,
        ar: `حدّد الصفقة التي يخصها "${p.what}"، مثل ${p.like}: فكل أمر في هذا السكربت له وسم`,
    }),
    unknown_tag: (p) => ({ en: `no buy or sell has the tag "${p.name}"${p.hint ? ` (did you mean "${p.hint}"?)` : ""}`, ar: `لا يوجد أمر buy أو sell بالوسم "${p.name}"${p.hint ? ` (هل تقصد "${p.hint}"؟)` : ""}` }),
    waiting_full: (p) => ({
        en: `an order was not placed: at most ${p.max} trades may have orders waiting at one time; use expires or cancel`,
        ar: `لم يوضع أحد الأوامر: لا ينتظر أكثر من ${p.max} صفقة بأوامر معلّقة في وقت واحد؛ استخدم expires أو cancel`,
    }),
    bad_tag: (p) => ({ en: `a tag must be a text or a number, 1 to ${p.max} characters`, ar: `يجب أن يكون الوسم نصًا أو رقمًا، من حرف واحد إلى ${p.max} حرفًا` }),
    size_cut: () => ({
        en: "an order got less than its size, or was skipped, because the open trades already use the whole account; give each trade a smaller size",
        ar: "أمر واحد على الأقل فُتح بحجم أقل من المطلوب أو لم يُفتح، لأن الصفقات المفتوحة تستخدم رأس المال كله؛ اجعل حجم كل صفقة أصغر",
    }),
    bad_info: (p) => ({ en: `unknown info field "${p.name}" (use version, author, description, license, homepage, id, credit or source)`, ar: `حقل معلومات غير معروف "${p.name}" (المتاح: version, author, description, license, homepage, id, credit, source)` }),
    bad_style: (p) => ({ en: `unknown style "${p.name}" (use line, columns, dots, area or steps)`, ar: `شكل غير معروف "${p.name}" (المتاح: line, columns, dots, area, steps)` }),
    bad_glow: () => ({ en: "glow must be a whole number from 1 to 40", ar: "يجب أن يكون التوهج عددًا صحيحًا من 1 إلى 40" }),
    bad_width: () => ({ en: "width must be a whole number from 1 to 4", ar: "يجب أن يكون السُمك عددًا صحيحًا من 1 إلى 4" }),
    too_many: (p) => {
        // The way out for lines and texts: chart objects never stop a script, the oldest one is removed instead.
        const lines = p.what === "draw" || p.what === "level";
        return {
            en: `too many ${p.what} (max ${p.max})${lines ? ". For more, use hline, new_line or new_label" : ""}`,
            ar: `عدد كبير جدًا من ${p.what} (الحد ${p.max})${lines ? ". للمزيد استخدم hline أو new_line أو new_label" : ""}`,
        };
    },
    fn_order: (p) => ({
        en: `function "${p.name}" must be defined before it is used`,
        ar: `الدالة "${p.name}" يجب تعريفها قبل استخدامها`,
    }),
    // runtime
    type_num: (p) => ({ en: `"${p.op}" needs numbers, got ${p.got}`, ar: `"${p.op}" تحتاج إلى أرقام، لكن وُجد ${p.got}` }),
    bad_length: (p) => ({ en: `length for "${p.name}" must be a whole number ≥ 1, got ${p.got}`, ar: `الطول في "${p.name}" يجب أن يكون عددًا صحيحًا ≥ 1، لكن وُجد ${p.got}` }),
    bad_drawing_type: (p) => ({
        en: `erase_all() takes "line", "box", "label", "vline", "hline" or "circle", not "${p.got}"`,
        ar: `erase_all() تأخذ "line" أو "box" أو "label" أو "vline" أو "hline" أو "circle"، وليس "${p.got}"`,
    }),
    not_in_loop: (p) => ({ en: `"${p.what}" can only be used inside a repeat or while loop`, ar: `"${p.what}" يُستخدم داخل حلقة repeat أو while فقط` }),
    return_outside: () => ({
        en: '"return" can only be used inside a function of several lines (fn name(x) on its own line, closed by "end")',
        ar: '"return" يُستخدم داخل دالة من عدة أسطر فقط (fn الاسم(x) في سطر وحده، وتُغلق بـ "end")',
    }),
    bad_choice: (p) => ({
        en: `"${p.got}" is not one of the choices of "${p.name}": ${p.choices}`,
        ar: `"${p.got}" ليس من اختيارات "${p.name}": ${p.choices}`,
    }),
    loop_limit: () => ({ en: "a loop ran more than 5,000 times on one bar", ar: "تكرار عمل أكثر من 5,000 مرة على شمعة واحدة" }),
    op_limit: () => ({ en: "the script did too much work (operation limit reached)", ar: "أجرى السكربت حسابات كثيرة جدًا (بلغ حد العمليات)" }),
    time_limit: () => ({ en: "the script took too long to run", ar: "استغرق تشغيل السكربت وقتًا طويلًا جدًا" }),
    type_list: (p) => ({ en: `"${p.fn}" needs a list made with list()`, ar: `"${p.fn}" تحتاج إلى قائمة منشأة بـ list()` }),
    list_limit: (p) => ({ en: `a list can hold at most ${p.max} items`, ar: `تتسع القائمة لـ ${p.max} عنصر على الأكثر` }),
    bad_point: (p) => ({ en: `"${p.what}" needs a bar number and a price for each point`, ar: `"${p.what}" تحتاج إلى رقم شمعة وسعر لكل نقطة` }),
    bad_cell: () => ({ en: "cell row must be 0-29 and column 0-11", ar: "يجب أن يكون صف الخلية من 0 إلى 29 والعمود من 0 إلى 11" }),
    bad_panel: (p) => ({ en: `unknown panel place "${p.got}" (use "top_right", "top_left", "top_center", "bottom_right", "bottom_left", "bottom_center", "middle_left", "middle_center" or "middle_right")`, ar: `مكان لوحة غير معروف "${p.got}" (المتاح: "top_right", "top_left", "top_center", "bottom_right", "bottom_left", "bottom_center", "middle_left", "middle_center", "middle_right")` }),
    bad_panel_size: (p) => ({ en: `unknown panel size "${p.got}" (use "small", "medium", "large" or "xlarge", or 0..3)`, ar: `حجم لوحة غير معروف "${p.got}" (المتاح: "small", "medium", "large", "xlarge"، أو من 0 إلى 3)` }),
    bad_panel_id: (p) => ({ en: `"${p.got}" is not a panel: use 0 for the first panel or the number new_panel() returned`, ar: `"${p.got}" ليست لوحة: استخدم 0 للوحة الأولى أو الرقم الذي أعادته new_panel()` }),
    bad_cell_style: (p) => ({ en: `unknown cell style "${p.got}" (align: "left", "center", "right"; size: "tiny", "small", "normal", "large", "huge")`, ar: `تنسيق خلية غير معروف "${p.got}" (المحاذاة: "left", "center", "right"؛ الحجم: "tiny", "small", "normal", "large", "huge")` }),
    bad_planet: (p) => ({ en: `unknown body "${p.got}" (use "sun", "moon", "mercury", "venus", "mars", "jupiter", "saturn", "uranus", "neptune" or "pluto")`, ar: `جرم غير معروف "${p.got}" (المتاح: "sun" أو "moon" أو "mercury" أو "venus" أو "mars" أو "jupiter" أو "saturn" أو "uranus" أو "neptune" أو "pluto"، أو أسماؤها بالعربية)` }),
    type_map: (p) => ({ en: `"${p.fn}" needs a map made with map()`, ar: `"${p.fn}" تحتاج خريطة مصنوعة بـ map()` }),
    map_key: (p) => ({ en: `a map key must be text or a number, got ${p.got}`, ar: `مفتاح الخريطة يجب أن يكون نصًا أو رقمًا، لكن وُجد ${p.got}` }),
    map_pairs: (p) => ({ en: `map() takes keys and values in pairs (key, value, key, value ...); it got ${p.got} values`, ar: `map() تأخذ المفاتيح والقيم أزواجًا (مفتاح، قيمة، مفتاح، قيمة ...)؛ وأُعطيت ${p.got} قيمة` }),
    option_text: () => ({
        en: 'option_text needs the name of an input with options, written plainly: option_text(kind)',
        ar: 'option_text تحتاج اسم مدخل له اختيارات (options)، مكتوبًا كما هو: option_text(kind)',
    }),
    htf_fn: () => ({
        en: 'htf_eval and htf_run need the name of one of your functions with no arguments, written plainly: htf_eval(240, my_trend)',
        ar: 'htf_eval و htf_run تحتاجان اسم دالة من دوالك بلا مُعطيات، مكتوبًا كما هو: htf_eval(240, my_trend)',
    }),
    htf_fn_names: (p) => ({
        en: `function "${p.name}" runs on the higher timeframe by itself, so it may use only inputs, candle values (close, high, …) and functions; it uses "${p.what}"`,
        ar: `الدالة "${p.name}" تعمل وحدها على الفريم الأعلى، فلا تستخدم إلا المدخلات وقيم الشموع (close وhigh وغيرها) والدوال؛ وهي تستخدم "${p.what}"`,
    }),
    htf_nested: () => ({ en: 'htf_eval, htf_run and htf_bars cannot be used inside a function that htf_eval or htf_run runs', ar: 'لا تُستخدم htf_eval أو htf_run أو htf_bars داخل دالة تشغّلها htf_eval أو htf_run' }),
    htf_back: (p) => ({
        en: `htf_eval and htf_run read finished higher-timeframe bars only: back must be a whole number ≥ 1, got ${p.got}`,
        ar: `htf_eval و htf_run تقرآن شموع الفريم الأعلى المكتملة فقط: يجب أن يكون back عددًا صحيحًا ≥ 1، لكن وُجد ${p.got}`,
    }),
    bad_field: (p) => ({ en: `unknown field "${p.got}" (use "open", "high", "low" or "close")`, ar: `حقل غير معروف "${p.got}" (المتاح: "open", "high", "low", "close")` }),
    other_symbol: () => ({
        en: 'the first value of other() must be a symbol in quotes, other("US30", "close"), or a symbol input (input pair = symbol "US30")',
        ar: 'القيمة الأولى في other() يجب أن تكون رمزًا بين علامتي تنصيص، مثل other("US30", "close")، أو مدخل رمز (input pair = symbol "US30")',
    }),
    bad_other_field: (p) => ({ en: `unknown field "${p.got}" (use "open", "high", "low", "close", "volume" or "time")`, ar: `حقل غير معروف "${p.got}" (المتاح: "open", "high", "low", "close", "volume", "time")` }),
    other_missing: (p) => ({
        en: `no candles for "${p.name}" on this timeframe, so other() gives none for it; check the ticker (it must be a symbol listed on Chartavia)`,
        ar: `لا توجد شموع للرمز "${p.name}" على هذا الإطار الزمني، لذا تعيد other() القيمة none له؛ تأكد من اسم الرمز (يجب أن يكون من الرموز المتاحة على شارتاڤيا)`,
    }),
    ltf_minutes: (p) => ({
        en: `the minutes of ltf() must be one of ${p.list}, or a number input holding one of them: ltf("close", 1)`,
        ar: `دقائق ltf() يجب أن تكون واحدة من ${p.list}، أو مدخلًا رقميًا يحمل واحدة منها: ltf("close", 1)`,
    }),
    htf_minutes: (p) => ({
        en: `the minutes of htf_bars() and htf_run() must be one of ${p.list}, or a number input holding one of them: htf_bars("close", 240)`,
        ar: `دقائق htf_bars() و htf_run() يجب أن تكون واحدة من ${p.list}، أو مدخلًا رقميًا يحمل واحدة منها: htf_bars("close", 240)`,
    }),
    htf_missing: (p) => ({
        en: `no ${p.min}-minute candles for this symbol here, so htf_bars() gives empty lists and htf_run() gives none`,
        ar: `لا توجد شموع ${p.min} دقيقة لهذا الرمز هنا، لذا تعيد htf_bars() قوائم فارغة وتعيد htf_run() القيمة none`,
    }),
    ltf_not_lower: (p) => ({
        en: `${p.min}-minute candles do not fit inside this chart's candles, so ltf() gives empty lists; open a bigger timeframe that ${p.min} minutes divide evenly`,
        ar: `شموع ${p.min} دقيقة لا تنقسم عليها شموع هذا الشارت، لذا تعيد ltf() قوائم فارغة؛ افتح إطارًا زمنيًا أكبر يقبل القسمة على ${p.min} دقيقة`,
    }),
    ltf_missing: (p) => ({
        en: `no ${p.min}-minute candles for this symbol here, so ltf() gives empty lists`,
        ar: `لا توجد شموع ${p.min} دقيقة لهذا الرمز هنا، لذا تعيد ltf() قوائم فارغة`,
    }),
    ltf_too_many: (p) => ({
        en: `one candle of this chart holds more than ${p.max} candles of ${p.min} minutes, so ltf() gives an empty list; read bigger ones`,
        ar: `شمعة واحدة من هذا الشارت تحوي أكثر من ${p.max} شمعة ${p.min} دقيقة، لذا تعيد ltf() قائمة فارغة؛ اقرأ شموعًا أكبر`,
    }),
    company_field: (p) => ({
        en: `the value inside company() is one of these in quotes: ${p.list}`,
        ar: `القيمة داخل company() واحدة من هذه بين علامتي تنصيص: ${p.list}`,
    }),
    filing_kind: (p) => ({
        en: `the first value of ${p.name}() is one of these in quotes: ${p.list}`,
        ar: `القيمة الأولى في ${p.name}() واحدة من هذه بين علامتي تنصيص: ${p.list}`,
    }),
    filing_window: (p) => ({
        en: `filings() counts the last 1 to ${p.max} days, got ${p.got}`,
        ar: `الدالة filings() تعدّ الإفصاحات في آخر 1 إلى ${p.max} يومًا، والقيمة المكتوبة ${p.got}`,
    }),
    feed_name: () => ({
        en: 'the first value of feed() must be the feed\'s name in quotes: lower case letters, digits and "_", e.g. feed("gex", "call_wall")',
        ar: 'القيمة الأولى في feed() يجب أن تكون اسم مصدر البيانات بين علامتي تنصيص: حروف إنجليزية صغيرة وأرقام و"_"، مثل feed("gex", "call_wall")',
    }),
    bad_feed_field: (p) => ({ en: `feed "${p.name}" has no field "${p.got}" (it has: ${p.list}; a levels feed is read with feed_levels())`, ar: `مصدر البيانات "${p.name}" ليس فيه الحقل "${p.got}" (المتاح: ${p.list})` }),
    feed_not_levels: (p) => ({ en: `feed "${p.name}" is not a levels feed: feed_levels() reads levels feeds only (feed() reads series, feed_events() reads events)`, ar: `المصدر "${p.name}" ليس مصدر مستويات: الدالة feed_levels() تقرأ مصادر المستويات فقط (feed() للقيم، وfeed_events() للأحداث)` }),
    bad_bucket: (p) => ({ en: `the bucket size must be a number above 0 (got ${p.got})`, ar: `حجم الشريحة يجب أن يكون رقمًا أكبر من 0 (المكتوب: ${p.got})` }),
    too_many_buckets: (p) => ({ en: `more than ${p.max} price buckets in one bar: use a bigger bucket size`, ar: `أكثر من ${p.max} شريحة سعرية في شمعة واحدة: استخدم حجم شريحة أكبر` }),
    bad_keep: (p) => ({ en: `keep must be "oldest", "newest" or "largest" (got ${p.got})`, ar: `قيمة keep يجب أن تكون "oldest" أو "newest" أو "largest" (المكتوب: ${p.got})` }),
    bad_tz: (p) => ({ en: `unknown time zone ${p.got}: use a number of hours, "UTC" or one of ${p.list}`, ar: `منطقة زمنية غير معروفة ${p.got}: اكتب عدد ساعات أو "UTC" أو واحدة من ${p.list}` }),
    feed_not_events: (p) => ({ en: `feed "${p.name}" is not an events feed: feed_events() reads events feeds only (feed() reads series, feed_levels() reads levels)`, ar: `المصدر "${p.name}" ليس مصدر أحداث: الدالة feed_events() تقرأ مصادر الأحداث فقط (feed() للقيم، وfeed_levels() للمستويات)` }),
    feed_missing: (p) => ({
        en: `no data from feed "${p.name}" for this symbol, so feed() gives none; only the developer who owns the feed can read it, and it must have sent points for this symbol`,
        ar: `لا توجد بيانات من المصدر "${p.name}" لهذا الرمز، لذا تعيد feed() القيمة none؛ لا يقرأ المصدر إلا المطوّر صاحبه، ويجب أن يكون قد أرسل نقاطًا لهذا الرمز`,
    }),
    limit_newest: (p) => ({
        en: `too heavy to run on all ${p.total} bars, so it ran on the newest ${p.bars} (the older bars stay empty)`,
        ar: `السكربت أثقل من أن يُحسب على كل الشموع (${p.total})، فحُسب على أحدث ${p.bars} شمعة وبقيت الأقدم فارغة`,
    }),
    limit_marks: () => ({ en: "more than 3,000 marks; only the newest 3,000 are shown", ar: "أكثر من 3,000 علامة؛ تظهر أحدث 3,000 علامة فقط" }),
};
/** Every error and warning code, for the generated error reference. */
exports.ERROR_CODES = Object.keys(M);
function makeError(code, pos, p = {}) {
    const m = (M[code] ?? (() => ({ en: code, ar: code })))(p);
    return { code, line: pos.line, col: pos.col, en: m.en, ar: m.ar };
}
class ViaFail extends Error {
    err;
    constructor(err) {
        super(`line ${err.line}, col ${err.col}: ${err.en}`);
        this.err = err;
    }
}
exports.ViaFail = ViaFail;
function fail(code, pos, p = {}) {
    throw new ViaFail(makeError(code, pos, p));
}
function formatError(e, lang = "en") {
    return lang === "ar" ? `السطر ${e.line}، العمود ${e.col}: ${e.ar}` : `line ${e.line}, col ${e.col}: ${e.en}`;
}
function closest(name, candidates) {
    let best, bestD = Infinity;
    for (const c of candidates) {
        const d = lev(name.toLowerCase(), c.toLowerCase());
        if (d < bestD) {
            bestD = d;
            best = c;
        }
    }
    const limit = name.length <= 3 ? 1 : 2;
    return bestD <= limit ? best : undefined;
}
function lev(a, b) {
    if (Math.abs(a.length - b.length) > 3)
        return 99;
    const dp = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
        let prev = dp[0];
        dp[0] = i;
        for (let j = 1; j <= b.length; j++) {
            const tmp = dp[j];
            dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
            prev = tmp;
        }
    }
    return dp[b.length];
}
