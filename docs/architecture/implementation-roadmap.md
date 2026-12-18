# نقشه راه اجرایی ماژولارکردن و سامان‌دهی پروژه

**وضعیت:** برنامه مرجع و مرحله‌بندی‌شده؛ هیچ انتقال کدی با ایجاد این سند انجام نشده است.  
**مخزن:** `alfamaniya/Editor-html-css-js`، شاخه `main`  
**نسخه مستندات هنگام تنظیم:** `21c561c226f4ca1643c1fafdfbaba78da74194d6`  
**خط مبنای کد:** snapshot ثبت‌شده در مستندات معماری؛ تغییرات این commit صرفاً مستنداتی بوده‌اند.

این سند مسیر اصلی حرکت پروژه است. اولویت، ترتیب، وابستگی و خروجی مورد انتظار هر مرحله در اینجا تعیین می‌شود. جزئیات فنی اجرای هر ریزمرحله در [راهنمای اجرایی مرحله‌به‌مرحله](step-by-step-implementation-runbook.md)، شناسایی مرز قابلیت‌ها در [ممیزی جامع تفکیک قابلیت‌ها](feature-separation-inventory.md) و شناخت وضعیت فایل‌ها و قراردادها در [نقشه جامع معماری](repository-architecture-and-modularization-plan.md) نگهداری می‌شود.

---

## ۱. مقصد پروژه

هدف، تبدیل پروژه به مجموعه‌ای از قابلیت‌های مستقل و قابل نگهداری است؛ بدون اینکه رفتار فعلی، داده کاربران، سازگاری مرورگر، خروجی تک‌فایلی یا روش‌های انتشار مختل شوند.

معیار موفقیت فقط کم‌شدن حجم `script.js` یا زیادشدن تعداد فایل‌ها نیست. هر ماژول باید:
- یک مسئولیت مشخص و قابل توضیح داشته باشد؛
- ورودی، خروجی و API محدود و روشن داشته باشد؛
- مالک مشخص state، DOM، event و storage خود باشد؛
- بدون وابستگی پنهان به متغیرهای خصوصی `script.js` کار کند؛
- به ترتیب بارگذاری کلاسیک پروژه و هر دو سازنده خروجی احترام بگذارد؛
- آزمون و معیار پذیرش قابل تکرار داشته باشد.

## ۲. سلسله‌مراتب اسناد

| سند | نقش قطعی | برای چه زمانی استفاده شود؟ |
|---|---|---|
| **همین نقشه راه** | مرجع اولویت، توالی، وابستگی و درخت مقصد | برای تصمیم‌گیری اینکه بعد از کدام مرحله چه کاری انجام شود |
| [راهنمای اجرایی مرحله‌به‌مرحله](step-by-step-implementation-runbook.md) | دستور کار ریز، فایل‌های مجاز، آزمون‌ها و معیار پذیرش | هنگام اجرای یک مرحله مشخص |
| [ممیزی جامع تفکیک قابلیت‌ها](feature-separation-inventory.md) | فهرست قابلیت‌های مخلوط، مقصدها و مواردی که باید حفظ شوند | پیش از انتخاب توابع/فایل‌های قابل انتقال |
| [نقشه جامع معماری](repository-architecture-and-modularization-plan.md) | وضعیت فعلی فایل‌ها، APIها، eventها، storage، build و انتشار | هنگام بررسی وابستگی و طراحی قرارداد ماژول |
| [README](../../README.md) | معرفی کوتاه پروژه و لینک به مستندات | برای ورود سریع به مخزن |

**قانون حل تعارض:** اولویت و ترتیب با این نقشه راه است؛ ریزمراحل و معیار پذیرش با Runbook است؛ مرز و مقصد هر قابلیت با Inventory است. اگر تناقضی پیدا شد، پیش از تغییر کد باید هر سه سند مرتبط اصلاح و هم‌راستا شوند. هیچ سند قدیمی‌تر نباید برنامه اجرایی موازی ایجاد کند.

## ۳. اولویت‌بندی کلان

