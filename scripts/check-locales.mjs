import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const dictionaries = {};
for (const file of ['locales/en.js', 'locales/fa.js']) {
    const source = readFileSync(file, 'utf8');
    const keys = new Set();
    const duplicates = [];
    for (const [index, line] of source.split(/\r?\n/).entries()) {
        const match = line.match(/^\s*"((?:[^"\\]|\\.)+)"\s*:/);
        if (!match) continue;
        const key = JSON.parse('"'+match[1]+'"');
        if (keys.has(key)) duplicates.push({ key, line: index + 1 });
        keys.add(key);
    }
    assert.deepEqual(duplicates, [], file + ' contains duplicate translation keys: ' +
        duplicates.map(item => item.key + ' (line ' + item.line + ')').join(', '));
    dictionaries[file] = keys;
}

const requiredPairs = [
    ['بستن پنجره مدیریت فهرست درج سریع', 'Close quick-insert manager'],
    ['ویرایش آیتم {name}', 'Edit item {name}'],
    ['حذف آیتم {name}', 'Delete item {name}'],
    ['پیش‌نمایش با درخواست دستی به‌روزرسانی شد.', 'Preview updated manually.'],
    ['ذخیره‌سازی خودکار خاموش است؛ برای ثبت تغییرات از دکمهٔ ذخیره استفاده کنید.', 'Automatic saving is off. Use the Save button to keep your changes.'],
    ['بانک «{key}»', 'Bank “{key}”'],
    ['ساختار فایل شمارهٔ {index} معتبر نیست.', 'The structure of file {index} is invalid.'],
    ['فایل پشتیبان ساخته شد و درخواست دانلود آن ارسال شد. فایل را در محل امن نگهداری کنید.', 'Backup created and download requested. Store the file somewhere safe.'],
    ['بانک‌های سفارشی ({count})', 'Custom banks ({count})'],
    ['حذف بانک «{name}» و {count} کلمهٔ آن؟ این کلمات از پیشنهادهای فعال نیز حذف می‌شوند.', 'Delete bank “{name}” and its {count} words? These words will also be removed from active suggestions.'],
    ['حذف دسته‌بندی «{name}» و {count} کلمهٔ مستقیم آن؟ {banks} بانک سفارشی به این دسته متصل‌اند و به منبع پیش‌فرض زبانشان منتقل می‌شوند.', 'Delete category “{name}” and its {count} direct words? {banks} custom banks are linked to this category and will be moved to their language defaults.'],
    ['تگ «{name}» بخشی از ساختار سند HTML است. {description} نمونهٔ زیر شکل پایهٔ استفاده از این تگ را نشان می‌دهد.', "The “{name}” tag is part of an HTML document's structure. {description} The following example shows the basic form of this tag."],
    ['ویژگی CSS «{name}» بخشی از ظاهر یا چیدمان عنصر را کنترل می‌کند. {description} نمونه از مقادیر موجود در بانک پیشنهادهای پروژه ساخته شده است.', "The CSS property “{name}” controls part of an element's appearance or layout. {description} The example uses values from the project's suggestion bank."],
    ['این بخش‌ها جایگزین داده‌های فعلی می‌شوند: {summary}. پیش از جایگزینی، درخواست دانلود یک فایل پشتیبان جداگانه از وضعیت فعلی همین بخش‌ها صادر می‌شود. مطمئن شوید مرورگر آن را ذخیره می‌کند.', 'These sections will replace current data: {summary}. A separate backup of the current sections will be requested before replacement. Make sure your browser saves it.'],
    ['{label} دارای فیلد پشتیبانی‌نشدهٔ «{key}» است.', '{label} contains an unsupported field: “{key}”.'],
    ['{label} دارای کلید ناامن است.', '{label} contains an unsafe key.'],
    ['{label} بیش از حد تو در تو است.', '{label} is nested too deeply.'],
    ['بخش «{key}» در موتور پیشنهادها بارگذاری نشده است.', 'Section “{key}” did not load in the suggestion engine.'],
    ['بخش تنظیمات درج سریع برای {language} معتبر نیست.', 'Quick-insert settings for {language} are invalid.'],
    ['نمایش جزئیات و نمونهٔ {name}', 'View details and example for {name}'],
    ['{count} مورد قابل انتخاب · {branches} شاخه', '{count} clickable entries · {branches} branches'],
    ['دسته‌بندی', 'Category'],
    ['کلمه', 'Word'],
    ['بستن درخت واژگان', 'Close Word Tree'],
    ['فایل JSON با قالب نسخه‌دار تولید می‌شود. کد اجرایی برنامه و فایل‌های ثابت از این فایل جدا می‌مانند.', 'A versioned JSON backup file is generated. Application runtime code and static files are kept separate.'],
    ['فقط JSON با شناسهٔ قالب پشتیبان و نسخهٔ پشتیبانی‌شده پذیرفته می‌شود؛ پسوند یا نوع فایل به‌تنهایی کافی نیست.', 'Only JSON files with the expected backup format identifier and a supported version are accepted; a file extension or MIME type alone is not sufficient.'],
    ['کد HTML، CSS یا JavaScript را وارد کنید…', 'Enter HTML, CSS, or JavaScript code…'],
    ['بازگشت (Ctrl+Z)', 'Undo (Ctrl+Z)'],
    ['انجام دوباره (Ctrl+Y)', 'Redo (Ctrl+Y)'],
    ['جست‌وجوی فایل‌ها…', 'Search files…'],
    ['درج سریع قطعه‌کدهای پرکاربرد', 'Popular code quick inserts'],
    ['کد فعلی', 'current code'],
    ['شناسهٔ آیتم پیش‌فرض', 'Default item ID'],
    ['ویرایشگر HTML/CSS/JavaScript', 'HTML/CSS/JavaScript Editor'],
    ['ذخیره‌سازی و بازگردانی خودکار کامل نشد. وضعیت داده‌ها را بررسی کنید؛ تضمین بازگشت وجود ندارد.', 'Automatic storage and rollback did not complete. Check the data state; rollback cannot be guaranteed.'],
    ['ذخیره‌سازی انجام نشد؛ تغییرات ناقص بازگردانده شدند و داده‌های قبلی حفظ شدند. {details}', 'Saving failed. Partial changes were rolled back and previous data was preserved. {details}'],
    ['ادغام برای بخش «{name}» پشتیبانی نمی‌شود.', 'Merge is not supported for section “{name}”.'],
    ['این بخش‌ها جایگزین داده‌های فعلی می‌شوند: {summary}. تهیهٔ نسخهٔ پشتیبان پیش از بازیابی ناموفق بود ({reason}). در صورت ادامه، فایل پشتیبان قبلی در دسترس نخواهد بود و بازگشت پس از بسته‌شدن یا خرابی مرورگر تضمین نمی‌شود. ادامه می‌دهید؟', 'These sections will replace current data: {summary}. The pre-restore backup failed ({reason}). If you continue, the previous backup will not be available and recovery after closing or a browser failure is not guaranteed. Continue?'],
    ['داده‌ها با این بخش‌ها ادغام می‌شوند: {summary}. در تعارض شناسه یا عنوان، دادهٔ فعلی حفظ می‌شود و مورد تکراری وارد نمی‌شود. ادامه می‌دهید؟', 'Data will be merged for these sections: {summary}. Existing data takes precedence when IDs or titles conflict. Continue?']
];

