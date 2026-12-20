# ممیزی جامع تفکیک قابلیت‌ها و مرزبندی فایل‌های مخزن

**وضعیت:** نتیجه بازبینی ساختار فعلی و پیشنهاد معماری؛ این سند به‌معنی اجرای هیچ انتقال کدی نیست.
**نقشه راه و اولویت اجرا:** [نقشه راه اجرایی ماژولارکردن پروژه](implementation-roadmap.md). این سند فقط نامزدها، مرزها و موارد حفظ را مشخص می‌کند؛ ترتیب اجرا از نقشه راه پیروی می‌کند.  
**شاخه و commit مبنا:** main، commit 7288022dc11514e245c78e3f62c1e559edf3a71c.  
**درخت مبنا:** 58 فایل ثبت‌شده؛ بررسی بر اساس فایل‌های واقعی و ترتیب بارگذاری فعلی انجام شده است.  
**سند معماری:** [نقشه جامع معماری و سامان‌دهی](repository-architecture-and-modularization-plan.md)  
**راهنمای اجرا:** [راهنمای اجرایی مرحله‌به‌مرحله](step-by-step-implementation-runbook.md)

این ممیزی سه پرسش را برای هر فایل پاسخ می‌دهد: آیا چند قابلیت مستقل در آن جمع شده‌اند؟ مرز و مقصد مناسب چیست؟ و آیا تفکیک واقعاً ارزش دارد یا فایل اکنون به‌اندازه کافی مستقل است؟

---

## ۱. روش ارزیابی و نتیجه کلی

| وضعیت | معنی | اقدام |
|---|---|---|
| تفکیک لازم | فایل چند مسئولیت مستقل، داده/منطق یا UI/سرویس را در هم آمیخته است. | به نقشه اجرایی اضافه شود؛ هر زیرقابلیت با commit و آزمون خودش منتقل شود. |
| تفکیک مشروط | امکان تفکیک وجود دارد، اما وابستگی یا ترتیب بارگذاری حساس است. | ابتدا قرارداد، callerها و تست characterization ثبت شود. |
| حفظ به‌صورت یک ماژول | فایل یک مسئولیت محدود و روشن دارد یا کوچک است. | از خردکردن غیرضروری خودداری شود. |
| حفظ به‌عنوان ابزار/هسته | فایل ورودی ساخت، سازگاری یا bootstrap پروژه است. | حذف یا جابه‌جایی ممنوع؛ تغییرات فقط محدود و مستند باشند. |

### اندازه فایل‌های مهم در snapshot مبنا

| فایل | خطوط تقریبی | نتیجه اولیه |
|---|---:|---|
| script.js | ۳۸۰۱ | چندین قابلیت مستقل؛ بزرگ‌ترین محل تفکیک |
| style.css | ۲۰۷۵ | استایل پایه و استایل اختصاصی چند Feature مخلوط شده‌اند |
| index.html | ۷۸۸ | markup چند Feature و پوسته صفحه در یک سند |
| locales/en.js | ۸۹۵ | فرهنگ لغت بزرگ انگلیسی |
| locales/fa.js | ۶۹۳ | فرهنگ لغت بزرگ فارسی |
| backup-restore.js | ۱۰۰۱ | schema، اعتبارسنجی، ادغام، ذخیره‌سازی و UI |
| settings.js | ۷۴۳ | تنظیمات و مدیریت درج سریع |
| suggestion-manager.js | ۶۷۴ | داده/مدل بانک پیشنهادها و رابط ویرایش |
| next-word-suggestions.js | ۸۸۵ | قواعد بزرگ HTML/CSS/JavaScript |
| word-tree.js | ۶۱۰ | توضیحات، ساخت مدل، مثال‌ها، رندر و کنترل modal |

این اعداد برای همین commit هستند؛ پس از تغییر فایل‌ها باید دوباره محاسبه شوند.

**جمع‌بندی:** تفکیک باید در چهار محور انجام شود: هسته ویرایشگر، ماژول‌های بزرگ موجود، استایل و markup، و قراردادهای مشترک.

---

## ۲. تفکیک‌های داخل script.js

script.js باید هسته و نقطه ورود باقی بماند؛ هدف حذف آن نیست. اما اتصال‌دهنده‌بودن آن نباید بهانه‌ای برای نگه‌داشتن همه رفتارها در همان IIFE باشد.