| اولویت | محدوده | چرا این اولویت؟ | خروجی قابل تحویل |
|---|---|---|---|
| **P0 — ضروری و فوری** | خط مبنا، کنترل فایل‌های حفاظت‌شده، build و آزمون دستی اولیه | بدون خط مبنا نمی‌توان تشخیص داد خطا از قبل وجود داشته یا در انتقال ایجاد شده است. | وضعیت سالم/خطاهای شناخته‌شده و محیط قابل تکرار |
| **P1 — هسته قابلیت‌ها** | فازهای ۱ تا ۱۴: استخراج قابلیت‌های اصلی از `script.js` | این مرحله مرزهای اصلی برنامه، داده پروژه، Preview و خروجی را روشن می‌کند. | ماژول‌های اصلی با اتصال کنترل‌شده به هسته |
| **P2 — تکمیل ماژول‌های موجود** | عملیات M1 تا M8 | قابلیت‌های بزرگ داخل `src` و باقی‌مانده هسته را از هم جدا می‌کند؛ بدون آن، معماری ناقص می‌ماند. | Backup، Settings، Suggestions، Word Tree، i18n و اجزای مشترک مستقل |
| **P3 — مالکیت رابط و استایل** | فازهای ۱۵ و ۱۶: CSS و ممیزی DOM در `index.html` | پس از تثبیت منطق و DOM، انتقال استایل و مالکیت markup کم‌ریسک‌تر می‌شود. | CSS با مالکیت Feature و نقشه DOM روشن |
| **P4 — تثبیت و انتشار** | فازهای ۱۷ تا ۲۰: قراردادها، تست، اسناد، GitNexus و کنترل انتشار | پس از تغییرات ساختاری باید سازگاری و قابل‌ردیابی‌بودن وضعیت نهایی اثبات شود. | مجموعه آزمون، اسناد به‌روز و خروجی‌های سالم |
| **خارج از مسیر اجباری** | M9: HTML partial assembler | به تغییر روش ساخت و ریسک سازگاری نسخه تک‌فایلی مربوط است؛ تا اثبات فنی ارزش و ایمنی آن، نباید اجرا شود. | تصمیم مستند Go/No-Go؛ نه الزام به پیاده‌سازی |

P1 و P2 هر دو برای تکمیل ماژولارسازی لازم‌اند. P3 و P4 پس از تثبیت منطق قابلیت‌ها انجام می‌شوند؛ تست‌های خالص و بررسی‌های مرتبط نباید تا P4 به تعویق بیفتند و باید در همان مرحله ایجاد قابلیت اضافه شوند.

## ۴. نقشه مسیر و دروازه‌های عبور

```text
شروع
  │
  ▼
P0 ـ فاز ۰: ثبت خط مبنا و حفاظت
  │  پذیرش: buildهای فعلی و رفتار پایه ثبت شده‌اند
  ▼
P1 ـ استخراج هسته و قابلیت‌های script.js
  ├─ ۱ Syntax Highlighter
  ├─ ۲ Presets
  ├─ ۳ Library Manager
  ├─ ۴ IntelliSense
  ├─ ۵ Color Picker
  ├─ ۶ Code Search
  ├─ ۷ Indentation
  ├─ ۸ MarkupTools
  ├─ ۹ Paste Handler
  ├─ ۱۰ DocumentBuilder
  ├─ ۱۱ PreviewController
  ├─ ۱۲ ExportController
  ├─ ۱۳ FileManagerController
  └─ ۱۴ ProjectStore
  │  پذیرش: قراردادهای هسته و مالکیت داده پروژه روشن است
  ▼
P2 ـ تکمیل تفکیک ماژول‌های موجود
  ├─ M1 باقی‌مانده script.js
  ├─ M2 Backup / Restore
  ├─ M3 Settings / Quick Insert Manager
  ├─ M4 Suggestion Manager
  ├─ M5 Next Word Rules
  ├─ M6 Word Tree
  ├─ M7 i18n / locale
  └─ M8 Drawer / File Name Validator
  │  پذیرش: تمام قابلیت‌های ممیزی‌شده مالک و مرز روشن دارند
  ▼
P3 ـ فاز ۱۵ CSS  →  فاز ۱۶ DOM و index.html
  │  پذیرش: cascade، RTL، responsive و ترتیب منابع سالم‌اند
  ▼
P4 ـ فاز ۱۷ قراردادها → فاز ۱۸ تکمیل تست‌ها
  → فاز ۱۹ اسناد و GitNexus → فاز ۲۰ کنترل انتشار
  │
  ▼
پایان: معماری مستند، آزموده و قابل توسعه

M9 ـ HTML partial assembler: خارج از این مسیر؛ فقط پس از POC مستقل
```

