# نقشه نهایی و اجرایی جداسازی script.js

**وضعیت:** برنامه بازبینی‌شده؛ این سند فقط نقشه کار است و به‌تنهایی اجازه جابه‌جایی یا حذف کد را نمی‌دهد.

**مبنای فنی بازبینی:**
- شاخه: main
- فایل script.js: حدود ۳۸۰۱ خط
- شناسه نسخه مبنای script.js: 66d5587c0b40eb6d42ff240b4fe4484ff748ac97
- آخرین نسخه سند پیش از این بازبینی: commit 6ea346051b949f03189111d15df34a1e6618a038
- ساختار فعلی: اسکریپت‌های کلاسیک داخل IIFE؛ بدون ES Modules و بدون bundler

**هدف:** تبدیل تدریجی script.js به هسته راه‌اندازی و هماهنگی برنامه، و انتقال قابلیت‌های مستقل به ماژول‌های جدا؛ بدون تغییر رفتار و بدون از دست رفتن داده‌های ذخیره‌شده.

---

# ۱. نتیجه مورد انتظار

در پایان کار:

1. قابلیت‌هایی مثل هایلایت کد، تکمیل خودکار، انتخاب رنگ، جست‌وجوی داخل ویرایشگر، پردازش Paste، ساخت سند و خروجی‌گیری فایل مستقل داشته باشند.
2. script.js همچنان نقطه ورود و هماهنگ‌کننده برنامه باشد؛ قرار نیست حذف شود.
3. هیچ ماژولی به متغیر خصوصی ماژول دیگر دسترسی مستقیم نداشته باشد.
4. ترتیب بارگذاری فایل‌ها در index.html و scripts/build-test-editor.mjs دقیقاً هماهنگ بماند.
5. نسخه عادی برنامه و نسخه تک‌فایلی هر دو همان رفتار قبلی را داشته باشند.
6. داده‌های فعلی localStorage، پروژه‌های ذخیره‌شده و کتابخانه‌های کاربر حفظ شوند.
7. ابزارهای ساخت تک‌فایلی و فایل‌های محافظت‌شده باقی بمانند.

**معیار موفقیت تعداد فایل‌های جدید نیست.** اگر انتقال یک تابع، وابستگی‌های بیشتری ایجاد کند یا فهم برنامه را دشوارتر کند، آن تابع می‌تواند در script.js بماند.

# ۲. محدوده کار و موارد خارج از محدوده

## داخل محدوده

- انتقال کدهای مستقل و قابل جداسازی از script.js
- تعریف رابط روشن بین هسته و ماژول‌ها
- اصلاح ترتیب اسکریپت‌ها در index.html و سازنده نسخه تک‌فایلی
- آزمون ساخت و رفتار پس از هر انتقال
- به‌روزرسانی نقشه GitNexus پس از تغییرات مهم

## خارج از محدوده

- بازنویسی کامل برنامه
- تبدیل کل پروژه به ES Modules یا افزودن bundler
- تغییر طراحی رابط کاربری
- تغییر قالب داده‌های ذخیره‌شده یا کلیدهای localStorage
- حذف قابلیت‌های موجود
- حذف script.js یا جایگزینی فایل‌های منبع با خروجی تولیدشده
- تغییر گردش‌کارهای انتشار، مگر اینکه بعداً نیاز مشخصی ثابت شود

# ۳. وضعیت فعلی؛ چه چیزهایی از قبل جدا شده‌اند؟

این فایل‌ها و قابلیت‌ها در ساختار مستقل خود قرار دارند و نباید برای بار دوم از script.js استخراج شوند:

| قابلیت | مسیر فعلی | وضعیت واقعی |
|---|---|---|
| داده پیشنهادهای HTML/CSS/JS | src/features/suggestions/data/ | جدا |
| مدیریت پیشنهادها | src/features/suggestions/manager/ | جدا |
| پیشنهاد کلمه بعدی | src/features/suggestions/next-word/ | جدا |
| درج سریع | src/features/quick-insert/ | جدا |
| نوار ابزار | src/features/workspace/toolbar/ | جدا |
| نمایش فهرست فایل‌ها | src/features/workspace/file-manager/file-manager.js | فقط رندر HTML؛ عملیات فایل هنوز در هسته است |
| پنل و کشوی مدیریت فایل | src/features/workspace/file-manager/file-manager-drawer.js | جدا |
| تنظیمات | src/features/settings/settings.js | جدا، اما بخشی از تنظیمات رابط هنوز در script.js است |
| پشتیبان‌گیری و بازیابی | src/features/backup-restore/ | جدا |
| بازرس عناصر | src/features/element-inspector/ | جدا |
| درخت کلمات | src/features/word-tree/ | جدا |
| باز و بسته‌کردن پنل جست‌وجوی سربرگ | src/features/workspace/search/search-header.js | جدا؛ خود جست‌وجوی متن کد هنوز در script.js است |
| ترجمه | src/shared/i18n/ و locales/ | جدا |
| محدودیت طول نام فایل | src/shared/validation/file-name.js | فقط مقدار ۴۰ کاراکتر را تعریف می‌کند؛ اعتبارسنجی واقعی نام و پسوند هنوز در script.js است |

سه نکته مهم:

- file-manager.js نمایش‌دهنده فهرست فایل‌هاست؛ ساخت، بازکردن، تغییرنام و حذف فایل‌ها همچنان در script.js انجام می‌شود.
- search-header.js فقط پنل جست‌وجوی سربرگ را باز و بسته می‌کند؛ جست‌وجوی متن داخل کد یک قابلیت جداست.
- file-name.js تابع اعتبارسنجی کامل ندارد؛ فقط مقدار EDITOR_FILE_NAME_MAX_LENGTH را روی window قرار می‌دهد. توابع fileNameError و fileNameWarning هنوز در script.js هستند.