| محدوده فعلی | مسئولیت فعلی | مقصد پیشنهادی | تصمیم و نکته وابستگی |
|---|---|---|---|
| حدود ۱۶–۱۰۹ | داده ثابت PRESETS | src/features/libraries/presets.js | فقط داده کاتالوگ منتقل شود؛ ترتیب و رکوردها ثابت بمانند. |
| حدود ۱۸۲–۳۵۵ | ساخت پروژه، load، migration، save و recovery | src/features/workspace/project-storage/project-store.js | آخرین انتقال پرریسک؛ پشت projectPort انجام شود و storage keyها حفظ شوند. |
| حدود ۳۵۶–۴۲۳ و ۴۹۸–۷۹۵ | File Explorer، render، create، rename، delete، restore، open و tab | src/features/workspace/file-manager/file-manager-controller.js | Renderer و Drawer موجود حفظ شوند؛ Controller فقط از projectPort استفاده کند. |
| حدود ۴۲۴–۴۹۷ | بستن منوی اصلی و dispatch فرمان‌های menu | src/features/workspace/app-menu/app-menu-controller.js | از File Manager جدا شود؛ فرمان‌ها به APIهای Featureها یا dispatcher محدود وصل شوند. |
| حدود ۷۹۷–۱۰۲۲ | ذخیره، رندر، افزودن، حذف، فعال‌سازی و دریافت CDN کتابخانه | src/features/libraries/library-manager.js | پس از انتقال Presets؛ چرخه لغو درخواست CDN و Backup حفظ شود. |
| حدود ۱۰۲۳–۱۱۱۵ | Syntax Highlighter | src/features/editor/syntax-highlighter.js | اولین انتقال کد؛ Regex و خروجی نباید هم‌زمان بازنویسی شوند. |
| حدود ۱۱۱۶–۱۲۴۸ | scanner و parser مربوط به Markup و helperهای مشترک | src/shared/html/markup-tools.js | فقط توابع واقعاً مشترک میان Paste و Builder؛ تابع اختصاصی Paste به زور shared نشود. |
| حدود ۱۲۴۹–۱۴۸۵ | تشخیص تکرار، تشخیص CSS/JS، استخراج candidate و Paste | src/features/editor/paste-handler.js | بعد از MarkupTools؛ تغییر پروژه از راه projectPort و در یک عملیات کنترل‌شده. |
| حدود ۱۴۸۶–۱۷۱۴ | resolve دارایی محلی، هشدار وابستگی و ساخت HTML | src/features/preview/document-builder.js | Builder فقط داده بخواند و HTML/result برگرداند؛ UI و iframe را کنترل نکند. |
| حدود ۱۷۱۵–۱۷۵۱ | زمان‌بندی Preview و اعتبارسنجی پیام iframe | src/features/preview/preview-controller.js | بعد از Builder؛ بررسی event.source، نسخه و schema پیام‌ها حفظ شود. |
| حدود ۱۷۵۵–۱۷۹۸ | درج متن و Undo/Redo | src/features/editor/editor-history.js | تفکیک مشروط؛ با native textarea undo، selection و رویداد input سازگار بماند. |
| حدود ۱۷۹۹–۱۸۵۵ | Indentation و رفتار Enter/Tab | src/features/editor/indentation.js | منطق خالص و listener صفحه‌کلید جدا بمانند. |
| حدود ۱۸۵۷–۲۴۷۴ | IntelliSense، context، فیلتر پیشنهاد و popup | src/features/suggestions/intellisense-engine.js | داده EDITOR_INTELLISENSE_DATA منبع واحد بماند؛ وابستگی‌ها تزریق شوند. |
| حدود ۲۴۷۶–۲۹۶۲ | Color Picker، تبدیل HSV/RGB/HSL، تشخیص context و UI | src/features/editor/color-picker.js | تبدیل رنگ از تعامل DOM قابل تفکیک است؛ callback بستن IntelliSense تزریق شود. |
| حدود ۲۹۶۵–۳۰۷۵ و applySearchHighlights | جست‌وجوی متن کد و navigation نتیجه‌ها | src/features/workspace/search/editor-search.js | با search-header.js یکی نیست؛ Header فقط کادر جست‌وجو را باز می‌کند. |
| حدود ۳۱۰۵–۳۲۸۸ | createEditor، ساخت textarea/pre، scroll، refresh و event wiring | فعلاً در script.js | هسته یکپارچه‌سازی بماند؛ جداسازی فقط پس از تثبیت قرارداد Editor مجاز است. |
| حدود ۳۲۸۹–۳۴۵۲ | Save، Blob، filename، ساخت خروجی و دانلود | src/features/export/export-controller.js و Save API پروژه | Save پروژه و Export فایل دو مسئولیت جدا هستند؛ Builder مرجع تولید HTML باشد. |
| حدود ۳۴۵۷–۳۴۷۷ | نمایش Toast و action موقت | src/shared/ui/toast.js | قابلیت عمومی و مستقل؛ API محدود برای message/type/action و timer تعریف شود. |
| حدود ۳۴۷۸–۳۵۴۴ | font size، نسبت تقسیم پنل و pointer drag | src/features/workspace/layout-controller.js | کلیدهای ذخیره و رویدادهای settings حفظ شوند. |
| حدود ۳۵۴۵–۳۵۹۱ | اتصال تنظیمات به هسته و واکنش به eventها | adapter در script.js؛ منطق layout به ماژول Layout | هسته فقط تنظیمات را به APIهای Featureها ابلاغ کند؛ listener تکراری نشود. |
| حدود ۳۵۹۲–۳۶۶۳ | فرمان دکمه‌های Reset/Clear/Font/Download | src/features/workspace/command-dispatcher.js یا controllerهای Feature | عملیات به مالک واقعی خود واگذار شود؛ reset به ProjectStore/FileManager و Download به Export تعلق دارد. |
| حدود ۳۶۶۴–۳۶۸۵ | میانبرهای صفحه‌کلید | src/features/workspace/keyboard-shortcuts.js | اولویت modal، textarea، IntelliSense، Search و Undo/Redo حفظ شود. |
| حدود ۳۶۸۶–۳۸۰۱ | bootstrap، ساخت Editorها، اتصال API عمومی و init | در script.js | نقطه ورود باقی بماند؛ APIهای عمومی بدون نیاز حذف یا تغییرنام داده نشوند. |