**دروازه عبور:** اگر معیار پذیرش یک مرحله برقرار نشد، مرحله بعد شروع نمی‌شود. ابتدا همان مرحله اصلاح یا rollback می‌شود. ترتیب بالا عمداً خطی است؛ فقط ریزمرحله‌هایی را می‌توان موازی کرد که هیچ فایل، API، state یا قرارداد مشترکی را تغییر نمی‌دهند.

## ۵. برنامه اجرایی اولویت P0 و P1

| شناسه | کار و خروجی | دلیل/وابستگی | ریسک | معیار عبور |
|---|---|---|---|---|
| ۰ | ثبت Git، محیط Node/npm، فایل‌های حفاظت‌شده، syntax، build:main، build:pages و آزمون دستی | خط مبنای تمام مراحل بعدی | متوسط | خروجی‌ها و خطاهای موجود ثبت شده‌اند |
| ۱ | انتقال Syntax Highlighter به `src/features/editor/syntax-highlighter.js` | اولین جداسازی کم‌دامنه؛ بدون بازنویسی الگوریتم | کم تا متوسط | خروجی highlight و رفتار تایپ/scroll با خط مبنا برابر است |
| ۲ | انتقال داده Presets به `src/features/libraries/presets.js` | جداکردن داده ثابت از رفتار Library | کم | فقط یک مرجع داده وجود دارد و همه presetها حفظ شده‌اند |
| ۳ | انتقال Library Manager به `src/features/libraries/library-manager.js` | به Presets وابسته است؛ ذخیره‌سازی، CDN و Backup را درگیر می‌کند | زیاد | CRUD، فعال‌سازی، لغو درخواست CDN، Backup و Preview سالم‌اند |
| ۴ | انتقال موتور IntelliSense به `src/features/suggestions/intellisense-engine.js` | داده‌های پیشنهاد و APIهای Editor باید حفظ شوند | زیاد | پیشنهاد، انتخاب، caret، keyboard و popup بدون تغییر رفتار می‌کنند |
| ۵ | انتقال Color Picker به `src/features/editor/color-picker.js` | callback ارتباط با IntelliSense باید تزریق شود | متوسط | تبدیل رنگ، انتخاب، درج و بستن پنجره درست است |
| ۶ | انتقال جست‌وجوی متن کد به `src/features/workspace/search/editor-search.js` | از Search Header متمایز است | متوسط | جست‌وجو، highlight، navigation و پاک‌سازی درست‌اند |
| ۷ | انتقال Indentation به `src/features/editor/indentation.js` | منطق Tab/Enter باید با textarea و selection سازگار بماند | متوسط | تورفتگی، انتخاب متن و چندخطی بدون regression است |
| ۸ | ایجاد `src/shared/html/markup-tools.js` برای helperهای واقعاً مشترک | پیش‌نیاز Paste و DocumentBuilder | متوسط | ورودی‌های مرزی و خروجی ابزارها تست شده‌اند |
| ۹ | انتقال Paste به `src/features/editor/paste-handler.js` | به MarkupTools و adapter موقت `projectPort` وابسته است | زیاد | تشخیص/درج HTML، CSS و JS و تغییر پروژه سالم‌اند |
| ۱۰ | انتقال ساخت سند به `src/features/preview/document-builder.js` | باید داده بگیرد و نتیجه بسازد؛ نباید UI/iframe را کنترل کند | زیاد | سند نهایی، منابع محلی، خطاها و ترتیب منابع با خط مبنا برابر است |
| ۱۱ | انتقال کنترل Preview به `src/features/preview/preview-controller.js` | پس از DocumentBuilder؛ مرز پیام iframe حساس است | زیاد | schedule، refresh، event.source و اعتبارسنجی پیام‌ها درست‌اند |
| ۱۲ | انتقال خروجی به `src/features/export/export-controller.js` | Save پروژه از Export فایل جدا بماند | متوسط تا زیاد | HTML تک‌فایلی و فایل‌های مستقل دانلود می‌شوند |
| ۱۳ | انتقال عملیات فایل به `src/features/workspace/file-manager/file-manager-controller.js` | View و Drawer فعلی حفظ شوند؛ Controller از projectPort استفاده کند | زیاد | create/rename/delete/restore/open/tabs و autosave سالم‌اند |
| ۱۴ | انتقال مالکیت داده پروژه به `src/features/workspace/project-storage/project-store.js` | آخرین مرحله هسته؛ پس از نقشه تمام مصرف‌کننده‌های پروژه | بسیار زیاد | load/save/recovery/migration و Backup با داده قدیمی سازگارند |

