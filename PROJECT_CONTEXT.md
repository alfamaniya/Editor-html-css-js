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
- scripts/: build و checkهای ایستا.
- tests/browser/: تست‌های Playwright.

### تصمیم‌های مهم
- Editor اصلی از textarea استفاده می‌کند.
- مدیریت فایل چندگانه در مدل project.files انجام می‌شود.
- Preview پیام‌ها را با event.source و schema نسخه‌دار اعتبارسنجی می‌کند؛ این سازوکار احراز هویت کامل نیست.
- Element Inspector به‌صورت ماژول مستقل پیاده‌سازی شده است؛ تطبیق HTML/CSS تقریبی و ارجاع JavaScript کم‌اطمینان است.
- بستهٔ Cloudflare Pages با npm run build:pages در dist/ ساخته می‌شود و فقط منابع Runtime لازم را شامل می‌شود.
- GitHub Pages همچنان مسیر انتشار فعلی سایت اصلی است؛ Cloudflare Git integration برای Previewهای PR در نظر گرفته شده و به اتصال حساب Cloudflare توسط مالک مخزن نیاز دارد.

### تست‌ها
- npm test: checkهای ایستا و قراردادی.
- npm run test:browser: تست‌های End-to-End با Playwright.
- npm run build:main: تولید نسخهٔ مستقل و بررسی manifest.
- npm run build:pages: ساخت بستهٔ ایزولهٔ Cloudflare Pages.

### وضعیت جاری
- شاخهٔ کاری: feature/rebuild-element-inspector.
- پیاده‌سازی CR-2026-002 در شاخهٔ کاری تکمیل شده است.
- Pull Request شمارهٔ 51 برای بازبینی باز است؛ Merge و انتشار نهایی انجام نشده‌اند.
- اتصال Cloudflare Pages هنوز توسط مالک حساب انجام نشده است؛ پس از اتصال، باید Preview deployment مربوط به PR #51 بررسی شود.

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
- scripts/: build and static checks.
- tests/browser/: Playwright tests.

### Key decisions
- The primary Editor uses textareas.
- Multi-file state is stored in project.files.
- Preview messages use event.source and a versioned schema; this is not full sender authentication.
- Element Inspector is a modular feature; HTML/CSS mapping is approximate and JavaScript references are low-confidence.
- The Cloudflare Pages package is built into dist/ with npm run build:pages and contains only required runtime assets.
- GitHub Pages remains the existing production publishing path; Cloudflare Git integration is intended for PR previews and requires authorization by the repository owner.

### Tests
- npm test: static and contract checks.
- npm run test:browser: Playwright end-to-end tests.
- npm run build:main: standalone build and manifest validation.
- npm run build:pages: isolated Cloudflare Pages package.

### Current state
- Working branch: feature/rebuild-element-inspector.
- CR-2026-002 implementation is complete on the working branch.
- Pull Request #51 is open for review; merge and production deployment have not been performed.
- Cloudflare Pages has not yet been connected by the account owner; the PR #51 preview deployment must be verified after connection.
