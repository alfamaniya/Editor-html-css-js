/* Static descriptions and HTML semantics used by the Word Tree model. */
(function (global) {
    'use strict';
    const voidTags = new Set(['area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr']);
    const emptyForeignTags = new Set(['path','circle','ellipse','rect','line','polyline','polygon','stop','feBlend','feColorMatrix','feComposite','feConvolveMatrix','feDisplacementMap','feDropShadow','feFlood','feFuncA','feFuncB','feFuncG','feFuncR','feGaussianBlur','feImage','feMergeNode','feMorphology','feOffset','fePointLight','feDistantLight','feSpotLight','feTile','feTurbulence','mspace','mprescripts','mglyph']);
    const booleanAttrs = new Set(['allowfullscreen','async','autofocus','autoplay','checked','controls','default','defer','disabled','formnovalidate','hidden','inert','ismap','loop','multiple','muted','nomodule','novalidate','open','playsinline','readonly','required','reversed','selected','itemscope']);
    const tagDescriptions = {
        a: 'برای ایجاد پیوند به بخش دیگری از صفحه یا یک نشانی اینترنتی استفاده می‌شود.',
        article: 'برای محتوایی مستقل مانند مقاله، خبر یا کارت محتوایی مناسب است.',
        button: 'یک کنترل تعاملی برای اجرای عمل یا ارسال فرم ایجاد می‌کند.',
        div: 'یک ظرف عمومی برای گروه‌بندی محتوا و اعمال استایل است.',
        form: 'عناصر ورودی را برای دریافت و ارسال اطلاعات در یک فرم گروه‌بندی می‌کند.',
        h1: 'عنوان اصلی صفحه یا بخش را مشخص می‌کند.',
        img: 'تصویر را در صفحه نمایش می‌دهد؛ متن جایگزین مناسب برای دسترس‌پذیری مهم است.',
        input: 'یک کنترل ورود اطلاعات ایجاد می‌کند؛ نوع آن با ویژگی type تعیین می‌شود.',
        label: 'عنوان یک کنترل فرم را مشخص می‌کند و می‌تواند آن را به ورودی مرتبط سازد.',
        main: 'محتوای اصلی و منحصربه‌فرد صفحه را مشخص می‌کند.',
        p: 'یک بند متنی می‌سازد.',
        script: 'کد JavaScript یا یک اسکریپت خارجی را به سند پیوند می‌دهد.',
        section: 'محتوا را در یک بخش موضوعی گروه‌بندی می‌کند.',
        span: 'یک ظرف درون‌خطی عمومی برای بخشی از متن یا محتوا است.',
        svg: 'یک بوم گرافیکی برداری برای ترسیم شکل‌ها و مسیرها ایجاد می‌کند.',
        path: 'یک مسیر برداری را در SVG تعریف می‌کند.',
        style: 'قواعد CSS را درون سند قرار می‌دهد.',
        textarea: 'یک ورودی متنی چندخطی ایجاد می‌کند.',
        video: 'یک پخش‌کنندهٔ ویدئو را در صفحه قرار می‌دهد.'
    };
    const attrDescriptions = {
        alt: 'متن جایگزین تصویر را مشخص می‌کند و هنگام بارگذاری ناموفق یا برای فناوری‌های کمکی کاربرد دارد.',
        class: 'یک یا چند نام کلاس به عنصر می‌دهد تا در CSS و JavaScript قابل انتخاب باشد.',
        href: 'نشانی مقصد یک پیوند یا منبع مرتبط را مشخص می‌کند.',
        id: 'شناسه‌ای برای ارجاع یکتا به یک عنصر در سند تعیین می‌کند.',
        rel: 'نوع رابطهٔ منبع پیوندشده با سند فعلی را بیان می‌کند.',
        src: 'نشانی منبعی مانند تصویر، صدا، ویدئو یا اسکریپت را مشخص می‌کند.',
        style: 'قواعد CSS درون‌خطی را روی همان عنصر اعمال می‌کند.',
        type: 'نوع ورودی، دکمه یا منبع مرتبط را بسته به عنصر تعیین می‌کند.',
        value: 'مقدار کنترل فرم یا دادهٔ مرتبط با عنصر را مشخص می‌کند.',
        'aria-label': 'نام دسترس‌پذیری عنصر را برای صفحه‌خوان‌ها فراهم می‌کند.',
        'aria-hidden': 'تعیین می‌کند که عنصر در درخت دسترس‌پذیری پنهان باشد یا نه.'
    };
    const cssDescriptions = {
        color: 'رنگ متن را تعیین می‌کند.',
        'background-color': 'رنگ پس‌زمینهٔ عنصر را مشخص می‌کند.',
        display: 'نحوهٔ مشارکت عنصر در چیدمان صفحه را تعیین می‌کند.',
        flex: 'رشد، جمع‌شدن و اندازهٔ پایهٔ فرزند در Flexbox را کنترل می‌کند.',
        'font-size': 'اندازهٔ قلم متن را تعیین می‌کند.',
        gap: 'فاصلهٔ بین فرزندان یک چیدمان را مشخص می‌کند.',
        height: 'ارتفاع عنصر را تعیین می‌کند.',
        'align-items': 'ترازبندی فرزندان را در محور متقاطع چیدمان کنترل می‌کند.',
        'justify-content': 'نحوهٔ توزیع فرزندان را در محور اصلی چیدمان مشخص می‌کند.',
        margin: 'فاصلهٔ بیرونی عنصر را تنظیم می‌کند.',
        padding: 'فاصلهٔ داخلی بین محتوا و لبهٔ عنصر را تنظیم می‌کند.',
        position: 'روش قرارگیری عنصر را در جریان عادی یا نسبت به یک مرجع تعیین می‌کند.',
        'border-radius': 'میزان گردی گوشه‌های کادر عنصر را مشخص می‌کند.',
        transform: 'عنصر را از نظر جابه‌جایی، چرخش یا مقیاس دگرگون می‌کند.',
        transition: 'تغییر تدریجی ویژگی‌های CSS را در بازهٔ زمانی تعریف می‌کند.',
        width: 'عرض عنصر را تعیین می‌کند.',
        'z-index': 'ترتیب روی‌هم‌افتادن عناصر را کنترل می‌کند.',
        opacity: 'میزان شفافیت عنصر را مشخص می‌کند.',
        'grid-template-columns': 'اندازه و تعداد ستون‌های صریح CSS Grid را تعیین می‌کند.'
    };
    const jsDescriptions = {
        const: 'متغیری با اتصال ثابت تعریف می‌کند؛ مقدار شیء هنوز می‌تواند تغییر کند.',
        let: 'متغیری با دامنهٔ بلوکی تعریف می‌کند که مقدارش می‌تواند دوباره انتساب یابد.',
        function: 'یک تابع قابل فراخوانی تعریف می‌کند.',
        if: 'بخشی از کد را فقط در صورت درست بودن شرط اجرا می‌کند.',
        return: 'اجرای تابع را پایان می‌دهد و در صورت وجود، نتیجه‌ای را برمی‌گرداند.',
        document: 'به سند HTML بارگذاری‌شده در پنجرهٔ فعلی دسترسی می‌دهد.',
        window: 'به محیط سراسری پنجرهٔ مرورگر و APIهای آن دسترسی می‌دهد.',
        console: 'ابزارهای ثبت پیام، هشدار، خطا و بررسی داده‌ها را فراهم می‌کند.',
        fetch: 'یک درخواست شبکه ارسال می‌کند و نتیجه را به شکل Promise برمی‌گرداند.',
        Promise: 'نتیجهٔ یک عملیات ناهمگام را نمایش می‌دهد که ممکن است موفق یا ناموفق شود.',
        Array: 'سازنده و ابزارهای مربوط به آرایه‌ها را فراهم می‌کند.',
        Object: 'ابزارهای کار با شیءها و ویژگی‌های آن‌ها را فراهم می‌کند.',
        Date: 'برای ساخت و کار با تاریخ و زمان استفاده می‌شود.',
        Math: 'توابع و ثابت‌های ریاضی را فراهم می‌کند.',
        JSON: 'ابزارهای تبدیل متن JSON به مقدار JavaScript و برعکس را فراهم می‌کند.',
        localStorage: 'برای ذخیرهٔ رشته‌ها در حافظهٔ پایدار همان مبدأ مرورگر کاربرد دارد.'
    };


    global.EditorWordTreeData = Object.freeze({
        voidTags: voidTags,
        emptyForeignTags: emptyForeignTags,
        booleanAttrs: booleanAttrs,
        tagDescriptions: tagDescriptions,
        attrDescriptions: attrDescriptions,
        cssDescriptions: cssDescriptions,
        jsDescriptions: jsDescriptions
    });
})(window);