# ۴. نقشه واقعی بخش‌های script.js

شماره خطوط برای نسخه مبنای این سند است. در اجرای کار، **نام تابع‌ها و مسئولیت آن‌ها معیار اصلی است، نه شماره خط**؛ چون شماره‌ها بعد از هر انتقال تغییر می‌کنند.

| محدوده مرجع | مسئولیت | تصمیم |
|---|---|---|
| 1–179 | ثابت‌ها، Presetها، DOM و متغیرهای وضعیت | فقط داده Preset جدا شود؛ وضعیت مرکزی فعلاً بماند |
| 180–355 | ساخت، بارگذاری، ذخیره و بازیابی پروژه | مرحله پایانی و پرریسک |
| 356–795 | نمایش و عملیات فایل‌ها، تغییر تب و منوهای برنامه | کنترل‌کننده فایل بعد از روشن‌شدن قرارداد وضعیت پروژه جدا شود |
| 797–1022 | کتابخانه‌های کاربر و Presetها | داده Preset ابتدا جدا؛ سپس مدیر کتابخانه |
| 1023–1115 | هایلایت HTML/CSS/JS | اولین انتقال اجرایی |
| 1116–1485 | ابزار تجزیه HTML و پردازش Paste | ابزارهای مشترک از منطق Paste جدا شوند |
| 1486–1714 | مدیریت دارایی‌های محلی و ساخت سند خروجی | به سازنده سند منتقل شود |
| 1715–1754 | پیش‌نمایش و دریافت پیام از iframe | کنترل پیش‌نمایش، با حفظ اعتبارسنجی پیام‌ها، جدا شود |
| 1755–1798 | درج متن و Undo/Redo | فعلاً در هسته بماند؛ انتقال فقط با قرارداد روشن |
| 1799–1856 | محاسبه تورفتگی و رفتار Enter | نامزد مناسب برای ماژول کوچک |
| 1857–2474 | موتور IntelliSense | ماژول مستقل؛ وابستگی‌ها باید تزریق شوند |
| 2476–2962 | انتخاب‌گر رنگ | ماژول مستقل؛ وابستگی به IntelliSense باید صریح شود |
| 2965–3104 | جست‌وجوی متن و هایلایت نتیجه‌ها | ماژول مستقل، با اتصال مشخص به createEditor |
| 3105–3288 | ساخت و اتصال ویرایشگرها | فعلاً در هسته بماند؛ نقطه اتصال ماژول‌های ویرایشگر |
| 3289–3453 | ذخیره کد و خروجی‌گیری | کنترل‌کننده خروجی پس از تثبیت DocumentBuilder منتقل شود |
| 3454–3592 | اعلان‌ها، اندازه قلم، تقسیم پنل و رویداد تنظیمات | فعلاً هسته؛ در پایان دوباره ارزیابی شود |
| 3593–3686 | اتصال دکمه‌ها و میانبرها | فعلاً هسته |
| 3687–3801 | راه‌اندازی، مقداردهی اولیه و API عمومی | در هسته باقی بماند |

# ۵. وابستگی‌هایی که تعیین‌کننده ترتیب انتقال هستند

انتقال باید بر اساس این وابستگی‌ها پیش برود:

- SyntaxHighlighter به وضعیت پروژه یا فایل‌ها وابسته نیست؛ createEditor فقط از آن برای تولید نمایش رنگی استفاده می‌کند.
- IntelliSense درون خود یک IIFE مستقل دارد، اما به فهرست زبان‌ها، تابع Escape و داده پیشنهادهای سراسری نیاز دارد.
- ColorPicker به IntelliSense وابسته است، چون هنگام بازشدن انتخاب‌گر رنگ، پنجره پیشنهادها را می‌بندد.
- CodeSearch به ویرایشگر فعال وابسته است و createEditor هنگام refresh، هایلایت نتایج جست‌وجو را اعمال می‌کند.
- PasteHandler به سه ویرایشگر، فایل فعال هر زبان و نمایش پیام وضعیت نیاز دارد.
- PasteHandler و DocumentBuilder هر دو از ابزار تحلیل ساختار HTML و نرمال‌سازی کد استفاده می‌کنند؛ بنابراین ابزار مشترک باید پیش از انتقال آن دو جدا شود.
- DocumentBuilder به فایل‌های پروژه، کتابخانه‌های فعال، عنوان پروژه و دارایی‌های محلی وابسته است.
- PreviewController از DocumentBuilder خروجی می‌گیرد و آن را به iframe می‌فرستد.
- ExportController از DocumentBuilder و داده پروژه/کتابخانه‌ها استفاده می‌کند.
- ProjectStore در صورت انتقال، باید پیش از FileManagerController آماده شود؛ کنترل‌کننده فایل نباید خودش مالک یک نسخه دوم از وضعیت پروژه شود.

نمای وابستگی:

    SyntaxHighlighter ───────────────┐
    IntelliSense ────────────────────┤
    ColorPicker ─────────────────────┤
    CodeSearch ──────────────────────┤──> createEditor در script.js
    Indentation ─────────────────────┤
    PasteHandler ────────────────────┘
                  ▲
                  │
             MarkupTools
                  │
          ┌───────┴────────┐
          ▼                ▼
     PasteHandler     DocumentBuilder
                           │
                    ┌──────┴──────┐
                    ▼             ▼
              PreviewController  ExportController

    Presets -> LibraryManager -> DocumentBuilder / ExportController / Backup API

    ProjectStore -> FileManagerController / DocumentBuilder / ExportController
                 -> EditorBackupAPI / EditorVEditorAPI

این نمودار معماری هدف را نشان می‌دهد، نه اینکه همه این فایل‌ها هم‌اکنون وجود داشته باشند.

# ۶. قرارداد فنی ماژول‌های جدید