### توضیح ترتیب P1

- فازهای ۱ و ۲ ابتدا انتخاب شده‌اند چون مرز محدود و قابل آزمون دارند و الگوی اتصال ماژول به صفحه را تثبیت می‌کنند.
- Library Manager پس از Presets انجام می‌شود؛ چون بدون جداسازی داده ثابت، منبع داده و منطق مدیریت درهم می‌مانند.
- IntelliSense و Color Picker به تعامل مستقیم با Editor وابسته‌اند؛ قرارداد آن‌ها باید قبل از تغییر تثبیت شود.
- MarkupTools پیش از Paste و DocumentBuilder جدا می‌شود تا منطق واقعاً مشترک دو بار تکثیر نشود.
- ProjectStore آخرین انتقال هسته است؛ چون بیشترین مصرف‌کننده و بیشترین ریسک داده را دارد. تا آن زمان، ماژول‌ها از `projectPort` استفاده می‌کنند و adapter موقت در `script.js` باقی می‌ماند.
- وضعیت جاری: فاز ۱۴ آغاز شده است؛ ماژول ProjectStore و اتصال اولیه به `projectPort` پیاده‌سازی شده‌اند. پذیرش نهایی منوط به CI سبز، آزمون Backup/Restore و آزمون دستی داده‌هاست.

## ۶. برنامه اجرایی اولویت P2: عملیات تکمیلی M1 تا M8

| شناسه | قابلیت‌های جداشونده | فایل‌های مقصد اصلی | وابستگی/نکته | اولویت داخلی |
|---|---|---|---|---|
| M1 | Toast، Editor History، App Menu، Command Dispatcher، Keyboard Shortcuts، Layout Controller | `src/shared/ui/toast.js`، `src/features/editor/editor-history.js`، `src/features/workspace/app-menu/app-menu-controller.js`، `command-dispatcher.js`، `keyboard-shortcuts.js`، `layout-controller.js` | History مشروط به حفظ Undo بومی textarea؛ بخش‌های کوچک را بی‌دلیل خرد نکنید | متوسط |
| M2 | Backup Schema، Backup Service، Restore و UI | `src/features/backup-restore/backup-schema.js`، `backup-service.js` و `backup-restore.js` | schema و rollback قبل از انتقال تست شوند؛ API عمومی Backup حفظ شود | بسیار زیاد |
| M3 | Settings Store و Quick Insert Manager | `src/features/settings/settings-store.js` و `src/features/quick-insert/quick-insert-manager.js` | کلیدهای Storage فعلی و eventها حفظ شوند؛ نوار Quick Insert با Manager یکی نیست | زیاد |
| M4 | Suggestion Store و UI مدیریت پیشنهاد | `src/features/suggestions/manager/suggestion-store.js` و `suggestion-manager.js` | اتصال به داده زنده IntelliSense؛ APIهای open/refresh حفظ شوند | زیاد |
| M5 | قواعد Next Word برای HTML/CSS/JS | `src/features/suggestions/next-word/rules/html-rules.js`، `css-rules.js`، `js-rules.js` | regex، ترتیب، متن و caret تغییر نکنند | متوسط |
| M6 | Word Tree Data، Model و UI | `src/features/word-tree/word-tree-data.js`، `word-tree-model.js` و `word-tree.js` | مدل بدون DOM باشد و داده را از ورودی صریح بگیرد | متوسط |
| M7 | Translation Engine و adapter ترجمه DOM؛ تقسیم locale فقط با اثبات مالکیت کلید | `src/shared/i18n/translation-engine.js` و `i18n.js` | fallback، MutationObserver، alert/confirm/prompt و کلیدهای دو زبان حفظ شوند | متوسط تا زیاد |
| M8 | Drawer مشترک و اعتبارسنجی نام فایل | `src/features/workspace/drawers/drawer-controller.js`، `drawer-shell.css` و `src/shared/validation/file-name.js` | رفتار focus، Escape و transition ابتدا ثبت شود؛ validator موجود حذف نشود | متوسط |

