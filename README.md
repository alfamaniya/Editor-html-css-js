# ویرایشگر HTML، CSS و JavaScript

ویرایشگر تحت وب برای نوشتن و اجرای کدهای HTML، CSS و JavaScript با امکاناتی مانند پیش‌نمایش، مدیریت فایل‌ها، پیشنهاد کد، درج سریع، بازرس عناصر، تنظیمات، پشتیبان‌گیری و ترجمه فارسی و انگلیسی.

## امکانات

- ویرایش HTML، CSS و JavaScript همراه با پیش‌نمایش
- پیشنهادهای کدنویسی، جست‌وجوی کد و درج سریع قطعه‌کد
- مدیریت فایل‌ها و فضای کاری
- بازرس عناصر و ابزارهای مرتبط با پیش‌نمایش
- مدیریت کتابخانه‌ها
- پشتیبان‌گیری و بازیابی
- تنظیمات و پشتیبانی از زبان فارسی و انگلیسی

## اجرای برنامه

برای استفاده معمولی، فایل `index.html` را در مرورگر باز کنید.

برای اجرای دستورهای ساخت، به Node.js و npm نیاز است. در وضعیت فعلی، `package.json` وابستگی npm مستقلی ثبت نکرده و ابزارهای ساخت از امکانات داخلی Node.js استفاده می‌کنند؛ بنابراین نصب بسته جدید برای اجرای دو دستور فعلی لازم نیست.

## دستورهای ساخت

| دستور | کاربرد |
|---|---|
| `npm run build:main` | ساخت نسخه مستقل و تک‌فایلی در `index-test-etitor.html`. فایل‌های منبع اصلی هستند؛ خروجی را دستی ویرایش نکنید. |
| `npm run build:pages` | آماده‌سازی منابع runtime در پوشه `dist/` برای Cloudflare Pages. |

نمونه:

```bash
npm run build:main
npm run build:pages
```

این دو دستور خروجی‌های متفاوتی دارند. گردش‌کار `.github/workflows/deploy-pages.yml` در وضعیت فعلی از Jekyll برای انتشار GitHub Pages استفاده می‌کند و `build:pages` را اجرا نمی‌کند. گردش‌کار دستی `.github/workflows/company-delivery.yml` نیز نسخه تک‌فایلی را با `scripts/build-test-editor.mjs` آماده می‌کند.

## ساختار سطح بالای مخزن

```text
.
├── .github/workflows/           # انتشار GitHub Pages و تحویل ایمیلی
├── docs/
│   ├── architecture/
│   │   ├── implementation-roadmap.md
│   │   ├── repository-architecture-and-modularization-plan.md
│   │   ├── step-by-step-implementation-runbook.md
│   │   ├── feature-separation-inventory.md
│   │   └── script-js-extraction-plan.md  # صفحه ارجاع قدیمی
│   └── gitnexus-graph.json      # گراف تولیدشده تحلیل کد
├── locales/                     # واژه‌نامه‌های فارسی و انگلیسی
├── scripts/
│   ├── build-test-editor.mjs    # سازنده نسخه تک‌فایلی
│   └── build-cloudflare-pages.mjs
├── src/
│   ├── workspace/
│   │   └── sections/            # پنج بخش اصلی صفحه، هرکدام در پوشه مستقل
│   ├── features/                # قابلیت‌های مستقل؛ هر قابلیت در پوشه خودش
│   ├── shared/                  # ابزارها و قراردادهای مشترک
│   ├── app/                     # محل رزروشده برای bootstrap آینده
│   └── styles/                  # محل رزروشده برای استایل‌های مشترک
├── tools/
│   ├── build-single-file.js     # میانبر سازگار ساخت نسخه تک‌فایلی
│   └── DO_NOT_DELETE.txt        # هشدار حفاظت از ابزارهای ساخت
├── index.html                  # ساختار اصلی صفحه
├── style.css                   # استایل پایه و بخشی از استایل قابلیت‌ها
├── script.js                   # هسته و نقطه ورود فعلی برنامه
├── package.json
└── package-lock.json
```

این درخت خلاصه سطح بالای مخزن است، نه فهرست کامل تک‌تک فایل‌ها. برای نقش و وابستگی فایل‌ها، سند [نقشه جامع معماری و سامان‌دهی](docs/architecture/repository-architecture-and-modularization-plan.md) را ببینید. برای شناسایی فایل‌های قابل تفکیک و فایل‌هایی که باید مستقل بمانند، [ممیزی جامع تفکیک قابلیت‌ها](docs/architecture/feature-separation-inventory.md) را بخوانید. ترتیب اجرا و آزمون‌ها در [راهنمای اجرایی مرحله‌به‌مرحله](docs/architecture/step-by-step-implementation-runbook.md) آمده است.

## فایل‌های حفاظت‌شده

این فایل‌ها جزو ابزارهای ساخت یا هسته سازگاری پروژه‌اند و نباید حذف، جابه‌جا یا تغییرنام داده شوند:

- `tools/build-single-file.js`
- `scripts/build-test-editor.mjs`
- `tools/DO_NOT_DELETE.txt`
- `script.js`

فایل `scripts/build-test-editor.mjs` فقط برای ثبت فایل‌های منبع جدید و نگه‌داشتن ترتیب آن‌ها با `index.html` قابل اصلاح است. `index-test-etitor.html` خروجی تولیدشده است و نباید دستی ویرایش شود.

## مستندات توسعه

**برای شروع و دنبال‌کردن ترتیب کار، ابتدا [نقشه راه اجرایی ماژولارکردن پروژه](docs/architecture/implementation-roadmap.md) را بخوانید.** این سند اولویت‌ها، وابستگی مراحل و درخت فایل‌های مقصد را مشخص می‌کند.

- [نقشه راه اجرایی ماژولارکردن پروژه](docs/architecture/implementation-roadmap.md)
- [نقشه جامع معماری، فهرست فایل‌ها و وابستگی‌ها](docs/architecture/repository-architecture-and-modularization-plan.md)
- [راهنمای اجرایی مرحله‌به‌مرحله](docs/architecture/step-by-step-implementation-runbook.md)
- [ممیزی جامع تفکیک قابلیت‌ها](docs/architecture/feature-separation-inventory.md)
- [ارجاع قدیمی برنامه جداسازی script.js](docs/architecture/script-js-extraction-plan.md)