پروژه فعلاً از script کلاسیک استفاده می‌کند. پس هر فایل جدید باید همین سازگاری را حفظ کند.

الگوی پیشنهادی:

- فایل ماژول هنگام بارگذاری فقط API خود را تعریف کند.
- API با یک نام مشخص روی window قرار بگیرد.
- اگر ماژول به وضعیت برنامه نیاز دارد، تابع create(options) داشته باشد.
- script.js پس از آماده‌شدن وضعیت ویرایشگر، ماژول را با وابستگی‌های لازم مقداردهی کند.
- ماژول به متغیرهای خصوصی IIFE اصلی دسترسی مستقیم نداشته باشد.
- ماژول‌ها از طریق window به همدیگر وابستگی پنهان نسازند؛ وابستگی موردنیاز به صورت options یا callback دریافت شود.

نام‌های API پیشنهادی در این سند قرارداد طراحی‌اند؛ هنوز در کد پیاده‌سازی نشده‌اند.

| ماژول | API پیشنهادی | وظیفه |
|---|---|---|
| SyntaxHighlighter | EditorSyntaxHighlighter.highlight(language, source) | تولید HTML هایلایت‌شده |
| Presets | EditorLibraryPresets.list | ارائه فهرست ثابت کتابخانه‌ها |
| LibraryManager | EditorLibraryManager.create(options) | مدیریت داده و رابط کتابخانه‌ها |
| IntelliSense | EditorIntelliSense.create(options) | پیشنهاد کد و کنترل پنجره پیشنهاد |
| ColorPicker | EditorColorPicker.create(options) | تشخیص و انتخاب رنگ |
| CodeSearch | EditorCodeSearch.create(options) | جست‌وجو و پیمایش نتیجه‌ها |
| Indentation | EditorIndentation | محاسبه تورفتگی و مدیریت Enter |
| MarkupTools | EditorMarkupTools | اسکن HTML و توابع مشترک تحلیل متن |
| PasteHandler | EditorPasteHandler.create(options) | پردازش Paste و استخراج CSS/JS |
| DocumentBuilder | EditorDocumentBuilder.create(options) | ساخت HTML نهایی |
| PreviewController | EditorPreviewController.create(options) | زمان‌بندی و کنترل iframe |
| ExportController | EditorExportController.create(options) | ساخت و دانلود خروجی |
| ProjectStore | EditorProjectStore.create(options) | مالکیت داده و ذخیره پروژه |
| FileManagerController | EditorFileManagerController.create(options) | عملیات فایل‌ها و اتصال به رندرر موجود |

# ۷. برنامه اجرایی مرحله‌به‌مرحله

## مرحله صفر — ثبت خط مبنا

**تغییر کد:** ندارد.

پیش از هر انتقال:

1. git status بررسی شود؛ فقط تغییرات مربوط به همان کار باید وارد commit شوند.
2. نسخه عادی برنامه با index.html اجرا شود.
3. نسخه تک‌فایلی موجود با دستور build ساخته شود.
4. قابلیت‌های اصلی یک بار بررسی شوند.
5. خطاهای قبلی Console ثبت شوند تا با خطاهای جدید اشتباه نشوند.

دستورهای موجود:

    npm run build:main
    npm run build:pages
    git diff --check

در package.json فعلی دستور test وجود ندارد و در مخزن پوشه آزمون یا فایل تست خودکار پیدا نشد. بنابراین فعلاً ساخت موفق به معنی موفقیت کامل رفتار برنامه نیست؛ آزمون مرورگر باید دستی انجام شود.

## مرحله یک — انتقال هایلایت کد

**مبدأ:** بخش Highlight، خطوط مرجع 1023–1115  
**مقصد:** src/features/editor/syntax-highlighter.js  
**ریسک:** کم  
**پیش‌نیاز:** مرحله صفر

توابع منتقل‌شونده:

- esc
- span
- tokenize
- highlightAttrs
- highlightHTML
- highlightCSS
- highlightJS
- نگاشت HIGHLIGHTERS

API خروجی فقط یک مسئولیت دارد: دریافت زبان و متن و برگرداندن HTML هایلایت‌شده.

در createEditor، انتخاب تابع HIGHLIGHTERS[lang] با فراخوانی API جدید جایگزین شود. منطق ساخت textarea، refresh، شماره خطوط و همگام‌سازی اسکرول در این مرحله جابه‌جا نشود.

**نقاط حساس:** Escape کردن کاراکترهای HTML باید دقیقاً مثل قبل کار کند. خروجی نباید امکان تبدیل کد کاربر به HTML اجرایی در لایه هایلایت را ایجاد کند.

**آزمون پذیرش:**
- HTML، CSS و JavaScript
- متن خالی
- کاراکترهای <، >، &، کوتیشن و متن فارسی
- کامنت‌ها و رشته‌ها
- کد طولانی و تگ ناقص

**معیار توقف:** اگر خروجی هایلایت قبل و بعد متفاوت شد، مرحله بعد شروع نشود.

## مرحله دو — انتقال داده Presetها

**مبدأ:** آرایه PRESETS، خطوط مرجع 16–109  
**مقصد:** src/features/libraries/presets.js  
**ریسک:** کم

فهرست ثابت از منطق مدیریت کتابخانه‌ها جدا شود. داده‌ها تغییر نام، مقدار یا ترتیب نداشته باشند.

API پیشنهادی: EditorLibraryPresets.list

در این مرحله توابع loadLibraries، saveLibraries، renderLibraries، renderPresets، addLibrary، toggleLibrary و deleteLibrary همچنان در script.js بمانند.

**آزمون پذیرش:**
- تعداد آیتم‌ها با نسخه مبنا برابر باشد.
- نام، نوع، توضیح و نشانی CDN هر آیتم تغییر نکرده باشد.
- جست‌وجو و فیلتر دسته‌بندی Presetها کار کند.
- انتخاب و دریافت کد کتابخانه کار کند.

