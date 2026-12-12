# Browser Regression Checklist — CR-2026-001

## فارسی

### اطلاعات اجرای آزمون

- وضعیت اجرای دستی همهٔ سناریوها: **NOT RUN**
- وضعیت تست خودکار E2E: **PASS — 5/5** (شواهد بالا)
- تاریخ اجرا: ثبت نشده
- مرورگر و نسخه: ثبت نشده
- سیستم‌عامل: ثبت نشده
- Commit مورد آزمون: پس از آماده‌شدن اجرای مرورگر ثبت شود

> از داده‌های آزمایشی و فایل‌های موقت استفاده کنید. برای آزمون Import/Restore، پیش از شروع از داده‌های فعلی نسخهٔ پشتیبان تهیه کنید.

### شواهد تست خودکار

- Workflow: [Quality checks — Run #363](https://github.com/alfamaniya/Editor-html-css-js/actions/runs/48956318343)
- تاریخ: 2026-12-12
- محیط: GitHub Actions / Ubuntu / Chromium / Node.js 26
- نتیجه: **PASS — 5/5 تست Playwright**
- سناریوهای پوشش‌داده‌شده: بارگذاری Workspace، Preview، Focus Trap و Escape در Word Tree، ایجاد فایل در File Manager، تغییر زبان و جهت نوشتار.
- آزمون‌های دستی BR-001 تا BR-008 و بررسی صفحه‌خوان همچنان **NOT RUN** هستند؛ موفقیت تست E2E جایگزین آن‌ها نیست.

### سناریوها

| شناسه | قابلیت | مراحل | نتیجهٔ مورد انتظار | وضعیت |
|---|---|---|---|---|
| BR-001 | Preview | یک صفحهٔ HTML با CSS و JS ساده اجرا کنید؛ سپس یک خطای JavaScript کنترل‌شده ایجاد کنید. | Preview رندر شود؛ خطا فقط در پیام وضعیت/Toast نمایش داده شود و صفحهٔ اصلی از کار نیفتد. | NOT RUN |
| BR-002 | Preview Save | فوکوس را به iframe بدهید و Ctrl+S یا Cmd+S را فشار دهید. | ذخیرهٔ محتوای فعلی ویرایشگر انجام شود؛ هیچ درخواست ذخیره‌ای از رویداد صفحه‌کلید مصنوعی ایجاد نشود. | NOT RUN |
| BR-003 | Backup/Restore | از داده‌های آزمایشی نسخهٔ پشتیبان بگیرید و آن را در محیط آزمایشی بازیابی کنید. | فایل معتبر پذیرفته شود و بخش‌های انتخاب‌شده مطابق حالت بازیابی اعمال شوند. | NOT RUN |
| BR-004 | Backup/Restore Security | یک فایل آزمایشی با مقصدهایی مانند `cssValues.__proto__`، `cssValues.constructor` و زبان ناسازگار بسازید و Import را امتحان کنید. | فایل رد شود؛ داده‌های معتبر فعلی و prototype شیءهای داده تغییر نکنند. | NOT RUN |
| BR-005 | Word Tree | مودال را باز کنید؛ با Tab و Shift+Tab تا دو انتهای فهرست حرکت کنید؛ سپس جزئیات یک واژه را باز کنید. | فوکوس در مودال فعال محصور بماند و هنگام بازبودن جزئیات به مودال زیرین نرود. | NOT RUN |
| BR-006 | Word Tree Escape | در مودال جزئیات Escape و سپس در درخت اصلی Escape را فشار دهید. | ابتدا جزئیات بسته شود و فوکوس به واژهٔ انتخاب‌شده برگردد؛ بار دوم درخت بسته و فوکوس به عنصر فراخوان بازگردد. | NOT RUN |
| BR-007 | File Manager | در پروژهٔ آزمایشی فایل جدید بسازید، نام آن را تغییر دهید، انتخاب و بازگشایی کنید و سپس فایل آزمایشی را حذف کنید. | فهرست، انتخاب، محتوای بازشده و تأیید حذف با هم سازگار بمانند. | NOT RUN |
| BR-008 | Language Switching | زبان رابط را بین فارسی و انگلیسی جابه‌جا کنید و مودال‌ها و پنل‌های اصلی را باز کنید. | متن‌ها، جهت نوشتار، ترتیب و دسترس‌پذیری کنترل‌ها درست و بدون بازنشانی ناخواستهٔ داده‌ها تغییر کنند. | NOT RUN |

### بررسی صفحه‌خوان

پس از اجرای سناریوهای صفحه‌کلید، با یک صفحه‌خوان در دسترس (مانند NVDA یا VoiceOver) نام، نقش، وضعیت مودال‌ها، ترتیب فوکوس و پیام‌های وضعیت را بررسی و نتیجه را جداگانه ثبت کنید.

### نتیجهٔ نهایی

برای هر شناسه، وضعیت واقعی را ثبت کنید: PASS، FAIL، SKIPPED یا NOT RUN. آزمون اجرا‌نشده نباید PASS گزارش شود.

## English

### Execution metadata

- Manual scenario status: **NOT RUN**
- Automated E2E status: **PASS — 5/5** (evidence above)
- Execution date: Not recorded
- Browser and version: Not recorded
- Operating system: Not recorded
- Tested commit: Record when browser execution becomes available

> Use disposable test data and temporary files. Back up existing data before testing Import/Restore.

### Automated test evidence

- Workflow: [Quality checks — Run #363](https://github.com/alfamaniya/Editor-html-css-js/actions/runs/48956318343)
- Date: 2026-12-12
- Environment: GitHub Actions / Ubuntu / Chromium / Node.js 26
- Result: **PASS — 5/5 Playwright tests**
- Covered scenarios: workspace startup, Preview, Word Tree focus trap and Escape, File Manager file creation, language and text-direction switching.
- Manual scenarios BR-001 to BR-008 and screen-reader verification remain **NOT RUN**; E2E success does not replace them.

### Scenarios

| ID | Feature | Steps | Expected result | Status |
|---|---|---|---|---|
| BR-001 | Preview | Run a simple HTML page with CSS and JavaScript, then trigger a controlled JavaScript error. | Preview renders; the error is shown in the status/Toast area without breaking the parent page. | NOT RUN |
| BR-002 | Preview Save | Focus the iframe and press Ctrl+S or Cmd+S. | The current editor contents are saved; synthetic keyboard events do not request a save. | NOT RUN |
| BR-003 | Backup/Restore | Export disposable test data and restore it in a test environment. | A valid file is accepted and selected sections are restored according to the chosen mode. | NOT RUN |
| BR-004 | Backup/Restore Security | Import a crafted test file containing targets such as `cssValues.__proto__`, `cssValues.constructor`, or a language mismatch. | The file is rejected; existing valid data and data-object prototypes remain unchanged. | NOT RUN |
| BR-005 | Word Tree | Open the dialog; traverse both ends with Tab/Shift+Tab; then open an entry's details. | Focus remains within the active dialog and does not move to the underlying tree while details are open. | NOT RUN |
| BR-006 | Word Tree Escape | Press Escape in details, then press Escape in the main tree. | Details close first and focus returns to the selected entry; the second Escape closes the tree and restores focus to its opener. | NOT RUN |
| BR-007 | File Manager | In a disposable project, create a file, rename it, select/reopen it, and delete the test file. | Listing, selection, opened content, and delete confirmation remain consistent. | NOT RUN |
| BR-008 | Language Switching | Switch the interface between Persian and English and open the main panels and dialogs. | Text, direction, order, and control accessibility update correctly without unintended data resets. | NOT RUN |

### Screen-reader verification

After keyboard scenarios, use an available screen reader (such as NVDA or VoiceOver) to verify names, roles, modal state, focus order, and status announcements. Record this separately.

### Final result

Record the actual status for each ID: PASS, FAIL, SKIPPED, or NOT RUN. A scenario that was not executed must never be reported as PASS.
