[فارسی](#فارسی) | [English](#english)

# Browser Tests

<a id="فارسی"></a>
## فارسی

این پوشه تست‌های End-to-End واقعی مرورگر را با Playwright نگهداری می‌کند.

### اجرا

از ریشهٔ مخزن:

```bash
npm ci
npx playwright install chromium
npm run test:browser
```

در Linux/CI در صورت نیاز به وابستگی‌های سیستمی، از `npx playwright install --with-deps chromium` استفاده می‌شود.

### پوشش فعلی

- بارگذاری محیط اصلی و وجود Preview sandboxed
- رندر HTML ویرایش‌شده در iframe پیش‌نمایش
- چرخهٔ فوکوس و Escape در Word Tree
- ایجاد فایل از File Manager
- تغییر زبان و جهت نوشتار
- فعال‌سازی Inspector، هایلایت Hover و انتخاب المان
- حفظ قفل اسکرول تا پایان انیمیشن خروج سایدبار و بازگردانی فوکوس پس از بسته‌شدن
- یکسان‌بودن شناسهٔ نسخهٔ HTML با پارامتر cache-busting همهٔ منابع محلی
- نمایش تطبیق HTML/CSS و ناوبری به محدودهٔ سورس
- لغو انتخاب، بستن پنل و انتخاب مجدد
- تازه‌سازی نتایج پس از تغییر سورس
- رد پیام جعلی انتخاب در حالت غیرفعال
- حفظ sandbox بدون `allow-same-origin`

هر تست در Browser Context جدا اجرا می‌شود. تست‌ها از داده‌های موقت استفاده می‌کنند و نباید به حساب یا سرویس بیرونی نیاز داشته باشند.

<a id="english"></a>
## English

This directory contains real browser end-to-end tests powered by Playwright.

### Run

From the repository root:

```bash
npm ci
npx playwright install chromium
npm run test:browser
```

On Linux/CI, use `npx playwright install --with-deps chromium` when system browser dependencies are required.

### Current coverage

- Main workspace startup and sandboxed Preview presence
- Rendering edited HTML inside the Preview iframe
- Tools sidebar backdrop rendering, header Settings access, sidebar Word Tree access, and backdrop-click dismissal
- Lightweight tools sidebar overlay without backdrop blur; File Manager blur regression coverage
- Word Tree focus cycle and Escape behavior
- File creation through the File Manager
- Interface language and text-direction switching
- Inspector activation, hover highlighting, and element selection
- Sidebar scroll-lock retention through the exit transition and deferred focus restoration
- Matching the HTML release identifier with cache-busting parameters on all local assets
- HTML/CSS source matches and source-range navigation
- Selection cancellation, panel closing, and re-selection
- Refreshing results after source edits
- Rejecting forged selection messages while inactive
- Preserving the Preview sandbox without `allow-same-origin`

Each test runs in an isolated browser context. Tests use disposable data and must not require external accounts or services.