## مرحله سه — انتقال مدیر کتابخانه‌های کاربر

**مبدأ:** توابع loadLibraries تا deleteLibrary و رویدادهای مربوط، خطوط مرجع 797–1022  
**مقصد:** src/features/libraries/library-manager.js  
**ریسک:** متوسط تا زیاد  
**پیش‌نیاز:** مرحله دو

وظایف منتقل‌شونده:
- خواندن و نوشتن html-editor-libs-v1
- اعتبارسنجی داده کتابخانه‌های ذخیره‌شده
- ساخت شناسه کتابخانه
- رندر کتابخانه‌های ذخیره‌شده و Presetها
- افزودن دستی کتابخانه
- دریافت فایل از CDN
- لغو درخواست دریافت قبلی
- فعال و غیرفعال‌کردن کتابخانه
- حذف کتابخانه
- اعلام تغییر کتابخانه برای به‌روزرسانی Preview

API پیشنهادی باید حداقل امکان دریافت نسخه قابل‌خواندن از فهرست کتابخانه‌ها و فهرست کتابخانه‌های فعال را بدهد.

در این مرحله کلید localStorage و قالب هر رکورد نباید تغییر کند. API پشتیبان‌گیری هم باید همان داده قبلی را دریافت کند.

**مصرف‌کنندگان:** DocumentBuilder، ExportController و EditorBackupAPI.

**آزمون پذیرش:**
- بارگذاری کتابخانه‌های قبلی
- افزودن دستی
- دریافت از CDN
- لغو دریافت قبلی
- فعال/غیرفعال‌کردن
- حذف و ذخیره
- رندر دوباره پس از تغییر
- ساخت Backup و Restore کتابخانه‌ها

## مرحله چهار — انتقال موتور IntelliSense

**مبدأ:** IIFE مربوط به IntelliSense، خطوط مرجع 1857–2474  
**مقصد:** src/features/suggestions/intellisense-engine.js  
**ریسک:** متوسط

این بخش در نسخه فعلی یک IIFE مستقل است و در انتها API کوچک onInput، onKeyDown، hide و isOpen دارد. این مرز حفظ شود.

وابستگی‌های بیرونی:

- LANGS یا فهرست زبان‌های پشتیبانی‌شده
- تابع escHtml
- داده window.EDITOR_INTELLISENSE_DATA

این وابستگی‌ها به create(options) داده شوند. داده پیشنهادها همچنان از منبع فعلی خوانده شوند؛ آرایه‌های پیشنهاد موجود کپی نشوند.

**آزمون پذیرش:**
- پیشنهاد تگ و ویژگی HTML
- پیشنهاد property و value در CSS
- پیشنهاد کلمات و اعضای JavaScript
- کلیدهای بالا/پایین
- Enter و Tab
- Escape
- پذیرش پیشنهاد و ادامه پیشنهاد بعدی

## مرحله پنج — انتقال ColorPicker

**مبدأ:** IIFE انتخاب‌گر رنگ، خطوط مرجع 2476–2962  
**مقصد:** src/features/editor/color-picker.js  
**ریسک:** متوسط  
**پیش‌نیاز:** مرحله چهار

API فعلی onInput، onSelection، close و closeIfOpen حفظ شود.

تنها وابستگی مهم بیرونی به IntelliSense.hide است؛ این قابلیت از طریق callback با نامی مانند hideAutocomplete تزریق شود.

اتصال رویدادهای textarea همچنان از مسیر createEditor انجام شود؛ خود createEditor در این مرحله منتقل نمی‌شود.

**آزمون پذیرش:**
- رنگ‌های HEX سه، چهار، شش و هشت‌رقمی
- RGB/RGBA و HSL/HSLA
- نام رنگ‌های CSS
- شفافیت
- انتخاب رنگ با حلقه و صفحه اشباع/روشنایی
- تغییر فرمت
- اعمال یا لغو رنگ
- بازشدن کنار مکان‌نما
- بستن با کلیک بیرون یا Escape
- عدم تداخل با IntelliSense

## مرحله شش — انتقال جست‌وجوی متن داخل ویرایشگر

**مبدأ:** منطق جست‌وجو در خطوط 2965–3072 و تابع applySearchHighlights در خطوط 3077–3104  
**مقصد:** src/features/workspace/search/editor-search.js  
**ریسک:** متوسط تا زیاد

این ماژول با search-header.js یکی نیست. پنل سربرگ قبلاً جدا شده و باید بدون تغییر باقی بماند.

وظایف منتقل‌شونده:
- performSearch
- scheduleSearch
- renderSearchResults
- jumpToMatch
- nextMatch
- prevMatch
- clearSearch
- applySearchHighlights

وابستگی‌ها:
- input و عناصر نتیجه جست‌وجو
- دریافت ویرایشگر و زبان فعال
- روش انتخاب و اسکرول به محدوده نتیجه
- روش اعمال هایلایت روی DOM خروجی ویرایشگر

در حال حاضر createEditor.refresh تابع applySearchHighlights را فراخوانی می‌کند. بنابراین API ماژول باید عملیات هایلایت را در اختیار createEditor بگذارد. صرف انتقال توابع جست‌وجو کافی نیست.

**آزمون پذیرش:**
- جست‌وجوی بدون حساسیت به بزرگی حروف
- چند نتیجه در یک خط و چند خط
- شمارنده نتیجه‌ها
- نتیجه فعال
- قبلی/بعدی
- پاک‌کردن جست‌وجو
- تغییر متن پس از جست‌وجو
- تغییر تب و فایل فعال
- میانبر Ctrl+F
- تعامل مستقل با باز و بسته شدن search-header

## مرحله هفت — تفکیک ابزارهای متن و تورفتگی

