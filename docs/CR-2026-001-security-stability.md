# Change Request CR-2026-001 — Security and Stability Hardening

## فارسی

### وضعیت
**تأییدشده — پیاده‌سازی در حال انجام؛ راستی‌آزمایی در انتظار**

این سند مجوز اجرای خودکار همهٔ موارد نیست. موارد مربوط به تنظیمات امنیتی GitHub، مجوزها و تغییرات زیرساختی باید در زمان اجرا جداگانه تأیید شوند.

### مبنای بررسی
- Repository: `alfamaniya/Editor-html-css-js`
- Branch مبنا: `main`
- Commit مبنا: `26e05a374469e417b776bfe835944c0b45ddd999`
- تاریخ تهیه: 2026-12-12
- روش: بررسی ایستای سورس و تنظیمات قابل مشاهدهٔ GitHub؛ بدون تغییر کد و بدون اجرای محلی تست‌ها.

### نیازمندی فعلی و تغییر پیشنهادی
- فعلی: پروژه دارای Backup/Restore، بانک‌های پیشنهاد سفارشی، Preview مبتنی بر iframe و CI فعال است؛ با این حال چند نقطهٔ مرزی نیازمند سخت‌سازی و تست رگرسیون دقیق‌تر هستند.
- پیشنهادی: اصلاح اعتبارسنجی مقصد بانک‌های سفارشی، تکمیل رفتار صفحه‌کلید پنجرهٔ Word Tree، بازبینی قرارداد پیام‌های Preview و ارتقای سخت‌گیری CI و GitHub با کنترل تغییرات مجزا.

### دلیل و هدف
کاهش احتمال فساد داده در ورودی‌های دست‌کاری‌شده، بهبود دسترس‌پذیری تعاملات مودال، روشن‌تر کردن مرز اعتماد Preview و کاهش ریسک زنجیرهٔ تأمین و انتشار.

### یافته‌های مستند و محدودهٔ کار

#### CR-001-A — اعتبارسنجی ناکافی مسیر مقصد بانک سفارشی
**اولویت پیشنهادی: P2 — Medium**

- فایل‌ها:
  - `src/features/backup-restore/backup-restore.js`
  - `src/features/suggestions/manager/suggestion-manager.js`
  - `scripts/check-backup-restore.mjs`
- شاهد:
  - اعتبارسنجی `bank.target` در `normalizeBanks()` یک الگوی کلی برای مسیرهای آغازشونده با `html`، `css` یا `js` می‌پذیرد.
  - در `targetList()`، بخش `cssValues.<property>` مستقیماً به‌عنوان کلید روی `data.cssValues` نوشته می‌شود.
  - ترکیب این دو مسیر، مقدارهایی مانند `cssValues.__proto__` را از مسیر Import قابل بررسی می‌کند و می‌تواند prototype شیء محلی `cssValues` را تغییر دهد. این یافته به معنی اثبات prototype pollution سراسری در `Object.prototype` نیست.
- تغییر پیشنهادی:
  1. تعریف allowlist دقیق برای مقصدهای قابل پشتیبانی یا اعتبارسنجی جداگانهٔ نام property.
  2. رد کلیدهای رزروشده مانند `__proto__`، `prototype` و `constructor` در تمام مسیرهای مقصد، نه فقط در کلیدهای داده.
  3. جلوگیری از assignment ناامن به کلیدهای ویژه؛ در صورت نیاز استفاده از ساختار دادهٔ بدون prototype.
  4. افزودن تست منفی برای Import فایل پشتیبان دست‌کاری‌شده و اطمینان از عدم تغییر دادهٔ معتبر موجود.
- معیار پذیرش:
  - [ ] مقصدهای معتبر فعلی بدون تغییر رفتار کار کنند.
  - [ ] مقصدهای دارای کلید رزروشده رد شوند.
  - [ ] پس از Import نامعتبر، prototype و داده‌های بانک‌های اصلی و سفارشی دست‌نخورده بمانند.
  - [ ] `npm test` پس از افزودن تست‌ها موفق باشد.

#### CR-001-B — تکمیل مدیریت فوکوس در Word Tree
**اولویت پیشنهادی: P2 — Medium**

- فایل‌ها:
  - `index.html`
  - `src/features/word-tree/word-tree.js`
  - `src/features/workspace/toolbar/toolbar-sidebar.js`
  - در صورت نیاز: فایل CSS مرتبط با Word Tree
- شاهد:
  - پنجرهٔ `wordTreeModal` با `role="dialog"` و `aria-modal="true"` تعریف شده است.
  - هنگام بازشدن، فوکوس به دکمهٔ بستن منتقل و هنگام بسته‌شدن به عنصر فراخوان بازگردانده می‌شود.
  - در منطق صفحه‌کلید بررسی‌شده، Escape مدیریت می‌شود؛ چرخهٔ فوکوس Tab/Shift+Tab در محدودهٔ مودال به‌صورت صریح پیاده‌سازی نشده است.
