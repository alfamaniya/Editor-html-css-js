# Change Request CR-2026-004 — English Default & Localization Audit

[فارسی](#فارسی) | [English](#english)

<a id="فارسی"></a>
## فارسی

### وضعیت
**اجرای تغییرات و ثبت Commitها تأیید شده است؛ CR در حال اجراست.**

مالک پروژه در تاریخ 2026-12-12 محدوده مراحل ۱ تا ۸ و ثبت Commitهای لازم را تأیید کرده است. این مجوز شامل ایجاد/به‌روزرسانی کد و مستندات در Branch اجرایی است؛ Merge، حذف Branch و انتشار Production خارج از محدوده و نیازمند تأیید جداگانه‌اند.

### مبنای بررسی
- Repository: `alfamaniya/Editor-html-css-js`
- Branch مبنا: `main`
- Commit مبنا: نسخه Merge‌شده پس از PR #51؛ بررسی اولیه روی Commit `3152e6ac3f693028ed12b4a2e47763a5d8f55be6`
- Stack: HTML5، CSS3 و Vanilla JavaScript
- فایل‌های اصلی بررسی‌شده: `index.html`، `src/shared/i18n/i18n.js`، `locales/en.js`، `locales/fa.js` و `PROJECT_CONTEXT.md`
- Skill مرجع: Web Engineering Skill نسخه 1.0.0

این CR بر اساس بررسی اولیه ایستای فایل‌ها تهیه شده است. ممیزی کامل رشته‌ها و تست‌های مرورگری هنوز اجرا نشده‌اند.

### نیازمندی فعلی و تغییر پیشنهادی
- فعلی:
  - مقدار اولیه زبان در `src/shared/i18n/i18n.js` برابر `fa` گزارش شده است.
  - سند HTML در `index.html` با `lang="fa"` آغاز می‌شود.
  - برخی متن‌های فارسی در HTML و ویژگی‌هایی مانند `aria-label`، `title` و `placeholder` به‌صورت ثابت وجود دارند.
  - جهت برخی بخش‌ها در نشانه‌گذاری اولیه به‌صورت RTL تعریف شده است و به تغییر زمان اجرا وابسته است.
  - بررسی اولیه نشان داده است که منطق اعمال زبان می‌تواند جهت LTR/RTL را تغییر دهد؛ رفتار کامل در همه وضعیت‌ها نیازمند تست است.
- پیشنهادی:
  - زبان رابط در بازدید اولیه English و جهت آن LTR باشد.
  - زبان انتخاب‌شدهٔ قبلی کاربر حفظ شود؛ مقدار پیش‌فرض English نباید انتخاب صریح و ذخیره‌شدهٔ فارسی را بازنویسی کند.
  - متن‌های قابل مشاهده و متن‌های دسترس‌پذیری از واژه‌نامه‌های ترجمه تأمین شوند.
  - هنگام انتخاب فارسی، زبان و جهت رابط به Persian و RTL تغییر کند.
  - اگر ذخیره‌سازی ترجیح زبان در دسترس نبود یا مقدار نامعتبر بود، برنامه بدون خطا با English/LTR ادامه دهد.
  - محتوای HTML/CSS/JavaScript واردشده توسط کاربر در Editor هرگز ترجمه یا دست‌کاری نشود.

### دلیل و هدف
سیاست مصوب پروژه English به‌عنوان زبان اصلی رابط و LTR به‌عنوان جهت پیش‌فرض است. وجود مقدارهای اولیه فارسی و متن‌های ثابت فارسی می‌تواند باعث نمایش ناخواسته فارسی در اولین بازدید، ناسازگاری جهت صفحه، و تجربه نامناسب برای کاربران و فناوری‌های کمکی شود. هدف این CR هماهنگ‌سازی پیاده‌سازی واقعی با سیاست مستند پروژه است.

### محدوده اثر
- فایل‌ها/پوشه‌های احتمالی:
  - `index.html`
  - `src/shared/i18n/i18n.js`
  - `locales/en.js`
  - `locales/fa.js`
  - فایل‌های JavaScript تولیدکننده متن پویا، Dialog، پیام خطا، Tooltip و وضعیت‌ها
  - فایل‌های CSS مرتبط با جهت‌گیری و چیدمان
  - `tests/` و `playwright.config.*` در صورت نیاز
  - `PROJECT_CONTEXT.md` و `CHANGELOG.md`
- معماری/API:
  - حفظ معماری فعلی Vanilla JavaScript و سیستم ترجمه؛ افزودن Framework یا Dependency جدید در محدوده نیست.
  - حفظ سازگاری API فعلی انتخاب و اعمال زبان، مگر آنکه ممیزی و طرح تأییدشده تغییر آن را ضروری کند.
  - پیش‌فرض English فقط زمانی اعمال شود که کاربر ترجیح معتبری ذخیره نکرده باشد.
- امنیت:
  - از درج رشته‌های ترجمه در DOM با روش‌های ناامن برای داده‌های نامطمئن خودداری شود.
  - هیچ کد کاربری در فرایند ترجمه اجرا یا بازاجرا نشود.
  - دسترسی به ذخیره‌سازی زبان باید در صورت خطا graceful باشد.
- عملکرد:
  - تغییر زبان نباید موجب پردازش یا بازسازی غیرضروری Editor و Preview شود.
  - از افزودن وابستگی Runtime جدید خودداری شود.
- دسترس‌پذیری/SEO:
  - مقدارهای `lang` و `dir` در ریشه سند و اجزای لازم در هر دو زبان صحیح باشند.
  - متن‌های `aria-label`، `aria-description`، `title`، `placeholder` و متن‌های وضعیت نیز ترجمه شوند.
  - ترتیب دیداری، ترتیب فوکوس، ورودی‌های صفحه‌کلید و چیدمان در LTR/RTL بررسی شوند.
- تست‌ها و CI:
  - بررسی پوشش و تقارن کلیدهای `en.js` و `fa.js`.
  - تست بارگذاری اولیه در حالت بدون ترجیح ذخیره‌شده.
  - تست حفظ انتخاب زبان پس از Refresh.
  - تست تغییر زبان در زمان اجرا و به‌روزرسانی متن‌ها، `lang` و `dir`.
  - تست fallback در صورت مقدار ذخیره‌شده نامعتبر یا عدم دسترسی به storage.
  - تست رگرسیون قابلیت‌های اصلی و Element Inspector در هر دو زبان.
  - تست‌های دستی و خودکار با وضعیت واقعی PASS/FAIL/SKIPPED/NOT RUN گزارش شوند.
- مستندات و roadmap:
  - به‌روزرسانی `PROJECT_CONTEXT.md` و `CHANGELOG.md` پس از اجرای تأییدشده.
  - ثبت محدودیت‌ها و نتایج تست در همین CR یا مستندات تست مرتبط.

### مزایا، معایب و جایگزین‌ها
- گزینه پیشنهادی — English پیش‌فرض با حفظ ترجیح ذخیره‌شده:
  - مزایا: با سیاست محصول سازگار است و انتخاب صریح قبلی کاربر را حفظ می‌کند.
  - معایب: نیازمند بررسی دقیق ترتیب بارگذاری، مقدار ذخیره‌شده و fallback است.
- جایگزین — اجبار English در هر بار بارگذاری:
  - مزیت: پیاده‌سازی ساده‌تر.
  - عیب: انتخاب فارسی کاربر را در Refresh از بین می‌برد؛ بنابراین پیشنهاد نمی‌شود.
- جایگزین — فقط اصلاح `lang` و `dir` بدون تکمیل ترجمه‌ها:
  - مزیت: تغییر محدودتر.
  - عیب: متن‌های فارسی ثابت همچنان در رابط انگلیسی باقی می‌مانند؛ معیار پذیرش را برآورده نمی‌کند.

### ریسک، هزینه و برنامه بازگشت
- ریسک اصلی: ناسازگاری کلیدهای ترجمه یا رشته‌های پویایی که از مسیرهای غیرمتمرکز تولید می‌شوند.
- ریسک دیگر: تغییر جهت می‌تواند روی جایگاه آیکون‌ها، فاصله‌گذاری، ورودی‌ها و ترتیب اجزا اثر بگذارد.
- برآورد تلاش: پس از تکمیل ممیزی رشته‌ها و بررسی تست‌های موجود تعیین می‌شود؛ در این سند تخمین قطعی ارائه نمی‌شود.
- برنامه بازگشت: تغییرات اجرایی باید در Commitهای محدود و قابل بازبینی ثبت شوند. در صورت بروز Regression، Commit مربوط به اصلاحات قابل Revert است؛ هرگونه Rollback انتشار نیز تابع تأیید جداگانه خواهد بود.

### معیارهای پذیرش
- [ ] در اولین بازدید و بدون ترجیح ذخیره‌شده، رابط English و LTR باشد.
- [ ] ترجیح معتبر ذخیره‌شدهٔ کاربر در Refresh حفظ شود.
- [ ] انتخاب فارسی، متن‌های رابط را به فارسی و جهت را به RTL تغییر دهد.
- [ ] مقدارهای `lang` و `dir` در سند و اجزای مرتبط در هر دو زبان صحیح باشند.
- [ ] هیچ متن فارسی ناخواسته‌ای در رابط پیش‌فرض انگلیسی باقی نماند.
- [ ] دکمه‌ها، Tooltipها، Dialogها، پیام‌ها، وضعیت‌ها و متن‌های دسترس‌پذیری ترجمه کامل داشته باشند.
- [ ] ترجمه‌های انگلیسی و فارسی از نظر کلیدها و پوشش با یکدیگر سازگار باشند.
- [ ] مقدار ذخیره‌شده نامعتبر یا عدم دسترسی به storage باعث توقف یا خطای رابط نشود.
- [ ] محتوای کد کاربر در Editor و Preview توسط سیستم ترجمه تغییر نکند.
- [ ] قابلیت‌های اصلی و Element Inspector در هر دو زبان تست رگرسیون را بگذرانند.
- [ ] تست‌ها و محدودیت‌های تست‌نشده صادقانه گزارش شوند.
- [ ] مستندات پروژه پس از پیاده‌سازی تأییدشده به‌روز شوند.

### تأیید
- تأییدکننده: مالک پروژه
- تاریخ تأیید: 2026-12-12
- محدوده تأیید: اجرای مراحل ۱ تا ۸ و ثبت Commitهای لازم در `feature/cr-2026-004-localization`.
- خارج از محدوده: Merge، حذف Branch و انتشار Production؛ این عملیات تأیید جداگانه می‌خواهند.

---

<a id="english"></a>
## English

### Status
**Implementation and commit creation are approved; the CR is in progress.**

On 2026-12-12, the project owner approved execution of stages 1–8 and the commits required to complete this CR. This authorization covers code and documentation changes on the implementation branch. Merging, branch deletion, and production deployment remain out of scope and require separate approval.

### Review baseline
- Repository: `alfamaniya/Editor-html-css-js`
- Baseline branch: `main`
- Baseline commit: merged version after PR #51; initial review referenced commit `3152e6ac3f693028ed12b4a2e47763a5d8f55be6`
- Stack: HTML5, CSS3, and vanilla JavaScript
- Primary files reviewed: `index.html`, `src/shared/i18n/i18n.js`, `locales/en.js`, `locales/fa.js`, and `PROJECT_CONTEXT.md`
- Reference skill: Web Engineering Skill v1.0.0

This CR is based on an initial static review. A complete string audit and browser tests have not yet been run.

### Current requirement and proposed change
- Current:
  - The initial language value in `src/shared/i18n/i18n.js` was reported as `fa`.
  - The HTML document in `index.html` starts with `lang="fa"`.
  - Some Persian strings are hard-coded in HTML, including attributes such as `aria-label`, `title`, and `placeholder`.
  - Some sections declare RTL in their initial markup and rely on runtime changes.
  - Initial review indicates that the language application logic can switch LTR/RTL; behavior across all states still requires testing.
- Proposed:
  - The interface must start in English and LTR when no valid user preference exists.
  - Preserve a previously selected user language; the English default must not overwrite an explicit, stored Persian preference.
  - Source visible strings and accessibility text from the localization dictionaries.
  - When Persian is selected, switch the interface language and direction to Persian and RTL.
  - If language storage is unavailable or contains an invalid value, continue gracefully with English/LTR.
  - Never translate or mutate user-authored HTML/CSS/JavaScript content in the Editor.

### Rationale and goal
The approved project policy defines English as the primary interface language and LTR as the default direction. Persian initial values and hard-coded Persian strings can cause unintended Persian UI on first visit, inconsistent direction, and poor experiences for users and assistive technologies. This CR aligns the implementation with the documented project policy.

### Impact scope
- Potentially affected files/directories:
  - `index.html`
  - `src/shared/i18n/i18n.js`
  - `locales/en.js`
  - `locales/fa.js`
  - JavaScript files that generate dynamic text, dialogs, error messages, tooltips, and statuses
  - CSS files related to direction and layout
  - `tests/` and `playwright.config.*`, if needed
  - `PROJECT_CONTEXT.md` and `CHANGELOG.md`
- Architecture/API:
  - Preserve the existing vanilla JavaScript architecture and localization system; adding a framework or new dependency is out of scope.
  - Preserve the current language-selection/application API unless the audit and an approved plan demonstrate that a change is necessary.
  - Apply English as the default only when the user has no valid stored preference.
- Security:
  - Do not inject translations into the DOM through unsafe methods when handling untrusted data.
  - Do not execute or re-execute user code as part of localization.
  - Handle language-storage access failures gracefully.
- Performance:
  - Language changes must not cause unnecessary Editor or Preview processing/rebuilds.
  - Avoid adding new runtime dependencies.
- Accessibility/SEO:
  - Keep document-root and relevant component `lang` and `dir` values correct in both languages.
  - Localize `aria-label`, `aria-description`, `title`, `placeholder`, and status text.
  - Verify visual order, focus order, keyboard interaction, and layout in LTR/RTL.
- Tests and CI:
  - Check key coverage and parity between `en.js` and `fa.js`.
  - Test initial loading with no stored preference.
  - Test preference persistence after refresh.
  - Test runtime language switching and updates to strings, `lang`, and `dir`.
  - Test fallback for invalid stored values or unavailable storage.
  - Run regression tests for core features and Element Inspector in both languages.
  - Report actual test outcomes as PASS/FAIL/SKIPPED/NOT RUN.
- Documentation and roadmap:
  - Update `PROJECT_CONTEXT.md` and `CHANGELOG.md` after approved implementation.
  - Record limitations and test results in this CR or related testing documentation.

### Benefits, drawbacks, and alternatives
- Recommended — English default while preserving stored preference:
  - Benefits: aligns with product policy and respects the user's explicit previous choice.
  - Drawbacks: requires careful review of initialization order, stored values, and fallback behavior.
- Alternative — force English on every page load:
  - Benefit: simpler implementation.
  - Drawback: discards the user's Persian selection on refresh; not recommended.
- Alternative — change only `lang` and `dir` without completing translations:
  - Benefit: smaller change.
  - Drawback: hard-coded Persian strings remain in the English interface and acceptance criteria are not met.

### Risk, effort, and rollback
- Primary risk: translation-key mismatches or dynamic strings generated through decentralized code paths.
- Additional risk: direction changes can affect icon placement, spacing, inputs, and component order.
- Effort estimate: determine after completing the string audit and reviewing existing tests; no unsupported estimate is provided here.
- Rollback: implementation changes should be committed in small, reviewable units. Revert the relevant implementation commit if regressions occur; any deployment rollback remains subject to separate approval.

### Acceptance criteria
- [ ] On first visit with no stored preference, the interface is English and LTR.
- [ ] A valid stored user preference survives refresh.
- [ ] Selecting Persian localizes interface strings and switches direction to RTL.
- [ ] Document and relevant component `lang` and `dir` values are correct in both languages.
- [ ] No unintended Persian text remains in the default English interface.
- [ ] Buttons, tooltips, dialogs, messages, statuses, and accessibility text are fully localized.
- [ ] English and Persian dictionaries have compatible key coverage.
- [ ] Invalid stored values or unavailable storage do not break the interface.
- [ ] User-authored code in the Editor and Preview is not modified by localization.
- [ ] Core features and Element Inspector pass regression tests in both languages.
- [ ] Tests and untested limitations are reported honestly.
- [ ] Project documentation is updated after approved implementation.

### Approval
- Approver: Project owner
- Approval date: 2026-12-12
- Approved scope: Execute stages 1–8 and create the required commits on `feature/cr-2026-004-localization`.
- Out of scope: merge, branch deletion, and production deployment; each requires separate approval.
