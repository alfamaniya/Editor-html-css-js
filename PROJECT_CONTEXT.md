# Project Context

[فارسی](#فارسی) | [English](#english)

<a id="فارسی"></a>
## فارسی

### هدف
ویرایشگر تحت وب HTML، CSS و JavaScript با Preview زنده، مدیریت چندفایلی و ابزارهای کمکی.

### فناوری و محدودیت‌ها
- HTML5، CSS3 و Vanilla JavaScript؛ بدون Framework یا dependency اجرایی جدید.
- Playwright فقط برای تست مرورگر و به‌عنوان devDependency استفاده می‌شود.
- Preview با iframe.srcdoc و sandbox فعلی اجرا می‌شود: allow-scripts allow-modals allow-forms allow-popups.
- افزودن allow-same-origin بدون CR و تأیید مستقل مجاز نیست.

### معماری
- index.html: پوسته و اتصال منابع.
- style.css: استایل عمومی.
- script.js: هستهٔ Editor، مدل پروژه، فایل‌ها و ساخت Preview.
- src/features/: قابلیت‌های مستقل.
- src/shared/: کد مشترک.
- locales/fa.js و locales/en.js: واژه‌نامه‌های رابط.

### زبان و جهت رابط کاربری
- زبان پیش‌فرض و اصلی رابط کاربری English است.
- جهت نوشتار پیش‌فرض در کل برنامه و همهٔ اجزای رابط باید LTR باشد.
- رابط فارسی فقط زمانی فعال می‌شود که کاربر صریحاً زبان فارسی را انتخاب کند؛ در آن حالت جهت مناسب RTL اعمال شود.
- تمام متن‌های قابل مشاهدهٔ رابط، از جمله عنوان‌ها، دکمه‌ها، پیام‌ها، راهنماها و وضعیت‌ها، باید از سیستم ترجمه و واژه‌نامه‌های locales/en.js و locales/fa.js تأمین شوند.
- افزودن متن فارسی به‌صورت hard-coded در رابط پیش‌فرض مجاز نیست. متن جدید باید دست‌کم ترجمهٔ انگلیسی داشته باشد؛ ترجمهٔ فارسی نیز در واژه‌نامهٔ فارسی متناظر ثبت شود.
- این قاعده برای قابلیت‌های جدید، پنل‌ها، dialogها، tooltipها و پیام‌های پویا نیز الزامی است.

### تصمیم‌های مهم
- Editor اصلی از textarea استفاده می‌کند.
- مدیریت فایل چندگانه در مدل project.files انجام می‌شود.
- Preview پیام‌ها را با event.source و schema نسخه‌دار اعتبارسنجی می‌کند؛ این سازوکار احراز هویت کامل نیست.
- Element Inspector به‌صورت ماژول مستقل پیاده‌سازی شده است؛ تطبیق HTML/CSS تقریبی و ارجاع JavaScript کم‌اطمینان است.
- بستهٔ Cloudflare Pages با npm run build:pages در dist/ ساخته می‌شود و فقط منابع Runtime لازم را شامل می‌شود.
- GitHub Pages مسیر انتشار اصلی سایت است؛ Cloudflare Pages به GitHub متصل است و برای Branchها Preview می‌سازد. انتشار Production در Cloudflare غیرفعال است.
- برای هر Pull Request، آدرس Preview موفق و اختصاصی همان Branch باید پیش از محتوای اصلی در ابتدای `README.md` ریشه درج شود. URL باید پس از موفقیت Deploy بررسی شود؛ از لینک Preview قدیمی یا Branch دیگر استفاده نشود.

### تست‌ها
- npm test: checkهای ایستا و قراردادی.
- npm run test:browser: تست‌های End-to-End با Playwright.
- npm run build:main: تولید نسخهٔ مستقل و بررسی manifest.
- npm run build:pages: ساخت بستهٔ ایزولهٔ Cloudflare Pages.

### وضعیت جاری
- آخرین تغییر ادغام‌شدهٔ Element Inspector در PR #51 با Merge commit `3152e6ac3f693028ed12b4a2e47763a5d8f55be6` قرار دارد.
- CR-2026-004 در Branch `feature/cr-2026-004-localization` در حال اجرا است؛ Merge و انتشار Production انجام نشده‌اند.
- Cloudflare Preview برای Branch فعلی: `https://feature-cr-2026-004-localiza.editor-html-css-js-preview.pages.dev`.
- آخرین Preview بررسی‌شده برای Commit تست `e95551d7d164d4806f488db672ad90d0ea4785cd` با Deployment `972298ab-2a25-4ff4-90bf-15eab3a82600` موفق است؛ URL ثابت: `https://972298ab.editor-html-css-js-preview.pages.dev`؛ Build و Deploy هر دو موفق‌اند.
- آخرین Commit اجرایی CR-2026-004: `c188cbcf13b70253f6917e5629021596724d3ab7`؛ آخرین به‌روزرسانی تست‌ها: `e95551d7d164d4806f488db672ad90d0ea4785cd`.
- تست‌های Playwright و `npm test` برای تغییرات CR-2026-004 هنوز اجرا نشده‌اند؛ وضعیت آن‌ها NOT RUN است.

<a id="english"></a>
## English

### Purpose
A web-based HTML, CSS, and JavaScript editor with live Preview, multi-file management, and helper tools.

### Stack and constraints
- HTML5, CSS3, and vanilla JavaScript; no new runtime framework or dependency.
- Playwright is used only for browser testing as a dev dependency.
- Preview runs in an iframe.srcdoc with the existing sandbox: allow-scripts allow-modals allow-forms allow-popups.
- Do not add allow-same-origin without a separate Change Request and approval.

### Architecture
- index.html: application shell and asset wiring.
- style.css: global styles.
- script.js: Editor core, project model, files, and Preview generation.
- src/features/: independent features.
- src/shared/: shared code.
- locales/fa.js and locales/en.js: UI dictionaries.

### UI language and direction
- English is the application's primary and default UI language.
- The default writing direction across the entire application and all UI components must be LTR.
- Persian UI is enabled only when the user explicitly selects Persian; in that case, apply the appropriate RTL direction.
- All user-visible UI text—including headings, buttons, messages, help text, and statuses—must come from the localization system and the locales/en.js and locales/fa.js dictionaries.
- Do not hard-code Persian text into the default UI. Every new UI string must have an English translation; add its corresponding Persian translation to the Persian dictionary as well.
- This rule also applies to new features, panels, dialogs, tooltips, and dynamic messages.

### Key decisions
- The primary Editor uses textareas.
- Multi-file state is stored in project.files.
- Preview messages use event.source and a versioned schema; this is not full sender authentication.
- Element Inspector is a modular feature; HTML/CSS mapping is approximate and JavaScript references are low-confidence.
- The Cloudflare Pages package is built into dist/ with npm run build:pages and contains only required runtime assets.
- GitHub Pages remains the primary production publishing path. Cloudflare Pages is connected to GitHub and creates branch previews; Cloudflare production deployment is disabled.
- For every pull request, place the successful Preview URL for that exact branch at the very top of the root `README.md`, before the main content. Verify the deployment succeeded and never reuse a stale URL or another branch's Preview.

### Tests
- npm test: static and contract checks.
- npm run test:browser: Playwright end-to-end tests.
- npm run build:main: standalone build and manifest validation.
- npm run build:pages: isolated Cloudflare Pages package.

### Current state
- The Element Inspector changes were merged through PR #51 with merge commit `3152e6ac3f693028ed12b4a2e47763a5d8f55be6`.
- CR-2026-004 is in progress on `feature/cr-2026-004-localization`; it has not been merged or production-deployed.
- Current branch Preview: `https://feature-cr-2026-004-localiza.editor-html-css-js-preview.pages.dev`.
- Latest verified Preview for test commit `e95551d7d164d4806f488db672ad90d0ea4785cd` succeeded as deployment `972298ab-2a25-4ff4-90bf-15eab3a82600`; immutable URL: `https://972298ab.editor-html-css-js-preview.pages.dev`; both Build and Deploy succeeded.
- Latest CR-2026-004 implementation commit: `c188cbcf13b70253f6917e5629021596724d3ab7`; latest test update: `e95551d7d164d4806f488db672ad90d0ea4785cd`.
- Playwright and `npm test` for CR-2026-004 have not yet been run; both are NOT RUN.