**مبدأ:** خطوط مرجع 1755–1856  
**مقصد پیشنهادی:** src/features/editor/indentation.js  
**ریسک:** کم تا متوسط

توابع اصلی:
- lineStartAt
- currentIndent
- indentSelection
- handleEnter

این منطق به‌صورت API قابل استفاده با textarea و زبان مشخص درآید.

insertText، doUndo و doRedo در این مرحله منتقل نشوند؛ چون به وضعیت ویرایشگر و رفتار ذخیره/تاریخچه وابسته‌اند و انتقالشان سود کمی نسبت به ریسک دارد. آن‌ها در هسته می‌مانند تا در صورت نیاز جداگانه بررسی شوند.

**آزمون پذیرش:** Tab، Shift+Tab، Enter، تورفتگی تو‌در‌تو، انتخاب چندخطی، پرانتز/آکولاد و رفتار در هر سه زبان.

## مرحله هشت — ساخت ماژول مشترک MarkupTools

**مبدأ:** توابع تجزیه HTML در خطوط مرجع 1116–1244، normalizeCodeForComparison در 1245، و containsDocumentStructure در 1486  
**مقصد:** src/shared/html/markup-tools.js  
**ریسک:** متوسط تا زیاد

توابع و داده‌های مشترک:
- HTML_PASTE_VOID_TAGS
- HTML_PASTE_RAW_TEXT_TAGS
- findPasteTagEnd
- readPasteTagAttributes
- scanMarkupForPaste
- normalizeCodeForComparison
- containsDocumentStructure

علت این مرحله: scanMarkupForPaste در پردازش Paste استفاده می‌شود و containsDocumentStructure نیز از همان اسکن استفاده می‌کند. normalizeCodeForComparison هم در جلوگیری از کد تکراری و هم در آماده‌سازی دارایی خروجی کاربرد دارد.

این منطق نباید در PasteHandler و DocumentBuilder دو بار کپی شود.

API مشترک باید فقط توابع عمومی موردنیاز را ارائه دهد؛ جزئیات داخلی scanner در معرض تغییر مصرف‌کننده‌ها قرار نگیرد.

**آزمون پذیرش:**
- HTML ناقص و تگ بسته‌نشده
- کامنت و DOCTYPE
- تگ‌های دارای کوتیشن و attribute
- script/style با محتوای داخلی
- تگ‌های void
- تشخیص سند کامل و قطعه HTML
- نرمال‌سازی فاصله و تشخیص کد معادل

## مرحله نه — انتقال PasteHandler

**مبدأ:** توابع اختصاصی Paste در خطوط مرجع 1249–1485  
**مقصد:** src/features/editor/paste-handler.js  
**ریسک:** متوسط تا زیاد  
**پیش‌نیاز:** مرحله هشت

وظایف اختصاصی Paste:
- codeBlockAlreadyExists
- appendUniqueCode
- looksLikeStandaloneCss
- looksLikeStandaloneJavaScript
- getPasteStyleCode
- getPasteScriptCode
- canMovePasteScriptToEnd
- getPasteClipboardCandidates
- extractPasteAssets
- handleHtmlEditorPaste

وابستگی‌های لازم:
- EditorMarkupTools
- ویرایشگرهای HTML/CSS/JS
- getFileForLang یا callback معادل
- showToast
- روشی برای ثبت تغییر و dispatch رویداد input

API پیشنهادی: EditorPasteHandler.create(options) با متد handle(event).

در createEditor فقط اتصال رویداد paste به API جدید باقی بماند. رفتار جلوگیری از درج تکراری، ترتیب اسکریپت‌ها، بازیابی محتوا در صورت خطا و به‌روزرسانی dirty نباید حذف شوند.

**آزمون پذیرش:**
- Paste قطعه HTML
- Paste سند کامل
- استخراج CSS از style
- استخراج JavaScript از script
- تشخیص فایل‌های standalone
- حفظ ترتیب کدها
- جلوگیری از درج تکراری
- بازیابی سه ویرایشگر در صورت خطا
- به‌روزرسانی Preview و وضعیت ذخیره

## مرحله ده — انتقال DocumentBuilder

**مبدأ:** توابع مدیریت دارایی و ساخت سند در خطوط مرجع 1486–1714  
**مقصد:** src/features/preview/document-builder.js  
**ریسک:** زیاد  
**پیش‌نیاز:** مرحله هشت و داشتن رابط پایدار برای دریافت پروژه و کتابخانه‌ها

وظایف منتقل‌شونده:
- getLocalAssetFilename
- isClassicJavaScriptType
- canInlineBundledScript
- canInlineBundledStylesheet
- comparableInlineAssetCode
- fileStillReferenced
- buildUniqueAssetCode
- getLocalAssetDependencyWarnings
- stripBundledAssetReferences
- safeCommentLabel
- normalizeExistingDocument
- buildDocument

وابستگی‌ها:
- getProject()
- getLibraries()
- EditorMarkupTools
- escHtml
- ElementInspectorPreviewBridge در زمان ساخت Preview
- تنظیمات عنوان پروژه و headExtras

قرارداد خروجی پیشنهادی: به‌جای وابستگی به متغیر سراسری lastExportDependencyWarnings، تابع build نتیجه‌ای شامل HTML نهایی و فهرست هشدارهای وابستگی را برگرداند. ExportController همان هشدارها را از نتیجه دریافت کند.

DocumentBuilder نباید خودش iframe را به‌روز کند یا رویدادهای دکمه‌ها را مدیریت کند.

**آزمون پذیرش:**
- HTML قطعه‌ای و HTML کامل
- title موجود، خالی و تکراری
- افزودن charset و viewport در صورت نیاز
- headExtras
- CSS و JS چندفایلی
- کتابخانه فعال و غیرفعال
- دارایی محلی قابل جاسازی و غیرقابل جاسازی
- جلوگیری از حذف مرجع فایل استفاده‌شده
- هشدار مرجع محلی باقی‌مانده
- خروجی Preview با خروجی Export از نظر محتوای مورد انتظار متفاوت نباشد