شماره خطوط فقط برای یافتن اولیه محدوده است. پس از هر انتقال، نام تابع، callerها و وابستگی واقعی ملاک هستند.

### فایل‌های مقصد تکمیلی که در نقشه قبلی کم‌رنگ بودند

- src/shared/ui/toast.js
- src/features/editor/editor-history.js
- src/features/workspace/app-menu/app-menu-controller.js
- src/features/workspace/command-dispatcher.js
- src/features/workspace/keyboard-shortcuts.js
- src/features/workspace/layout-controller.js

ساخت همه این فایل‌ها اجباری نیست. ابتدا باید ثابت شود هر مسئولیت API مستقل و مصرف‌کننده مشخص دارد؛ اگر دو بخش کوچک و ذاتاً وابسته‌اند، در یک ماژول با مرز روشن باقی بمانند.

---

## ۳. تفکیک ماژول‌های بزرگ موجود در src

### ۳.۱. Backup/Restore

فایل فعلی: src/features/backup-restore/backup-restore.js

این فایل هم‌زمان قالب Backup، اعتبارسنجی، normalization، merge، snapshot گرفتن از Storage، نوشتن تراکنشی، انتخاب فایل، preview و eventهای UI را انجام می‌دهد.

| فایل مقصد | مسئولیت |
|---|---|
| src/features/backup-restore/backup-schema.js | ثابت‌های قالب، schema، بررسی نوع/کلید، normalization و اعتبارسنجی بخش‌ها |
| src/features/backup-restore/backup-service.js | ساخت snapshot، merge، ساخت تغییرات Storage و rollback تراکنشی |
| src/features/backup-restore/backup-restore.js | UI، خواندن فایل، preview، انتخاب بخش‌ها، تأیید و دانلود Backup |

ریزکارها:
1. توابع normalize، validate، merge و توابع وابسته به Storage/DOM دسته‌بندی شوند.
2. تست characterization برای schema version 1 و هر بخش نوشته شود.
3. ابتدا schema منتقل شود؛ سپس service؛ در پایان UI فقط API سرویس را صدا بزند.
4. API عمومی EditorBackupTools و EditorBackupAPI حفظ شوند.
5. Restore ناموفق باید همان rollback فعلی را انجام دهد.

