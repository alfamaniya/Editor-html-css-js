# Changelog

[فارسی](#فارسی) | [English](#english)

<a id="فارسی"></a>
## فارسی

### Unreleased
- حفظ قفل اسکرول سایدبار تا پایان انیمیشن خروج پنل و بازگردانی فوکوس پس از بسته‌شدن.
- افزودن شناسهٔ نسخه در HTML و استفاده از آن برای Cache Busting تمام منابع محلی CSS و JavaScript.
- افزودن تست مرورگری برای چرخهٔ خروج سایدبار در viewport موبایل و یکسان‌بودن نسخهٔ منابع.
- سازگارکردن سازندهٔ نسخهٔ مستقل با query parameter نسخهٔ منابع CSS و JavaScript.
- اصلاح بستن سایدبار با کلیک روی فضای خالی: overlay تا پایان fade-out کلیک‌ها را دریافت می‌کند تا تعامل ناخواسته با صفحهٔ زیرین رخ ندهد.
- Removed backdrop blur from the tools sidebar overlay while preserving its short opacity/transform transitions and the File Manager blur.
- Added Playwright regression coverage for header Settings access, sidebar Word Tree access, backdrop dismissal, and File Manager backdrop styling.
- اجرای مرحله‌ای CR-2026-004 برای English/LTR به‌عنوان پیش‌فرض، حفظ ترجیح ذخیره‌شده و ترجمهٔ پنل‌های Settings، Backup & Restore، Suggestion Manager و Word Tree.
- افزودن تست‌های Playwright برای زبان پیش‌فرض، پایداری ترجیح، fallback ذخیره‌سازی، جداسازی کد کاربر و ترجمهٔ پنل‌ها؛ اجرای تست‌ها هنوز در انتظار است.
- توسعهٔ بررسی واژه‌نامه‌ها برای تشخیص کلیدهای تکراری و کنترل وجود ترجمه‌های کلیدی.
- هماهنگ‌سازی جهت و فاصله‌گذاری منطقی در پنل‌های تنظیمات، Suggestion Manager و Word Tree؛ حفظ جهت LTR برای شناسه‌ها و نمونه‌کدها.
- آماده‌سازی بستهٔ انتشار ایزوله برای Cloudflare Pages و بررسی آن در CI.
- بازسازی ماژولار Element Inspector برای انتخاب المان در Preview.
- افزودن پل پیام نسخه‌دار و حفظ sandbox فعلی.
- افزودن تطبیق تقریبی HTML/CSS و ارجاع کم‌اطمینان JavaScript.
- افزودن ناوبری به محدودهٔ سورس و تست‌های Playwright.

<a id="english"></a>
## English

### Unreleased
- Keep the tools sidebar scroll lock active until its closing transform finishes; restore focus only after the drawer has completed closing.
- Add a single HTML release identifier and apply it as a cache-busting query parameter to every local stylesheet and script.
- Add mobile-viewport regression coverage for the sidebar close lifecycle and a browser contract test for versioned local assets.
- Update the standalone editor builder to accept versioned CSS and JavaScript asset URLs.
- Fixed backdrop-click dismissal so the overlay continues intercepting pointer input through fade-out, preventing unintended interaction with the underlying page.
- Removed backdrop blur from the tools sidebar overlay while preserving its short opacity/transform transitions and the File Manager blur.
- Added Playwright regression coverage for header Settings access, sidebar Word Tree access, backdrop dismissal, and File Manager backdrop styling.
- Began CR-2026-004 implementation for English/LTR defaults, stored-language preference, and localization of Settings, Backup & Restore, Suggestion Manager, and Word Tree.
- Added Playwright coverage for default language, preference persistence, storage fallback, user-code isolation, and localized panels; tests are pending execution.
- Extended locale validation to detect duplicate keys and verify required feature translations.
- Aligned direction and logical spacing in Settings, Suggestion Manager, and Word Tree while preserving LTR for code identifiers and examples.
- Added an isolated Cloudflare Pages deployment package and CI validation.
- Rebuilt Element Inspector as a modular Preview element picker.
- Added a versioned message bridge while preserving the existing sandbox.
- Added approximate HTML/CSS mapping and low-confidence JavaScript references.
- Added source-range navigation and Playwright coverage.