## مرحله یازده — انتقال PreviewController و پیام‌های iframe

**مبدأ:** updatePreviewNow، schedulePreview، hasExactMessageKeys و listener پیام‌ها در خطوط مرجع 1715–1754  
**مقصد:** src/features/preview/preview-controller.js  
**ریسک:** زیاد  
**پیش‌نیاز:** مرحله ده

وظایف:
- لغو زمان‌بندی قبلی
- زمان‌بندی Preview با تأخیر تنظیم‌شده
- غیرفعال‌بودن به‌روزرسانی خودکار در صورت تنظیم کاربر
- قرار دادن خروجی DocumentBuilder در outputFrame.srcdoc
- دریافت خطاهای JavaScript از iframe
- دریافت درخواست ذخیره از iframe

**الزام امنیتی:** اعتبارسنجی فعلی پیام‌ها باید عیناً حفظ شود:
- فقط پیام از outputFrame.contentWindow پذیرفته شود.
- version باید 1 باشد.
- نوع پیام فقط editor:error یا editor:save باشد.
- کلیدهای پیام باید دقیقاً با schema مورد انتظار برابر باشند.
- متن خطا به حداکثر طول فعلی محدود شود.

این بررسی‌ها بخشی از رفتار امنیتی ارتباط با iframe هستند و نباید برای ساده‌سازی حذف شوند.

**آزمون پذیرش:**
- Preview خودکار روشن و خاموش
- تغییر تأخیر Preview
- refresh دستی
- تغییر فایل و تب
- خطای JavaScript در Preview
- Ctrl+S داخل iframe
- رد پیام از پنجره دیگر یا با شکل نادرست
- عدم ایجاد refreshهای انباشته

## مرحله دوازده — انتقال ExportController

**مبدأ:** خطوط مرجع 3289–3453  
**مقصد:** src/features/export/export-controller.js  
**ریسک:** زیاد  
**پیش‌نیاز:** DocumentBuilder و LibraryManager دارای API پایدار باشند.

وظایف:
- ساخت فایل کتابخانه‌های فعال
- ترکیب CSS و JavaScript چندفایلی
- sanitizeFilename
- دانلود فایل
- ساخت خروجی تک‌فایلی
- ساخت بسته فایل‌ها
- مدیریت پنجره نام خروجی
- نمایش نتیجه و هشدارهای وابستگی

وابستگی‌ها:
- getProject()
- getLibraries()
- DocumentBuilder.build()
- saveProject()
- showToast()
- setDirty()
- روش دانلود Blob
- نتیجه هشدارهای DocumentBuilder

saveCode در صورت وابستگی به منطق مرکزی ذخیره، فعلاً در هسته بماند. انتقال Export نباید ذخیره پروژه را با تولید فایل خروجی یکی کند.

**آزمون پذیرش:**
- خروجی HTML تکی
- خروجی بسته شامل فایل‌های پروژه
- CSS و JavaScript ترکیبی
- کتابخانه‌های فعال
- نام‌گذاری خروجی
- نام فارسی و کاراکترهای خاص
- خطای دانلود یا نبود API مرورگر
- هشدار فایل محلی
- محتوای خروجی با رفتار قبل برابر باشد

## مرحله سیزده — انتقال FileManagerController

**مبدأ:** عملیات فایل در محدوده مرجع 356–795  
**مقصد:** src/features/workspace/file-manager/file-manager-controller.js  
**ریسک:** زیاد  
**پیش‌نیاز:** قرارداد ProjectStore یا API خواندن/تغییر وضعیت پروژه مشخص شده باشد.

وظایف قابل انتقال:
- ایجاد فایل
- تغییرنام
- اعتبارسنجی نام و پسوند
- حذف و بازیابی حذف
- بازکردن فایل
- تغییر تب
- فیلتر و مرتب‌سازی فهرست
- مدیریت وضعیت باز و بسته بودن File Explorer

مواردی که نباید دوباره ساخته شوند:
- رندر فهرست؛ از window.FileManagerView.render استفاده شود.
- محدودیت ۴۰ کاراکتری؛ از window.EDITOR_FILE_NAME_MAX_LENGTH استفاده شود.
- نمایش drawer؛ فایل فعلی file-manager-drawer.js حفظ شود.

رویدادهای منوی عمومی برنامه که چند قابلیت را کنترل می‌کنند ممکن است در هسته باقی بمانند.

**آزمون پذیرش:**
- ایجاد HTML/CSS/JS
- نام تکراری
- پسوند نامعتبر
- نام طولانی‌تر از سقف مجاز
- تغییرنام و تغییر نوع در صورت پشتیبانی فعلی
- حذف فایل فعال و غیرفعال
- بازیابی حذف
- فیلتر و ترتیب
- حفظ فایل فعال
- ذخیره و بارگذاری مجدد پروژه

## مرحله چهارده — انتقال ProjectStore (مرحله اختیاری اما پیشرفته)

**مبدأ:** خطوط مرجع 180–355  
**مقصد:** src/features/workspace/project-storage/project-store.js  
**ریسک:** بسیار زیاد

این مرحله فقط بعد از تثبیت مراحل قبلی اجرا شود. مالکیت وضعیت project و عملیات ساخت، load، save و recovery باید در یک نقطه متمرکز شود.

API پیشنهادی:
- createDefaultProject()
- loadProject()
- saveProject()
- scheduleSaveProject()
- getProject()
- updateProject() یا عملیات کنترل‌شده معادل آن

