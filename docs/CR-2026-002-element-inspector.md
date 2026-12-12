# Change Request CR-2026-002 — Rebuild Preview Element Inspector

[فارسی](#فارسی) | [English](#english)

<a id="فارسی"></a>
## فارسی

### وضعیت
**پیاده‌سازی در شاخهٔ کاری انجام شده و Pull Request شمارهٔ 51 برای بازبینی باز است؛ Merge، انتشار نهایی و حذف شاخهٔ قدیمی همچنان نیازمند تأیید جداگانه هستند.**

تأیید اولیه در زمان ثبت این سند فقط مستندسازی را پوشش می‌داد. پس از آن، مالک پروژه صریحاً ایجاد شاخهٔ اجرایی و پیاده‌سازی کامل CR-2026-002 را تأیید کرد. Merge، انتشار نهایی و حذف شاخهٔ قدیمی همچنان به تأیید صریح جداگانه پس از ارائهٔ شواهد نیاز دارند.

### مبنای بررسی
- Repository: `alfamaniya/Editor-html-css-js`
- Branch مبنا: `main`
- Commit مبنای بررسی: `72fc735f7ec3f244748ad538bc71292322642286`
- تاریخ تهیه: 2026-12-12
- Stack فعلی: HTML5، CSS3 و Vanilla JavaScript
- ورودی‌های اصلی: `index.html`، `style.css` و `script.js`
- Preview: استفاده از `iframe.srcdoc` با sandbox فعلی؛ مجوز `allow-same-origin` فعال نیست.
- Editor: سه textarea اصلی برای HTML، CSS و JavaScript، همراه با مدیریت فایل‌های چندگانه.
- تست مرورگری: Playwright در مخزن موجود است.

این سند بر بررسی ایستای فایل‌ها و مستندات مخزن استوار است. در زمان تهیهٔ آن، تست محلی یا مرورگری جدیدی اجرا نشده است.

### نیازمندی فعلی و تغییر پیشنهادی
- فعلی: قابلیت قدیمی انتخاب المان Preview و اتصال آن به کدهای HTML/CSS/JavaScript حذف شده است. Preview عادی همچنان فعال است. قرارداد پیام فعلی iframe برای پیام‌های مشخصی مانند خطا و درخواست ذخیره طراحی شده و قابلیت Inspector را ارائه نمی‌کند.
- پیشنهادی: بازنویسی مستقل و ماژولار Element Inspector، سازگار با معماری فعلی، بدون بازگرداندن Visual Editor قدیمی.

رفتار UX مورد تأیید:
1. کاربر حالت انتخاب المان را از دکمهٔ Header فعال می‌کند.
2. Hover روی المان‌های Preview، المان زیر نشانگر را مشخص می‌کند.
3. کلیک روی المان، انتخاب را تثبیت می‌کند و پنل اطلاعات را باز می‌کند.
4. پنل، اطلاعات و نتایج مرتبط HTML، CSS و JavaScript را جداگانه نمایش می‌دهد.
5. انتخاب هر نتیجه، فایل و محل مرتبط را در Editor باز می‌کند و محدودهٔ سورس را هایلایت می‌کند.
6. کاربر می‌تواند پنل را ببندد، انتخاب را لغو کند یا المان دیگری انتخاب کند.

### دلیل و هدف
- بازگرداندن قابلیت مهمی که در نسخه‌های قبلی وجود داشته و در تغییرات بعدی حذف شده است.
- سازگاری با معماری فعلی Preview و مدیریت فایل‌ها، به‌جای بازگرداندن مستقیم کد قدیمی.
- تفکیک مسئولیت انتخاب المان، ارتباط iframe، تحلیل سورس و ناوبری Editor.
- ارائهٔ نتایج قابل اعتماد همراه با بیان صریح محدودیت تطبیق کد.

### محدوده اثر

#### معماری و فایل‌های پیشنهادی
ساختار اجرایی پیاده‌سازی‌شده در شاخهٔ کاری به شکل زیر است:

```text
src/features/element-inspector/
├── element-inspector.js
├── preview-bridge.js
├── source-resolver.js
├── element-inspector.css
└── README.md
```

فایل‌ها و بخش‌های احتمالی متأثر:
- `index.html`: افزودن دکمهٔ Header و ساختار معنایی پنل Inspector و اتصال منابع.
- `script.js`: اتصال محدود به APIهای فعلی Preview، Editor و مدیریت فایل؛ پرهیز از افزودن منطق اصلی قابلیت به IIFE بزرگ.
- `src/features/element-inspector/`: ماژول‌های مستقل انتخاب، ارتباط Preview، تطبیق سورس و استایل قابلیت.
- `locales/fa.js` و `locales/en.js`: رشته‌های ترجمه‌شده و پیام‌های وضعیت.
- `scripts/build-test-editor.mjs`: افزودن منابع جدید به manifest ساخت نسخهٔ مستقل، در صورت نیاز.
- `scripts/` و `tests/browser/`: آزمون‌های قراردادی، ایستا و End-to-End.
- `README.md`، مستندات معماری و `CHANGELOG.md`: مستندسازی پس از پیاده‌سازی.

تغییرات این شاخه در محدودهٔ تأییدشده انجام شده‌اند؛ تغییرات خارج از دامنه همچنان به CR و تأیید مستقل نیاز دارند.

#### قرارداد ارتباط Preview
- حفظ sandbox فعلی و عدم افزودن `allow-same-origin`.
- تعریف پیام‌های محدود، نسخه‌دار و دارای schema دقیق برای عملیات Inspector.
- بررسی `event.source` و اعتبارسنجی کامل نوع پیام، فیلدها، انواع داده و طول payload.
- عدم اتکا به `event.origin` به‌عنوان تنها معیار شناسایی؛ سند معماری فعلی توضیح می‌دهد که sandbox موجب opaque origin می‌شود.
- توجه به اینکه JavaScript دلخواه کاربر در همان realm اجرا می‌شود و می‌تواند پیام جعلی بسازد؛ schema پیام به‌تنهایی احراز هویت فرستنده یا مرز امنیتی کامل نیست.
- جلوگیری از تزریق محتوای Preview به DOM صفحهٔ اصلی با APIهای ناامن.

#### Source Resolver و دقت نتایج
- HTML: تلاش برای تطبیق ساختار DOM با فایل و محدودهٔ منبع؛ برای DOM تولیدشده در زمان اجرا، نبود تطبیق باید صریح نمایش داده شود.
- CSS: یافتن همهٔ Selectorها و قواعد منطبق در فایل‌های فعال پروژه، با نمایش فایل و محدودهٔ هر نتیجه.
- JavaScript: تحلیل ایستا و جست‌وجوی ارجاع‌های احتمالی؛ اجرای مجدد کد کاربر برای تحلیل مجاز نیست.
- هر نتیجه باید سطح اطمینان داشته باشد: High، Medium، Low یا No source match.
- نتیجهٔ احتمالی نباید به‌عنوان ارتباط قطعی نمایش داده شود.
- چند نتیجهٔ معتبر باید حفظ شوند؛ انتخاب اولین تطبیق به‌تنهایی کافی نیست.
- پشتیبانی از فایل‌های متعدد هر زبان و از وضعیت‌هایی که برای آن‌ها سورس قابل بازیابی نیست.

#### ناوبری Editor
- بازکردن فایل درست، حتی اگر در حال حاضر فایل فعال دیگری باشد.
- انتخاب تب/نوع فایل و فایل مشخص در File Manager.
- انتقال مکان‌نما به محدودهٔ کد و هایلایت موقت آن.
- مدیریت فایل حذف‌شده، تغییرکرده یا نتیجه‌ای که دیگر با سورس فعلی منطبق نیست؛ از انتقال گمراه‌کننده جلوگیری شود.

#### امنیت
- حفظ تنظیمات sandbox فعلی.
- عدم استفاده از `eval`، `Function` یا اجرای مجدد JavaScript پروژه برای تحلیل.
- اعتبارسنجی پیام‌ها و محدودسازی payload.
- استفاده از DOM APIهای امن و پرهیز از قراردادن متن نامطمئن در `innerHTML`.
- عدم ایجاد دسترسی جدید بین originها یا دسترسی مستقیم به محیط والد از داخل Preview.
- عدم ادعای اینکه Preview محیط امن برای اجرای کد غیرقابل‌اعتماد است؛ این قابلیت مرز امنیتی فعلی را نباید تضعیف کند.

#### عملکرد
- سربار ناچیز در حالت غیرفعال.
- کنترل رویدادهای Hover با `requestAnimationFrame` و جلوگیری از محاسبات تکراری.
- اجرای تحلیل کامل سورس فقط هنگام انتخاب یا درخواست کاربر.
- در صورت امکان، cache نتایج بر اساس نسخه/محتوای فایل‌ها و پاک‌سازی cache هنگام تغییر سورس.

#### دسترس‌پذیری و واکنش‌گرایی
- دکمهٔ Header با وضعیت `aria-pressed` و نام قابل دسترس.
- پشتیبانی از صفحه‌کلید و `Escape` برای خروج از حالت انتخاب یا بستن پنل.
- فوکوس قابل مشاهده و مدیریت صحیح انتقال/بازگردانی فوکوس.
- اعلام تغییر وضعیت و نتایج مهم با ناحیهٔ مناسب `aria-live`.
- پنل قابل استفاده در دسکتاپ و موبایل، بدون پوشاندن غیرقابل‌کنترل Preview یا Editor.
- رعایت ترجمه و جهت متن فارسی/انگلیسی.

### مزایا، معایب و جایگزین‌ها
1. **بازنویسی مستقل (گزینهٔ پیشنهادی):** سازگاری بهتر با معماری فعلی، مسئولیت‌های روشن، تست‌پذیری و کنترل امنیتی بهتر؛ در مقابل، هزینه و زمان توسعه بیشتر است.
2. **بازگرداندن مستقیم کد قدیمی:** احتمالاً شروع سریع‌تر؛ اما خطر وابستگی به APIها و ساختارهای حذف‌شده، ناسازگاری با sandbox و چندفایلی و بازگرداندن بدهی فنی قبلی وجود دارد.
3. **استفاده از کتابخانهٔ خارجی:** ممکن است برخی بخش‌ها را سریع‌تر کند؛ اما وابستگی، حجم، نگهداری و سازگاری با Editor فعلی را افزایش می‌دهد. افزودن هر dependency نیازمند پیشنهاد و تأیید جداگانه است.

گزینهٔ منتخب: بازنویسی مستقل با HTML5، CSS3 و Vanilla JavaScript، بدون dependency جدید.

### ریسک، هزینه و برنامهٔ بازگشت
ریسک‌ها:
- تطبیق سورس HTML با DOM پس از پردازش مرورگر همیشه یک‌به‌یک نیست.
- CSS ممکن است چندین Selector یا قانون منطبق داشته باشد.
- ارتباط JavaScript با یک المان را نمی‌توان در همهٔ حالت‌ها با اطمینان از تحلیل ایستا اثبات کرد.
- پشتیبانی از چند فایل و تغییرات هم‌زمان کاربر می‌تواند نتایج cacheشده را منقضی کند.
- تغییر در قرارداد iframe ممکن است با پیام‌های فعلی Preview تداخل کند، اگر سازگاری نسخه‌دار رعایت نشود.

برآورد پیچیدگی: متوسط تا زیاد؛ تخمین زمانی دقیق پس از طراحی قراردادها و بررسی APIهای Editor انجام می‌شود.

برنامهٔ بازگشت:
- قابلیت به‌صورت ماژول مستقل و قابل غیرفعال‌سازی باقی بماند.
- در صورت بروز Regression، اتصال Header و Preview Bridge قابلیت جداگانه‌ای برای خاموش‌کردن داشته باشند.
- تغییرات در شاخهٔ کاری و commitهای کوچک انجام شوند تا امکان Revert محدود فراهم باشد.
- داده‌های پروژه، قالب Backup و ساختار ذخیره‌سازی نباید بدون CR و تأیید مستقل تغییر کنند.

### معیارهای پذیرش
- [ ] دکمهٔ Inspector در Header نمایش داده شود و وضعیت فعال/غیرفعال آن قابل تشخیص باشد.
- [ ] فعال و غیرفعال‌سازی Inspector، Preview عادی را مختل نکند.
- [ ] Hover المان هدف را بدون تغییر پایدار DOM مشخص کند.
- [ ] کلیک روی المان، پنل اطلاعات را با داده‌های همان انتخاب باز کند.
- [ ] Tag، ID، Classes و DOM Path در صورت وجود نمایش داده شوند.
- [ ] اطلاعات و تطبیق‌های HTML نمایش داده شوند؛ نبود تطبیق نیز روشن باشد.
- [ ] تمام CSS Selectorها و قواعد معتبر منطبق نمایش داده شوند.
- [ ] نتایج JavaScript با سطح اطمینان و محدودیت‌های مشخص نمایش داده شوند.
- [ ] انتخاب هر نتیجه، فایل صحیح را باز کرده و محدودهٔ سورس را هایلایت کند.
- [ ] چند فایل از هر زبان پشتیبانی شوند.
- [ ] تغییر سورس یا انتخاب جدید، نتایج منقضی را نامعتبر کند.
- [ ] المان پویا یا بدون تطبیق سورس با پیام مناسب مدیریت شود.
- [ ] بستن پنل، لغو انتخاب و انتخاب مجدد کار کنند.
- [ ] صفحه‌کلید، Escape، فوکوس و اعلان‌های دسترس‌پذیری پشتیبانی شوند.
- [ ] ترجمه‌های فارسی و انگلیسی و layout واکنش‌گرا درست باشند.
- [ ] sandbox فعلی حفظ شود و `allow-same-origin` اضافه نشود.
- [ ] پیام‌های Preview دارای schema محدود و اعتبارسنجی‌شده باشند.
- [ ] هیچ کد کاربر برای تحلیل دوباره اجرا نشود.
- [ ] تست‌های فعلی بدون Regression پاس شوند.
- [ ] تست‌های جدید واحد/قراردادی و Playwright در CI اجرا شوند.
- [ ] manifest نسخهٔ مستقل و مستندات مرتبط در صورت نیاز به‌روز شوند.

### تأیید
- تأییدکننده: مالک پروژه
- تاریخ تأیید سند: 2026-12-12
- محدودهٔ تأییدشده در ادامهٔ گفتگو: ایجاد Branch اجرایی و پیاده‌سازی CR-2026-002. Merge، انتشار نهایی و حذف Branch قدیمی پس از ارائه شواهد و تأیید صریح جداگانه انجام می‌شوند.
- وضعیت تست‌ها در زمان ثبت سند: NOT RUN در زمان ثبت سند؛ تست‌های پیاده‌سازی در شاخهٔ کاری اجرا می‌شوند.

---

<a id="english"></a>
## English

### Status
**Implementation is complete on the working branch and Pull Request #51 is open for review. Merge, final deployment, and deletion of the legacy branch remain separately gated.**

The initial approval at the time of this document covered documentation only. The project owner subsequently explicitly approved creating an implementation branch and implementing CR-2026-002. Merge, final deployment, and deletion of the legacy branch remain subject to separate explicit approval after evidence is presented.

### Baseline
- Repository: `alfamaniya/Editor-html-css-js`
- Baseline branch: `main`
- Reviewed baseline commit: `72fc735f7ec3f244748ad538bc71292322642286`
- Date: 2026-12-12
- Current stack: HTML5, CSS3, and vanilla JavaScript
- Main entry files: `index.html`, `style.css`, and `script.js`
- Preview: `iframe.srcdoc` with the existing sandbox; `allow-same-origin` is not enabled.
- Editor: three primary textareas for HTML, CSS, and JavaScript, with multi-file management.
- Browser testing: Playwright is present in the repository.

This request is based on static inspection of repository files and documentation. No new local or browser tests were run while preparing it.

### Current requirement and proposed change
- Current: The former Preview element-selection and source-inspection capability has been removed. Normal live Preview remains available. The current iframe message contract handles specific messages such as errors and save requests; it does not provide Inspector functionality.
- Proposed: Rebuild Element Inspector as an independent, modular feature compatible with the current architecture, without restoring the former Visual Editor.

Approved UX behavior:
1. The user enables element-picking mode from a Header button.
2. Hovering over Preview elements highlights the element under the pointer.
3. Clicking an element fixes the selection and opens an information panel.
4. The panel displays related HTML, CSS, and JavaScript information separately.
5. Selecting a result opens the relevant file and source location in the Editor and highlights the corresponding range.
6. The user can close the panel, cancel selection, or select another element.

### Rationale and goal
- Restore an important capability that existed in earlier versions and was later removed.
- Fit the current Preview and file-management architecture instead of copying the old implementation back.
- Separate element picking, iframe communication, source resolution, and Editor navigation.
- Present useful matches while clearly communicating source-resolution limitations.

### Impact scope

#### Proposed architecture and files
The following architecture was confirmed against the current repository APIs and introduced on the implementation branch:

```text
src/features/element-inspector/
├── element-inspector.js
├── preview-bridge.js
├── source-resolver.js
├── element-inspector.css
└── README.md
```

Potentially affected files and areas:
- `index.html`: Header button, semantic Inspector panel structure, and resource wiring.
- `script.js`: Narrow integration with existing Preview, Editor, and file-management APIs; avoid placing the feature's core logic in the large IIFE.
- `src/features/element-inspector/`: Independent picking, Preview bridge, source resolution, and feature styles.
- `locales/fa.js` and `locales/en.js`: Translations and status messages.
- `scripts/build-test-editor.mjs`: Include new resources in the standalone build manifest if required.
- `scripts/` and `tests/browser/`: Contract, static, and end-to-end tests.
- `README.md`, architecture documentation, and `CHANGELOG.md`: Update after implementation.

Implementation changes are limited to the approved Inspector scope. Any unrelated architecture or dependency changes remain out of scope.

#### Preview communication contract
- Preserve the current iframe sandbox and do not add `allow-same-origin`.
- Define narrow, versioned Inspector messages with a strict schema.
- Validate `event.source`, message type, fields, data types, and payload lengths.
- Do not rely on `event.origin` as the sole identity check; the current architecture documentation explains the opaque origin created by sandboxing.
- Account for arbitrary user JavaScript running in the same realm and potentially sending forged messages; schema validation alone is not sender authentication or a complete security boundary.
- Never inject Preview-controlled content into the parent DOM through unsafe APIs.

#### Source resolver and match confidence
- HTML: attempt to map DOM structure to source files and ranges; explicitly report when runtime-generated DOM has no source match.
- CSS: find all matching selectors and rules across active project files, showing the file and range for each result.
- JavaScript: use static analysis and search for possible references; do not re-execute user code for analysis.
- Every result must carry a confidence level: High, Medium, Low, or No source match.
- A possible match must never be presented as a confirmed relationship.
- Preserve multiple valid matches rather than returning only the first one.
- Support multiple files per language and states where source cannot be recovered.

#### Editor navigation
- Open the correct file even when another file is currently active.
- Select the correct tab/language and file in the File Manager.
- Move the caret to the source range and apply a temporary highlight.
- Handle deleted, changed, or stale source matches without misleading navigation.

#### Security
- Preserve the existing sandbox settings.
- Do not use `eval`, `Function`, or re-execute project JavaScript for analysis.
- Validate messages and constrain payloads.
- Use safe DOM APIs and avoid placing untrusted text into `innerHTML`.
- Do not introduce new cross-origin privileges or direct parent-context access from Preview.
- Do not claim that Preview is a secure environment for untrusted code; this feature must not weaken the existing boundary.

#### Performance
- Keep overhead negligible while Inspector is disabled.
- Throttle hover handling with `requestAnimationFrame` and avoid duplicate calculations.
- Run full source analysis only on selection or explicit user request.
- Where useful, cache results by file version/content and invalidate caches when source changes.

#### Accessibility and responsive behavior
- Header button with `aria-pressed` and an accessible name.
- Keyboard support and `Escape` to exit picking mode or close the panel.
- Visible focus and correct focus movement/restoration.
- Announce important state and result changes through an appropriate `aria-live` region.
- Usable panel on desktop and mobile without making Preview or Editor inaccessible.
- Correct Persian/English translations and text direction.

### Benefits, drawbacks, and alternatives
1. **Independent rebuild (recommended):** Better fit with the current architecture, clear responsibilities, testability, and security control; requires more development effort.
2. **Restore the old code directly:** Potentially faster to start, but risks dependencies on removed APIs and structures, incompatibility with the current sandbox and multi-file model, and reintroducing previous technical debt.
3. **Use an external library:** May accelerate some parts, but adds dependency, size, maintenance, and integration costs. Any new dependency requires a separate proposal and approval.

Selected option: an independent rebuild using HTML5, CSS3, and vanilla JavaScript, with no new dependency.

### Risk, effort, and rollback
Risks:
- HTML source and browser-processed DOM do not always have a one-to-one mapping.
- CSS can have multiple matching selectors or rules.
- Static analysis cannot prove every JavaScript-to-element relationship.
- Multi-file projects and concurrent edits can invalidate cached results.
- Changes to the iframe contract could interfere with existing Preview messages unless versioning and compatibility are preserved.

Complexity: Medium to High. A reliable time estimate should follow contract design and inspection of the Editor APIs.

Rollback:
- Keep the feature independently modular and disableable.
- If regressions occur, the Header integration and Preview Bridge should be independently switchable.
- Implement in a working branch and small commits to enable a limited revert.
- Do not change project data, backup formats, or storage structures without a separate Change Request and approval.

### Acceptance criteria
- [ ] An Inspector button appears in the Header with a discernible enabled/disabled state.
- [ ] Enabling or disabling Inspector does not disrupt normal Preview.
- [ ] Hover highlights the target without persistent DOM changes.
- [ ] Clicking an element opens an information panel for that selection.
- [ ] Tag, ID, Classes, and DOM Path are shown when available.
- [ ] HTML matches are displayed, and missing matches are clearly reported.
- [ ] All valid matching CSS selectors and rules are displayed.
- [ ] JavaScript results include confidence levels and explicit limitations.
- [ ] Selecting a result opens the correct file and highlights its source range.
- [ ] Multiple files per language are supported.
- [ ] Source edits or new selections invalidate stale results.
- [ ] Dynamic elements or elements without source matches are handled clearly.
- [ ] Closing the panel, cancelling selection, and selecting again work correctly.
- [ ] Keyboard operation, Escape, focus handling, and accessibility announcements work.
- [ ] Persian and English translations and responsive layouts work correctly.
- [ ] The existing sandbox is preserved; `allow-same-origin` is not added.
- [ ] Preview messages use a narrow, validated schema.
- [ ] User code is never re-executed for analysis.
- [ ] Existing tests pass without regressions.
- [ ] New unit/contract and Playwright tests run in CI.
- [ ] The standalone build manifest and relevant documentation are updated if required.

### Approval
- Approver: Project owner
- Document approval date: 2026-12-12
- Subsequently approved scope: Create an implementation branch and implement CR-2026-002; Pull Request #51 is open for review.
- Merge, production deployment, and deletion of the legacy branch remain subject to separate explicit approval.
- Test status at document creation: NOT RUN; this step is documentation-only.