**شرط تکمیل P2:** M1 تا M8 باید تکمیل شوند یا برای هر مورد deferred، دلیل فنی، اثر و ریسک باقی‌مانده به‌صورت روشن ثبت شود. صرفاً حذف یک مورد از برنامه، پذیرش آن محسوب نمی‌شود.

## ۷. برنامه اجرایی P3 و P4

| فاز Runbook | محدوده | کارهای اصلی | خروجی/معیار پذیرش |
|---|---|---|---|
| ۱۵ — CSS | استایل | انتقال selectorها به CSS مالک Feature، جداسازی Toolbar/File Manager، Header/Search، Word Tree، Libraries، Color Picker، Highlight/IntelliSense و Help | عدم تغییر ناخواسته cascade، specificity، theme، RTL و responsive |
| ۱۶ — index.html | ساختار DOM | نقشه IDها، مالکیت containerها، ترتیب script و CSS، شناسایی selectorهای مصرف‌شده | index.html مرجع markup بماند؛ partial runtime اضافه نشود |
| ۱۷ — قراردادها | API، event، storage | ثبت publisher/subscriber، API عمومی، storage key و سیاست migration | هر قرارداد یک مالک و مصرف‌کننده مشخص دارد |
| ۱۸ — تست | unit، integration و browser | تکمیل node:test، تست Storage/Backup/Export، انتخاب ابزار مرورگر فقط در صورت نیاز | تست‌ها قابل تکرار باشند؛ هر فاز قبلی تست خودش را داشته باشد |
| ۱۹ — مستندات و GitNexus | README، معماری، Inventory، Runbook و graph | همگام‌سازی درخت واقعی، APIها، تعداد فایل‌ها و تولید مجدد GitNexus | اسناد با commit و ساختار واقعی یکسان‌اند |
| ۲۰ — انتشار | build و workflow | build:main، build:pages، بررسی dist، بررسی GitHub Pages و workflow تحویل ایمیلی | همه خروجی‌ها سالم؛ تغییر workflow فقط با commit مستقل و دلیل روشن |

### M9 — HTML partial assembler (اختیاری و متوقف)

تا زمانی که یک proof-of-concept مستقل نشان نداده است که assembler زمان build:
1. HTML کامل و self-contained تولید می‌کند؛
2. IDها را یکتا و ارتباط JS/CSS را سالم نگه می‌دارد؛
3. سازنده تک‌فایلی و Cloudflare را حفظ می‌کند؛
4. هیچ partial را با network fetch در زمان اجرا بارگذاری نمی‌کند؛

هیچ HTMLای از `index.html` خارج نشود. پیش‌فرض فعلی، حفظ `index.html` به‌عنوان منبع اصلی markup است.

## ۸. درخت فایل‌های مقصد

این درخت «مقصد معماری» است، نه فهرست فایل‌های موجود. فایل‌های فعلی با ★ مشخص شده‌اند؛ فایل‌های بدون علامت، نامزد ایجاد در مرحله مربوط‌اند. مسیرها باید هنگام شروع هر فاز با وضعیت واقعی شاخه `main` دوباره کنترل شوند.