نباید چند نسخه از project در ماژول‌های مختلف ساخته شود. اگر getProject نسخه قابل‌تغییر برگرداند، مرز مالکیت وضعیت از بین می‌رود؛ پس API باید مشخص کند کدام عملیات مجاز به تغییر داده است.

**الزامات سازگاری:**
- کلید html-editor-project-v3
- کلید html-editor-code-v2 برای مهاجرت قدیمی
- کلید recovery
- شناسایی پروژه پیش‌فرض قدیمی
- رفتار ذخیره خودکار
- dirty و dirtyFileIds
- lastActiveByLang و activeFileId
- documentTitle و headExtras

**آزمون پذیرش:**
- پروژه تازه
- پروژه قدیمی
- داده خراب یا ناقص
- بازیابی نسخه recovery
- ذخیره و بارگذاری مجدد
- چند فایل برای هر زبان
- فایل فعال و تب فعال
- تغییرات ذخیره‌نشده
- Backup و Restore
- عدم تغییر داده‌های موجود کاربر

## مرحله پانزده — پاک‌سازی و تثبیت هسته

پس از پایان انتقال‌های لازم:

- script.js دوباره از نظر تابع‌های باقی‌مانده بررسی شود.
- توابع مشترک تکراری و APIهای بلااستفاده بررسی شوند.
- فقط کدی حذف شود که انتقال آن تأیید شده و تمام مصرف‌کننده‌هایش به API جدید متصل شده‌اند.
- اتصال دکمه‌ها، میانبرها، اعلان‌ها، اندازه قلم، تقسیم پنل و راه‌اندازی اولیه ممکن است همچنان در هسته بمانند.
- هدف، هسته کوچک و قابل فهم است؛ جداکردن هر تابع کوتاه ضرورت ندارد.

# ۸. ترتیب بارگذاری فایل‌ها؛ قانون قطعی

فایل‌های جدید باید در index.html و scripts/build-test-editor.mjs با ترتیب یکسان ثبت شوند.

قانون اجرا:

1. فایل ماژول جدید در index.html قبل از script.js بارگذاری شود؛ چون script.js هنگام راه‌اندازی باید بتواند API آن را بخواند.
2. فایل ماژول فقط API را تعریف کند؛ اگر به وضعیت خصوصی برنامه نیاز دارد، تا زمان فراخوانی create(options) به آن دسترسی نخواهد داشت.
3. script.js پس از ایجاد state و آماده‌سازی وابستگی‌ها، ماژول را مقداردهی کند.
4. اسکریپت‌هایی که به APIهای عمومی script.js نیاز دارند، مانند بازرس عناصر، بعد از script.js باقی بمانند.
5. همان مسیر و همان ترتیب در scriptFiles داخل scripts/build-test-editor.mjs درج شود.
6. query string نسخه در index.html طبق الگوی نسخه فعلی به‌روزرسانی شود.
7. هیچ فایل محلی که در index.html درج شده، نباید از فهرست scriptFiles جا بماند.

سازنده تک‌فایلی ترتیب و وجود فایل‌ها را کنترل می‌کند. اگر ترتیب index.html و scriptFiles متفاوت باشد، ساخت باید شکست بخورد و این خطا نباید نادیده گرفته شود.

# ۹. دو مسیر ساخت و انتشار را با هم اشتباه نگیریم

در مخزن فعلی دو دستور ساخت وجود دارد:

| دستور | رفتار واقعی |
|---|---|
| npm run build:main | اجرای scripts/build-test-editor.mjs و ساخت index-test-etitor.html با همه CSS و JS داخل یک فایل |
| npm run build:pages | اجرای scripts/build-cloudflare-pages.mjs و کپی منابع runtime به dist/ |

نکات مهم:

- scripts/build-test-editor.mjs فهرست صریح CSS و JS دارد و ترتیب آن باید با index.html برابر بماند.
- scripts/build-cloudflare-pages.mjs پوشه‌های src و locales را بازگشتی کپی می‌کند؛ فایل جدید در src به‌صورت معمول همراه آن کپی می‌شود.
- workflow فعلی deploy-pages.yml از Jekyll برای GitHub Pages استفاده می‌کند؛ این workflow دستور npm run build:pages را اجرا نمی‌کند.
- workflow فعلی company-delivery.yml دستی اجرا می‌شود و برای ساخت نسخه ایمیلی از scripts/build-test-editor.mjs استفاده می‌کند.
- بنابراین اضافه‌کردن فایل JS جدید به‌تنهایی به معنی تغییر workflow انتشار نیست.
- index-test-etitor.html فایل خروجی است؛ منبع توسعه نیست و نباید مستقیم ویرایش شود.

# ۱۰. APIهای عمومی و رویدادهایی که باید حفظ شوند

این رابط‌ها مصرف‌کننده بیرونی دارند:

| رابط | مصرف‌کننده یا کاربرد | الزام |
|---|---|---|
| EditorBackupAPI.getProject | Backup/Restore | شکل داده و معنای خروجی حفظ شود |
| EditorBackupAPI.getLibraries | Backup/Restore | کتابخانه‌های کاربر حفظ شوند |
| EditorBackupAPI.getActiveTab | Backup/Restore | مقدار تب فعلی حفظ شود |
| EditorBackupAPI.getSettings | Settings و Backup | شیء موجود نباید با یک شیء تازه جایگزین شود |
| EditorVEditorAPI.getFiles | Element Inspector | شکل فایل‌ها حفظ شود |
| EditorVEditorAPI.openSource | Element Inspector | امضا و رفتار انتخاب محل کد حفظ شود |
| FileManagerView.render | File Manager | رندرر موجود دوباره‌نویسی نشود |
| EDITOR_INTELLISENSE_DATA | IntelliSense | منبع فعلی داده پیشنهادها حفظ شود |
| EditorSearchHeader | پنل جست‌وجوی سربرگ | از CodeSearch مستقل بماند |
| ElementInspectorPreviewBridge | DocumentBuilder | کد Bridge فقط برای Preview درج شود |

