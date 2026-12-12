# Element Inspector

[فارسی](#فارسی) | [English](#english)

<a id="فارسی"></a>
## فارسی

این پوشه قابلیت انتخاب المان در Preview و اتصال نتیجه به سورس پروژه را نگهداری می‌کند.

### فایل‌ها
- `preview-bridge.js`: تولید پل پیام‌رسانی تزریق‌شده در سند sandbox‌شده.
- `source-resolver.js`: تطبیق تقریبی HTML، قواعد CSS و ارجاع‌های احتمالی JavaScript.
- `element-inspector.js`: کنترل انتخاب، پنل نتایج، اعتبارسنجی پیام، تازه‌سازی نتایج هنگام تغییر سورس و ناوبری Editor.
- `element-inspector.css`: استایل دکمه و پنل.

### قرارداد و محدودیت
- پیام‌ها نسخهٔ ۱ دارند و فقط از پنجرهٔ iframe فعلی پذیرفته می‌شوند.
- به دلیل opaque origin، بررسی `event.source` و schema دقیق انجام می‌شود؛ این کار احراز هویت کامل نیست، چون JavaScript پروژه می‌تواند پیام جعل کند.
- sandbox فعلی حفظ می‌شود و `allow-same-origin` افزوده نمی‌شود.
- تطبیق HTML تقریبی، CSS مبتنی بر selectorهای قابل مشاهده در CSSOM و ارجاع JavaScript کم‌اطمینان است.
- برای DOM پویا یا بدون تطبیق، نبود نتیجه اعلام می‌شود.

### نگهداری
هر تغییر در قرارداد Preview باید با تست پیام‌ها و تست مرورگر همراه باشد. منابع این پوشه در manifest نسخهٔ مستقل ثبت شده‌اند.

<a id="english"></a>
## English

This directory implements Preview element picking and source navigation.

### Files
- `preview-bridge.js`: Generates the bridge injected into the sandboxed Preview document.
- `source-resolver.js`: Approximate HTML mapping, matched CSS rules, and possible JavaScript references.
- `element-inspector.js`: Picking state, result panel, message validation, source-change refresh, and Editor navigation.
- `element-inspector.css`: Header control and panel styles.

### Contract and limitations
- Messages use version 1 and are accepted only from the current iframe window.
- Because the sandbox has an opaque origin, the parent validates `event.source` and a strict schema; this is not full sender authentication because project JavaScript can forge messages.
- The existing sandbox is preserved; `allow-same-origin` is not added.
- HTML mapping is approximate, CSS uses selectors visible through CSSOM, and JavaScript references are low-confidence textual matches.
- Dynamic or unmatched DOM is reported without claiming a definitive mapping.

### Maintenance
Changes to the Preview contract must include message-contract and browser regression tests. All feature assets are included in the standalone build manifest.
