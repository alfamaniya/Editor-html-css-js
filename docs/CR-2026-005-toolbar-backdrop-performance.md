# CR-2026-005 — Lightweight Tools Sidebar Backdrop

[فارسی](#فارسی) | [English](#english)

<a id="فارسی"></a>
## فارسی

### هدف
کاهش افکت‌های گرافیکی لایهٔ پشت سایدبار ابزارها برای سازگاری بهتر با سیستم‌های قدیمی، بدون تغییر رفتار و محتوای پنل.

### دامنه
- حذف `backdrop-filter: blur(4px)` فقط از `#toolbarSidebarBackdrop`.
- حفظ پس‌زمینهٔ تیره و transition کوتاه opacity برای overlay؛ جلوگیری از عبور کلیک به محتوای صفحه در طول fade-out.
- حفظ انیمیشن transform پنل و رعایت `prefers-reduced-motion`.
- حفظ دسترسی به Settings و Word Tree، بستن پنل با کلیک روی backdrop، رفتار Escape و مدیریت focus.
- حفظ کامل Blur مربوط به File Manager.

### خارج از دامنه
- تغییر طراحی یا محتوای داخلی Settings و Word Tree.
- تغییر رفتار File Manager.
- تغییر JavaScript، وابستگی‌ها، workflowها یا تنظیمات انتشار.

### معیارهای پذیرش
- لایهٔ سایدبار هنگام باز بودن فقط یک پوشش تیرهٔ ساده باشد و Blur اعمال نکند.
- transition کوتاه overlay و حرکت پنل حفظ شود.
- Settings از نوار بالایی و Word Tree از داخل سایدبار در دسترس باشند.
- کلیک روی backdrop سایدبار را ببندد و تا پایان محوشدن، ورودی اشاره‌گر را مسدود نگه دارد.
- File Manager همچنان Blur خود را داشته باشد.
- در حالت `prefers-reduced-motion: reduce` transitionها غیرفعال باشند.

### آزمون‌ها
- Playwright: CSS محاسبه‌شدهٔ overlay سایدبار، دسترسی به Word Tree از سایدبار، حفظ pointer-events در طول fade-out و پنهان‌شدن پس از پایان transition، و حفظ Blur فایل‌منیجر.
- اجرای کامل `npm test`، `npm run build:pages` و `npm run test:browser` در GitHub Actions پس از Commit.

### اصلاح تکمیلی
در بازبینی رفتار کلیک روی فضای خالی مشخص شد که حذف فوری `pointer-events` در شروع fade-out می‌تواند ورودی اشاره‌گر را پیش از ناپدیدشدن overlay به محتوای زیرین عبور دهد. حالت `is-closing` تا پایان transition ورودی را مسدود نگه می‌دارد؛ پایان transition با `transitionend` و یک fallback زمان‌دار مدیریت می‌شود. بازشدن مجدد پنل نیز timer قبلی را لغو می‌کند.

### وضعیت اجرا
اصلاح تکمیلی در Commit مستقیم روی `main` ثبت می‌شود. نتیجهٔ تست‌ها و انتشار پس از اجرای GitHub Actions جداگانه گزارش خواهد شد.

<a id="english"></a>
## English

### Goal
Reduce the graphical effects behind the tools sidebar to improve compatibility with older systems, without changing the panel's content or behavior.

### Scope
- Remove `backdrop-filter: blur(4px)` only from `#toolbarSidebarBackdrop`.
- Keep the dark overlay and its short opacity transition; prevent pointer input from reaching the page during fade-out.
- Preserve the panel's transform animation and `prefers-reduced-motion` support.
- Preserve Settings and Word Tree access, backdrop-click dismissal, Escape behavior, and focus management.
- Keep the File Manager blur unchanged.

### Out of scope
- Redesigning or changing Settings and Word Tree content.
- Changing File Manager behavior.
- Changing JavaScript, dependencies, workflows, or deployment configuration.

### Acceptance criteria
- The open tools sidebar uses a simple dark overlay with no backdrop blur.
- The short overlay transition and panel motion remain.
- Settings and Word Tree remain accessible.
- Clicking the backdrop closes the sidebar and keeps pointer input blocked until its fade-out completes.
- The File Manager retains its blur effect.
- Transitions are disabled when `prefers-reduced-motion: reduce` is active.

### Tests
- Playwright: computed sidebar overlay styles, sidebar Word Tree access, pointer-event blocking throughout fade-out and hiding after transition completion, and File Manager blur preservation.
- Run `npm test`, `npm run build:pages`, and `npm run test:browser` in GitHub Actions after the commit.

### Follow-up correction
Reviewing backdrop-click behavior showed that removing `pointer-events` at the start of fade-out could allow pointer input to reach the underlying page before the overlay disappears. The `is-closing` state keeps pointer input intercepted until the transition ends; `transitionend` and a timed fallback handle cleanup. Reopening the panel cancels the previous close timer.

### Implementation status
The follow-up correction is committed directly to `main`. Test and deployment outcomes are reported separately after GitHub Actions completes.