**ریسک:** زیاد؛ داده کاربر و چند کلید Storage تحت تأثیرند.

### ۳.۲. Settings و Quick Insert Manager

فایل فعلی: src/features/settings/settings.js

این فایل دو قابلیت را ترکیب کرده است:
- بارگذاری/اعتبارسنجی/ذخیره تنظیمات، theme، density، layout و رویدادهای تغییر تنظیمات.
- یک initQuickInsertManager تو‌در‌تو که افزودن، ویرایش، حذف، override و حذف موارد پیش‌فرض درج سریع را مدیریت می‌کند.

| فایل مقصد | مسئولیت |
|---|---|
| src/features/settings/settings-store.js | defaults، allowed values، load، validate، persist و migration تنظیمات |
| src/features/settings/settings.js | UI پنل تنظیمات، انتخاب theme، navigation، status و dispatch event |
| src/features/quick-insert/quick-insert-manager.js | UI مدیریت آیتم‌های پیش‌فرض/سفارشی، modal، edit/delete و ذخیره تنظیمات آن‌ها |
| src/features/quick-insert/quick-insert-manager.css | استایل مختص manager که اکنون در انتهای settings.css قرار دارد |

ریزکارها:
1. بخش IIFE مربوط به Quick Insert از Settings جدا و به ماژول manager منتقل شود.
2. کلیدهای html-editor-quick-insert-v1 و html-editor-quick-insert-builtins-v1 فقط یک مالک نوشتن داشته باشند.
3. سپس تنظیمات به Store و UI تقسیم شوند.
4. کلیدهای settings و fallbackهای قدیمی ظاهر/فونت/تقسیم و event editor-settings-change حفظ شوند.
5. quick-insert.js فعلی که نوار درج سریع را رندر می‌کند با manager جدید ادغام نشود؛ این دو رابط متفاوت‌اند.

**ریسک:** متوسط تا زیاد.

### ۳.۳. Suggestion Manager

فایل فعلی: src/features/suggestions/manager/suggestion-manager.js

این فایل مدل داده و persistence بانک‌های سفارشی را همراه با درخت ویرایش، editor، modal، search، splitter و UI می‌سازد.

| فایل مقصد | مسئولیت |
|---|---|
| src/features/suggestions/manager/suggestion-store.js | snapshot، baseline، load/save، شناسه‌ها، اعتبارسنجی target و تغییر بانک‌ها |
| src/features/suggestions/manager/suggestion-manager.js | modal، جست‌وجو، tree render، انتخاب node، editor و تعاملات کاربر |

ریزکارها:
1. خواندن/نوشتن دو کلید suggestion به Store منتقل شود.
2. اتصال Store به EDITOR_INTELLISENSE_DATA از یک API انجام شود؛ کپی داده موازی ایجاد نشود.
3. render و event handling در controller بمانند.
4. API فعلی SuggestionWordManager.open/refresh حفظ شود.
5. تغییر بانک‌ها باید بلافاصله برای IntelliSense و Word Tree قابل مشاهده باشد.

**ریسک:** زیاد.

### ۳.۴. Next Word Suggestions

فایل فعلی: src/features/suggestions/next-word/next-word-suggestions.js

محتوای اصلی این فایل یک مجموعه بزرگ از قواعد HTML/CSS/JavaScript است؛ این فایل موتور AI یا parser کامل نیست.

مقصد پیشنهادی:
- src/features/suggestions/next-word/rules/html-rules.js
- src/features/suggestions/next-word/rules/css-rules.js
- src/features/suggestions/next-word/rules/js-rules.js
- next-word-suggestions.js برای جمع‌آوری و ثبت قواعد و helperهای مشترک

ریزکارها:
1. ruleها بر اساس زبان جدا شوند؛ regex، ترتیب، متن و caret تغییر نکنند.
2. helperهای مشترک و ثبت نهایی در EDITOR_INTELLISENSE_DATA.nextWordRules فقط یک مالک داشته باشند.
3. داده‌های پایه html/css/js-suggestions.js با قواعد ادامه کلمه تکرار یا ادغام نشوند.
4. برای هر زبان و ترکیب سه زبان تست جداگانه انجام شود.

**ریسک:** متوسط.

### ۳.۵. Word Tree

فایل فعلی: src/features/word-tree/word-tree.js