- تغییر پیشنهادی:
  1. افزودن Focus Trap برای پنجرهٔ درخت.
  2. مدیریت درست مودال جزئیاتِ تو در تو؛ هنگام باز بودن جزئیات، فوکوس نباید به محتوای پشت آن منتقل شود.
  3. حفظ رفتار فعلی Escape و بازگرداندن فوکوس به عنصر مناسب.
  4. جلوگیری از فوکوس روی عناصر پنهان یا غیرفعال.
- معیار پذیرش:
  - [ ] Tab و Shift+Tab در هر دو جهت داخل مودال فعال باقی بمانند.
  - [ ] در مودال جزئیات، فوکوس در همان لایه محدود باشد.
  - [ ] Escape مودال بالایی را ببندد و فوکوس را به عنصر قبلی بازگرداند.
  - [ ] باز و بسته کردن مکرر مودال listener تکراری ایجاد نکند.
  - [ ] بررسی دستی با صفحه‌کلید و صفحه‌خوان در محیط قابل دسترس انجام و نتیجه ثبت شود.

#### CR-001-C — بازبینی قرارداد پیام‌های Preview و iframe
**اولویت پیشنهادی: P2 — Review required**

- فایل‌ها:
  - `script.js`
  - در صورت نیاز: تست‌های مرتبط در `scripts/`
- شاهد:
  - Preview با `iframe.srcdoc` ساخته می‌شود و iframe دارای sandbox است.
  - Listener صفحهٔ اصلی، `event.source` را با `outputFrame.contentWindow` تطبیق می‌دهد؛ پیام‌های خطا و ذخیره را بر اساس فیلدهای `editorError` و `editorSave` پردازش می‌کند.
  - کد داخل Preview از `parent.postMessage(..., "*")` استفاده می‌کند. به‌دلیل sandbox و opaque origin، افزودن یک بررسی سادهٔ `event.origin` به‌تنهایی راهکار قابل اتکایی نیست.
- تغییر پیشنهادی:
  1. قرارداد پیام‌ها به شکل صریح و محدود تعریف شود؛ نوع، فیلدها، نوع داده و طول پیام اعتبارسنجی شود.
  2. پیام‌های غیرشناخته‌شده، داده‌های غیرمتنی و payloadهای بیش از حد بزرگ نادیده گرفته شوند.
  3. بررسی شود آیا پیام `editorSave` باید از Preview قابل درخواست باشد یا می‌توان رفتار ذخیره را با مسیر کم‌اختیارتر پیاده کرد.
  4. راهکار انتخابی باید با اجرای JavaScript دلخواه کاربر در Preview سازگار باشد و نباید ادعای جداسازی امنیتی کامل ایجاد کند.
- معیار پذیرش:
  - [ ] فقط پیام‌های مستند و موردنیاز پردازش شوند.
  - [ ] پیام نامعتبر یا ناشناخته باعث خطای صفحهٔ اصلی نشود.
  - [ ] نمایش خطا و میان‌بر ذخیرهٔ مورد انتظار همچنان کار کنند.
  - [ ] محدودیت‌های امنیتی Preview در مستندات روشن بیان شوند.
- یادداشت ریسک: اجرای کد کاربر در Preview یک قابلیت عمدی محصول است؛ این CR نباید بدون تصمیم معماری جداگانه، قابلیت اجرای کد یا رفتار سازگار با آن را حذف کند.

#### CR-001-D — به‌روزرسانی Runtime و سخت‌سازی GitHub Actions
**اولویت پیشنهادی: P2 — Supply-chain / CI**

- فایل‌ها:
  - `.github/workflows/check-index.yml`
  - `.github/workflows/deploy-pages.yml`
  - `.github/workflows/company-delivery.yml`
- شاهد:
  - Workflow کیفیت از `actions/checkout@v4` و `actions/setup-node@v4` استفاده می‌کند و Node.js را روی نسخهٔ 20 تنظیم کرده است.
  - Workflowهای دیگر نیز از Actionهای نسخه‌بندی‌شده با Tag استفاده می‌کنند.
- تغییر پیشنهادی:
  1. انتقال Node.js به نسخهٔ LTS پشتیبانی‌شده در زمان اجرا، پس از بررسی سازگاری Runner و ابزارهای موجود.
  2. بررسی نسخه و وضعیت نگهداری هر Action و Pin کردن Actionهای ثالث به SHA کامل commit معتبر.
  3. حفظ کمترین سطح دسترسی ممکن برای هر Workflow و بررسی مجدد permissionهای موجود.
  4. حفظ ترتیب Build، Quality Checks و Deploy؛ تغییر رفتار انتشار خارج از این CR است مگر با تأیید جداگانه.
