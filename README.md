# ویرایشگر HTML، CSS و JavaScript

ویرایشگر تحت وب برای نوشتن و اجرای کدهای HTML، CSS و JavaScript با امکاناتی مانند پیش‌نمایش، مدیریت فایل‌ها، پیشنهاد کد، درج سریع، بازرس عناصر، تنظیمات، پشتیبان‌گیری و ترجمه فارسی و انگلیسی.

## امکانات

- ویرایش و پیش‌نمایش کدهای HTML، CSS و JavaScript
- پیشنهادهای کدنویسی و درج سریع قطعه‌کدها
- مدیریت فایل‌ها و فضای کاری
- بازرس عناصر و ابزارهای مرتبط با پیش‌نمایش
- پشتیبان‌گیری و بازیابی
- تنظیمات و پشتیبانی از زبان فارسی و انگلیسی

## ساختار پروژه

- `index.html` — ساختار صفحه اصلی برنامه
- `style.css` و `script.js` — سبک‌ها و منطق اصلی رابط
- `locales/` — واژه‌نامه‌های فارسی و انگلیسی
- `src/features/` — قابلیت‌های مستقل برنامه
- `src/shared/` — کدهای مشترک برنامه
- `scripts/` — ابزارهای ساخت خروجی
- `tools/build-single-file.js` — میانبر قدیمی ساخت نسخهٔ تک‌فایلی؛ این فایل و اسکریپت اصلی سازنده نباید حذف شوند.
- `tools/DO_NOT_DELETE.txt` — هشدار مهم دربارهٔ حفظ فایل‌های ساخت نسخهٔ تک‌فایلی
- `.github/workflows/` — گردش‌کارهای انتشار و تحویل

## پیش‌نیازها و اجرا

برای اجرای ابزارهای ساخت، Node.js و npm لازم است.

```bash
npm install
```

برای استفاده معمولی، فایل `index.html` را در مرورگر باز کنید.

## دستورهای ساخت

| دستور | کاربرد |
|---|---|
| `npm run build:main` | ساخت نسخه مستقل و یک‌فایلی ویرایشگر در `index-test-etitor.html`. فایل‌های منبع همچنان مرجع اصلی هستند؛ فایل خروجی را مستقیماً ویرایش نکنید. |
| `npm run build:pages` | آماده‌سازی خروجی استقرار Cloudflare Pages در پوشه `dist/`. |

نمونه اجرای هر دو فرایند:

```bash
npm run build:main
npm run build:pages
```

گردش‌کار GitHub Pages در `.github/workflows/deploy-pages.yml` مسیر انتشار جداگانه‌ای دارد.

## درخت پوشه‌ها و فایل‌ها

درخت زیر مطابق ساختار فعلی مخزن است. فایل‌های `.gitkeep` فقط برای نگه‌داشتن پوشه‌های خالی در Git هستند.

```text
├── .github/
│   └── workflows/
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
│   ├── build-cloudflare-pages.mjs
│   └── build-test-editor.mjs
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
├── tools/
│   └── build-single-file.js
├── .gitignore
├── index.html
├── package-lock.json
├── package.json
├── README.md
├── script.js
└── style.css
```