این فایل توضیحات و مثال‌های HTML/CSS/JS، ساخت مدل درخت، نمونه‌سازی از قواعد Next Word، شمارش، فیلتر، render و مدیریت modalها را در خود دارد.

| فایل مقصد | مسئولیت |
|---|---|
| src/features/word-tree/word-tree-data.js | توضیحات و داده‌های ثابت آموزشی، در صورت وجود مرز روشن |
| src/features/word-tree/word-tree-model.js | ساخت tree، تبدیل داده به node، تولید نمونه و شمارش/فیلتر خالص |
| src/features/word-tree/word-tree.js | DOM، render، search UI، modal جزئیات، copy و focus management |
| src/features/word-tree/word-tree.css | استایل‌های فعلی Word Tree در style.css |

ریزکارها:
1. ابتدا توابع بدون DOM از توابع UI جدا شوند.
2. مدل درخت ورودی EDITOR_INTELLISENSE_DATA را از طریق ورودی صریح بگیرد.
3. مدل خروجی ساختاریافته بدهد؛ HTML/DOM تولید نکند.
4. UI فقط model را render کند.
5. جست‌وجو، تغییر زبان، modal جزئیات، Copy و focus trap آزموده شوند.

**ریسک:** متوسط.

### ۳.۶. i18n و فرهنگ‌های زبان

فایل‌های فعلی:
- src/shared/i18n/i18n.js
- locales/en.js
- locales/fa.js

i18n.js هم ترجمه dictionary/template را انجام می‌دهد، هم متن و attributeهای DOM را تغییر می‌دهد، هم MutationObserver، storage، پیام parent و wrapperهای alert/confirm/prompt را مدیریت می‌کند.

مقصد پیشنهادی:
- src/shared/i18n/translation-engine.js: lookup و template matching بدون دستکاری DOM.
- src/shared/i18n/i18n.js: انتخاب زبان، DOM translation، MutationObserver، storage، event و ارتباط parent.
- فرهنگ‌های زبان پس از ممیزی کلیدها می‌توانند بر اساس مالکیت Feature به چند فایل تقسیم شوند.

گروه‌بندی پیشنهادی فرهنگ‌ها:
- core/editor
- workspace/file-manager/header/search
- settings/quick-insert
- libraries
- backup-restore
- suggestions/word-tree
- help/inspector/export

شرط: برای هر کلید، منبع مصرف‌کننده در HTML/JS/CSS پیدا شود؛ کلیدهای مبهم یا چندمصرف‌کننده در shared/core باقی بمانند. تعداد کلیدهای دو زبان را برابر فرض نکنید؛ قبل و بعد از انتقال پوشش واقعی lookup و fallback دوطرفه آزموده شود.

**ریسک:** متوسط تا زیاد.

### ۳.۷. اعتبارسنجی نام فایل

فایل فعلی: src/shared/validation/file-name.js

این فایل اکنون فقط مقدار EDITOR_FILE_NAME_MAX_LENGTH = 40 را منتشر می‌کند؛ در حالی که script.js توابع fileNameError و fileNameWarning را هم دارد.

تصمیم:
- فایل موجود حذف یا جایگزین نشود.
- توابع خالص نام و پسوند در همین ماژول مشترک قرار گیرند.
- محدودیت ۴۰ نویسه، کاراکترهای ممنوع، یکتایی نام و هشدار پسوند حفظ شوند.
- FileManager و Backup validator از یک قرارداد استفاده کنند.
- تغییر سیاست نام فایل، تغییر رفتار مستقلی است و نباید در جابه‌جایی پنهان شود.

**ریسک:** کم تا متوسط.

### ۳.۸. هماهنگ‌سازی دو Drawer

فایل‌های فعلی:
- src/features/workspace/file-manager/file-manager-drawer.js
- src/features/workspace/toolbar/toolbar-sidebar.js

هر دو باز/بسته‌کردن پنل، backdrop، focus، Escape، focus trap و رویداد workspace-drawer-open را پیاده‌سازی می‌کنند؛ اما animation و timing متفاوت دارند.

مقصد احتمالی:
- src/features/workspace/drawers/drawer-controller.js برای رفتار واقعاً مشترک
- src/features/workspace/drawers/drawer-shell.css برای قواعد مشترک backdrop/animation

