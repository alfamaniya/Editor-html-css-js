[فارسی](#فارسی) | [English](#english)

# Browser Tests

<a id="فارسی"></a>
## فارسی

این پوشه تست‌های End-to-End مرورگر را با Playwright نگهداری می‌کند.

### اجرا

از ریشهٔ مخزن:

\`\`\`bash
npm ci
npx playwright install chromium
npm run test:browser
\`\`\`

### پوشش

- بارگذاری Workspace و Preview sandbox‌شده
- رندر HTML زنده
- چرخهٔ فوکوس Word Tree
- مدیریت فایل و تغییر زبان
- انتخاب المان و نمایش پنل Element Inspector
- تطبیق CSS و ناوبری به محدودهٔ سورس
- لغو با Escape، بستن پنل و انتخاب مجدد
- حفظ sandbox بدون \`allow-same-origin\`

<a id="english"></a>
## English

This directory contains Playwright end-to-end browser tests.

### Run

From the repository root:

\`\`\`bash
npm ci
npx playwright install chromium
npm run test:browser
\`\`\`

### Coverage

- Workspace startup and sandboxed Preview
- Live HTML rendering
- Word Tree focus behavior
- File management and language switching
- Element Inspector selection and information panel
- CSS matching and source-range navigation
- Escape cancellation, panel closing, and re-selection
- Preserving the Preview sandbox without \`allow-same-origin\`
