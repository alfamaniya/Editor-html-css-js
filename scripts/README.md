# Scripts and Automated Checks

## فارسی

این پوشه شامل ابزارهای ساخت، بررسی یکپارچگی و تست‌های خودکار پروژه است.

### اجرای کامل بررسی‌ها

از ریشهٔ مخزن اجرا کنید:

```bash
npm ci
npm test
```

`npm test` اسکریپت `scripts/run-checks.mjs` را اجرا می‌کند و در صورت شکست هر مرحله با کد خروج غیرصفر متوقف می‌شود.

### تست‌های مرتبط با CR-2026-001

| فایل | هدف |
|---|---|
| `check-backup-restore.mjs` | اعتبارسنجی داده‌های Backup/Restore و مسیر مقصد بانک سفارشی |
| `check-word-tree-keyboard.mjs` | چرخهٔ فوکوس و Escape در Word Tree و مودال جزئیات |
| `check-preview-messages.mjs` | قرارداد پیام‌های نسخه‌دار Preview |
| `check-workflow-security.mjs` | Pin کامل SHA برای Actions، نسخهٔ Node و حداقل مجوزها |

### تست واقعی مرورگر با Playwright

```bash
npx playwright install chromium
npm run test:browser
```

در CI لینوکس، مرورگر و وابستگی‌های سیستمی با `npx playwright install --with-deps chromium` نصب می‌شوند. پیکربندی در `playwright.config.mjs` و تست‌ها در `tests/browser/` قرار دارند؛ سرور ایستای مخصوص تست در `serve-browser-tests.mjs` است.

تست‌های ایستا یا شبیه‌سازی‌شده جایگزین بررسی واقعی صفحه‌خوان نیستند. نتیجهٔ هر تست باید با وضعیت واقعی اجرا گزارش شود.

## English

This directory contains build utilities, integrity checks, and automated project tests.

### Run all checks

From the repository root:

```bash
npm ci
npm test
```

`npm test` invokes `scripts/run-checks.mjs` and stops with a non-zero exit code when a check fails.

### CR-2026-001 test coverage

| File | Purpose |
|---|---|
| `check-backup-restore.mjs` | Backup/Restore validation and custom-bank target paths |
| `check-word-tree-keyboard.mjs` | Word Tree and nested-details focus cycle and Escape behavior |
| `check-preview-messages.mjs` | Versioned Preview message contract |
| `check-workflow-security.mjs` | Full-SHA Action pins, Node version, and least-privilege permissions |

### Real browser tests with Playwright

```bash
npx playwright install chromium
npm run test:browser
```

On Linux CI, install the browser and system dependencies with `npx playwright install --with-deps chromium`. Configuration lives in `playwright.config.mjs`, tests in `tests/browser/`, and the test-only static server in `serve-browser-tests.mjs`.

Static and simulated checks do not replace screen-reader verification. Report each result according to its actual execution status.


## Element Inspector build assets

[فارسی](#فارسی) | [English](#english)

<a id="فارسی"></a>
### فارسی

فایل‌های `src/features/element-inspector/` باید در هر دو manifest نسخهٔ مستقل یعنی `build-test-editor.mjs` و `check-standalone-editor.mjs` با ترتیب یکسان ثبت شوند. این دو فایل، ترتیب منابع را با `index.html` تطبیق می‌دهند.

<a id="english"></a>
### English

Assets under `src/features/element-inspector/` must be registered in both standalone manifests, `build-test-editor.mjs` and `check-standalone-editor.mjs`, in the same order. Both scripts validate asset order against `index.html`.
