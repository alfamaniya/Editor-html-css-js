# ویرایشگر HTML، CSS و JavaScript

ویرایشگر تحت وب برای نوشتن و اجرای کدهای HTML، CSS و JavaScript. رابط برنامه در مرورگر اجرا می‌شود و امکاناتی مانند پیش‌نمایش، مدیریت فایل‌ها، پیشنهاد کد، درج سریع، بازرس عناصر، تنظیمات، پشتیبان‌گیری و ترجمه فارسی و انگلیسی دارد.

## امکانات

- ویرایش و پیش‌نمایش کدهای HTML، CSS و JavaScript
- پیشنهادهای کدنویسی و درج سریع قطعه‌کدها
- مدیریت فایل‌ها و فضای کاری
- بازرس عناصر و ابزارهای مرتبط با پیش‌نمایش
- پشتیبان‌گیری و بازیابی
- تنظیمات و پشتیبانی از زبان فارسی و انگلیسی

## ساختار پروژه

- \`index.html\` — ساختار صفحه اصلی برنامه
- \`style.css\` و \`script.js\` — سبک‌ها و منطق اصلی رابط
- \`locales/\` — واژه‌نامه‌های فارسی و انگلیسی
- \`src/features/\` — قابلیت‌های مستقل برنامه
- \`src/shared/\` — کدهای مشترک، مانند ترجمه و اعتبارسنجی
- \`scripts/\` — اسکریپت‌های بررسی، ساخت و اجرای آزمون مرورگر
- \`tests/browser/\` — آزمون‌های خودکار مرورگر با Playwright
- \`.github/workflows/\` — گردش‌کارهای خودکار GitHub Actions

## پیش‌نیازها و نصب

برای اجرای دستورهای توسعه و آزمون، Node.js و npm لازم است.

~~~bash
npm install
~~~

برای استفاده معمولی، می‌توان فایل \`index.html\` را در مرورگر باز کرد. آزمون‌های مرورگر، سرور آزمایشی موردنیاز خود را به‌صورت خودکار اجرا می‌کنند.

## دستورهای npm

| دستور | کاربرد |
|---|---|
| \`npm test\` | اجرای مجموعه بررسی‌های پروژه. این فرایند ابتدا نسخه مستقل و یکپارچه ویرایشگر را می‌سازد، سپس یکپارچگی HTML، خروجی مستقل، پردازش کد، پشتیبان‌گیری و بازیابی، انتخاب‌گر رنگ، هم‌ترازی رابط، صفحه‌کلید، پیام‌های پیش‌نمایش، امنیت گردش‌کارها، ترجمه‌ها و قواعد واکنش‌گرایی را بررسی می‌کند. |
| \`npm run test:browser\` | اجرای آزمون‌های خودکار رابط در Chromium با Playwright. سرور آزمایشی توسط تنظیمات Playwright راه‌اندازی می‌شود. |
| \`npm run check:index\` | بررسی ساختار تگ‌های HTML در \`index.html\` و جفت‌بودن جداکننده‌ها و نحو JavaScript/CSS در بخش‌های درون‌خطی. |
| \`npm run check:main\` | اعتبارسنجی فایل مستقل تولیدشده؛ تطبیق دارایی‌های CSS و JavaScript جاسازی‌شده با فایل‌های منبع، ترتیب بارگذاری، ساختار HTML و نحو JavaScript. این دستور به خروجی ساخت مستقل نیاز دارد. |
| \`npm run build:main\` | ساخت نسخه مستقل و یک‌فایلی ویرایشگر در \`index-test-etitor.html\`. فایل‌های منبع همچنان مرجع اصلی هستند؛ فایل خروجی را مستقیماً ویرایش نکنید. |
| \`npm run build:pages\` | آماده‌سازی خروجی استقرار Cloudflare Pages در پوشه \`dist/\`؛ فایل‌ها و پوشه‌های runtime را کپی می‌کند و موارد توسعه و آزمون را کنار می‌گذارد. |

### ترتیب پیشنهادی برای بررسی کامل

~~~bash
npm install
npm run check:index
npm run build:main
npm run check:main
npm test
npm run test:browser
npm run build:pages
~~~

نکته‌ها:
- اجرای \`npm test\` خودش ساخت نسخه مستقل و تعدادی از بررسی‌ها را اجرا می‌کند؛ بنابراین اجرای جداگانه همه بررسی‌های داخلی آن الزامی نیست.
- اگر مرورگر Chromium برای Playwright نصب نشده باشد، یک‌بار دستور \`npx playwright install chromium\` را اجرا کنید.
- \`build:pages\` خروجی مخصوص Cloudflare Pages را در \`dist/\` می‌سازد. گردش‌کار GitHub Pages در \`.github/workflows/deploy-pages.yml\` مسیر انتشار جداگانه‌ای دارد.

## درخت پوشه‌ها و فایل‌ها

درخت زیر از مسیرهای ثبت‌شده در مخزن ساخته شده است. فایل‌های \`.gitkeep\` برای نگه‌داشتن پوشه‌های خالی در Git هستند.

~~~text
├── .github/
│   └── workflows/
│       ├── check-index.yml
│       ├── company-delivery.yml
│       └── deploy-pages.yml
├── docs/
│   └── architecture/
│       └── .gitkeep
├── locales/
│   ├── en.js
│   └── fa.js
├── scripts/
│   ├── build/
│   │   └── .gitkeep
│   ├── checks/
│   │   └── .gitkeep
│   ├── build-cloudflare-pages.mjs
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
│   ├── run-checks.mjs
│   └── serve-browser-tests.mjs
├── src/
│   ├── app/
│   │   └── .gitkeep
│   ├── features/
│   │   ├── backup-restore/
│   │   │   ├── backup-restore.css
│   │   │   └── backup-restore.js
│   │   ├── element-inspector/
│   │   │   ├── element-inspector.css
│   │   │   ├── element-inspector.js
│   │   │   ├── preview-bridge.js
│   │   │   └── source-resolver.js
│   │   ├── export/
│   │   │   └── .gitkeep
│   │   ├── help/
│   │   │   └── .gitkeep
│   │   ├── libraries/
│   │   │   └── .gitkeep
│   │   ├── quick-insert/
│   │   │   ├── quick-insert.css
│   │   │   └── quick-insert.js
│   │   ├── settings/
│   │   │   ├── settings.css
│   │   │   └── settings.js
│   │   ├── suggestions/
│   │   │   ├── data/
│   │   │   │   ├── css-suggestions.js
│   │   │   │   ├── html-suggestions.js
│   │   │   │   └── js-suggestions.js
│   │   │   ├── manager/
│   │   │   │   ├── suggestion-manager.css
│   │   │   │   └── suggestion-manager.js
│   │   │   └── next-word/
│   │   │       └── next-word-suggestions.js
│   │   ├── word-tree/
│   │   │   └── word-tree.js
│   │   └── workspace/
│   │       ├── file-manager/
│   │       │   ├── .gitkeep
│   │       │   ├── file-manager-drawer.js
│   │       │   ├── file-manager.css
│   │       │   └── file-manager.js
│   │       ├── project-storage/
│   │       │   └── .gitkeep
│   │       ├── search/
│   │       │   ├── search-header.css
│   │       │   └── search-header.js
│   │       └── toolbar/
│   │           ├── toolbar-sidebar.css
│   │           └── toolbar-sidebar.js
│   ├── shared/
│   │   ├── dom/
│   │   │   └── .gitkeep
│   │   ├── i18n/
│   │   │   └── i18n.js
│   │   ├── storage/
│   │   │   └── .gitkeep
│   │   ├── ui/
│   │   │   └── .gitkeep
│   │   └── validation/
│   │       ├── .gitkeep
│   │       └── file-name.js
│   └── styles/
│       └── .gitkeep
├── tests/
│   └── browser/
│       ├── app.spec.mjs
│       └── element-inspector.spec.mjs
├── tools/
│   └── build-single-file.js
├── .gitignore
├── index.html
├── package-lock.json
├── package.json
├── playwright.config.mjs
├── README.md
├── script.js
└── style.css
~~~

---