```text
Editor-html-css-js/
├── index.html                         ★ مرجع اصلی DOM
├── style.css                          ★ استایل پایه و مشترک
├── script.js                          ★ هسته و نقطه ورود؛ حذف نمی‌شود
├── locales/
│   ├── en.js                           ★
│   └── fa.js                           ★
│
├── src/
│   ├── features/
│   │   ├── editor/
│   │   │   ├── syntax-highlighter.js
│   │   │   ├── indentation.js
│   │   │   ├── editor-history.js
│   │   │   ├── paste-handler.js
│   │   │   ├── color-picker.js
│   │   │   └── editor.css
│   │   │
│   │   ├── libraries/
│   │   │   ├── presets.js
│   │   │   └── library-manager.js
│   │   │
│   │   ├── preview/
│   │   │   ├── document-builder.js
│   │   │   └── preview-controller.js
│   │   │
│   │   ├── export/
│   │   │   └── export-controller.js
│   │   │
│   │   ├── suggestions/
│   │   │   ├── intellisense-engine.js
│   │   │   ├── data/
│   │   │   │   ├── html-suggestions.js       ★
│   │   │   │   ├── css-suggestions.js        ★
│   │   │   │   └── js-suggestions.js         ★
│   │   │   ├── manager/
│   │   │   │   ├── suggestion-manager.js    ★
│   │   │   │   └── suggestion-store.js
│   │   │   └── next-word/
│   │   │       ├── next-word-suggestions.js ★
│   │   │       └── rules/
│   │   │           ├── html-rules.js
│   │   │           ├── css-rules.js
│   │   │           └── js-rules.js
│   │   │
│   │   ├── quick-insert/
│   │   │   ├── quick-insert.js              ★ نوار درج سریع
│   │   │   ├── quick-insert-manager.js      مدیریت آیتم‌ها
│   │   │   └── quick-insert.css             ★
│   │   │
│   │   ├── element-inspector/
│   │   │   ├── element-inspector.js         ★
│   │   │   ├── preview-bridge.js            ★
│   │   │   ├── source-resolver.js            ★
│   │   │   └── element-inspector.css         ★
│   │   │
│   │   ├── settings/
│   │   │   ├── settings.js                  ★
│   │   │   ├── settings-store.js
│   │   │   └── settings.css                 ★
│   │   │
│   │   ├── backup-restore/
│   │   │   ├── backup-restore.js            ★ UI
│   │   │   ├── backup-schema.js
│   │   │   ├── backup-service.js
│   │   │   └── backup-restore.css           ★
│   │   │
│   │   ├── word-tree/
│   │   │   ├── word-tree.js                 ★ UI
│   │   │   ├── word-tree-data.js
│   │   │   ├── word-tree-model.js
│   │   │   └── word-tree.css
│   │   │
│   │   └── workspace/
│   │       ├── file-manager/
│   │       │   ├── file-manager.js          ★ View
│   │       │   ├── file-manager-drawer.js   ★
│   │       │   └── file-manager-controller.js
│   │       ├── project-storage/
│   │       │   └── project-store.js
│   │       ├── search/
│   │       │   ├── search-header.js         ★ Header
│   │       │   └── editor-search.js         جست‌وجوی کد
│   │       ├── toolbar/
│   │       │   └── toolbar-sidebar.js      ★
│   │       ├── app-menu/
│   │       │   └── app-menu-controller.js
│   │       ├── commands/
│   │       │   └── command-dispatcher.js
│   │       ├── keyboard/
│   │       │   └── keyboard-shortcuts.js
│   │       ├── layout/
│   │       │   └── layout-controller.js
│   │       └── drawers/
│   │           └── drawer-controller.js
│   │
│   └── shared/
│       ├── html/
│       │   └── markup-tools.js
│       ├── ui/
│       │   └── toast.js
│       ├── i18n/
│       │   ├── i18n.js                    ★
│       │   └── translation-engine.js
│       └── validation/
│           └── file-name.js                ★ حفظ و تکمیل
│
├── scripts/
│   ├── build-test-editor.mjs               🔒 حفاظت‌شده
│   └── build-cloudflare-pages.mjs
├── tools/
│   ├── build-single-file.js                🔒 حفاظت‌شده
│   └── DO_NOT_DELETE.txt                   🔒 حفاظت‌شده
├── tests/
│   ├── unit/
│   ├── integration/
│   └── browser/
└── docs/
    ├── architecture/
    └── gitnexus-graph.json                 ★ خروجی تولیدی؛ دستی ویرایش نشود
```

### ۸.۱. مواردی که عمداً در درخت مقصد خرد نمی‌شوند

| مورد | تصمیم |
|---|---|
| `script.js` | هسته و نقطه ورود باقی می‌ماند؛ فقط مسئولیت‌های مستقل از آن استخراج می‌شوند |
| `index.html` | منبع اصلی markup باقی می‌ماند تا زمانی که M9 با POC پذیرفته شود |
| `preview-bridge.js` | کنار Element Inspector می‌ماند؛ کد تزریق‌شونده به iframe حساس است |
| `file-manager.js` | View باقی می‌ماند؛ عملیات فایل به Controller تعلق دارد |
| `quick-insert.js` | نوار درج سریع است؛ با Manager تنظیمات آن ادغام نمی‌شود |
| فایل‌های داده پیشنهاد HTML/CSS/JS | داده‌های پایه مستقل باقی می‌مانند؛ با قواعد Next Word یکی نمی‌شوند |
| ابزارهای build | ابزار زیرساختی‌اند؛ جز همگام‌سازی manifest/requiredFiles تغییر غیرضروری نمی‌کنند |

