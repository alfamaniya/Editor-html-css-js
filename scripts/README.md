# Scripts and Automated Checks

[فارسی](#فارسی) | [English](#english)

<a id="فارسی"></a>
## فارسی

این پوشه شامل ابزارهای ساخت، بررسی یکپارچگی و تست‌های خودکار پروژه است.

### نسخه‌گذاری منابع ثابت

فایل index.html شناسهٔ انتشار را در meta با نام app-version نگه می‌دارد و همان مقدار را در query parameter با نام v برای تمام فایل‌های CSS و JavaScript محلی به کار می‌برد. پس از هر انتشار جدید، این شناسه را افزایش دهید. build-test-editor.mjs پارامتر نسخه را هنگام جایگزینی منابع می‌پذیرد و فایل مستقل را بدون URLهای خارجی تولید می‌کند.

### ساخت بستهٔ Cloudflare Pages

فرمان npm run build:pages خروجی ایزولهٔ dist/ را از فایل‌های Runtime لازم می‌سازد: index.html، style.css، script.js، locales/ و src/. فایل‌های مستندات، تست‌ها، workflowها و ابزارهای توسعه وارد بسته نمی‌شوند. پوشهٔ خروجی تولیدشده است و نباید دستی ویرایش یا Commit شود.

### اجرای کامل بررسی‌ها

از ریشهٔ مخزن اجرا کنید:

npm ci
npm test

npm test اسکریپت scripts/run-checks.mjs را اجرا می‌کند و در صورت شکست هر مرحله با کد خروج غیرصفر متوقف می‌شود.

### تست‌های مرتبط با CR-2026-001

| فایل | هدف |
|---|---|
| check-backup-restore.mjs | اعتبارسنجی داده‌های Backup/Restore و مسیر مقصد بانک سفارشی |
| check-word-tree-keyboard.mjs | چرخهٔ فوکوس و Escape در Word Tree و مودال جزئیات |
| check-preview-messages.mjs | قرارداد پیام‌های نسخه‌دار Preview |
| check-workflow-security.mjs | Pin کامل SHA برای Actions، نسخهٔ Node و حداقل مجوزها |

### تست واقعی مرورگر با Playwright

npx playwright install chromium
npm run test:browser

در CI لینوکس، مرورگر و وابستگی‌های سیستمی با npx playwright install --with-deps chromium نصب می‌شوند. پیکربندی در playwright.config.mjs و تست‌ها در tests/browser/ قرار دارند؛ سرور ایستای مخصوص تست در serve-browser-tests.mjs است.

تست‌های ایستا یا شبیه‌سازی‌شده جایگزین بررسی واقعی صفحه‌خوان نیستند. نتیجهٔ هر تست باید با وضعیت واقعی اجرا گزارش شود.

### تست‌های CR-2026-002

فایل‌های تست Element Inspector در tests/browser/element-inspector.spec.mjs قرار دارند و توسط npm run test:browser اجرا می‌شوند.

<a id="english"></a>
## English

This directory contains build utilities, integrity checks, and automated project tests.

### Static asset versioning

The index.html file stores the release identifier in the app-version meta element and uses the same v query parameter for every local CSS and JavaScript asset. Increment this identifier for each new release. build-test-editor.mjs accepts versioned asset references when inlining the standalone editor.

### Build the Cloudflare Pages package

The npm run build:pages command creates an isolated dist/ output from the required runtime files: index.html, style.css, script.js, locales/, and src/. Documentation, tests, workflows, and development tools are excluded. The generated output must not be edited or committed manually.

### Run all checks

From the repository root:

npm ci
npm test

npm test invokes scripts/run-checks.mjs and stops with a non-zero exit code when a check fails.

### CR-2026-001 test coverage

| File | Purpose |
|---|---|
| check-backup-restore.mjs | Backup/Restore validation and custom-bank target paths |
| check-word-tree-keyboard.mjs | Word Tree and nested-details focus cycle and Escape behavior |
| check-preview-messages.mjs | Versioned Preview message contract |
| check-workflow-security.mjs | Full-SHA Action pins, Node version, and least-privilege permissions |

### Real browser tests with Playwright

npx playwright install chromium
npm run test:browser

On Linux CI, install the browser and system dependencies with npx playwright install --with-deps chromium. Configuration lives in playwright.config.mjs, tests in tests/browser/, and the test-only static server is in serve-browser-tests.mjs.

Static and simulated checks do not replace screen-reader verification. Report each result according to its actual execution status.

### CR-2026-002 tests

Element Inspector browser tests live in tests/browser/element-inspector.spec.mjs and run through npm run test:browser.
