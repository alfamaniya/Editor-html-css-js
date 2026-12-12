# Editor HTML / CSS / JavaScript

ویرایشگر تحت وب برای نوشتن و اجرای زندهٔ کدهای HTML، CSS و JavaScript. این مخزن شامل رابط اصلی ویرایشگر، پیش‌نمایش زنده، مدیریت فایل‌ها، پیشنهاد کد، تنظیمات، ترجمه‌ها و ابزارهای ساخت و اعتبارسنجی است.

> **مرجع توسعه:** فایل‌های `index.html`، `style.css`، `script.js` و ماژول‌های `src/` منابع اصلی پروژه هستند. فایل مستقل از طریق اسکریپت ساخت تولید می‌شود.

## ساختار مخزن

درخت زیر ساختار شاخهٔ جاری Change Request را نشان می‌دهد. فایل‌های `.gitkeep` و ابزارهای تست نیز نمایش داده شده‌اند.

```text
Editor-html-css-js/
├── .github
│   └── workflows
│       ├── check-index.yml
│       ├── company-delivery.yml
│       └── deploy-pages.yml
├── .gitignore
├── README.md
├── REPOSITORY_AUDIT.txt
├── docs
│   ├── CR-2026-001-security-stability.md
│   ├── architecture
│   │   ├── .gitkeep
│   │   ├── main-files-audit.md
│   │   └── ui-sections-structure.md
│   ├── suggestions
│   │   └── tree-world-suggestion.md
│   └── testing
│       ├── README.md
│       └── browser-regression-checklist.md
├── index.html
├── locales
│   ├── en.js
│   └── fa.js
├── package-lock.json
├── package.json
├── playwright.config.mjs
├── script.js
├── scripts
│   ├── build
│   │   └── .gitkeep
│   ├── README.md
│   ├── build-test-editor.mjs
│   ├── check-backup-restore.mjs
│   ├── check-color-picker.mjs
│   ├── check-editor-code-processing.mjs
│   ├── check-editor-overlay-alignment.mjs
│   ├── check-index-integrity.mjs
│   ├── check-layout-responsive.mjs
│   ├── check-locales.mjs
│   ├── check-preview-messages.mjs
│   ├── check-settings-button-placement.mjs
│   ├── check-settings-dialog-keyboard.mjs
│   ├── check-standalone-editor.mjs
│   ├── check-word-tree-keyboard.mjs
│   ├── check-workflow-security.mjs
│   ├── checks
│   │   └── .gitkeep
│   ├── run-checks.mjs
│   └── serve-browser-tests.mjs
├── tests
│   └── browser
│       ├── README.md
│       └── app.spec.mjs
├── src
│   ├── app
│   │   └── .gitkeep
│   ├── features
│   │   ├── backup-restore
│   │   │   ├── backup-restore.css
│   │   │   └── backup-restore.js
│   │   ├── export
│   │   │   └── .gitkeep
│   │   ├── help
│   │   │   └── .gitkeep
│   │   ├── libraries
│   │   │   └── .gitkeep
│   │   ├── quick-insert
│   │   │   ├── quick-insert.css
│   │   │   └── quick-insert.js
│   │   ├── settings
│   │   │   ├── settings.css
│   │   │   └── settings.js
│   │   ├── suggestions
│   │   │   ├── data
│   │   │   │   ├── css-suggestions.js
│   │   │   │   ├── html-suggestions.js
│   │   │   │   └── js-suggestions.js
│   │   │   ├── manager
│   │   │   │   ├── suggestion-manager.css
│   │   │   │   └── suggestion-manager.js
│   │   │   └── next-word
│   │   │       └── next-word-suggestions.js
│   │   ├── word-tree
│   │   │   └── word-tree.js
│   │   └── workspace
│   │       ├── file-manager
│   │       │   ├── .gitkeep
│   │       │   ├── file-manager-drawer.js
│   │       │   ├── file-manager.css
│   │       │   └── file-manager.js
│   │       ├── project-storage
│   │       │   └── .gitkeep
│   │       ├── search
│   │       │   ├── search-header.css
│   │       │   └── search-header.js
│   │       └── toolbar
│   │           ├── toolbar-sidebar.css
│   │           └── toolbar-sidebar.js
│   ├── shared
│   │   ├── dom
│   │   │   └── .gitkeep
│   │   ├── i18n
│   │   │   └── i18n.js
│   │   ├── storage
│   │   │   └── .gitkeep
│   │   ├── ui
│   │   │   └── .gitkeep
│   │   └── validation
│   │       ├── .gitkeep
│   │       └── file-name.js
│   └── styles
│       └── .gitkeep
├── style.css
└── tools
    └── build-single-file.js
```

## فایل‌های اصلی

