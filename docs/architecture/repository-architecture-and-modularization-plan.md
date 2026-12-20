# نقشه جامع معماری، سامان‌دهی و توسعه کل مخزن

**وضعیت:** سند مرجع برای شناخت، نگهداری و اصلاح تدریجی کل پروژه. این سند برنامه‌ریزی است؛ به‌تنهایی مجوز حذف یا تغییر کد نیست.

**مبنای بازبینی کد:** snapshot کد در commit `7288022dc11514e245c78e3f62c1e559edf3a71c` از شاخه `main`، مورخ ۱۶ دسامبر ۲۰۲۶؛ درخت این snapshot ۵۸ فایل ثبت‌شده داشت و `script.js` حدود ۳۸۰۱ خط بود. پس از افزودن سند ممیزی تفکیک قابلیت‌ها، تعداد فایل‌های ثبت‌شده به ۵۹ رسیده است. پروژه از اسکریپت‌های کلاسیک و IIFE استفاده می‌کند و در `package.json` وابستگی npm اجرایی یا bundler ثبت نشده است. تعداد فایل‌ها و شماره خطوط، مشخصات snapshot مربوط‌اند و پس از تغییر مخزن باید دوباره محاسبه شوند.

**هدف:** برای تمام فایل‌های فعلی مخزن، نقش، وضعیت، وابستگی، مسئولیت و اقدام پیشنهادی مشخص باشد؛ سپس مسیر اصلاح و ماژولارکردن پروژه با حفظ رفتار فعلی، داده‌های کاربران و ابزارهای ساخت اجرا شود.

**نقشه راه و اولویت اجرا:** ترتیب و اولویت رسمی کارها در [نقشه راه اجرایی ماژولارکردن پروژه](implementation-roadmap.md) تعیین شده است. این سند فقط مرجع شناخت معماری، فایل‌ها و قراردادهای فعلی است و نباید ترتیب اجرایی جداگانه‌ای ایجاد کند.

**ممیزی کامل تفکیک قابلیت‌ها:** نامزدهای تفکیک، مرز ماژول‌ها، مقصدهای پیشنهادی و فایل‌هایی که باید مستقل باقی بمانند در [ممیزی جامع تفکیک قابلیت‌ها](feature-separation-inventory.md) ثبت شده است. جزئیات ریزکارها، فایل‌های مجاز هر مرحله، ترتیب اجرا و آزمون پذیرش در [راهنمای اجرایی مرحله‌به‌مرحله](step-by-step-implementation-runbook.md) آمده است. این سند معماری مرجع شناخت پروژه است؛ ممیزی مرجع شناسایی و راهنمای اجرایی مرجع ترتیب عملیات است.

---

# بخش اول — اصول و معماری هدف

## ۱. اصول غیرقابل‌تغییر در طول سامان‌دهی

1. تغییرات کوچک و مرحله‌ای باشند؛ هر قابلیت یا گروه وابسته در یک مرحله مستقل اصلاح شود.
2. پیش از جابه‌جایی هر تابع یا فایل، همه مصرف‌کننده‌ها و ارجاع‌های آن شناسایی شوند.
3. حذف کد فقط پس از اثبات بی‌استفاده‌بودن، بررسی ارجاع‌های HTML/DOM، رویدادها، رشته‌های پویا و APIهای عمومی مجاز است.
4. کد موجود تا وقتی جایگزین جدید آزموده نشده حذف نشود.
5. هیچ کلید localStorage یا قالب داده ذخیره‌شده بدون برنامه مهاجرت و آزمون سازگاری تغییر نکند.
6. APIها و رویدادهای عمومی تا زمان مهاجرت تمام مصرف‌کننده‌ها حفظ شوند.
7. ترتیب بارگذاری فایل‌ها در index.html و scripts/build-test-editor.mjs هماهنگ بماند.
8. نتیجه ساخت نسخه معمولی، نسخه تک‌فایلی و خروجی استقرار باید بعد از هر تغییر بررسی شود.
9. هیچ فایل محافظت‌شده‌ای حذف، جابه‌جا یا تغییرنام داده نشود.
10. هدف، معماری قابل‌فهم و کم‌وابستگی است؛ نه زیادکردن تعداد فایل‌ها.

## ۲. معماری فعلی به زبان ساده

ساختار منبع دو شاخهٔ جدا برای پوسته و قابلیت‌ها دارد:

- `src/workspace/sections/` فقط پنج بخش ساختاری صفحه را نگه می‌دارد: `header/`، `footer/`، `left-menu/`، `right-menu/` و `main/`؛ فایل‌های متعلق به هر بخش در پوشهٔ خودش قرار می‌گیرند.
- `src/features/` محل همهٔ قابلیت‌های مستقل برنامه است؛ هر قابلیت پوشهٔ خودش را دارد. کنترلرها و رفتارهای فضای کاری مانند File Manager، Search، Rails، Drawers و App Menu در `src/features/workspace/` باقی می‌مانند، چون قابلیت اجرایی‌اند و جزو پنج بخش markup نیستند.
- `src/shared/` ابزارها و قراردادهای مشترک را نگه می‌دارد.


پروژه یک برنامه وب تک‌صفحه‌ای است:

- index.html ساختار رابط کاربری و ترتیب بارگذاری منابع را مشخص می‌کند.
- style.css استایل پایه و بخش بزرگی از ظاهر برنامه را نگه می‌دارد.
- script.js هسته فعلی و محل نگهداری بخش زیادی از وضعیت و منطق اصلی است.
- src/features شامل قابلیت‌هایی است که به‌تدریج مستقل شده‌اند.
- src/shared شامل ابزارهای مورد استفاده چند قابلیت است.
- locales و src/shared/i18n ترجمه و تغییر زبان را مدیریت می‌کنند.
- scripts و tools خروجی‌های قابل انتشار یا نسخه تک‌فایلی را می‌سازند.
- .github/workflows فرایند تحویل ایمیلی و انتشار GitHub Pages را اجرا می‌کند.
- docs شامل مستندات و گراف تولیدشده GitNexus است.

## ۳. معماری هدف

لایه‌ها باید چنین مسئولیت‌هایی داشته باشند:

| لایه | مسئولیت |
|---|---|
| index.html | ظرف اصلی رابط و ترتیب بارگذاری منابع |
| script.js | راه‌اندازی، وضعیت مرکزی تا زمان انتقال به ProjectStore، هماهنگی ماژول‌ها و اتصال رویدادهای اصلی |
| src/features | قابلیت‌های مستقل با رابط محدود |
| src/shared | ابزارهای عمومی که به قابلیت خاصی وابسته نیستند |
| src/shared/i18n و locales | ترجمه و سیاست تغییر زبان |
| style.css | استایل پایه و اجزای عمومی که هنوز مالکیت Feature مشخص ندارند |
| CSS هر Feature | استایل محدود و اختصاصی همان قابلیت |
| scripts | ساخت و اعتبارسنجی خروجی‌ها |
| tools | ابزارهای محافظت‌شده و میانبرهای سازگار |
| .github/workflows | اتوماسیون انتشار و تحویل |
| docs | مستندات و خروجی‌های تحلیلی تولیدشده |