## ۹. قواعد فنی ثابت در تمام مسیر

### ۹.۱. فایل‌های حفاظت‌شده

این چهار مسیر باید در تمام مراحل باقی بمانند و حذف، جابه‌جا یا تغییرنام داده نشوند:

- `script.js`
- `tools/build-single-file.js`
- `scripts/build-test-editor.mjs`
- `tools/DO_NOT_DELETE.txt`

فقط `scripts/build-test-editor.mjs` برای ثبت فایل‌های منبع جدید و حفظ ترتیب منابع قابل اصلاح است. `tools/build-single-file.js` و `tools/DO_NOT_DELETE.txt` در این برنامه نباید تغییر کنند. فایل خروجی `index-test-etitor.html` دستی ویرایش نمی‌شود.

### ۹.۲. ترتیب بارگذاری و دو سازنده

- معماری فعلی بر classic scripts و IIFE استوار است؛ ES Modules یا bundler بدون تصمیم مستقل اضافه نشود.
- هر فایل JS/CSS جدیدی که در `index.html` وارد می‌شود، همان مرحله در manifest `scripts/build-test-editor.mjs` و `requiredFiles` در `scripts/build-cloudflare-pages.mjs` ثبت شود.
- ترتیب فایل‌های manifest باید با ترتیب واقعی `index.html` یکسان باشد.
- `npm run build:main` نسخه تک‌فایلی می‌سازد.
- `npm run build:pages` خروجی `dist/` را برای Cloudflare Pages آماده می‌کند.
- workflow فعلی GitHub Pages و workflow تحویل ایمیلی را با این دو build یکی فرض نکنید.

### ۹.۳. state، API و Storage

- تا قبل از ProjectStore، مصرف‌کننده‌ها فقط از `projectPort` تزریق‌شده استفاده کنند.
- object پروژه را clone نکنید و مرجع mutable را روی `window` منتشر نکنید.
- کلیدهای Storage و schema داده‌ها قرارداد سازگاری‌اند؛ تغییر آن‌ها نیازمند migration و تست داده قدیمی است.
- `EditorBackupAPI` باید extend شود، نه اینکه با object جدید overwrite شود.
- eventها و APIهای عمومی موجود تا مهاجرت تمام مصرف‌کننده‌ها حفظ شوند.
- هر state یا storage key فقط یک مالک نوشتن داشته باشد.

### ۹.۴. آزمون و Git

در هر مرحله، متناسب با فایل‌های تغییرکرده:

```bash
node --check PATH/TO/CHANGED-FILE.js
npm run build:main
npm run build:pages
git diff --check
git status --short
```

سپس رفتار همان قابلیت، مصرف‌کننده‌های مستقیم، زبان فارسی/انگلیسی، تم روشن/تیره و Console بررسی شود. تست تابع خالص در همان مرحله اضافه شود؛ تست‌های integration و browser به فاز ۱۸ محدود نیستند و هرجا آماده‌اند زودتر اضافه می‌شوند.

برای stage کردن فقط مسیرهای همان مرحله استفاده شود؛ از `git add .` و `git add -A` استفاده نشود. هر مرحله پذیرفته‌شده commit مستقل داشته باشد.

## ۱۰. اولین قدم مجاز

تا زمانی که فاز صفر اجرا و پذیرفته نشده، هیچ کد اجرایی جابه‌جا نشود. بعد از آن، تنها تغییر کد مجاز، فاز یک یعنی انتقال منطق موجود Syntax Highlighter به `src/features/editor/syntax-highlighter.js` است؛ بدون بازنویسی الگوریتم و بدون انتقال هم‌زمان قابلیت دیگر.

**تعریف پایان پروژه:** مراحل P1 و P2 تکمیل شده یا موارد deferred با ریسک مستند شده باشند؛ P3 و P4 پذیرفته شده باشند؛ API/state/storage/DOM مالک مشخص داشته باشند؛ buildها و تست‌ها سالم باشند؛ اسناد و GitNexus با درخت واقعی همگام باشند؛ و هیچ فایل حفاظت‌شده‌ای حذف یا جابه‌جا نشده باشد.
