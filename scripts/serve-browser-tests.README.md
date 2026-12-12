[فارسی](#فارسی) | [English](#english)

# Browser Test Server

<a id="فارسی"></a>
## فارسی

`serve-browser-tests.mjs` یک سرور ایستای کوچک مبتنی بر Node.js برای تست‌های Playwright فراهم می‌کند.

- فقط درخواست‌های GET و HEAD را می‌پذیرد.
- مسیر فایل را به ریشهٔ مخزن محدود می‌کند تا Path Traversal رخ ندهد.
- به وابستگی زمان اجرا یا سرویس خارجی نیاز ندارد.
- پورت پیش‌فرض `4173` است و با متغیر محیطی `PORT` قابل تغییر است.
- این سرور فقط برای محیط تست محلی/CI است و جایگزین سرور Production نیست.

<a id="english"></a>
## English

`serve-browser-tests.mjs` provides a small Node.js static server for Playwright tests.

- Accepts only GET and HEAD requests.
- Resolves requested files under the repository root to prevent path traversal.
- Requires no runtime dependency or external service.
- Defaults to port `4173`; override it with the `PORT` environment variable.
- This server is for local/CI testing only and is not a production server.