این تفکیک مشروط است: ابتدا رفتار هر دو Drawer با تست ثبت شود؛ تفاوت‌های focus و transition نباید با abstraction ناقص حذف شوند.

---

## ۴. ممیزی CSS و مالکیت قابلیت‌ها

### ۴.۱. style.css

style.css در snapshot مبنا ۲۰۷۵ خط دارد و صرفاً reset و theme نیست.

| محدوده تقریبی | قابلیت فعلی | مقصد پیشنهادی |
|---|---|---|
| ۱–۳۵۷ | پایه صفحه، editor shell، tabها، سرچ داخل کد، toolbar عمومی و divider | قواعد عمومی در style.css؛ Search و Layout اختصاصی در Feature خود |
| ۳۵۸–۶۸۵ | File Explorer و اجزای ویرایشگر/لایه کد | File Explorer به file-manager.css؛ editor core به editor.css |
| ۶۸۶–۷۶۸ | لایه highlight و IntelliSense | editor.css و intellisense.css |
| ۷۶۹–۱۰۶۱ | پنل Libraries و catalog | src/features/libraries/libraries.css |
| ۱۰۶۲–۱۱۲۲ | پنجره دانلود و Export | src/features/export/export.css |
| ۱۱۲۳–۱۱۹۵ | Color Picker | src/features/editor/color-picker.css |
| ۱۲۲۵–۱۳۲۳ | Help و کنترل‌های راهنما | src/features/help/help.css؛ قواعد catalog به Libraries منتقل شوند |
| ۱۳۲۷–۱۵۱۳ | tokenها، شکل عمومی workspace و سطوح عمومی | در style.css بمانند مگر مالک Feature مشخص باشد |
| ۱۵۱۴–۱۶۰۰ | Word Tree و جزئیات | src/features/word-tree/word-tree.css |
| ۱۶۲۰ به بعد | theme، accent، density، layout و responsive | tokenهای عمومی در style.css؛ override اختصاصی در CSS Feature |

مرزها تقریبی هستند؛ CSS باید بر اساس selector و cascade منتقل شود، نه برش شماره خطوط.

### ۴.۲. CSSهای موجود دارای هم‌پوشانی

| فایل | یافته | اقدام |
|---|---|---|
| src/features/settings/settings.css | از حدود خط ۳۵۱ به بعد استایل Quick Insert Manager و modal آن قرار دارد. | به quick-insert-manager.css منتقل شود. |
| src/features/workspace/search/search-header.css | هدر ثابت، ظرف اطلاعات نسخه و پنل جست‌وجو را استایل می‌کند؛ selectorهای منوی قدیمی حذف شده‌اند. | Header، build metadata و search panel بر اساس مالکیت تقسیم شوند. کنترلر منوی باقی‌مانده باید پیش از حذف جداگانه بررسی شود. |
| src/features/workspace/file-manager/file-manager.css | قواعد toolbar عمومی، pane-label، dirty و ظاهر سایدبار را همراه File Manager دارد؛ selector قدیمی arrow-btn حذف شده است. | selectorهای عمومیِ باقی‌مانده به Workspace/Toolbar و قواعد Drawer مشترک به Drawer Shell بروند. |
| src/features/workspace/toolbar/toolbar-sidebar.css | علاوه بر Sidebar، backdrop/متغیرها و بعضی selectorهای File Manager را پوشش می‌دهد. | قواعد مشترک drawer به فایل مشترک منتقل شوند. |
| src/features/quick-insert/quick-insert.css | مالکیت نسبتاً روشن دارد. | حفظ شود. |
| src/features/backup-restore/backup-restore.css | مالکیت روشن و محدود دارد. | حفظ شود. |
| src/features/element-inspector/element-inspector.css | مالکیت روشن و محدود دارد. | حفظ شود. |
| src/features/suggestions/manager/suggestion-manager.css | استایل modal مستقل مدیریت پیشنهادهاست. | حفظ شود. |

### ۴.۳. CSS مقصدهای جدید

فقط پس از انتقال واقعی JS/DOM مربوط ایجاد شوند:
- src/features/editor/editor.css
- src/features/editor/intellisense.css
- src/features/workspace/search/editor-search.css
- src/workspace/sections/header/workspace-header.css
- src/features/workspace/app-menu/app-menu.css
- src/features/workspace/drawers/drawer-shell.css
- src/features/libraries/libraries.css
- src/features/export/export.css
- src/features/word-tree/word-tree.css
- src/features/help/help.css
- src/features/quick-insert/quick-insert-manager.css

