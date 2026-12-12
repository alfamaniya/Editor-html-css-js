# CR-2026-003 — Cloudflare Pages Pull Request Previews

[فارسی](#فارسی) | [English](#english)

<a id="فارسی"></a>
## فارسی

### وضعیت
آماده‌سازی مخزن انجام می‌شود؛ اتصال حساب Cloudflare و تأیید GitHub App توسط مالک حساب باقی می‌ماند.

### مسئله
GitHub Actions فعلی تست‌های خودکار را اجرا می‌کند و GitHub Pages فقط از main انتشار دارد. برای بررسی بصری تغییرات پیش از Merge، هر Pull Request به یک URL آزمایشی مستقل نیاز دارد.

### تصمیم
استفاده از Cloudflare Pages Git integration با خروجی ایزولهٔ dist/. منبع اصلی کد GitHub باقی می‌ماند و GitHub Pages فعلی بدون تغییر حفظ می‌شود.

### تغییرات مخزن
- افزودن scripts/build-cloudflare-pages.mjs برای بسته‌بندی فقط منابع Runtime موردنیاز.
- افزودن فرمان npm run build:pages.
- افزودن اجرای build در گردش‌کار کیفیت GitHub Actions.
- مستندسازی تنظیمات Cloudflare در README، راهنمای Scripts و Project Context.
- عدم افزودن Runtime dependency، Token، Secret یا wrangler.
- عدم تغییر گردش‌کار انتشار GitHub Pages.

### تنظیمات Cloudflare

| گزینه | مقدار |
|---|---|
| Git provider | GitHub |
| Repository | alfamaniya/Editor-html-css-js |
| Production branch | main |
| Framework preset | None |
| Root directory | Leave blank (repository root) |
| Build command | npm run build:pages |
| Build output directory | dist |

در Branch control، Preview deployments را برای Branchهای موردنظر فعال کنید. اگر هدف فقط Preview است، انتشار خودکار Production branch را پس از ساخت پروژه غیرفعال کنید و Preview branchها را فعال نگه دارید.

### امنیت و حریم خصوصی
- خروجی انتشار شامل index.html، style.css، script.js، locales/ و src/ است.
- مستندات، تست‌ها، workflowها، اسکریپت‌های توسعه و فایل‌های پیکربندی npm در dist/ قرار نمی‌گیرند.
- هیچ Credential یا Secret در مخزن اضافه نمی‌شود.
- Preview URLها ممکن است برای هر فرد دارای لینک قابل دسترسی باشند؛ در صورت نیاز به Preview خصوصی باید Cloudflare Access جداگانه پیکربندی شود.
- Cloudflare GitHub App باید فقط دسترسی لازم به همین مخزن را دریافت کند.

### معیارهای پذیرش
1. npm run build:pages پوشهٔ dist/ را با فایل‌های Runtime لازم بسازد.
2. فایل‌های مستندات، تست‌ها، workflowها و پیکربندی npm در خروجی نباشند.
3. CI فرمان Build را با موفقیت اجرا کند.
4. اتصال Cloudflare به GitHub توسط مالک حساب انجام شود.
5. برای PR #51 یک Preview URL ساخته شود و با Commitهای جدید به‌روز شود.
6. GitHub Pages فعلی و سایت اصلی بدون تغییر باقی بمانند.

### تست‌ها
- اجرای محلی در زمان ثبت این CR: NOT RUN.
- اجرای Build در CI پس از Commit: در انتظار نتیجه.
- تست بصری Preview پس از اتصال Cloudflare: NOT RUN.

### Rollback
تغییرات این CR از طریق Revert کردن Commit مربوط به بستهٔ Cloudflare قابل بازگشت است. حذف یا تغییر پروژهٔ Cloudflare و GitHub App در اختیار مالک حساب است و بخشی از این تغییر نیست.

<a id="english"></a>
## English

### Status
Repository preparation is in scope. Cloudflare account connection and GitHub App authorization remain owner actions.

### Problem
The existing GitHub Actions workflow runs automated tests, while GitHub Pages deploys only from main. Visual review before merge requires an isolated preview URL for each pull request.

### Decision
Use Cloudflare Pages Git integration with an isolated dist/ output. GitHub remains the source of truth, and the existing GitHub Pages deployment is preserved unchanged.

### Repository changes
- Add scripts/build-cloudflare-pages.mjs to package only required runtime assets.
- Add the npm run build:pages command.
- Run the Pages package build in the GitHub Actions quality workflow.
- Document Cloudflare configuration in the README, Scripts guide, and Project Context.
- Add no runtime dependency, token, secret, or wrangler.
- Do not change the GitHub Pages deployment workflow.

### Cloudflare settings

| Setting | Value |
|---|---|
| Git provider | GitHub |
| Repository | alfamaniya/Editor-html-css-js |
| Production branch | main |
| Framework preset | None |
| Root directory | / |
| Build command | npm run build:pages |
| Build output directory | dist |

Enable Preview deployments for the required branches in Branch control. If only PR previews are desired, disable automatic Production branch deployments after project creation while keeping Preview branches enabled.

### Security and privacy
- The deployment output contains index.html, style.css, script.js, locales/, and src/.
- Documentation, tests, workflows, development scripts, and npm configuration files are excluded from dist/.
- No credential or secret is added to the repository.
- Preview URLs may be accessible to anyone with the link. Configure Cloudflare Access separately if private previews are required.
- Grant the Cloudflare GitHub App only the required access to this repository.

### Acceptance criteria
1. npm run build:pages creates dist/ with required runtime files.
2. Documentation, tests, workflows, and npm configuration are absent from the output.
3. CI runs the build command successfully.
4. The account owner connects Cloudflare to GitHub.
5. PR #51 receives a Preview URL that updates with new commits.
6. Existing GitHub Pages and the production site remain unchanged.

### Tests
- Local execution when this CR is recorded: NOT RUN.
- CI build after commit: pending.
- Visual Preview testing after Cloudflare connection: NOT RUN.

### Rollback
Revert the repository commit that adds the Cloudflare package. Deleting or changing the Cloudflare project and GitHub App is an account-owner action and is outside this change.