| مسیر | مسئولیت |
|---|---|
| `index.html` | ساختار رابط ویرایشگر، پنل‌های HTML/CSS/JS و پیش‌نمایش |
| `style.css` | استایل عمومی، چیدمان و واکنش‌گرایی |
| `locales/fa.js` و `locales/en.js` | متن‌های رابط فارسی و انگلیسی |
| `src/features/` | پیاده‌سازی قابلیت‌های مستقل ویرایشگر |
| `src/shared/` | ماژول‌های مشترک بین قابلیت‌ها |
| `scripts/` | اسکریپت‌های ساخت و بررسی کیفیت |
| `docs/` | مستندات معماری و پیشنهادهای توسعه |
| `package.json` | فرمان‌های npm و وابستگی‌های توسعه |

## قابلیت‌های ماژولار

- `src/features/backup-restore/`: تهیه و بازیابی نسخهٔ پشتیبان
- `src/features/quick-insert/`: درج سریع قطعه‌کد
- `src/features/settings/`: تنظیمات ویرایشگر
- `src/features/suggestions/`: پیشنهادهای HTML، CSS و JavaScript و تکمیل کلمهٔ بعدی
- `src/features/word-tree/`: درخت واژگان
- `src/features/workspace/file-manager/`: مدیریت فایل‌ها
- `src/features/workspace/search/`: جست‌وجو در کد
- `src/features/workspace/toolbar/`: نوار ابزار کناری
- `src/shared/i18n/`: زیرساخت بین‌المللی‌سازی

## نصب و فرمان‌ها

پیش‌نیاز: Node.js 26 و npm. Playwright فقط وابستگی توسعه‌ای است و در Runtime محصول بارگذاری نمی‌شود.

```bash
npm ci
npm test
npx playwright install chromium
npm run test:browser
```

| فرمان | عملکرد |
|---|---|
| `npm test` | ساخت خروجی مستقل و اجرای بررسی‌های کیفیت و تست‌های Node |
| `npm run test:browser` | اجرای تست‌های End-to-End با Playwright در Chromium |
| `npm run check:index` | بررسی یکپارچگی `index.html` |
| `npm run build:main` | تولید خروجی مستقل با اسکریپت `build-test-editor.mjs` |
| `npm run check:main` | اعتبارسنجی خروجی مستقل |

## تست‌های مرورگر

تست‌های واقعی مرورگر در `tests/browser/` قرار دارند. راهنمای اجرا و پوشش فعلی در [tests/browser/README.md](tests/browser/README.md) آمده است. اجرای محلی به نصب Chromium با Playwright نیاز دارد؛ CI این مرحله را خودکار انجام می‌دهد.

## ساخت خروجی مستقل

```bash
npm run build:main
npm run check:main
```

سورس اصلی در `index.html`، `style.css`، `script.js` و ماژول‌های `src/` قرار دارد. خروجی تولیدشده یک فایل build است و نباید به‌صورت دستی ویرایش شود. موتور فعلی ویرایش در صفحهٔ اصلی textarea است؛ CodeMirror/Monaco به‌عنوان موتور فعال استفاده نمی‌شوند.

## گزارش ممیزی

گزارش درخت، وضعیت بررسی فایل‌ها، ایرادها و راه‌حل‌های پیشنهادی در [REPOSITORY_AUDIT.txt](REPOSITORY_AUDIT.txt) قرار دارد.

## GitHub Actions

- `.github/workflows/deploy-pages.yml`: ساخت و انتشار سایت با GitHub Pages.
- `.github/workflows/check-index.yml`: گردش‌کار بررسی فایل ورودی.
- `.github/workflows/company-delivery.yml`: آماده‌سازی و ارسال نسخهٔ Main Editor از طریق ایمیل؛ اجرای موفق آن به Secrets مربوط به SMTP نیاز دارد.

## نکته دربارهٔ ساختار

این درخت، فایل‌ها و مسیرهای ثبت‌شده در مخزن را نشان می‌دهد؛ پوشه‌هایی که فقط فایل `.gitkeep` دارند محل‌های رزروشده برای توسعهٔ بعدی هستند و لزوماً در حال حاضر ماژول اجرایی ندارند.


## Element Inspector

The Preview Element Inspector lets users pick an element, review approximate HTML/CSS/JavaScript source matches, and navigate to the related editor range. See [CR-2026-002](docs/CR-2026-002-element-inspector.md) and [feature documentation](src/features/element-inspector/README.md).

## بازرس المان

قابلیت Element Inspector امکان انتخاب المان در Preview، مشاهدهٔ تطبیق‌های تقریبی HTML/CSS/JavaScript و رفتن به محدودهٔ مرتبط در Editor را فراهم می‌کند. جزئیات در [CR-2026-002](docs/CR-2026-002-element-inspector.md) و [مستندات قابلیت](src/features/element-inspector/README.md) آمده است.