ساخت همه این فایل‌ها از پیش لازم نیست؛ هر فایل باید selector واقعی و مالک مشخص داشته باشد.

---

## ۵. ممیزی index.html و تفکیک markup

index.html در snapshot مبنا ۷۸۸ خط دارد و ID تکراری در برداشت ساختاری این بازبینی دیده نشد.

بخش‌های عمده:
- shell صفحه و header اصلی
- نوار Quick Insert
- Toolbar Sidebar و File Manager
- workspace، tabها و editor host
- Libraries panel
- Help Guide انگلیسی/فارسی
- Preview iframe
- Element Inspector panel
- Word Tree و Word Detail modal
- Download/Export modal
- Settings screen و Backup/Restore و Quick Insert Manager controls
- Toast host

**قابلیت تفکیک HTML وجود دارد، اما اجرای فوری توصیه نمی‌شود.**

علت: هر دو سازنده فعلی index.html را مستقیم می‌خوانند و assembler برای HTML partialها وجود ندارد. استفاده از fetch در زمان اجرا با نسخه تک‌فایلی، offline behavior و مسیرهای استقرار فعلی ناسازگار می‌شود.

طرح مشروط آینده:
- src/workspace/sections/header/workspace-header.html
- src/features/workspace/file-manager/file-manager.html
- src/features/workspace/toolbar/toolbar-sidebar.html
- src/features/settings/settings.html
- src/features/backup-restore/backup-restore.html
- src/features/help/help.html
- src/features/element-inspector/element-inspector.html
- src/features/word-tree/word-tree.html
- src/features/export/export-dialog.html

پیش‌نیاز: prototype مستقل assembler زمان build که HTML نهایی self-contained تولید کند، IDها را یکتا نگه دارد، سازنده تک‌فایلی و Cloudflare را سالم نگه دارد و هیچ partial را در runtime با network fetch بارگذاری نکند.

تا تکمیل proof-of-concept، index.html سند اصلی markup باقی بماند.

---

## ۶. فایل‌هایی که به‌اندازه کافی مستقل هستند

این فایل‌ها در دسته حفظ قرار می‌گیرند؛ خردکردن صرفاً برای کم‌کردن خطوط توصیه نمی‌شود.

| فایل | دلیل حفظ |
|---|---|
| src/features/element-inspector/element-inspector.js | controller محدود Inspector |
| src/features/element-inspector/preview-bridge.js | runtime قابل سریال‌سازی که داخل iframe تزریق می‌شود؛ split شکننده است |
| src/features/element-inspector/source-resolver.js | ابزار مستقل برای resolve محل احتمالی منبع |
| src/features/quick-insert/quick-insert.js | نوار درج سریع؛ manager تنظیمات آن باید جدا شود، نه اینکه با آن ادغام شود |
| src/features/workspace/file-manager/file-manager.js | فقط FileManagerView.render |
| src/features/workspace/file-manager/file-manager-drawer.js | Drawer فایل‌منیجر؛ فقط رفتار مشترک احتمالی استخراج شود |
| src/features/workspace/search/search-header.js | باز/بسته کردن پنل Header؛ از Code Search جداست |
| src/features/workspace/toolbar/toolbar-sidebar.js | controller سایدبار ابزارها با lifecycle مشخص |
| src/shared/validation/file-name.js | فایل باید باقی بماند و اعتبارسنجی کامل نام فایل را دریافت کند |
| src/features/suggestions/data/html-suggestions.js | داده پیشنهاد HTML از پیش جداست |
| src/features/suggestions/data/css-suggestions.js | داده پیشنهاد CSS از پیش جداست |
| src/features/suggestions/data/js-suggestions.js | داده پیشنهاد JavaScript از پیش جداست |

### ۶.۱. فایل‌های زیرساختی که نباید برای Featureها خرد شوند