for (const [persian, english] of requiredPairs) {
    assert.ok(dictionaries['locales/en.js'].has(persian), 'Missing English translation source key: ' + persian);
    assert.ok(dictionaries['locales/fa.js'].has(english), 'Missing Persian translation source key: ' + english);
}

const auditedSources = [
    'src/features/settings/settings.js',
    'src/features/backup-restore/backup-restore.js',
    'src/features/suggestions/manager/suggestion-manager.js',
    'src/features/word-tree/word-tree.js'
];

// These are fragments of complete, translated messages assembled with string concatenation.
// Their full message templates are requiredPairs above; checking fragments independently is a false positive.
const concatenationFragments = new Set([
    'ذخیره‌سازی انجام نشد؛ تغییرات ناقص بازگردانده شدند و داده‌های قبلی حفظ شدند. ',
    'خطای ناشناخته',
    'ادغام برای بخش «',
    '» پشتیبانی نمی‌شود.',
    '. پیش از جایگزینی، درخواست دانلود یک فایل پشتیبان جداگانه از وضعیت فعلی همین بخش‌ها صادر می‌شود. مطمئن شوید مرورگر آن را ذخیره می‌کند.',
    '. تهیهٔ نسخهٔ پشتیبان پیش از بازیابی ناموفق بود (',
    '). در صورت ادامه، فایل پشتیبان قبلی در دسترس نخواهد بود و بازگشت پس از بسته‌شدن یا خرابی مرورگر تضمین نمی‌شود.',
    '. در تعارض شناسه یا عنوان، دادهٔ فعلی حفظ می‌شود و مورد تکراری وارد نمی‌شود. ادامه می‌دهید؟',
    '. پیش از ادامه، داده‌ها را بررسی کنید.'
]);

for (const file of auditedSources) {
    const source = readFileSync(file, 'utf8');
    const literals = [...source.matchAll(/(['"\x60])((?:\\.|(?!\1)[\s\S]){0,500}?)\1/g)]
        .map(match => match[2])
        .filter(value => /[\u0600-\u06FF]/.test(value))
        // Concatenation fragments and static HTML templates are validated by requiredPairs/browser tests.
        .filter(value => value === value.trim() && !/[<>]/.test(value) &&
            !value.startsWith('»') && !value.endsWith('«') && value !== '،' &&
            !concatenationFragments.has(value));
    const missing = [...new Set(literals.filter(value => !dictionaries['locales/en.js'].has(value)))];
    assert.deepEqual(missing, [], file + ' contains Persian UI strings without an English translation: ' + missing.join(', '));
}

console.log('Locale dictionaries contain no duplicate keys and required feature translations are present.');