رویدادهای عمومی موجود:

- editor:sourcechange
- editor-refresh-preview
- editor-settings-change
- editor-font-size-change
- editor-split-ratio-change

کلیدهای localStorage بخشی از قرارداد سازگاری داده کاربرند. در فرآیند جداسازی نام و قالب آن‌ها تغییر نکند.

به‌ویژه script.js و settings.js هر دو به EditorBackupAPI متصل‌اند. ماژول جدید نباید با انتساب یک شیء تازه به window.EditorBackupAPI، متدهای موجود را پاک کند.

# ۱۱. آزمون‌های اجباری بعد از هر مرحله

## بررسی فنی

پس از هر انتقال:

    node --check script.js
    node --check مسیر-فایل-جدید.js
    npm run build:main
    npm run build:pages
    git diff --check

node --check برای هر فایل جدید JavaScript نیز اجرا شود. دستور بالا نمونه است؛ مسیر فایل همان مرحله جایگزین شود.

## بررسی در مرورگر

حداقل:
- اجرای index.html
- نبود خطای جدید در Console
- کارکرد سه تب HTML/CSS/JS
- ذخیره خودکار و بارگذاری مجدد
- Preview و refresh دستی
- بازشدن پنل‌ها و میانبرهای صفحه‌کلید

## آزمون نسخه تک‌فایلی

بعد از build:main فایل index-test-etitor.html باز و همان قابلیت منتقل‌شده آزمایش شود. اجرای index.html به‌تنهایی کافی نیست.

## آزمون رگرسیون کامل در نقاط حساس

- مدیریت فایل‌ها و تغییرنام
- IntelliSense و ColorPicker
- جست‌وجو، Paste و Undo/Redo
- ساخت Preview و ارتباط iframe
- کتابخانه‌ها و Presetها
- دانلود تک‌فایلی و بسته
- بازرس عناصر
- Backup و Restore
- تنظیمات و ترجمه

**شرط عبور:** هیچ خطای جدیدی، از دست‌رفتن داده یا تغییر رفتار تأییدنشده باقی نماند. در صورت شکست، فقط مرحله جاری اصلاح یا بازگردانی شود؛ مرحله بعد شروع نشود.

# ۱۲. روش اجرای Git برای هر مرحله

هر مرحله در یک commit جدا ثبت شود.

1. قبل از شروع، git status بررسی شود.
2. فقط فایل‌های همان مرحله و اتصال‌های ضروری آن تغییر کنند.
3. git diff و git diff --check بررسی شوند.
4. فایل‌های خروجی، موقت و نامرتبط وارد commit نشوند.
5. پس از موفقیت همه آزمون‌ها commit ثبت شود.
6. پیش از push، شاخه و فایل‌های stage شده دوباره بررسی شوند.

از git add . یا git add -A برای این کار استفاده نشود. فایل‌ها باید به‌صورت صریح stage شوند.

پس از تکمیل هر ماژول مهم، GitNexus دوباره analyze شود. اگر docs/gitnexus-graph.json قرار است نمای فعلی پروژه باشد، آن فایل نیز با خروجی جدید جایگزین و جداگانه بررسی شود. گراف قبلی برای کدهای پس از انتقال، مرجع به‌روز محسوب نمی‌شود.

# ۱۳. فایل‌های حفاظت‌شده؛ ممنوعیت حذف

این فایل‌ها در تمام مراحل باید حفظ شوند:

- tools/build-single-file.js
- scripts/build-test-editor.mjs
- tools/DO_NOT_DELETE.txt
- script.js

درباره آن‌ها:

- tools/build-single-file.js نباید حذف شود.
- scripts/build-test-editor.mjs نباید حذف یا با سازنده دیگری جایگزین شود؛ فقط برای اضافه‌کردن فایل‌های جدید و حفظ ترتیب لازم، قابل ویرایش است.
- tools/DO_NOT_DELETE.txt نباید حذف یا تغییر داده شود.
- script.js نباید حذف شود؛ حتی پس از انتقال بخش‌ها، هسته و نقطه ورود باقی می‌ماند.
- خروجی index-test-etitor.html نباید جای فایل‌های منبع را بگیرد.

هیچ مرحله‌ای از این برنامه مجوز حذف فایل‌های فوق یا حذف قابلیت ساخت نسخه تک‌فایلی را صادر نمی‌کند.

# ۱۴. دستور شروع؛ فقط یک مرحله

پس از تأیید خط مبنا، اولین تغییر اجرایی فقط این باشد:

**انتقال Highlight به src/features/editor/syntax-highlighter.js.**

در همان تغییر:
- API هایلایتر تعریف شود.
- تگ اسکریپت آن قبل از script.js در index.html اضافه شود.
- مسیر آن در scriptFiles سازنده نسخه تک‌فایلی و در همان جایگاه ثبت شود.
- createEditor به API جدید متصل شود.
- توابع منتقل‌شده از script.js حذف شوند، اما فقط پس از اتصال کامل و موفقیت آزمون‌ها.
- هیچ بخش دیگری از script.js در همان commit منتقل نشود.

بعد از موفقیت کامل این مرحله، به مرحله دو برویم. این قاعده برای تمام مراحل برقرار است: **یک مرحله، یک مجموعه تغییر مرتبط، آزمون، سپس commit.**

---

**تعریف پایان پروژه:** قابلیت‌های مستقل به ماژول‌های جدا منتقل شده‌اند؛ script.js هسته و هماهنگ‌کننده باقی مانده؛ قراردادهای عمومی و داده‌های کاربر حفظ شده‌اند؛ ساخت نسخه عادی و تک‌فایلی موفق است؛ و هیچ‌یک از فایل‌های حفاظت‌شده حذف نشده‌اند.