- scripts/build-test-editor.mjs: فایل حفاظت‌شده؛ فقط manifest و ترتیب منابع جدید قابل اصلاح است.
- tools/build-single-file.js: فایل حفاظت‌شده؛ حذف/جابجایی/تغییرنام ممنوع.
- tools/DO_NOT_DELETE.txt: فایل حفاظت‌شده؛ حذف یا تغییر ممنوع.
- script.js: هسته و نقطه ورود باقی می‌ماند؛ بخش‌های قابل انتقال از آن جدا می‌شوند ولی خود فایل حذف نمی‌شود.
- scripts/build-cloudflare-pages.mjs: فایل کوتاه و هدف‌دار ساخت Cloudflare؛ فعلاً تفکیک داخلی لازم ندارد.
- package.json و package-lock.json: تنظیمات پروژه، نه قابلیت اجرایی قابل تفکیک.
- README، workflowها، GitNexus graph و .gitkeepها ماژول Feature نیستند.

---

## ۷. ترتیب پیشنهادی تفکیک تکمیلی

این مراحل پس از تثبیت قراردادهای Script Core و ProjectStore انجام شوند.

| شناسه | عملیات | اولویت | وابستگی اصلی |
|---|---|---|---|
| M1 | تفکیک Toast، Editor History، App Menu، Command Dispatcher، Keyboard Shortcuts و Layout از script.js | متوسط | قرارداد Editor و eventها |
| M2 | تفکیک Backup Schema، Backup Service و Restore UI | زیاد | تست schema و rollback |
| M3 | تفکیک Settings Store و Quick Insert Manager | زیاد | حفظ تنظیمات و کلیدهای Quick Insert |
| M4 | تفکیک Suggestion Store از UI | زیاد | API داده زنده IntelliSense |
| M5 | تفکیک قواعد Next Word به داده HTML/CSS/JS | متوسط | schema EDITOR_INTELLISENSE_DATA |
| M6 | تفکیک Word Tree Model از UI | متوسط | ورودی Suggestion Data و Next Word |
| M7 | تفکیک Translation Engine از DOM adapter و localeها | متوسط | تست lookup، template و observer |
| M8 | استخراج رفتار مشترک Drawer و تکمیل File Name Validator | متوسط | characterization تست focus/transition و filename |
| M9 | HTML partial assembler | کم/مشروط | proof-of-concept مستقل build |

---

## ۸. قواعد اجباری برای هر تفکیک

- callerها، globalها، eventها، selectorها و storage keyهای مرتبط پیش از انتقال پیدا شوند.
- هر ماژول فقط یک مالک برای state و عملیات نوشتن داشته باشد.
- API عمومی جدید کوچک و مستند باشد.
- هیچ Feature نباید reference mutable پروژه را از هسته دریافت کند.
- APIهای موجود مانند EditorBackupAPI، EditorVEditorAPI، FileManagerView، EditorSearchHeader، ProjectI18n، SuggestionWordManager و EDITOR_INTELLISENSE_DATA تا مهاجرت کامل حفظ شوند.
- کلیدهای Storage و schema Backup/Project بدون migration آزموده‌شده تغییر نکنند.
- تست تابع خالص در همان مرحله انتقال اضافه شود.
- فایل JS/CSS جدید همان commit در index.html، manifest سازنده تک‌فایلی و requiredFiles سازنده Cloudflare ثبت شود.
- CSS با بررسی cascade، specificity، media query، theme، density، RTL و responsive منتقل شود.
- HTML فقط در زمان build assemble شود؛ fetch برای partialها در runtime ممنوع است.
- index-test-etitor.html دستی ویرایش نشود.

---

## ۹. نتیجه نهایی ممیزی

**تفکیک لازم/توصیه‌شده:** بخش‌های متعدد script.js، مسئولیت‌های درهم‌تنیده backup-restore.js، settings.js، suggestion-manager.js، قواعد Next Word، Word Tree و منطق ترجمه i18n.js.

**تفکیک مشروط:** فرهنگ‌های locale، رفتار مشترک Drawerها، HTML partialها، Editor History، Command Dispatcher و Layout Controller.

**حفظ به‌صورت مستقل:** ماژول‌های کوچک Element Inspector، Quick Insert toolbar، FileManagerView/Drawer، Search Header، Toolbar Sidebar و داده‌های پیشنهاد جداشده بر اساس زبان.

این ممیزی مرجع شناسایی محل‌های تفکیک است. جزئیات اجرا باید در راهنمای اجرایی ثبت شود؛ هیچ موردی صرفاً با اضافه‌شدن به این سند مجوز تغییر کد پیدا نمی‌کند.