نمودار ساده وابستگی مطلوب:

    index.html
       |
       +--> فایل‌های داده و shared
       |
       +--> ماژول‌های مستقل features
       |
       +--> script.js (هسته و اتصال‌دهنده)
                |
                +--> ProjectStore
                +--> EditorController
                +--> FileManagerController
                +--> PreviewController
                +--> ExportController

    styles:
       style.css = پایه، پوسته ویرایشگر و اجزای عمومی
       feature/*.css = استایل اختصاصی قابلیت

این نمودار معماری مقصد را نشان می‌دهد؛ همه این ماژول‌ها اکنون در مخزن وجود ندارند.

## ۴. قواعد مرزبندی

- shared نباید به ماژول feature وابسته شود.
- یک قابلیت نباید داده یا منطق قابلیت دیگری را کپی کند.
- فایل داده فقط داده ارائه کند؛ فایل controller رویدادها و عملیات را مدیریت کند؛ فایل view مسئول رندر باشد.
- ماژول‌هایی که به وضعیت برنامه نیاز دارند باید از `create(options)` یا API مشابه استفاده کنند.
- تا پیش از انتقال ProjectStore، ماژول‌های جدید فقط از یک `projectPort` تزریق‌شده استفاده کنند؛ پیاده‌سازی موقت آن در `script.js` به همان شیء `project` فعلی متصل است و منبع داده دوم ایجاد نمی‌کند.
- `projectPort` باید خواندن را به شکل snapshot فقط‌خواندنی و تغییر را از طریق فرمان‌های مشخص انجام دهد؛ هیچ ماژولی نباید مرجع mutable پروژه را مستقیماً دریافت کند.
- در مرحله نهایی ProjectStore، پشت همین `projectPort` قرار می‌گیرد؛ مصرف‌کننده‌ها نباید برای تعویض منبع داده مجبور به بازنویسی شوند.
- هیچ فایل جدیدی نباید برای خواندن متغیر خصوصی IIFE هسته، موقتاً آن متغیر را روی `window` منتشر کند.
- window فقط محل APIهای عمومی و سازگاری مستندشده باشد.
- رویدادهای عمومی باید نام، شکل detail و فرستنده/گیرنده مشخص داشته باشند.
- هر ماژول باید مالکیت مشخصی بر DOM، وضعیت و داده داشته باشد؛ دو ماژول نباید هم‌زمان مالک یک رفتار باشند.

---

# بخش دوم — فهرست کامل فایل‌های فعلی و اقدام پیشنهادی

در جدول‌های این بخش، «حفظ» یعنی فایل موجود و لازم است؛ «بازبینی» یعنی نقش آن باید دقیق‌تر شود؛ «انتقال تدریجی» یعنی بخشی از مسئولیت‌های فعلی آن می‌تواند به ماژول مستقل منتقل شود. هیچ‌کدام از این برچسب‌ها به معنی حذف فایل نیست.

# ۵. فایل‌های ریشه مخزن

| مسیر | نقش فعلی | اقدام و مقصد |
|---|---|---|
| index.html | سند اصلی برنامه، ساختار پنل‌ها، فرم‌ها، دکمه‌ها، شناسه‌های DOM و ترتیب بارگذاری CSS/JS | فعلاً یک فایل اصلی باقی بماند. ترتیب بارگذاری و مالکیت هر بخش مستند شود. شکستن آن به partial فقط پس از انتخاب ابزار ساخت HTML مجاز است. |
| style.css | استایل پایه، پوسته اصلی، ویرایشگرها، پیش‌نمایش، رنگ‌ها، کتابخانه‌ها، IntelliSense، انتخاب‌گر رنگ و بخش‌هایی از پنل‌ها | به‌تدریج تفکیک شود؛ فقط قواعد اختصاصی یک Feature به فایل CSS همان Feature منتقل شوند. توکن‌ها، reset، layout پایه و قواعد مشترک در آن بمانند. |
| script.js | هسته اصلی و بخش زیادی از منطق، وضعیت و اتصال رویدادها | مرحله‌ای ماژولار شود؛ حذف کامل آن در برنامه نیست. جزئیات مراحل در بخش ۱۲ آمده است. |
| README.md | معرفی، امکانات، دستورهای ساخت و درخت پروژه | پس از نهایی‌شدن ساختار، درخت فایل‌ها، مسیر آزمون و توضیح خروجی‌ها به‌روزرسانی شود. README نباید با ساختار واقعی مخزن اختلاف داشته باشد. |
| package.json | نام پروژه و دستورهای build:main و build:pages | مرجع دستورهای پروژه باقی بماند. پس از اضافه‌شدن تست یا check، اسکریپت‌های جدید با توضیح روشن به همین فایل اضافه شوند. |
| package-lock.json | قفل وابستگی‌های npm | با package.json همگام نگه داشته شود. در حال حاضر وابستگی اجرایی مستقلی در آن ثبت نشده؛ افزودن وابستگی فقط با دلیل و بررسی ضرورت انجام شود. |
| .gitignore | جلوگیری از ورود node_modules، خروجی‌های dist و فایل تک‌فایلی، گزارش تست و فایل‌های محیطی | حفظ شود. فایل‌های خروجی و محلی نباید ناخواسته وارد commit شوند. تغییر الگوها فقط پس از بررسی اثرشان مجاز است. |

## ۶. مستندات و فایل‌های تولیدشده

| مسیر | نقش فعلی | سیاست نگهداری |
|---|---|---|
| docs/architecture/script-js-extraction-plan.md | سند قدیمی‌تر و تخصصی برای جداسازی script.js | به صفحه ارجاع کوتاه به سند مرجع تبدیل شده تا دو نقشه متناقض نگهداری نشوند. |
| docs/architecture/repository-architecture-and-modularization-plan.md | همین سند جامع معماری و سامان‌دهی | سند مرجع کل مخزن؛ مسیرها و برنامه تغییرات باید با وضعیت واقعی main همگام بمانند. |
| docs/architecture/step-by-step-implementation-runbook.md | راهنمای اجرایی ریزمرحله‌ای با چک‌لیست، فایل‌های مجاز و معیار پذیرش | مرجع ترتیب عملیات و آزمون هر فاز؛ پس از تغییر کد، مراحل، مسیرها و معیارهای پذیرش آن همگام شوند. |
| docs/architecture/feature-separation-inventory.md | ممیزی فایل‌به‌فایل قابلیت‌های قابل تفکیک، مرز ماژول‌ها و فایل‌های قابل حفظ | مرجع شناسایی نامزدهای تفکیک در `script.js`، ماژول‌های بزرگ `src/`، CSS، HTML و localeها؛ با تغییر ساختار مخزن به‌روز شود. |
| docs/architecture/.gitkeep | نگهدارنده پوشه مستندات معماری | تا زمانی که پوشه به فایل‌های واقعی نیاز دارد، بودن آن ضروری نیست؛ اما حذف آن جزو مراحل فعلی نیست. |
| docs/gitnexus-graph.json | خروجی ساختاری GitNexus شامل گره‌ها و روابط کد | فایل تولیدشده است؛ دستی ویرایش نشود. بعد از تغییرهای مهم کد، با GitNexus دوباره ساخته، parse و اعتبارسنجی شود. |
| scripts/build/.gitkeep | نگهدارنده پوشه برای ابزارهای ساخت آینده | فعلاً فایل اجرایی نیست. فقط وقتی اسکریپت واقعی به این پوشه افزوده شد، نیاز آن دوباره ارزیابی شود. |

## ۷. گردش‌کارها و ابزارهای ساخت

| مسیر | نقش فعلی | اقدام پیشنهادی |
|---|---|---|
| .github/workflows/deploy-pages.yml | انتشار GitHub Pages؛ در حال حاضر از Jekyll استفاده می‌کند | پیش از هر تغییر انتشار، خروجی واقعی workflow بررسی شود. این workflow فعلاً npm run build:pages را اجرا نمی‌کند. |
| .github/workflows/company-delivery.yml | گردش‌کار دستی تحویل نسخه Main Editor از طریق ایمیل | حفظ شود. این گردش‌کار scripts/build-test-editor.mjs را اجرا می‌کند؛ تغییر در ساخت تک‌فایلی باید این مسیر را هم آزمایش کند. |
| scripts/build-test-editor.mjs | سازنده اصلی نسخه مستقل تک‌فایلی index-test-etitor.html؛ فهرست CSS و JS و ترتیب embedding را کنترل می‌کند | فایل حفاظت‌شده است. برای هر فایل جدید CSS/JS باید مسیر آن در آرایه‌های صریح و ترتیب مورد انتظار ثبت شود. خود اسکریپت نباید حذف یا جایگزین شود. |
| scripts/build-cloudflare-pages.mjs | ساخت dist با کپی منابع runtime شامل index.html، style.css، script.js، locales و src | حفظ شود. `src/` را بازگشتی کپی می‌کند، اما هر فایل CSS/JS جدیدی که در `index.html` به‌عنوان منبع runtime ارجاع می‌شود باید همان مرحله به `requiredFiles` نیز اضافه شود تا نبودن آن باعث شکست build شود. وجود آن در `dist/` جداگانه کنترل شود. این اسکریپت با workflow فعلی GitHub Pages یکی نیست. |
| tools/build-single-file.js | میانبر قدیمی/سازگار برای اجرای سازنده اصلی نسخه تک‌فایلی | حفاظت قطعی؛ حذف، جابه‌جایی یا تغییرنام ممنوع. |
| tools/DO_NOT_DELETE.txt | هشدار رسمی درباره ابزارهای ساخت تک‌فایلی | حفاظت قطعی؛ حذف یا تغییر آن ممنوع. |

### تفاوت سه فرایند مهم

| فرایند | خروجی/کاربرد |
|---|---|
| npm run build:main | ساخت HTML مستقل و یک‌فایلی؛ فایل‌های منبع اصلی باقی می‌مانند. |
| npm run build:pages | آماده‌سازی پوشه dist برای استقرار Cloudflare Pages. |
| workflow deploy-pages.yml | انتشار GitHub Pages با Jekyll؛ در حال حاضر از build:pages استفاده نمی‌کند. |

گردش‌کار company-delivery.yml نیز یک فرایند دستی است و برای تحویل نسخه مستقل، build-test-editor.mjs را اجرا می‌کند.

این سه مسیر نباید در مستندات یا هنگام اصلاح پروژه با هم اشتباه گرفته شوند.

---

# بخش سوم — فهرست کامل src و مسئولیت هر فایل

# ۸. قابلیت‌های فعلی در src/features

## ۸.۱. پشتیبان‌گیری و بازیابی

| مسیر | نقش | اقدام پیشنهادی |
|---|---|---|
| src/features/backup-restore/backup-restore.js | ساخت، اعتبارسنجی، پیش‌نمایش، بازیابی و ادغام داده‌های Backup | به‌عنوان قابلیت مستقل حفظ شود. در آینده فقط در صورت نیاز واقعی، اعتبارسنجی schema و رابط UI به زیرماژول‌های جدا تقسیم شوند. |
| src/features/backup-restore/backup-restore.css | استایل فرم‌ها و پنل Backup/Restore | در همین Feature باقی بماند. |

این ماژول به EditorBackupAPI، تنظیمات، پروژه، کتابخانه‌ها، کلمات پیشنهادی و درج سریع وابسته است. API پشتیبان‌گیری باید با افزودن قابلیت‌های جدید کامل‌تر شود، نه اینکه هر ماژول جداگانه یک فایل Backup مستقل تولید کند.

کلیدها و قراردادهای موجود در backup-restore.js برای سازگاری داده اهمیت دارند؛ هیچ کلیدی بدون طرح مهاجرت تغییر نکند.

## ۸.۲. بازرس عناصر

| مسیر | نقش | اقدام پیشنهادی |
|---|---|---|
| src/features/element-inspector/element-inspector.js | رابط بازرس، دریافت انتخاب از Preview، نمایش نتایج و بازکردن محل کد | مستقل بماند؛ از API هسته استفاده کند، نه متغیرهای خصوصی آن. |
| src/features/element-inspector/preview-bridge.js | تولید کدی که در iframe پیش‌نمایش اجرا می‌شود و اطلاعات عنصر انتخاب‌شده را ارسال می‌کند | مستقل بماند. منبع تولیدشده آن در DocumentBuilder فقط برای Preview درج شود، نه خروجی Export. |
| src/features/element-inspector/source-resolver.js | جست‌وجوی احتمالی محل HTML/CSS/JS عنصر انتخاب‌شده در فایل‌های پروژه | یک ابزار خالص و قابل آزمون باقی بماند؛ نتیجه‌های کم‌اطمینان نباید قطعی معرفی شوند. |
| src/features/element-inspector/element-inspector.css | استایل اختصاصی پنل بازرس | در همان Feature باقی بماند. |

قراردادهای مهم:
- ElementInspector به EditorVEditorAPI وابسته است.
- Resolver باید با فهرست فایل‌هایی کار کند که از API عمومی دریافت کرده است.
- رویداد editor:sourcechange برای به‌روزرسانی نتایج استفاده می‌شود.
- PreviewBridge پیام‌های ساختاریافته به والد ارسال می‌کند؛ اعتبارسنجی پیام‌ها و بررسی source باید حفظ شوند.

## ۸.۳. درج سریع

| مسیر | نقش | اقدام پیشنهادی |
|---|---|---|
| src/features/quick-insert/quick-insert.js | رندر نوار درج سریع و افزودن قطعه‌کد به textarea | مستقل بماند؛ منبع داده پیشنهادها و تنظیمات سفارشی را تکرار نکند. |
| src/features/quick-insert/quick-insert.css | ظاهر نوار درج سریع | در همین Feature باقی بماند. |

این ماژول با داده‌های پیشنهاد، تنظیمات ذخیره‌شده و رویداد editor-quick-insert-change در ارتباط است. settings.js رابط مدیریت آیتم‌های سفارشی را کنترل می‌کند؛ quick-insert.js مسئول نمایش و درج آن‌هاست. این تقسیم مسئولیت باید حفظ شود.

کلیدهای فعلی:
- html-editor-quick-insert-v1
- html-editor-quick-insert-builtins-v1

این کلیدها تغییر نکنند.

## ۸.۴. تنظیمات

| مسیر | نقش | اقدام پیشنهادی |
|---|---|---|
| src/features/settings/settings.js | مدیریت تنظیمات عمومی، ظاهر، چینش، تکمیل خودکار، Preview و مدیریت فهرست درج سریع | به‌عنوان Feature مستقل باقی بماند. بعداً در صورت افزایش پیچیدگی، Settings UI و Settings Store با API روشن جدا شوند. |
| src/features/settings/settings.css | استایل پنل تنظیمات و فرم مدیریت درج سریع | استایل‌های تنظیمات در همین فایل بمانند؛ استایل درج سریع فقط در صورت روشن بودن مالکیت CSS جابه‌جا شود. |

settings.js متد getSettings را به شیء مشترک EditorBackupAPI اضافه می‌کند و رویداد editor-settings-change را منتشر می‌کند. در بازآرایی نباید شیء EditorBackupAPI با یک شیء جدید جایگزین شود یا متدهای قبلی از بین بروند.

کلیدهای settings و quick-insert در این فایل و Backup ماژول باید هماهنگ بمانند.

## ۸.۵. پیشنهادهای کدنویسی

| مسیر | نقش | اقدام پیشنهادی |
|---|---|---|
| src/features/suggestions/data/html-suggestions.js | داده پیشنهادهای HTML | مرجع داده باقی بماند؛ داده مشابه در ماژول دیگری کپی نشود. |
| src/features/suggestions/data/css-suggestions.js | داده پیشنهادهای CSS | مرجع داده باقی بماند؛ ساختار کلیدها با مصرف‌کننده‌ها سازگار بماند. |
| src/features/suggestions/data/js-suggestions.js | داده پیشنهادهای JavaScript | مرجع داده باقی بماند؛ تغییر ساختار نیازمند آزمون IntelliSense و Word Tree است. |
| src/features/suggestions/manager/suggestion-manager.js | مدیریت بانک‌ها، دسته‌بندی‌ها و کلمات سفارشی و اعمال تغییر در داده پیشنهاد | مستقل بماند. چون داده زنده پیشنهادها را تغییر می‌دهد، مالکیت و روش اعمال Snapshot باید مستند شود. |
| src/features/suggestions/manager/suggestion-manager.css | استایل پنجره مدیریت کلمات پیشنهادی | در همان Feature باقی بماند. |
| src/features/suggestions/next-word/next-word-suggestions.js | ادامه پیشنهادها و داده‌های پیشنهادی زمینه‌ای | نقش آن با موتور IntelliSense یکی نیست؛ داده/منطق آن بدون بررسی نباید در موتور اصلی کپی شود. |

ارتباطات:
- داده‌ها با window.EDITOR_INTELLISENSE_DATA در دسترس قرار می‌گیرند.
- Suggestion Manager داده زنده را مدیریت و ذخیره می‌کند.
- IntelliSense از داده‌ها برای پیشنهاد هنگام تایپ استفاده می‌کند.
- Quick Insert از بخشی از همین داده‌ها استفاده می‌کند.
- Word Tree از داده‌ها برای ساخت درخت آموزشی بهره می‌گیرد.
- Backup/Restore داده‌های سفارشی و ساختار پیشنهادها را ذخیره و بازیابی می‌کند.

این زنجیره باید به‌عنوان یک قرارداد واحد مدیریت شود. مرجع واحد داده پیشنهادها باید حفظ شود.

کلیدهای مهم:
- html-editor-suggestion-manager-v1
- html-editor-suggestion-manager-ui-v1

## ۸.۶. درخت کلمات

| مسیر | نقش | اقدام پیشنهادی |
|---|---|---|
| src/features/word-tree/word-tree.js | ساخت درخت آموزشی از داده‌های پیشنهاد، جست‌وجو، جزئیات و مثال‌ها | مستقل بماند. اگر بعداً نیاز به تست واحد باشد، توابع ساخت درخت از UI جدا شوند. |

این فایل در حال حاضر از داده‌های EDITOR_INTELLISENSE_DATA و ProjectI18n استفاده می‌کند. منبع داده جدید برای آن ایجاد نشود. CSS مربوط به آن فعلاً در style.css است؛ در مرحله سامان‌دهی CSS می‌توان قواعد اختصاصی آن را به word-tree.css منتقل کرد.

## ۸.۷. فضای کاری و فایل‌ها

| مسیر | نقش | اقدام پیشنهادی |
|---|---|---|
| src/features/workspace/file-manager/file-manager.js | فقط رندر HTML فهرست فایل‌ها از داده ورودی | به‌عنوان View حفظ شود؛ عملیات فایل به آن منتقل نشود. |
| src/features/workspace/file-manager/.gitkeep | نگهدارنده پوشه فایل‌منیجر | پوشه اکنون فایل‌های واقعی دارد؛ این placeholder فقط برای ردیابی اولیه پوشه بوده و حذف آن جزو این برنامه نیست. |
| src/features/workspace/file-manager/file-manager-drawer.js | باز و بسته‌کردن پنل کشویی فایل‌منیجر، backdrop و focus | مستقل باقی بماند؛ نباید منطق داده و فایل را مدیریت کند. |
| src/features/workspace/file-manager/file-manager.css | استایل فایل‌منیجر و بخشی از ظاهر هدر/سایدبار | مالکیت CSS آن باید دقیق‌تر شود؛ در حال حاضر قواعد بعضی اجزای عمومی و toolbar-sidebar هم در این فایل دیده می‌شود. |
| src/features/workspace/project-storage/.gitkeep | نگهدارنده مسیر ذخیره‌سازی پروژه | محل مقصد احتمالی ProjectStore آینده؛ هنوز کد اجرایی ندارد. |
| src/features/workspace/search/search-header.js | باز و بسته‌کردن پنل جست‌وجوی سربرگ | مستقل باقی بماند؛ جست‌وجوی متن کد در script.js قابلیت جداگانه است. |
| src/features/workspace/search/search-header.css | استایل هدر، منوها و پنل جست‌وجو | نام فایل محدودتر از محتوای فعلی آن است؛ در آینده می‌توان Header و Search را از نظر CSS جدا کرد، به شرط کنترل cascade. |
| src/features/workspace/toolbar/toolbar-sidebar.js | باز و بسته‌کردن سایدبار ابزارها و هماهنگی با Drawer فایل‌منیجر | مستقل بماند؛ رویداد مشترک workspace-drawer-open باید حفظ شود. |
| src/features/workspace/toolbar/toolbar-sidebar.css | استایل اختصاصی سایدبار ابزارها | در همان Feature باقی بماند. |

تفکیک مهم:
- `FileManagerView` فقط نمایش می‌دهد.
- `FileManagerDrawer` فقط پنل را باز و بسته می‌کند.
- `FileManagerController` عملیات ساخت/بازکردن/تغییرنام/حذف و فیلتر/مرتب‌سازی را مدیریت می‌کند.
- `ProjectStore` مالک نهایی داده پروژه خواهد بود.
- چون Controller در نقشه راه پیش از ProjectStore منتقل می‌شود، ابتدا از `projectPort` استفاده می‌کند. در این مقطع، `script.js` فقط یک adapter موقت روی همان شیء پروژه موجود فراهم می‌کند؛ نه کپی پروژه و نه ذخیره‌سازی دوم.
- هنگام انتقال ProjectStore، adapter به Store واگذار می‌شود و قرارداد مصرف‌کننده‌ها ثابت می‌ماند.

این مسئولیت‌ها نباید در یک فایل جدید دوباره مخلوط شوند.

## ۸.۸. پوشه‌های Feature رزرو‌شده

| مسیر | وضعیت | تصمیم |
|---|---|---|
| src/features/export/.gitkeep | پوشه خروجی‌گیری رزرو شده؛ هنوز فایل feature در آن نیست | در مرحله انتقال ExportController می‌تواند محل فایل‌های خروجی باشد. |
| src/features/help/.gitkeep | پوشه Help رزرو شده؛ راهنمای فعلی بخشی از index.html و style.css است | فعلاً فایل اجرایی اضافه نشود. اگر Help مستقل شد، منبع متن و ترجمه آن جدا شود. |
| src/features/libraries/.gitkeep | پوشه مدیریت کتابخانه رزرو شده؛ منطق فعلی در script.js است | مقصد Presets و LibraryManager آینده است. |

# ۹. ابزارهای مشترک src/shared

| مسیر | نقش فعلی | اقدام پیشنهادی |
|---|---|---|
| src/app/.gitkeep | نگهدارنده پوشه برنامه | فعلاً placeholder است؛ می‌تواند در آینده محل bootstrap سطح برنامه باشد، اما نباید بدون تصمیم معماری کد به آن منتقل شود. |
| src/shared/i18n/i18n.js | بارگذاری locale، تغییر زبان، ترجمه متن و جایگزینی alert/confirm/prompt | ماژول مرکزی باقی بماند. چون APIهای بومی window را جایگزین می‌کند، ترتیب اجرا و اثر سراسری آن باید کنترل شود. |
| src/shared/validation/file-name.js | تعریف سقف مشترک ۴۰ کاراکتر برای نام فایل | به‌عنوان قرارداد مشترک حفظ شود. در آینده می‌توان اعتبارسنجی نام، پسوند و نام تکراری را به API مستقل منتقل کرد؛ بدون اینکه مقدار فعلی تغییر کند. |
| src/shared/dom/.gitkeep | محل رزرو ابزارهای مشترک DOM | فقط ابزارهایی که واقعاً چند Feature استفاده می‌کنند وارد این پوشه شوند. |
| src/shared/storage/.gitkeep | محل رزرو ابزارهای مشترک ذخیره‌سازی | در صورت ایجاد Storage API مشترک، ابتدا سازگاری کلیدهای قدیمی و خطاهای quota/privacy بررسی شود. |
| src/shared/ui/.gitkeep | محل رزرو اجزای عمومی رابط | توابع عمومی مثل toast فقط اگر مصرف‌کنندگان متعدد و قرارداد روشن دارند به آن منتقل شوند. |
| src/shared/validation/.gitkeep | نگهدارنده پوشه اعتبارسنجی | با وجود file-name.js فعلاً فقط پوشه را نگه می‌دارد؛ پس از سازمان‌دهی واقعی می‌تواند دیگر لازم نباشد، اما حذف فعلاً در برنامه نیست. |
| src/styles/.gitkeep | پوشه رزرو استایل مشترک | فعلاً فایل اجرایی ندارد. در این برنامه، استایل‌های پایه همچنان در style.css می‌مانند؛ انتقال به این پوشه نیازمند تصمیم جداگانه است. |

## ۱۰. برنامه محلی‌سازی و ترجمه

| مسیر | نقش | سیاست |
|---|---|---|
| locales/en.js | واژه‌نامه انگلیسی در EditorVLocales.en | مرجع ترجمه انگلیسی بماند؛ کلیدهای جدید هم‌زمان اضافه شوند. |
| locales/fa.js | واژه‌نامه فارسی در EditorVLocales.fa | مرجع ترجمه فارسی بماند؛ پوشش کلیدها با انگلیسی بررسی شود. |
| src/shared/i18n/i18n.js | انتخاب زبان، اعمال ترجمه، اطلاع‌رسانی تغییر زبان و ترجمه پیام‌های عمومی | تنها مالک منطق تغییر زبان باشد. |

قواعد:
- متن‌های جدید کاربرمحور باید در هر دو locale تعریف شوند.
- کلید تکراری یا ترجمه ناقص باید در بازبینی مشخص شود.
- ترجمه نباید مستقیماً در چند Feature با منطق متفاوت مدیریت شود.
- event editor-language-change باید پس از تغییر زبان منتشر شود و مصرف‌کننده‌ها از آن استفاده کنند.
- چون i18n.js در حال حاضر window.alert، window.confirm و window.prompt را wrap می‌کند، این رفتار سراسری باید مستند و آزمایش شود.

---

# بخش چهارم — سامان‌دهی CSS و HTML

# ۱۱. برنامه اختصاصی CSS

## ۱۱.۱. وضعیت فعلی CSS

فایل style.css حدود ۲۰۷۵ خط دارد و علاوه بر ظاهر پایه، استایل چند قابلیت را نیز در خود نگه می‌دارد؛ از جمله:
- File Explorer و بخش‌هایی از workspace
- Highlight و IntelliSense
- پنل Libraries و Presets
- انتخاب‌گر رنگ
- راهنمای داخلی
- Word Tree و modalهای آن
- رنگ‌ها، تم‌ها، تراکم و چینش پنل‌ها
- قواعد واکنش‌گرایی

هم‌زمان فایل‌های CSS مستقل نیز وجود دارند:

- backup-restore.css
- element-inspector.css
- quick-insert.css
- settings.css
- suggestion-manager.css
- file-manager.css
- search-header.css
- toolbar-sidebar.css

پس تفکیک CSS کامل نیست؛ بعضی Featureها استایل مستقل دارند و بعضی هنوز به style.css متکی‌اند.

## ۱۱.۲. مرزبندی پیشنهادی استایل

| فایل/قابلیت | مقصد پیشنهادی |
|---|---|
| reset، body، فونت، رنگ‌های پایه، توکن‌های تم و layout کلی | style.css |
| editor، شماره خط، highlight و IntelliSense | در آینده src/features/editor/editor.css |
| Color Picker | در آینده src/features/editor/color-picker.css |
| Code Search داخل textarea/هایلایت | در آینده src/features/workspace/search/editor-search.css |
| Libraries panel و Preset catalog | در آینده src/features/libraries/libraries.css |
| Word Tree | در آینده src/features/word-tree/word-tree.css |
| Help panel | فعلاً style.css؛ در صورت استقلال src/features/help/help.css |
| File Explorer | file-manager.css |
| File Manager Drawer | file-manager.css تا زمان تفکیک کامل |
| Workspace Header و منوهای آن | در صورت نیاز header.css مستقل |
| Toolbar Sidebar | toolbar-sidebar.css |
| Settings | settings.css |
| Backup/Restore | backup-restore.css |
| Element Inspector | element-inspector.css |
| Quick Insert | quick-insert.css |
| Suggestion Manager | suggestion-manager.css |

این مقصدها پیشنهادی‌اند. قبل از انتقال هر selector باید تمام استفاده‌های آن در index.html و ساختار DOM بررسی شود.

## ۱۱.۳. ایرادهای مالکیت CSS که باید بررسی شوند

1. file-manager.css در حال حاضر فقط استایل فایل‌منیجر نیست و تعدادی selector مربوط به toolbar-sidebar و workspace را نیز در خود دارد.
2. search-header.css علاوه بر جست‌وجو، بخش‌هایی از Header و app-menu را استایل می‌دهد.
3. style.css هنوز استایل چند Feature مستقل را نگه می‌دارد.
4. استایل Word Tree، Libraries، Color Picker و IntelliSense هنوز فایل feature-specific جداگانه ندارند.

در مرحله تفکیک، قواعد مشابه را کورکورانه کپی نکنید. ابتدا selectorهای تکراری، specificity، ترتیب بارگذاری و media queryها مقایسه شوند.

## ۱۱.۴. ترتیب امن انتقال CSS

1. ابتدا selectorها و مالک هر بخش فهرست شوند.
2. selectorهای اختصاصی Feature از قواعد عمومی جدا شوند.
3. فایل مقصد فقط یک نسخه از هر قاعده را داشته باشد.
4. فایل CSS جدید در index.html اضافه شود.
5. همان فایل به cssFiles و expectedAssetOrder در scripts/build-test-editor.mjs اضافه شود.
6. ترتیب CSSها برای حفظ cascade در هر دو خروجی یکسان بماند.
7. نسخه عادی و تک‌فایلی در دسکتاپ و موبایل بررسی شوند.
8. پس از تأیید، نسخه قدیمی selector از style.css حذف شود.

**قانون:** انتقال CSS نباید موجب تغییر ناخواسته ظاهر یا شکستن تم روشن/تاریک، تراکم، چینش عمودی و افقی، یا دسترس‌پذیری شود.

# ۱۲. برنامه اختصاصی index.html

index.html یک سند HTML assembled است و در حال حاضر موتور template یا ابزار partial برای شکستن آن وجود ندارد.

تصمیم فعلی:
- index.html منبع اصلی ساختار صفحه باقی بماند.
- عناصر DOM به Featureهای مشخص منتسب شوند.
- هر ماژول فقط مسئول DOM متعلق به خودش باشد.
- IDهای عمومی بدون بررسی همه مصرف‌کننده‌ها تغییر نکنند.
- تگ‌های CSS و JS با فهرست سازنده نسخه تک‌فایلی هماهنگ بمانند.

در آینده اگر index.html بیش از حد بزرگ یا دشوار شد، می‌توان partialهای HTML را در فرایند build وارد کرد؛ اما این کار فقط پس از تعریف builder و آزمون خروجی انجام می‌شود. تا آن زمان، تقسیم دستی index.html به چند فایل و بارگذاری آن‌ها با fetch در مرورگر پیشنهاد نمی‌شود.

---

# بخش پنجم — سامان‌دهی script.js و ایجاد ماژول‌های جدید

# ۱۳. نقشه بخش‌های فعلی script.js

شماره خطوط برای نسخه مبنای بررسی است و پس از هر انتقال تغییر می‌کند. در اجرای واقعی، نام تابع و مسئولیت ملاک است، نه شماره خط.

| محدوده مرجع | مسئولیت فعلی | اقدام |
|---|---|---|
| 1–179 | ثابت‌ها، Presets، DOM و وضعیت سراسری | داده Preset جدا شود؛ وضعیت مرکزی فعلاً بماند |
| 180–355 | ایجاد، load، save و recovery پروژه | در مرحله پایانی به ProjectStore منتقل شود |
| 356–795 | عملیات فایل، تغییر تب، Explorer و منوها | عملیات فایل از View و Drawer جدا و کنترل‌کننده مستقل شود |
| 797–1022 | Library Manager و Presetها | داده Preset و سپس منطق کتابخانه جدا شود |
| 1023–1115 | Syntax Highlighting | اولین انتقال |
| 1116–1485 | تجزیه HTML و Paste | ابزار مشترک و PasteHandler از هم تفکیک شوند |
| 1486–1714 | تشخیص دارایی‌ها و ساخت سند | DocumentBuilder مستقل شود |
| 1715–1754 | Preview و پیام‌های iframe | PreviewController مستقل شود |
| 1755–1798 | درج، Undo و Redo | فعلاً هسته؛ انتقال تابعی فقط با قرارداد روشن |
| 1799–1856 | Indentation و Enter | به ماژول کوچک ویرایشگر منتقل شود |
| 1857–2474 | IntelliSense | ماژول مستقل با وابستگی تزریق‌شده |
| 2476–2962 | Color Picker | ماژول مستقل با callback بستن IntelliSense |
| 2965–3104 | Code Search و highlight نتایج | مستقل شود؛ اتصال createEditor حفظ شود |
| 3105–3288 | createEditor و رویدادهای textarea | در هسته باقی بماند |
| 3289–3453 | Save/Export/Download | پس از DocumentBuilder منتقل شود |
| 3454–3592 | Toast، Font Size، Split و settings events | فعلاً هسته |
| 3593–3686 | اتصال دکمه‌ها و میانبرها | هسته و محل هماهنگی |
| 3687–3801 | Init و APIهای عمومی | هسته باقی بماند |

## ۱۳.۱. فایل‌های مقصد پیشنهادی

| قابلیت | فایل مقصد |
|---|---|
| Presetهای ثابت کتابخانه‌ها | src/features/libraries/presets.js |
| Highlight | src/features/editor/syntax-highlighter.js |
| IntelliSense | src/features/suggestions/intellisense-engine.js |
| Color Picker | src/features/editor/color-picker.js |
| Code Search | src/features/workspace/search/editor-search.js |
| Indentation | src/features/editor/indentation.js |
| ابزار مشترک تجزیه HTML | src/shared/html/markup-tools.js |
| Paste Handler | src/features/editor/paste-handler.js |
| Document Builder | src/features/preview/document-builder.js |
| Preview Controller | src/features/preview/preview-controller.js |
| Library Manager | src/features/libraries/library-manager.js |
| Export Controller | src/features/export/export-controller.js |
| File Manager Controller | src/features/workspace/file-manager/file-manager-controller.js |
| Project Store | src/features/workspace/project-storage/project-store.js |

## ۱۳.۲. ترتیب اجرایی انتقال کد

### مرحله صفر — ثبت خط مبنا

بدون تغییر کد:
- git status و وضعیت branch بررسی شوند.
- index.html در مرورگر اجرا شود.
- npm run build:main اجرا شود.
- npm run build:pages اجرا شود.
- قابلیت‌های اصلی به‌صورت دستی آزمایش شوند.
- خطاهای فعلی Console ثبت شوند.

### مرحله یک — Syntax Highlighter

مبدأ: Highlight در script.js  
مقصد: src/features/editor/syntax-highlighter.js  
ریسک: کم

توابع esc، span، tokenize، highlightAttrs، highlightHTML، highlightCSS، highlightJS و نگاشت HIGHLIGHTERS منتقل شوند. createEditor فقط از API جدید استفاده کند؛ سایر منطق ویرایشگر دست‌نخورده بماند.

پذیرش: خروجی سه زبان، کاراکترهای خاص، متن فارسی، رشته‌ها، کامنت‌ها، متن خالی و کد طولانی با قبل برابر باشد.

### مرحله دو — Presets

مبدأ: آرایه PRESETS در script.js  
مقصد: src/features/libraries/presets.js  
ریسک: کم

فقط داده ثابت منتقل شود. مدیریت کتابخانه‌ها هنوز در script.js بماند.

پذیرش: نام، نوع، توضیح، CDN و ترتیب تمام Presetها یکسان باشد.

### مرحله سه — Library Manager

مبدأ: توابع loadLibraries تا deleteLibrary  
مقصد: src/features/libraries/library-manager.js  
ریسک: متوسط تا زیاد

ذخیره‌سازی، دریافت CDN، لغو درخواست، افزودن، حذف و فعال/غیرفعال‌کردن به ماژول منتقل شوند. API دریافت فهرست فعال و تمام کتابخانه‌ها مشخص شود.

پذیرش: کلید html-editor-libs-v1، Backup/Restore، دریافت CDN، لغو درخواست و به‌روزرسانی Preview حفظ شود.

### مرحله چهار — IntelliSense

مبدأ: IIFE IntelliSense  
مقصد: src/features/suggestions/intellisense-engine.js  
ریسک: متوسط

API فعلی onInput، onKeyDown، hide و isOpen حفظ شود. LANGS و تابع Escape از طریق options دریافت شوند؛ داده EDITOR_INTELLISENSE_DATA کپی نشود.

پذیرش: پیشنهاد HTML/CSS/JS، کلیدهای جهت‌دار، Enter، Tab، Escape و پذیرش پیشنهاد بدون تغییر کار کنند.

### مرحله پنج — Color Picker

مبدأ: IIFE انتخاب‌گر رنگ  
مقصد: src/features/editor/color-picker.js  
ریسک: متوسط

APIهای onInput، onSelection، close و closeIfOpen حفظ شوند. وابستگی به IntelliSense.hide از طریق callback دریافت شود.

پذیرش: HEX/RGB/HSL، شفافیت، انتخاب، لغو، بستن با Escape و تشخیص موقعیت رنگ بررسی شود.

### مرحله شش — Code Search

مبدأ: منطق جست‌وجوی داخل کد و applySearchHighlights  
مقصد: src/features/workspace/search/editor-search.js  
ریسک: متوسط تا زیاد

جست‌وجو، شمارش، قبلی/بعدی، پاک‌کردن و هایلایت از هم جدا و API ماژول تعریف شود. createEditor باید بتواند هایلایت را در refresh اعمال کند. search-header.js با این ماژول ادغام نشود.

پذیرش: تغییر تب، فایل، متن جست‌وجو، شمارنده و نتیجه فعال بررسی شود.

### مرحله هفت — Indentation

مبدأ: currentIndent، indentSelection، handleEnter و توابع مرتبط  
مقصد: src/features/editor/indentation.js  
ریسک: کم تا متوسط

منطق تورفتگی از اتصال رویداد جدا شود. Undo/Redo فعلاً در هسته بماند.

پذیرش: Tab، Shift+Tab، Enter، انتخاب چندخطی و هر سه زبان بررسی شوند.

### مرحله هشت — MarkupTools

مبدأ: توابع اسکن HTML و نرمال‌سازی که هم Paste و هم ساخت سند استفاده می‌کنند  
مقصد: src/shared/html/markup-tools.js  
ریسک: متوسط تا زیاد

HTML_PASTE_VOID_TAGS، HTML_PASTE_RAW_TEXT_TAGS، findPasteTagEnd، readPasteTagAttributes، scanMarkupForPaste، normalizeCodeForComparison و containsDocumentStructure به ابزار مشترک تبدیل شوند. کپی‌کردن نسخه دوم این توابع ممنوع است.

پذیرش: HTML ناقص، کامنت، DOCTYPE، script/style، تگ‌های void و مقایسه کد آزموده شوند.

### مرحله نه — Paste Handler

مبدأ: توابع پردازش Paste  
مقصد: src/features/editor/paste-handler.js  
ریسک: متوسط تا زیاد

منطق تشخیص clipboard، استخراج CSS/JS، جلوگیری از کد تکراری، حفظ ترتیب script و بازیابی در خطا منتقل شود. ماژول باید ویرایشگرها و callbackهای وضعیت/فایل را از options دریافت کند.

پذیرش: Paste قطعه و سند کامل، CSS/JS، کد تکراری و rollback در صورت خطا بررسی شود.

### مرحله ده — Document Builder

مبدأ: مدیریت دارایی محلی و buildDocument  
مقصد: src/features/preview/document-builder.js  
ریسک: زیاد

ساخت سند از تغییر Preview جدا شود. Builder باید اطلاعات پروژه، کتابخانه‌ها، ابزار Markup و bridge بازرس را از options دریافت کند و HTML و هشدارهای وابستگی را به‌صورت نتیجه مشخص برگرداند.

پذیرش: سند کامل/قطعه‌ای، title، headExtras، CSS/JS، کتابخانه‌ها، دارایی‌های محلی، هشدارها و Preview Bridge بررسی شوند.

### مرحله یازده — Preview Controller

مبدأ: updatePreviewNow، schedulePreview و listener پیام iframe  
مقصد: src/features/preview/preview-controller.js  
ریسک: زیاد

ساخت سند در DocumentBuilder بماند؛ این Controller فقط زمان‌بندی و ارتباط Preview را مدیریت کند.

الزام امنیتی: بررسی e.source === outputFrame.contentWindow، نسخه پیام، کلیدهای دقیق schema و نوع editor:error/editor:save حفظ شود.

پذیرش: Preview خودکار/دستی، تأخیر، پیام خطا، ذخیره از iframe و رد پیام نامعتبر تست شود.

### مرحله دوازده — Export Controller

مبدأ: ساخت و دانلود خروجی  
مقصد: src/features/export/export-controller.js  
ریسک: زیاد

Builder، project، libraries و هشدارهای خروجی از طریق API دریافت شوند. ذخیره پروژه با تولید فایل خروجی مخلوط نشود.

پذیرش: HTML تکی، بسته، فایل‌های CSS/JS، نام فایل، کتابخانه‌ها و هشدار دارایی محلی بررسی شوند.

### مرحله سیزده — File Manager Controller

مبدأ: create/rename/delete/open/restore و عملیات Explorer  
مقصد: src/features/workspace/file-manager/file-manager-controller.js  
ریسک: زیاد

از FileManagerView.render و Drawer موجود استفاده مجدد شود. کنترل‌کننده مسئول داده و عملیات فایل باشد، نه رندر دوم یا پنل کشویی دوم.

پذیرش: ایجاد، بازکردن، تغییرنام، حذف، undo حذف، فیلتر، مرتب‌سازی، تغییر تب و ذخیره بررسی شوند.

### مرحله چهارده — Project Store

مبدأ: loadProject، saveProject، createDefaultProject و recovery  
مقصد: src/features/workspace/project-storage/project-store.js  
ریسک: بسیار زیاد

این مرحله آخر است. ProjectStore باید مالک واحد وضعیت پروژه شود. دسترسی و تغییر وضعیت از API مشخص انجام شود؛ چند کپی از project در Featureهای مختلف ایجاد نشود.

کلیدهای html-editor-project-v3، html-editor-code-v2 و recovery بدون برنامه مهاجرت تغییر نکنند.

پذیرش: داده تازه، داده قدیمی، داده خراب، recovery، چند فایل برای هر زبان، فایل فعال، تب فعال و Backup/Restore بررسی شود.

### مرحله پانزده — تثبیت هسته

script.js دوباره بررسی شود. اتصال دکمه‌ها، میانبرها، Toast، Font Size، Split و راه‌اندازی می‌توانند در هسته باقی بمانند. کد کوتاه یا کم‌فراخوانی صرفاً برای کاهش تعداد خطوط منتقل نشود.

---

# بخش ششم — APIها، رویدادها و داده‌هایی که باید حفظ شوند

# ۱۴. APIهای عمومی موجود

| API | مصرف‌کننده | قاعده |
|---|---|---|
| EditorBackupAPI.getProject | Backup/Restore | قالب خروجی حفظ شود |
| EditorBackupAPI.getLibraries | Backup/Restore | داده کتابخانه‌ها حفظ شود |
| EditorBackupAPI.getActiveTab | Backup/Restore | مقدار فعال حفظ شود |
| EditorBackupAPI.getSettings | Backup/Restore | متد به همان شیء مشترک افزوده شود |
| EditorVEditorAPI.getFiles | Element Inspector | فیلدهای id/name/type/content حفظ شوند |
| EditorVEditorAPI.openSource | Element Inspector | امضا و رفتار بازکردن محدوده کد حفظ شود |
| FileManagerView.render | File Manager | تنها رندرر موجود باقی بماند |
| EditorSearchHeader | پنل جست‌وجو | از موتور جست‌وجوی کد مجزا بماند |
| ElementInspectorPreviewBridge | Preview Builder | فقط در Preview تزریق شود |
| ElementInspectorSourceResolver | Element Inspector | ورودی و خروجی ساختاریافته حفظ شود |
| EDITOR_INTELLISENSE_DATA | Suggestions، Word Tree، Quick Insert، Settings | منبع واحد داده باقی بماند |
| EDITOR_QUICK_INSERT | هسته و نوار درج سریع | API فعلی هنگام انتقال حفظ شود |
| ProjectI18n | تمام Featureها | API ترجمه مشترک باقی بماند |
| SuggestionWordManager | مدیریت بانک پیشنهادها | API open/refresh حفظ شود |
| EditorBackupTools | ابزارهای Backup | قرارداد عمومی بررسی و حفظ شود |

هر Feature جدید باید API عمومی محدود و نسخه‌پذیر داشته باشد؛ متغیرهای داخلی برای سایر فایل‌ها منتشر نشوند.

## ۱۵. رویدادهای فعلی

این رویدادها بخشی از قرارداد ارتباطی هستند:

- editor:sourcechange
- editor-refresh-preview
- editor-settings-change
- editor-font-size-change
- editor-split-ratio-change
- editor-language-change
- editor-quick-insert-change
- editor-open-quick-insert-manager
- workspace-drawer-open

برای هر رویداد باید در مستندات پیاده‌سازی ثبت شود:
- چه ماژولی منتشرکننده است؟
- چه ماژول‌هایی دریافت می‌کنند؟
- شکل event.detail چیست؟
- آیا رویداد sync است یا پس از تغییر DOM؟
- آیا چند بار منتشرشدن آن مجاز است؟

تغییر نام یا شکل detail بدون اصلاح همه مصرف‌کننده‌ها ممنوع است.

## ۱۶. کلیدهای مهم ذخیره‌سازی

کلیدهای زیر در کد فعلی استفاده می‌شوند. آن‌ها را بر اساس نقش از هم جدا کنید؛ وجود یک کلید در این فهرست به‌تنهایی به معنی فعال‌بودن مسیر نوشتن آن نیست.

**پروژه و بازیابی:**
- `html-editor-project-v3` — محل ذخیره پروژه جاری.
- `html-editor-project-v3-recovery` — نگهداری نسخه خام بازیابی، از جمله داده خراب یا نسخه قبلی قبل از ارتقای Starter.
- `html-editor-code-v2` — قالب قدیمی‌تر `{html, css, js}` که هنوز برای مهاجرت خوانده می‌شود؛ تا زمانی که مهاجرت و بازیابی داده‌های قدیمی لازم است، حذف نشود.

**تنظیمات و ظاهر:**
- `html-editor-settings-v1` — تنظیمات فعلی.
- `html-editor-appearance-v1` — کلید قدیمی سازگاری برای بازیابی تنظیمات ظاهر.
- `html-editor-font` — اندازه فونت و fallback قدیمی تنظیمات.
- `html-editor-split-pos` — نسبت تقسیم فضای کاری و fallback تنظیمات.
- `html-editor-tab` — زبانه فعال.
- `html-editor-file-explorer-collapsed` — وضعیت پنل فایل‌منیجر.

**کتابخانه‌ها و پیشنهادها:**
- `html-editor-libs-v1` — کتابخانه‌های ذخیره‌شده.
- `html-editor-suggestion-manager-v1` — بانک‌های سفارشی پیشنهادها.
- `html-editor-suggestion-manager-ui-v1` — ترجیحات رابط مدیریت پیشنهادها.
- `html-editor-quick-insert-v1` — موارد درج سریع سفارشی.
- `html-editor-quick-insert-builtins-v1` — تنظیمات موارد درج سریع داخلی.

**زبان:**
- `editor-v-language` — زبان رابط کاربری.

کلیدهای `sessionStorage` مربوط به روند بازیابی Backup نیز باید حفظ شوند:
- `editor-backup-project-restore-v1` — علامت موقت جلوگیری از ارتقای خودکار Starter پس از Restore.
- `editor-backup-restore-result-v1` — نتیجه موقت عملیات بازیابی.

پیش از حذف هر کلید قدیمی، تمام مسیرهای خواندن/نوشتن، Backup/Restore و مهاجرت‌های سازگاری بررسی شوند. تغییر نام یا schema بدون migration آزموده‌شده ممنوع است.

---

# بخش هفتم — ترتیب بارگذاری و ساخت خروجی

# ۱۷. ترتیب فایل‌های JavaScript

`index.html` اسکریپت‌ها را مستقیم و ترتیبی بارگذاری می‌کند. هر منبع جدید باید در همان مرحله‌ای که ساخته می‌شود در HTML و manifest ثبت شود؛ فاز ۱۶ فقط بازبینی نهایی این قرارداد است و ثبت فایل‌ها را تا آن زمان عقب نمی‌اندازد. در این معماری:

1. فایل‌های داده باید پیش از مصرف‌کننده‌های داده باشند.
2. ماژول‌های عمومی باید قبل از script.js تعریف شوند، اگر هسته هنگام init به API آن‌ها نیاز دارد.
3. script.js پس از APIهای مورد نیازش بارگذاری شود.
4. Featureهایی که به API عمومی هسته وابسته‌اند، بعد از script.js باقی بمانند.
5. i18n باید پس از بارگذاری localeهای فارسی و انگلیسی اجرا شود.
6. ترتیب آرایه scriptFiles در scripts/build-test-editor.mjs باید با ترتیب واقعی index.html یکی باشد.

در حال حاضر سازنده نسخه تک‌فایلی ترتیب منابع را دقیق کنترل می‌کند؛ این کنترل نباید دور زده شود.

# ۱۸. ترتیب CSS

- style.css فایل پایه است.
- CSS مستقل Featureها پس از استایل پایه و بر اساس نیاز cascade بارگذاری می‌شوند.
- هر فایل CSS جدید هم‌زمان با همان انتقال در `index.html` و در `cssFiles` و `expectedAssetOrder` سازنده ثبت شود؛ فاز نهایی فقط تطبیق دوباره را انجام می‌دهد.
- CSS تکراری یا override ناخواسته نباید در دو فایل باقی بماند.

# ۱۹. دو سازنده موجود

## build-test-editor.mjs

این اسکریپت:
- HTML و فایل‌های CSS/JS محلی را می‌خواند.
- وجود و ترتیب منابع را کنترل می‌کند.
- CSS و JavaScript را در یک HTML قرار می‌دهد.
- ارجاع‌های محلی را حذف و embedding را اعتبارسنجی می‌کند.
- index-test-etitor.html را می‌سازد.

این فایل حفاظت‌شده است؛ فقط برای اضافه‌کردن فایل‌های منبع و هماهنگی ترتیب مجاز به اصلاح است.

## build-cloudflare-pages.mjs

این اسکریپت:
- فقط پوشه `dist/` را پاک و دوباره ایجاد می‌کند.
- `index.html`، `style.css`، `script.js`، `locales/` و `src/` را کپی می‌کند؛ کپی `src/` به‌صورت بازگشتی است.
- مسیرهای `.gitkeep` و READMEهای داخل شاخه‌های runtime را از کپی کنار می‌گذارد.
- فهرست `requiredFiles` را برای چند منبع ضروری کنترل می‌کند.
- مسیرهای غیر runtime مانند `.github`، `docs`، `scripts` و فایل‌های package را نباید در `dist/` ببیند.

**نکته مهم:** کپی بازگشتی `src/` به‌معنی کنترل کامل همه فایل‌های جدید نیست. فهرست `requiredFiles` فعلی فقط چند فایل مشخص را بررسی می‌کند؛ هرگاه یک فایل جدید برای اجرای برنامه در خروجی Cloudflare ضروری شد، باید علاوه بر بررسی وجود آن در `dist/`، درباره افزودن آن به `requiredFiles` نیز تصمیم صریح گرفته شود. پس از هر انتقال، مسیر و محتوای فایل جدید در `dist/` کنترل شود.

# ۲۰. گردش‌کارهای GitHub

## deploy-pages.yml

در حال حاضر GitHub Pages با Jekyll ساخته می‌شود. این workflow دستور build:pages را اجرا نمی‌کند. اگر زمانی انتشار از dist انجام شود، تغییر workflow باید جداگانه طراحی و آزمون شود.

## company-delivery.yml

این workflow دستی است و پس از تأیید ورودی کاربر، نسخه مستقل را با scripts/build-test-editor.mjs می‌سازد و برای تحویل ایمیلی آماده می‌کند. هر تغییر در ترتیب embedding باید این گردش‌کار را نیز حفظ کند.

نسخه actionها در workflowها با SHA pin شده‌اند؛ تغییر آن‌ها جزو سامان‌دهی داخلی کد نیست و باید جداگانه بررسی امنیتی شود.

---

# بخش هشتم — آزمون و کنترل کیفیت

# ۲۱. وضعیت فعلی تست

در package.json فعلی اسکریپت test وجود ندارد و در درخت مخزن هم پوشه یا فایل آزمون خودکار مشخصی ثبت نشده است.

پس برنامه باید به‌صورت تدریجی زیرساخت آزمون را اضافه کند، نه اینکه وجود تست‌هایی را فرض کند که هنوز در مخزن نیستند.

## ۲۱.۱. ساختار پیشنهادی آینده

    tests/
      unit/
        shared/
        editor/
        suggestions/
        preview/
      integration/
        storage/
        backup-restore/
        export/
      browser/
        workspace/
        editor/
        preview/
        mobile/

این مسیرها پیشنهاد آینده‌اند و در حال حاضر وجود ندارند.

## ۲۱.۲. ترتیب افزودن تست

1. توابع خالص مثل markup parsing، filename validation و syntax highlighting با node:test آزموده شوند.
2. عملیات ذخیره و تبدیل داده با ورودی/خروجی ساختاریافته آزموده شوند.
3. Featureهای DOM-dependent با مرورگر واقعی بررسی شوند.
4. جریان‌های مهم Backup/Restore و Export تست یکپارچه داشته باشند.
5. در صورت انتخاب Playwright یا ابزار مشابه، هزینه و نیاز به dependency جدید قبل از افزودن ارزیابی شود.

## ۲۱.۳. آزمون‌های اجباری هر مرحله

پس از هر انتقال:

    node --check script.js
    node --check PATH/TO/NEW-FILE.js
    npm run build:main
    npm run build:pages
    git diff --check

علاوه بر آن:
- index.html در مرورگر اجرا شود.
- نسخه index-test-etitor.html جداگانه اجرا شود.
- Console از نظر خطای جدید بررسی شود.
- تغییرات ذخیره‌نشده، ذخیره خودکار و بارگذاری مجدد آزمایش شوند.
- ظاهر دسکتاپ و موبایل بررسی شود.
- تنظیمات روشن/تیره و زبان فارسی/انگلیسی بررسی شود.
- قابلیت منتقل‌شده و مصرف‌کننده‌های آن با هم آزمایش شوند.

موفقیت دستور build به‌تنهایی اثبات سلامت رفتار برنامه نیست.

---

# بخش نهم — برنامه نظم‌دهی کلی مخزن

# ۲۲. اقدام‌هایی که پس از ماژولارشدن کد انجام می‌شوند

| موضوع | اقدام |
|---|---|
| README.md | بازسازی درخت پوشه‌ها و ثبت معماری جدید |
| style.css | کاهش مسئولیت استایل‌های Feature و حذف overrideهای تکراری |
| index.html | ثبت گروه‌بندی روشن منابع و مالکیت DOM |
| package.json | افزودن check/test فقط پس از آماده‌شدن اسکریپت‌ها |
| tests/ | ایجاد تست‌های خالص و سپس تست‌های مرورگر |
| docs/architecture | نگهداری یک سند جامع و حذف تکرار اسناد متناقض |
| docs/gitnexus-graph.json | تولید مجدد پس از تغییرهای ساختاری مهم |
| .gitignore | بررسی پوشش خروجی‌ها، تست‌ها و فایل‌های محلی |
| scripts | حفظ دو سازنده فعلی؛ هر ابزار جدید با کاربرد مشخص اضافه شود |
| .github/workflows | تغییر فقط در صورت نیاز واقعی انتشار یا اجرای CI |

# ۲۳. مواردی که فعلاً نباید انجام شوند

- بازنویسی کامل برنامه در یک commit
- انتقال همه توابع script.js بدون قرارداد API
- ادغام جست‌وجوی سربرگ با جست‌وجوی داخل کد
- ایجاد نسخه دوم از داده‌های پیشنهاد
- ایجاد رندرر دوم برای FileManager
- تغییر کلیدهای localStorage
- حذف یا جایگزینی EditorBackupAPI
- حذف اعتبارسنجی پیام‌های iframe
- کپی‌کردن توابع مشترک Paste و DocumentBuilder
- شکستن index.html بدون فرایند build مشخص
- حذف فایل‌های .gitkeep صرفاً برای تمیزکردن ظاهر درخت
- ویرایش دستی docs/gitnexus-graph.json
- ویرایش مستقیم index-test-etitor.html
- حذف یا تضعیف ابزار ساخت نسخه تک‌فایلی

# ۲۴. فایل‌های حفاظت‌شده قطعی

این موارد باید در تمام مراحل باقی بمانند:

- tools/build-single-file.js
- scripts/build-test-editor.mjs
- tools/DO_NOT_DELETE.txt
- script.js

قواعد:
- سه فایل اول هرگز حذف، جابه‌جا یا rename نشوند.
- scripts/build-test-editor.mjs فقط با حفظ وظیفه فعلی و ترتیب دقیق منابع قابل اصلاح است.
- script.js هسته و نقطه ورود باقی می‌ماند؛ حتی اگر بسیار کوچک‌تر شود.
- خروجی تک‌فایلی نباید جای فایل‌های منبع را بگیرد.
- هیچ commit مربوط به سامان‌دهی نباید این موارد را حذف کند.

---

# بخش دهم — ترتیب کلان اجرای پروژه

# ۲۵. جایگاه نقشه راه و ترتیب اجرایی

این سند دیگر جدول زمان‌بندی یا اولویت مستقل نگهداری نمی‌کند. **تنها مرجع معتبر ترتیب، اولویت، وابستگی و شماره فازها** سند [نقشه راه اجرایی ماژولارکردن پروژه](implementation-roadmap.md) است.

برای جلوگیری از چندگانگی دستورالعمل‌ها:
- شماره فازها و اولویت‌ها را از نقشه راه بخوانید؛ جدول قدیمی یا ترتیب تاریخی این سند مجوز شروع کار نیست.
- ریزمرحله‌ها، فایل‌های مجاز و معیار پذیرش را از [راهنمای اجرایی مرحله‌به‌مرحله](step-by-step-implementation-runbook.md) بگیرید.
- مرز قابلیت‌ها و فایل‌های قابل حفظ را از [ممیزی جامع تفکیک قابلیت‌ها](feature-separation-inventory.md) بگیرید.
- CSS و تست‌های مربوط به هر قابلیت را بی‌دلیل تا انتهای پروژه عقب نیندازید؛ زمان اجرای آن‌ها تابع دروازه‌ها و معیارهای نقشه راه و Runbook است.

# ۲۶. روش Git برای هر فاز

هر فاز باید commit مستقل داشته باشد:

1. پیش از شروع، git status بررسی شود.
2. فقط فایل‌های همان فاز تغییر کنند.
3. فایل‌های stage شده به‌صورت صریح بررسی شوند.
4. git diff و git diff --check اجرا شوند.
5. تست و build انجام شود.
6. commit با پیام روشن ثبت شود.
7. پس از اطمینان، push انجام شود.
8. در صورت شکست آزمون، فقط همان فاز اصلاح یا بازگردانی شود.

از git add . و git add -A برای commitهای مرحله‌ای استفاده نشود.

پس از هر تغییر معماری مهم:
- GitNexus دوباره analyze شود.
- گراف تازه تولید شود.
- JSON parse و تعداد nodes/relationships بررسی شود.
- گراف قدیمی به‌عنوان نمای فعلی کد معرفی نشود.

# ۲۷. اولین اقدام مجاز

اولین اقدام، اجرای کامل فاز صفر نقشه راه و ثبت خط مبنا طبق Runbook است. تا زمانی که فاز صفر پذیرفته نشده، هیچ کد اجرایی جابه‌جا یا بازنویسی نشود.

پس از پذیرش فاز صفر، تنها تغییر کد مجاز، انتقال منطق موجود Syntax Highlighter به `src/features/editor/syntax-highlighter.js` طبق فاز یک Runbook است؛ بدون بازنویسی الگوریتم و بدون انتقال هم‌زمان قابلیت دیگر.

---



## ۲۸. راهنمای خردمرحله‌ای عملیات

برای جلوگیری از تفسیر آزاد مراحل و انجام چند تغییر هم‌زمان، اجرای نقشه راه باید طبق چک‌لیست شناسه‌دار سند [راهنمای اجرایی مرحله‌به‌مرحله](step-by-step-implementation-runbook.md) باشد. هر ریزمرحله در آن سند هدف، کارهای محدود، فایل‌های مجاز، خروجی قابل بررسی و معیار پذیرش دارد. عبور به ریزمرحله بعدی فقط پس از موفقیت آزمون‌های همان مرحله مجاز است. جدول‌های این سند معماری و فهرست فایل‌ها را مشخص می‌کنند؛ راهنمای اجرایی ترتیب و جزئیات اقدام را.

**قاعده تکمیلی:** هر مرحله اجرایی باید با یک تغییر رفتاری/ساختاری محدود انجام شود. انتقال هم‌زمان چند Feature، تغییر قرارداد ذخیره‌سازی، اصلاح ظاهر و بازنویسی API در یک commit مجاز نیست. جزئیات مجوز تغییر فایل‌های حفاظت‌شده در بخش ۲۴ و راهنمای اجرایی آمده است.

## ۲۹. ممیزی جامع تفکیک قابلیت‌ها

سند [ممیزی جامع تفکیک قابلیت‌ها](feature-separation-inventory.md) فقط `script.js` را بررسی نمی‌کند؛ ماژول‌های بزرگ موجود در `src/features/` و `src/shared/`، فرهنگ‌های ترجمه، CSSهای هم‌پوشان و markup صفحه را نیز پوشش می‌دهد. در آن نامزدها به «تفکیک لازم»، «تفکیک مشروط» و «حفظ به‌صورت مستقل» تقسیم شده‌اند.

**قاعده استفاده:** پیش از افزودن هر ماژول جدید، ابتدا بررسی شود آیا همان مسئولیت در فایل موجودی وجود دارد. مقصد پیشنهادی به‌تنهایی مجوز ایجاد فایل نیست؛ API، caller، مالک داده و آزمون پذیرش باید قبل از انتقال مشخص شوند. عملیات تکمیلی M1 تا M9 در راهنمای اجرایی ثبت شده‌اند.

**تعریف پایان سامان‌دهی:** تمام فایل‌های فعال مخزن مالکیت روشن دارند؛ قابلیت‌های مستقل API مشخص دارند؛ script.js هسته هماهنگ‌کننده است؛ CSS و HTML مالکیت قابل‌فهم دارند؛ داده‌های محلی و APIهای عمومی حفظ شده‌اند؛ دو سازنده و workflowهای موجود کار می‌کنند؛ تست‌ها و README با ساختار واقعی هماهنگ‌اند؛ و هیچ فایل حفاظت‌شده‌ای حذف نشده است.