- معیار پذیرش:
  - [ ] نسخهٔ Node انتخاب‌شده در زمان اجرا پشتیبانی‌شده باشد.
  - [ ] Actionهای ثالث به SHA کامل و نسخهٔ قابل ردیابی متصل باشند.
  - [ ] همهٔ Workflowهای متأثر با موفقیت اجرا شوند.
  - [ ] هیچ Secret یا مقدار حساس وارد فایل یا Log نشود.

#### CR-001-E — حفاظت شاخهٔ اصلی و کنترل Merge
**اولویت پیشنهادی: P1 — Repository governance**

- محدوده: تنظیمات Repository در GitHub؛ فایل سورس ندارد.
- شاهد: در زمان تهیهٔ این سند، شاخهٔ `main` محافظت‌شده نبود و Ruleset فعالی مشاهده نشد.
- تغییر پیشنهادی:
  1. الزام Pull Request برای تغییرات `main).
  2. الزام موفقیت Quality Checks پیش از Merge.
  3. جلوگیری از Force Push و حذف شاخهٔ اصلی.
  4. تعیین تعداد Review موردنیاز متناسب با شیوهٔ نگهداری پروژه.
- معیار پذیرش:
  - [ ] تنظیمات پیشنهادی با مالک Repository بررسی شوند.
  - [ ] کاربر صریحاً تنظیمات Branch Protection/Ruleset را تأیید کند.
  - [ ] پس از تأیید، یک PR آزمایشی بدون Merge برای بررسی اثر قواعد استفاده شود.
- محدودیت اختیار: تغییر Branch Protection، Ruleset یا مجوزهای Repository در این CR صرفاً پیشنهاد است و به تأیید جداگانه و صریح نیاز دارد. هیچ تنظیمی با ایجاد این سند تغییر نمی‌کند.

#### CR-001-F — افزایش اطمینان تست‌های مرورگری
**اولویت پیشنهادی: P2 — Verification**

- فایل‌های احتمالی:
  - `scripts/`
  - `.github/workflows/check-index.yml`
  - مستندات تست
- وضعیت فعلی: تست‌های موجود عمدتاً checkهای Node/static هستند؛ اجرای واقعی مرورگر در ممیزی انجام نشده است.
- تغییر پیشنهادی:
  1. تعریف سناریوهای دستی/مرورگری برای Preview، Import/Restore، Word Tree، File Manager و تغییر زبان.
  2. ابتدا بررسی امکان استفاده از ابزارهای موجود؛ افزودن Dependency یا سرویس جدید فقط پس از پیشنهاد و تأیید.
  3. افزودن تست خودکار مرورگر فقط در صورت تصویب ابزار و هزینهٔ نگهداری آن.
- معیار پذیرش:
  - [ ] سناریوهای حیاتی و مراحل بازتولید مستند شوند.
  - [ ] نتایج PASS/FAIL/SKIPPED/NOT RUN همراه با محیط اجرا ثبت شوند.
  - [ ] تست جدید در CI قابل تکرار باشد یا دلیل اجرای دستی آن مستند شود.

### خارج از محدوده
- بازنویسی معماری `script.js` یا مهاجرت موتور ویرایش.
- تغییر طراحی کلی UI یا افزودن قابلیت محصول.
- افزودن Framework، Dependency یا سرویس تست جدید بدون تأیید.
- تغییر Secrets، دسترسی‌ها، محیط‌های Deployment یا تنظیمات حساس GitHub.
- Merge، Release یا Deploy.
- تغییرات گستردهٔ SEO، License و مستندسازی عمومی؛ این موارد می‌توانند Change Request مستقل داشته باشند.

### ترتیب اجرای پیشنهادی
1. CR-001-A: اصلاح مسیر مقصد بانک سفارشی و تست منفی.
2. CR-001-B: تکمیل Focus Management و تست صفحه‌کلید.
3. CR-001-C: تثبیت قرارداد پیام Preview پس از تصمیم فنی.
4. CR-001-D: ارتقای Node و سخت‌سازی Workflowها.
5. CR-001-F: تکمیل سناریوهای تست مرورگر و اجرای Regression.
6. CR-001-E: تنظیم Branch Protection فقط پس از تأیید جداگانهٔ مالک Repository.

### مزایا، معایب و جایگزین‌ها
- مزایا: کاهش ریسک فساد داده، تعامل قابل دسترس‌تر، قرارداد ارتباطی روشن‌تر و CI قابل اتکاتر.
- معایب/هزینه: نیاز به تست رگرسیون برای Backup/Restore و Preview؛ احتمال تغییر رفتار کلیدهای سفارشی قدیمی؛ هزینهٔ نگهداری تست مرورگری.
- جایگزین: فقط اجرای CR-001-A و CR-001-B به‌عنوان بستهٔ حداقلی، سپس ارزیابی مجدد سایر موارد.

### ریسک، هزینه و برنامهٔ بازگشت
- ریسک اصلی: رد شدن بانک‌های سفارشی قدیمی که از مسیر مقصد نامعتبر استفاده می‌کنند؛ پیش از رد، باید امکان مهاجرت امن یا پیام خطای قابل فهم بررسی شود.
- ریسک Preview: تغییر قرارداد پیام ممکن است میان‌بر Ctrl+S یا گزارش خطا را مختل کند؛ تست رگرسیون لازم است.
- ریسک CI: ارتقای Node/Actions ممکن است با Runner یا Workflowهای جانبی ناسازگار باشد.
- برآورد effort: متوسط؛ برآورد دقیق پس از طراحی جزئی هر مورد.
- Rollback: هر دسته در Commit مستقل؛ در صورت شکست تست یا رفتار محصول، Revert همان Commit و بازاجرای CI. تغییرات Repository Settings باید جداگانه قابل بازگردانی و مستند باشند.

### معیارهای پذیرش کلی
- [ ] هر یافته با تست بازتولیدپذیر یا بررسی مستند تأیید شود.
- [ ] تغییرات در واحدهای کوچک و قابل بازبینی انجام شوند.
- [ ] هیچ Dependency جدید بدون تأیید اضافه نشود.
- [ ] تست‌های موجود و جدید اجرا و نتیجهٔ هرکدام گزارش شود.
- [ ] خروجی standalone با manifest فعلی ساخته و بررسی شود.
- [ ] مستندات مرتبط با تغییرات به‌روز شوند.
- [ ] هیچ Merge، Release، Deploy یا تغییر تنظیمات حساس بدون تأیید جداگانه انجام نشود.

### وضعیت اجرای CR-001-A
- [x] اعتبارسنجی مقصد بانک سفارشی در Import با allowlist مسیرهای پشتیبانی‌شده و تطبیق زبان
- [x] رد کلیدهای رزروشده و مسیرهای چندبخشی/نامعتبر
- [x] سخت‌سازی resolve مقصد در مدیریت پیشنهادها و حذف assignment مستقیم به کلید ورودی CSS
- [x] افزودن تست‌های منفی برای `__proto__`، `prototype`، `constructor`، ناسازگاری زبان و مسیرهای چندبخشی
- [ ] اجرای `npm test` و بررسی خروجی Build — هنوز اجرا نشده؛ محیط اجرا به GitHub دسترسی شبکه ندارد
- وضعیت کد: پیاده‌سازی ثبت شده روی شاخهٔ کاری؛ تأیید نهایی پس از اجرای تست‌ها

### وضعیت اجرای CR-001-B
- [x] افزودن Focus Trap برای مودال اصلی Word Tree با پشتیبانی از Tab و Shift+Tab
- [x] محدود کردن فوکوس به مودال جزئیات هنگام باز بودن لایهٔ تو در تو
- [x] حفظ رفتار Escape و ترتیب بستن مودال بالایی پیش از مودال اصلی
- [x] نادیده گرفتن کنترل‌های غیرفعال، پنهان، خارج از ترتیب Tab و فاقد layout؛ پشتیبانی از عنصر بومی `summary` نیز در ترتیب فوکوس لحاظ شد
- [x] افزودن تست رگرسیون مستقل و اتصال آن به `npm test`
- [ ] اجرای تست خودکار و بررسی دستی صفحه‌کلید/صفحه‌خوان — هنوز اجرا نشده؛ محدودیت دسترسی شبکه مانع دریافت مخزن برای اجرای محلی است
- وضعیت کد: پیاده‌سازی ثبت شده روی شاخهٔ کاری؛ راستی‌آزمایی نهایی در انتظار

### وضعیت اجرای CR-001-C
- [x] تعریف قرارداد پیام نسخه‌دار برای `editor:error` و `editor:save`
- [x] بررسی منبع پیام با `event.source` و رد منبع دیگر
- [x] اعتبارسنجی نوع، نسخه، فیلدهای دقیق و طول پیام خطا
- [x] حفظ میان‌بر Ctrl/Cmd+S با ارسال پیام فقط برای رویداد صفحه‌کلید trusted
- [x] افزودن تست رگرسیون قرارداد پیام و اتصال آن به `npm test`
- [x] مستندسازی محدودیت opaque origin و این واقعیت که JavaScript کاربر می‌تواند مستقیماً `parent.postMessage` را فراخوانی کند
- [ ] اجرای تست خودکار و بررسی دستی Preview — هنوز اجرا نشده؛ محدودیت دسترسی شبکه مانع اجرای محلی است
- تصمیم فنی: درخواست ذخیره حفظ شد تا میان‌بر Ctrl/Cmd+S هنگام فوکوس Preview کار کند؛ این پیام فقط `saveCode()` را روی محتوای فعلی ویرایشگر اجرا می‌کند و نباید مرز امنیتی مستقل تلقی شود.

### وضعیت اجرای CR-001-D
- [x] بررسی چرخهٔ پشتیبانی Node.js؛ نسخهٔ 26 در تاریخ اجرای این CR شاخهٔ Active LTS است.
- [x] ارتقای Workflow کنترل کیفیت به Node.js 26 و pin کردن `actions/checkout` و `actions/setup-node` با SHA کامل
- [x] ارتقای Workflow تحویل ایمیل به Node.js 26 و pin کردن Checkout، Setup Node، Upload/Download Artifact و Send Mail با SHA کامل
- [x] ارتقا و pin کردن Checkout، Configure Pages، Jekyll Build Pages، Upload Pages Artifact و Deploy Pages در Workflow انتشار Pages
- [x] بازبینی مجوزها؛ فقط `contents: read`، `pages: write` و `id-token: write` موجود حفظ شدند؛ بر اساس مستند رسمی Deploy Pages نیازی به افزودن `actions: read` نیست
- [x] افزودن تست قراردادی برای pin کامل SHA، نسخه Node و مجوزهای Workflow و اتصال آن به `npm test`
- [ ] اجرای تست‌ها و CI — هنوز اجرا نشده است
- وضعیت اثر جانبی: هیچ ایمیلی ارسال و هیچ انتشار Pages انجام نشده است.

### وضعیت اجرای CR-001-E و CR-001-F
- CR-001-E: [ ] تنظیمات Branch Protection/Ruleset تغییر نکرده‌اند؛ این اقدام طبق سند به تأیید جداگانه و صریح مالک Repository نیاز دارد.
- CR-001-F: [x] سناریوهای دستی مرورگر برای Preview، Backup/Restore، Word Tree، File Manager و تغییر زبان در `docs/testing/browser-regression-checklist.md` مستند شدند.
- CR-001-F: [x] راهنمای پوشهٔ تست و فهرست تست‌های Node در `scripts/README.md` و `docs/testing/README.md` اضافه شد.
- CR-001-F: [x] افزودن `@playwright/test@1.65.2` به‌عنوان devDependency؛ این نسخه با Node.js 26 سازگار است.
- CR-001-F: [x] افزودن پیکربندی Playwright، سرور ایستای تست و پنج سناریوی E2E برای بارگذاری Workspace، Preview، Word Tree، File Manager و تغییر زبان.
- CR-001-F: [x] افزودن فرمان `npm run test:browser` و مرحلهٔ نصب Chromium و اجرای تست‌ها به Workflow کیفیت.
- CR-001-F: [x] اجرای `npm ci`، `npm test` و `npm run test:browser` در GitHub Actions؛ هر پنج تست Chromium موفق شدند.
- CR-001-F: [ ] اجرای دستی سناریوهای BR-001 تا BR-008 و بررسی صفحه‌خوان هنوز انجام نشده است.
- وضعیت تست خودکار مرورگر: PASS؛ وضعیت آزمون دستی و صفحه‌خوان: NOT RUN.

### شواهد راستی‌آزمایی فعلی
- PASS: بررسی نحوی فایل‌های JavaScript اصلی و اسکریپت‌های تست جدید با V8.
- PASS: اجرای مستقیم توابع اعتبارسنجی مقصد Backup/Restore و Guard مدیریت پیشنهادها از سورس ثبت‌شده.
- PASS: اجرای مستقیم منطق Focus Trap و قرارداد پیام Preview با ورودی‌های معتبر و نامعتبر.
- PASS: بررسی ایستای ۱۳ مرجع Action در سه Workflow؛ همه به SHA کامل ۴۰ کاراکتری و نسخهٔ قابل ردیابی متصل‌اند.
- PASS: `npm ci` در GitHub Actions؛ وابستگی‌ها با Lockfile نصب شدند.
- PASS: `npm test` شامل Build مستقل و تمام بررسی‌های Node.
- PASS: `npm run test:browser` در Chromium؛ ۵ تست از ۵ تست موفق.
- PASS: Workflow کیفیت، run شمارهٔ 365؛ [مشاهدهٔ اجرای CI](https://github.com/alfamaniya/Editor-html-css-js/actions/runs/48956407190).
- NOT RUN: آزمون دستی BR-001 تا BR-008 و بررسی صفحه‌خوان (NVDA/VoiceOver).

### اصلاح دقت ممیزی
در بازبینی مجدد سورس فعلی، ادعای قبلی دربارهٔ نبود کامل محافظت از کلیدهای رزروشده در Backup/Restore تأیید نشد: تابع `safeKey()` و بررسی ساختار تو در تو وجود دارند. یافتهٔ CR-001-A محدودتر است و مشخصاً به ترکیب اعتبارسنجی `bank.target` با مسیر `cssValues.<property>` مربوط می‌شود. همچنین برای Word Tree، بازگرداندن فوکوس و Escape وجود دارد؛ مسئلهٔ ثبت‌شده صرفاً نبود چرخهٔ صریح Tab/Shift+Tab است.

### تأیید
- تأییدکننده: کاربر، در گفتگو تأیید کرد
- محدودهٔ تأیید: اجرای Change Request شماره CR-2026-001
- تاریخ: 2026-12-12

---

## English

### Status
**Approved — implementation in progress; verification pending**

This document does not authorize automatic execution of every item. GitHub security settings, repository permissions, and other sensitive infrastructure changes require separate explicit approval at execution time.

### Baseline
- Repository: `alfamaniya/Editor-html-css-js`
- Base branch: `main`
- Base commit: `26e05a374469e417b776bfe835944c0b45ddd999`
- Prepared: 2026-12-12
- Method: static source and observable GitHub configuration review; no code changes and no local test execution.

### Current requirement and proposed change
- Current: The project has Backup/Restore, custom suggestion banks, an iframe-based Preview, and active CI. Several trust boundaries need additional hardening and regression coverage.
- Proposed: Tighten custom-bank target validation, complete Word Tree keyboard focus management, review the Preview message contract, and improve CI/GitHub hardening under explicit change controls.

### Rationale and goal
Reduce malformed-import data corruption risks, improve modal keyboard accessibility, clarify the Preview trust boundary, and reduce CI and software supply-chain risks.

### Findings and work items

#### CR-001-A — Insufficient validation of custom-bank target paths
**Proposed priority: P2 — Medium**

- Files:
  - `src/features/backup-restore/backup-restore.js`
  - `src/features/suggestions/manager/suggestion-manager.js`
  - `scripts/check-backup-restore.mjs`
- Evidence:
  - `normalizeBanks()` accepts a broad target pattern beginning with `html`, `css`, or `js`.
  - `targetList()` writes `cssValues.<property>` directly as a key on `data.cssValues`.
  - Together, these paths warrant rejecting values such as `cssValues.__proto__` during import. This is a mutation of the local `cssValues` object's prototype; it is not evidence of global `Object.prototype` pollution.
- Proposed change:
  1. Use an exact allowlist for supported targets or validate property names independently.
  2. Reject reserved keys such as `__proto__`, `prototype`, and `constructor` in every target path.
  3. Avoid unsafe assignment to special keys; use null-prototype data structures where appropriate.
  4. Add negative tests for crafted backup imports and verify existing valid data remains unchanged.
- Acceptance:
  - [ ] Existing valid targets continue to work.
  - [ ] Targets containing reserved keys are rejected.
  - [ ] Invalid imports do not mutate prototypes or existing suggestion data.
  - [ ] `npm test` passes with the new tests.

#### CR-001-B — Complete Word Tree focus management
**Proposed priority: P2 — Medium**

- Files:
  - `index.html`
  - `src/features/word-tree/word-tree.js`
  - Related Word Tree CSS if needed.
- Evidence:
  - `wordTreeModal` uses `role="dialog"` and `aria-modal="true"`.
  - Opening moves focus to the close button and closing restores focus to the invoking element.
  - Escape is handled; an explicit Tab/Shift+Tab focus cycle was not found in the reviewed keyboard logic.
- Proposed change:
  1. Add a focus trap to the tree dialog.
  2. Manage the nested detail dialog so focus cannot move to the underlying dialog while details are open.
  3. Preserve Escape behavior and restore focus to the correct element.
  4. Exclude hidden and disabled elements from focus navigation.
- Acceptance:
  - [ ] Tab and Shift+Tab remain within the active dialog.
  - [ ] Focus stays within the detail layer while it is open.
  - [ ] Escape closes the topmost dialog and restores focus.
  - [ ] Repeated open/close cycles do not add duplicate listeners.
  - [ ] Keyboard and screen-reader checks are performed and recorded where an environment is available.

#### CR-001-C — Review the Preview iframe message contract
**Proposed priority: P2 — Review required**

- Files:
  - `script.js`
  - Related tests under `scripts/`, if needed.
- Evidence:
  - Preview is created using `iframe.srcdoc` with a sandboxed iframe.
  - The parent listener checks `event.source` against `outputFrame.contentWindow`, then handles `editorError` and `editorSave` fields.
  - The child uses `parent.postMessage(..., "*")`. Because sandboxing may produce an opaque origin, a simple `event.origin` check alone is not a reliable fix.
- Proposed change:
  1. Define a narrow message contract and validate message type, fields, types, and length.
  2. Ignore unknown messages, non-text data, and oversized payloads.
  3. Decide whether Preview should be able to request `editorSave`, or whether a lower-privilege flow is feasible.
  4. Preserve intentional user-code execution in Preview and do not claim complete isolation.
- Acceptance:
  - [ ] Only documented, required messages are processed.
  - [ ] Invalid or unknown messages cannot break the parent page.
  - [ ] Expected error reporting and save shortcut behavior remain functional.
  - [ ] Preview security limitations are documented.
- Risk note: Running user-authored JavaScript in Preview is an intentional product capability. This CR must not remove it without a separate architecture decision.

#### CR-001-D — Update runtime and harden GitHub Actions
**Proposed priority: P2 — Supply chain / CI**

- Files:
  - `.github/workflows/check-index.yml`
  - `.github/workflows/deploy-pages.yml`
  - `.github/workflows/company-delivery.yml`
- Evidence:
  - The quality workflow uses `actions/checkout@v4` and `actions/setup-node@v4`, with Node.js set to version 20.
  - Other workflows also reference Actions by version tags.
- Proposed change:
  1. Move to a currently supported Node.js LTS version after checking runner and tooling compatibility.
  2. Verify every Action's release and maintenance status and pin third-party Actions to full commit SHAs.
  3. Preserve least-privilege permissions for each workflow.
  4. Preserve build, quality-check, and deployment behavior; deployment changes are out of scope unless separately approved.
- Acceptance:
  - [ ] The selected Node.js version is supported at implementation time.
  - [ ] Third-party Actions are pinned to traceable full SHAs.
  - [ ] All affected workflows pass.
  - [ ] No secrets or sensitive values appear in files or logs.

#### CR-001-E — Protect the default branch and control merges
**Proposed priority: P1 — Repository governance**

- Scope: GitHub repository settings; no source file.
- Evidence: At preparation time, `main` was not protected and no active ruleset was observed.
- Proposed change:
  1. Require pull requests for changes to `main`.
  2. Require successful Quality Checks before merge.
  3. Prevent force pushes and deletion of the default branch.
  4. Choose an appropriate review requirement for the repository's maintenance model.
- Acceptance:
  - [ ] Proposed settings are reviewed with the repository owner.
  - [ ] The user explicitly approves Branch Protection/Ruleset changes.
  - [ ] A test pull request is used to verify the rules without merging it.
- Permission boundary: Branch Protection, Rulesets, and repository permission changes are proposals only and require separate explicit approval. Creating this document does not change any setting.

#### CR-001-F — Improve browser-level verification
**Proposed priority: P2 — Verification**

- Potential files:
  - `scripts/`
  - `.github/workflows/check-index.yml`
  - Test documentation.
- Current state: Existing tests are primarily Node/static checks; real browser execution was not performed during the audit.
- Proposed change:
  1. Define browser/manual scenarios for Preview, Import/Restore, Word Tree, File Manager, and language switching.
  2. First evaluate existing tooling; add dependencies or services only after proposal and approval.
  3. Add automated browser tests only if the tooling and maintenance cost are approved.
- Acceptance:
  - [ ] Critical scenarios and reproduction steps are documented.
  - [ ] PASS/FAIL/SKIPPED/NOT RUN results include the execution environment.
  - [ ] New tests are repeatable in CI, or manual execution is justified and documented.

### Out of scope
- Rewriting `script.js` architecture or migrating the editor engine.
- Broad UI redesign or new product features.
- Adding frameworks, dependencies, or test services without approval.
- Changing secrets, access, deployment environments, or sensitive GitHub settings.
- Merge, release, or deployment.
- Broad SEO, licensing, and general documentation work; these may require separate Change Requests.

### Proposed implementation order
1. CR-001-A: Validate custom-bank targets and add negative tests.
2. CR-001-B: Complete focus management and keyboard tests.
3. CR-001-C: Finalize the Preview message contract after a technical decision.
4. CR-001-D: Upgrade Node.js and harden workflows.
5. CR-001-F: Add browser scenarios and run regression checks.
6. CR-001-E: Configure branch protection only after separate explicit approval.

### Benefits, drawbacks, and alternatives
- Benefits: Lower data-corruption risk, more accessible dialogs, a clearer messaging contract, and more reliable CI.
- Drawbacks/cost: Regression testing is required for Backup/Restore and Preview; older custom banks may need migration or clearer validation errors; browser tests add maintenance cost.
- Alternative: Implement only CR-001-A and CR-001-B as a minimum hardening package, then reassess the remaining items.

### Risk, effort, and rollback
- Main risk: Older custom banks may contain unsupported target paths. Before rejecting them, assess safe migration and actionable error messaging.
- Preview risk: Message-contract changes may break Ctrl+S or error reporting; regression tests are required.
- CI risk: Node/Action upgrades may be incompatible with runners or adjacent workflows.
- Effort: Medium; refine estimates after detailed design.
- Rollback: Keep each work item in a separate commit. Revert the affected commit and rerun CI if behavior or tests regress. Repository-setting changes must have a separately documented rollback.

### Overall acceptance criteria
- [ ] Every finding is supported by a reproducible test or documented verification.
- [ ] Changes are delivered in small, reviewable units.
- [ ] No new dependency is added without approval.
- [ ] Existing and new tests are run and individually reported.
- [ ] The standalone output is built and verified against the current manifest.
- [ ] Relevant documentation is updated.
- [ ] No merge, release, deployment, or sensitive settings change occurs without separate approval.

### CR-001-A implementation status
- [x] Validate imported custom-bank targets against supported path patterns and matching language
- [x] Reject reserved keys and malformed/multi-segment paths
- [x] Harden target resolution in the suggestion manager and remove direct assignment to input-derived CSS keys
- [x] Add negative tests for `__proto__`, `prototype`, `constructor`, language mismatches, and malformed paths
- [ ] Run `npm test` and inspect the standalone build — not yet run; the execution environment cannot reach GitHub over the network
- Code status: implementation committed on the working branch; final verification remains pending

### CR-001-B implementation status
- [x] Add a Tab/Shift+Tab focus trap to the main Word Tree dialog
- [x] Keep focus inside the nested details dialog while it is open
- [x] Preserve Escape behavior and close the topmost dialog before the underlying dialog
- [x] Exclude disabled, hidden, out-of-tab-order, and non-rendered controls; include native `summary` disclosures in the focus sequence
- [x] Add a dedicated regression test and include it in `npm test`
- [ ] Run automated checks and manually verify keyboard/screen-reader behavior — not yet run; network access prevented a local repository checkout
- Code status: implementation committed on the working branch; final verification remains pending

### CR-001-C implementation status
- [x] Define a versioned message contract for `editor:error` and `editor:save`
- [x] Check message source with `event.source` and reject other sources
- [x] Validate message type, version, exact keys, and error-message length
- [x] Preserve Ctrl/Cmd+S while requiring a trusted keyboard event for the generated shortcut hook
- [x] Add a regression test for the message contract and include it in `npm test`
- [x] Document opaque-origin limitations and that user JavaScript can directly call `parent.postMessage`
- [ ] Run automated checks and manually verify Preview — not yet run; network access prevented local execution
- Technical decision: retain the save request to preserve Ctrl/Cmd+S while Preview has focus; it only invokes `saveCode()` for the current editor contents and is not an independent security boundary.

### CR-001-D implementation status
- [x] Review the Node.js support lifecycle; Node.js 26 is the Active LTS line at the time of this CR.
- [x] Upgrade the quality-check workflow to Node.js 26 and pin `actions/checkout` and `actions/setup-node` to full commit SHAs
- [x] Upgrade the email-delivery workflow to Node.js 26 and pin Checkout, Setup Node, Upload/Download Artifact, and Send Mail to full commit SHAs
- [x] Upgrade and pin Checkout, Configure Pages, Jekyll Build Pages, Upload Pages Artifact, and Deploy Pages in the Pages workflow
- [x] Review permissions; retain only `contents: read`, `pages: write`, and `id-token: write`; the official Deploy Pages documentation does not require adding `actions: read`
- [x] Add a workflow contract test for full SHA pins, Node version, and least-privilege permissions, and include it in `npm test`
- [ ] Run the test suite and CI — not yet run
- Side-effect status: no email was sent and no Pages deployment was performed.

### CR-001-E and CR-001-F implementation status
- CR-001-E: [ ] No Branch Protection/Ruleset settings have been changed; this requires separate explicit approval from the repository owner.
- CR-001-F: [x] Manual browser scenarios for Preview, Backup/Restore, Word Tree, File Manager, and language switching are documented in `docs/testing/browser-regression-checklist.md`.
- CR-001-F: [x] Added test-directory guidance and a Node test inventory in `scripts/README.md` and `docs/testing/README.md`.
- CR-001-F: [x] Added `@playwright/test@1.65.2` as a devDependency; this release supports Node.js 26.
- CR-001-F: [x] Added Playwright configuration, a test-only static server, and five E2E scenarios covering workspace startup, Preview, Word Tree, File Manager, and language switching.
- CR-001-F: [x] Added the `npm run test:browser` command and Chromium installation/browser-test steps to the quality workflow.
- CR-001-F: [ ] Real browser tests and CI execution — not yet run.
- Browser and screen-reader execution status: NOT RUN.

### Current verification evidence
- PASS: Syntax compilation of the main JavaScript files and new test scripts with V8.
- PASS: Direct execution of the committed Backup/Restore target validator and suggestion-manager guard.
- PASS: Direct execution of the committed Focus Trap and Preview message-contract logic with valid and invalid inputs.
- PASS: Static inspection of all 12 Action references across the three workflows; every reference uses a full 40-character SHA with a traceable version comment.
- NOT RUN: Full `npm test`, final build, and GitHub Actions; the current environment cannot clone the repository from GitHub and no workflow was manually dispatched.
- NOT RUN: Real browser and screen-reader verification.

### Audit precision note
A previous broad concern about missing reserved-key protection in Backup/Restore was not confirmed: the current source includes `safeKey()` and recursive structure checks. CR-001-A is narrower and concerns the combination of `bank.target` validation and the `cssValues.<property>` write path. Word Tree already restores focus and handles Escape; the recorded gap is specifically the missing explicit Tab/Shift+Tab cycle.

### Approval
- Approver: User approval received in conversation
- Approved scope: Implementation of Change Request CR-2026-001, excluding separately gated repository settings and new dependencies
- Date: 2026-12-12
