# CR-2026-006 — Sidebar Close Lifecycle and Asset Versioning

[فارسی](#فارسی) | [English](#english)

<a id="فارسی"></a>
## فارسی

### هدف
رفع پرش/چشمک بصری گزارش‌شده هنگام بستن سایدبار ابزارها از طریق فضای خالی و جلوگیری از استفادهٔ ناخواسته از فایل‌های CSS و JavaScript کش‌شده پس از انتشار نسخهٔ جدید.

### یافتهٔ فنی
در پیاده‌سازی قبلی، کلاس `toolbar-sidebar-active` هم‌زمان با شروع خروج پنل حذف می‌شد. این کلاس علاوه بر لایه‌بندی dialogها، قفل `overflow: hidden` روی `body` را نیز فعال می‌کند. در نتیجه، قفل اسکرول پیش از پایان transition پنل آزاد می‌شد. انتقال فوری فوکوس به دکمهٔ ثابت بازکننده نیز هم‌زمان با تغییر لایه‌ها رخ می‌داد. این توالی در مرورگر موبایل می‌تواند بازترکیب صفحه را تشدید کند؛ علت قطعی فقط با آزمایش روی دستگاه واقعی قابل تأیید است.

### تغییرات
- حذف فوری کلاس `toolbar-sidebar-open` برای شروع انیمیشن خروج حفظ می‌شود.
- کلاس `toolbar-sidebar-active` و قفل اسکرول تا پایان transition مربوط به `transform` حفظ می‌شوند.
- پاک‌سازی نهایی با `transitionend` و fallback زمان‌دار انجام می‌شود.
- بازشدن مجدد پنل timer خروج را لغو می‌کند.
- بازگردانی فوکوس به دکمهٔ بازکننده پس از پایان انیمیشن انجام می‌شود؛ تا آن زمان وضعیت dialog و دسترس‌پذیری پنل حفظ می‌شود.
- سازندهٔ نسخهٔ مستقل به‌روزرسانی می‌شود تا query parameter نسخه را هنگام inline کردن منابع بپذیرد.
- متای `app-version` در `index.html` شناسهٔ نسخهٔ انتشار را نگهداری می‌کند و همین شناسه به تمام stylesheetها و scriptهای محلی به‌صورت query parameter افزوده می‌شود.
- برای هر انتشار بعدی باید شناسهٔ نسخه در `index.html` افزایش یابد. این روش Cache Busting منابع است؛ هدرهای کش HTML را تغییر نمی‌دهد و GitHub Pages از این طریق هدرهای سفارشی دریافت نمی‌کند.

### دامنهٔ خارج از کار
- افزودن Service Worker یا تغییر سیاست Cache-Control سرور.
- تغییر رفتار File Manager، محتوای Settings یا سایر قابلیت‌ها.
- افزودن dependency یا framework.

### معیارهای پذیرش
- در زمان خروج پنل، `toolbar-sidebar-active` تا پایان انیمیشن باقی بماند و سپس حذف شود.
- در زمان خروج، `body` همچنان `overflow: hidden` داشته باشد.
- فوکوس پس از پایان انیمیشن به دکمهٔ بازکننده بازگردد.
- بازشدن مجدد در میانهٔ خروج، cleanup قبلی را لغو کند.
- تمام منابع CSS و JavaScript محلی نسخهٔ یکسانی با متای `app-version` داشته باشند.
- رفتار در viewport موبایل با Playwright پوشش داده شود.

### آزمون و انتشار
- `npm test`
- `npm run build:pages`
- `npm run test:browser`
- پس از ثبت Commit روی `main`، نتیجهٔ CI و GitHub Pages بررسی شود.
- تست خودکار مرورگر جایگزین بررسی نهایی روی دستگاه موبایل کاربر نیست.

<a id="english"></a>
## English

### Goal
Address the reported visual flicker when dismissing the tools sidebar through the backdrop and prevent stale cached CSS/JavaScript assets from being reused after a new release.

### Technical finding
Previously, `toolbar-sidebar-active` was removed as soon as the drawer started closing. That class also controls the body's `overflow: hidden` scroll lock. The lock was therefore released before the drawer transition finished. Focus was also moved immediately to the fixed opener while the layers were transitioning. This sequence may amplify repaint/compositing on mobile browsers; the exact device-level cause still requires validation on the affected device.

### Changes
- Remove `toolbar-sidebar-open` immediately to start the drawer exit transition.
- Retain `toolbar-sidebar-active` and the body scroll lock until the drawer's `transform` transition completes.
- Perform final cleanup through `transitionend` with a timed fallback.
- Cancel the pending close cleanup if the drawer is reopened.
- Restore focus to the opener after the exit transition; retain the dialog's accessible state until then.
- Update the standalone editor builder to accept version query parameters while inlining local assets.
- Add an `app-version` meta value to `index.html` and append the same version query parameter to every local stylesheet and script URL.
- Increment the version in `index.html` on each subsequent release. This cache-busts static assets; it does not change HTML response headers or configure custom cache headers on GitHub Pages.

### Out of scope
- Adding a Service Worker or changing server Cache-Control headers.
- Changing File Manager, Settings, or unrelated features.
- Adding dependencies or frameworks.

### Acceptance criteria
- `toolbar-sidebar-active` remains during the drawer exit transition and is removed afterward.
- The body remains `overflow: hidden` while the drawer is exiting.
- Focus returns to the opener after the animation.
- Reopening during exit cancels the pending cleanup.
- Every local CSS and JavaScript asset uses the same version as the `app-version` meta value.
- Playwright covers the behavior at a mobile viewport.

### Tests and release
- `npm test`
- `npm run build:pages`
- `npm run test:browser`
- Verify CI and GitHub Pages after committing to `main`.
- Automated browser tests do not replace final validation on the user's physical mobile device.
