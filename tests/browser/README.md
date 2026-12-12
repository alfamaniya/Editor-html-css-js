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
- Word Tree focus cycle and Escape behavior
- File creation through the File Manager
- Interface language and text-direction switching

Each test runs in an isolated browser context. Tests use disposable data and must not require external accounts or services.
