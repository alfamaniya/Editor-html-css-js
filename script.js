    (function() {
        'use strict';

        // ==========================================
        //  ثابت‌ها
        // ==========================================
        const MAX_FILE_NAME_LENGTH = Number(window.EDITOR_FILE_NAME_MAX_LENGTH) || 40;
        const DEFAULT_HTML = String.raw`<div class="demo-app" id="demoApp">
<header class="site-header"><a class="brand" href="#home"><span class="brand-mark">A</span>aster<span class="brand-dot">.</span></a><button class="nav-toggle" id="navToggle" aria-expanded="false" aria-controls="siteNav" type="button">☰</button><nav class="site-nav" id="siteNav"><a href="#work">Work</a><a href="#about">About</a><a href="#contact">Contact</a></nav><button class="theme-toggle" id="themeToggle" type="button"><span>☼</span><span>Light mode</span></button></header>
<main id="home">
<section class="hero"><div><p class="eyebrow">Independent digital studio · Est. 2024</p><h1>Make room<br>for <em>what’s next.</em></h1><p class="hero-copy">We turn thoughtful ideas into clear, memorable digital experiences. Strategy, design and technology — working as one.</p><div class="hero-actions"><a class="button" href="#work">Explore our work ↗</a><a class="text-link" href="#about">How we think →</a></div><p class="availability"><i></i> Available for select projects</p></div><div class="hero-art" role="img" aria-label="Abstract geometric artwork"><span class="sun"></span><span class="orbit orbit-a"></span><span class="orbit orbit-b"></span><span class="art-caption">FIG. 01 — IDEAS IN MOTION</span></div></section>
<section class="section" id="work"><div class="section-heading"><div><p class="eyebrow">A few good things</p><h2>Selected work<span>.</span></h2></div><p>Different challenges. One shared belief: the details make the difference.</p></div><div class="filters" role="group" aria-label="Filter projects"><button class="filter is-active" data-filter="all" aria-pressed="true">All work</button><button class="filter" data-filter="brand" aria-pressed="false">Brand</button><button class="filter" data-filter="digital" aria-pressed="false">Digital</button><button class="filter" data-filter="culture" aria-pressed="false">Culture</button></div><div class="projects"><article class="project" data-category="brand"><div class="visual visual-a"><b>AURA</b><span>Objects for<br>everyday rituals</span></div><h3>Aura Objects <small>Brand identity · 2025</small></h3></article><article class="project" data-category="digital"><div class="visual visual-b"><small>MORROW / 01</small><b>Better<br>by nature.</b><i>M</i></div><h3>Morrow Living <small>Digital experience · 2025</small></h3></article><article class="project" data-category="culture"><div class="visual visual-c"><b>COMMON<br>GROUND</b><span>A place to meet, make & share.</span></div><h3>Common Ground <small>Campaign · 2024</small></h3></article></div><p class="empty-state" id="emptyFilter" hidden>No projects in this category yet.</p></section>
<section class="about" id="about"><div class="section about-inner"><p class="eyebrow">Small team, wide perspective</p><h2>Good work happens<br>when <em>everything connects.</em></h2><div class="about-bottom"><p>We bring curious people together to solve the right problem, find the simple idea and make it matter in the real world.</p><div><strong>12</strong><small>years of combined<br>creative practice</small></div><div><strong>28</strong><small>ideas brought<br>to life</small></div></div></div></section>
<section class="contact section" id="contact"><div><p class="eyebrow">Have something in mind?</p><h2>Let’s make<br><em>it happen.</em></h2></div><form id="contactForm"><label for="emailInput">Leave your email and we’ll be in touch.</label><div class="input-row"><input id="emailInput" type="email" placeholder="you@example.com" required><button class="button" type="submit">Say hello ↗</button></div><p id="formFeedback" role="status"></p></form></section>
</main><footer class="footer"><a class="brand" href="#home"><span class="brand-mark">A</span>aster<span class="brand-dot">.</span></a><span>Independent by nature. Connected by design.</span><span>© <b id="currentYear">2026</b> Aster Studio</span></footer><div class="toast" id="demoToast" role="status" aria-live="polite"></div></div>`;
        const DEFAULT_CSS = String.raw`:root{--bg:#11140f;--surface:#1b2019;--ink:#f3f2e9;--muted:#a4aa9a;--line:#ffffff24;--lime:#d3f36b;--dark:#202718;--serif:Georgia,"Times New Roman",serif}
*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0}.demo-app{min-height:100vh;overflow:hidden;background:var(--bg);color:var(--ink);font:15px/1.6 Inter,system-ui,sans-serif;transition:.3s}.demo-app a{color:inherit;text-decoration:none}.demo-app button,.demo-app input{font:inherit}.site-header,.section,.footer{width:min(1160px,calc(100% - 56px));margin:auto}.site-header{height:82px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid var(--line)}.brand{display:flex;align-items:center;gap:9px;font-size:22px;font-weight:800;letter-spacing:-1.5px}.brand-mark{display:grid;place-items:center;width:30px;height:30px;border-radius:50%;background:var(--lime);color:var(--dark);font:700 20px var(--serif)}.brand-dot,.section-heading h2 span{color:var(--lime)}.site-nav{display:flex;gap:36px;color:var(--muted);font-size:13px}.site-nav a:hover,.text-link:hover{color:var(--lime)}.theme-toggle{border:1px solid var(--line);border-radius:30px;padding:8px 13px;background:none;color:inherit;font-size:12px;cursor:pointer}.theme-toggle span:first-child{color:var(--lime);margin-right:7px}.nav-toggle{display:none}.hero{width:min(1160px,calc(100% - 56px));margin:auto;min-height:590px;padding:75px 0;display:grid;grid-template-columns:1fr 1fr;gap:45px;align-items:center}.eyebrow{margin:0 0 18px;color:var(--muted);font-size:10px;font-weight:750;letter-spacing:2px;text-transform:uppercase}.hero h1,.section-heading h2,.about h2,.contact h2{margin:0;font-size:clamp(48px,6.5vw,82px);line-height:.98;letter-spacing:-5px}.hero h1 em,.about h2 em,.contact h2 em{color:var(--lime);font:italic 400 1em var(--serif);letter-spacing:-4px}.hero-copy{max-width:430px;margin:26px 0;color:var(--muted);line-height:1.9}.hero-actions{display:flex;align-items:center;gap:24px}.button{display:inline-flex;align-items:center;justify-content:center;min-height:46px;padding:0 18px;border:0;border-radius:3px;background:var(--lime);color:var(--dark)!important;font-size:12px;font-weight:750;cursor:pointer;transition:transform .2s}.button:hover{transform:translateY(-2px)}.text-link{color:var(--muted)!important;font-size:12px}.availability{display:flex;align-items:center;gap:9px;margin-top:48px;color:var(--muted);font-size:11px}.availability i{width:7px;height:7px;border-radius:50%;background:var(--lime);box-shadow:0 0 0 4px #d3f36b20}.hero-art{position:relative;min-height:400px;overflow:hidden;background:linear-gradient(140deg,#dce8c8,#91a982 70%,#667e61)}.sun{position:absolute;top:15%;right:18%;width:145px;aspect-ratio:1;border-radius:50%;background:#edf3df;box-shadow:0 25px 70px #334a2a35}.orbit{position:absolute;top:50%;left:50%;width:340px;height:340px;border:1px solid #30452e99;border-radius:50%;transform:translate(-50%,-50%) rotate(28deg) scaleY(.55)}.orbit-b{width:460px;height:460px;transform:translate(-50%,-50%) rotate(-48deg) scaleY(.4)}.hero-art:after{content:"";position:absolute;left:18%;bottom:8%;width:150px;height:220px;border:1px solid #30452e;transform:rotate(25deg)}.art-caption{position:absolute;right:18px;bottom:16px;color:#30452e;font-size:9px;font-weight:800;letter-spacing:1px}.section{padding:90px 0 105px}.section-heading{display:flex;justify-content:space-between;align-items:end;gap:30px}.section-heading h2{font-size:58px}.section-heading>p{max-width:290px;margin:0 0 5px;color:var(--muted);font-size:13px}.filters{display:flex;gap:8px;margin:34px 0 22px}.filter{padding:8px 14px;border:1px solid var(--line);border-radius:30px;background:none;color:var(--muted);font-size:11px;cursor:pointer}.filter:hover,.filter.is-active{border-color:var(--lime);background:var(--lime);color:var(--dark)}.projects{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}.project[hidden]{display:none}.visual{height:260px;position:relative;display:flex;align-items:center;justify-content:center;overflow:hidden}.visual-a{background:#d7b8a2;color:#3b2b21}.visual-a b{font:65px var(--serif);letter-spacing:-7px}.visual-a span{position:absolute;bottom:17px;left:18px;font-size:10px;text-transform:uppercase}.visual-b{align-items:flex-start;justify-content:flex-start;padding:20px;background:#b9cbb5;color:#2d402f}.visual-b small{font-size:9px;letter-spacing:1px}.visual-b b{position:absolute;top:76px;left:20px;font:48px/.9 var(--serif);letter-spacing:-3px}.visual-b i{position:absolute;right:25px;bottom:35px;display:grid;place-items:center;width:105px;height:105px;border:1px solid #526b50;border-radius:50%;font:65px var(--serif)}.visual-c{justify-content:flex-start;align-items:flex-start;padding:25px;background:#e4dc75;color:#37351c}.visual-c b{font-size:26px;line-height:.9;letter-spacing:-2px}.visual-c:after{content:"";position:absolute;right:35px;top:55px;width:150px;height:150px;border:1px solid #716b36;border-radius:50%;box-shadow:-42px 38px 0 -1px #e4dc75, -42px 38px 0 0 #716b36}.visual-c span{position:absolute;bottom:18px;left:25px;font-size:9px}.project h3{margin:13px 0 0;font-size:14px}.project h3 small{display:block;color:var(--muted);font-size:10px;font-weight:400}.empty-state{color:var(--muted);font-size:13px}.about{background:var(--surface)}.about-inner{padding-block:90px}.about h2{font-size:clamp(42px,5.8vw,72px)}.about-bottom{display:grid;grid-template-columns:1.7fr 1fr 1fr;gap:30px;align-items:end;margin-top:50px;padding-top:24px;border-top:1px solid var(--line)}.about-bottom>p{max-width:380px;margin:0;color:var(--muted);font-size:13px;line-height:1.9}.about-bottom div{display:flex;align-items:center;gap:12px}.about-bottom strong{color:var(--lime);font:42px var(--serif)}.about-bottom small{color:var(--muted);font-size:10px;line-height:1.5}.contact{display:grid;grid-template-columns:1fr 1fr;gap:50px;align-items:end;padding-block:100px}.contact h2{font-size:70px}.contact form label{display:block;margin-bottom:12px;color:var(--muted);font-size:12px}.input-row{display:flex;gap:8px}.input-row input{min-width:0;flex:1;height:46px;padding:0 12px;border:1px solid var(--line);border-radius:3px;background:var(--surface);color:var(--ink);outline:none;font-size:12px}.input-row input:focus{border-color:var(--lime)}#formFeedback{min-height:20px;color:var(--lime);font-size:11px}.footer{min-height:85px;display:flex;align-items:center;justify-content:space-between;gap:16px;border-top:1px solid var(--line)}.footer>span{color:var(--muted);font-size:10px}.footer .brand{font-size:18px}.toast{position:fixed;right:20px;bottom:20px;z-index:5;padding:12px 16px;border:1px solid var(--line);background:var(--surface);font-size:12px;opacity:0;transform:translateY(8px);transition:.25s;pointer-events:none}.toast.is-visible{opacity:1;transform:none}.demo-app.is-light{--bg:#f4f3ec;--surface:#e9e9df;--ink:#20231c;--muted:#687064;--line:#20231c25;--lime:#526d2d;--dark:#fff;color-scheme:light}@media(max-width:800px){.hero{gap:25px}.hero-art{min-height:330px}.visual{height:220px}.site-nav{gap:18px}.about-bottom{gap:15px}}@media(max-width:620px){.site-header,.section,.footer,.hero{width:calc(100% - 36px)}.site-header{height:70px}.nav-toggle{display:block;order:3;border:1px solid var(--line);border-radius:50%;width:38px;height:38px;background:none;color:inherit}.site-nav{display:none;position:absolute;top:70px;left:18px;right:18px;z-index:4;flex-direction:column;gap:0;padding:8px 16px;background:var(--surface);border:1px solid var(--line)}.site-nav.is-open{display:flex}.site-nav a{padding:12px 0;border-bottom:1px solid var(--line)}.theme-toggle{margin-left:auto;margin-right:9px}.theme-toggle span:last-child{display:none}.hero{grid-template-columns:1fr;padding:55px 0;gap:30px}.hero h1{font-size:60px}.hero-art{min-height:300px}.section{padding:65px 0 75px}.section-heading{display:block}.section-heading h2{font-size:48px}.section-heading>p{margin-top:14px}.filters{flex-wrap:wrap}.projects{grid-template-columns:1fr;gap:25px}.visual{height:270px}.about-inner{padding-block:70px}.about h2{font-size:42px;letter-spacing:-2px}.about h2 em{letter-spacing:-2px}.about-bottom{grid-template-columns:1fr 1fr;gap:22px;margin-top:35px}.about-bottom>p{grid-column:1/-1}.contact{grid-template-columns:1fr;gap:28px;padding-block:75px}.contact h2{font-size:58px}.input-row{flex-direction:column}.input-row .button{width:100%}.footer{min-height:120px;flex-wrap:wrap;justify-content:space-between;padding-block:18px}.footer>span:nth-child(2){order:3;width:100%}}@media(prefers-reduced-motion:reduce){.demo-app *{scroll-behavior:auto!important;transition:none!important}}`;
        const DEFAULT_JS = String.raw`(function () {
  'use strict';
  const app = document.getElementById('demoApp');
  if (!app) return;
  const nav = app.querySelector('#siteNav');
  const navButton = app.querySelector('#navToggle');
  const themeButton = app.querySelector('#themeToggle');
  const filters = Array.from(app.querySelectorAll('[data-filter]'));
  const cards = Array.from(app.querySelectorAll('[data-category]'));
  const empty = app.querySelector('#emptyFilter');
  const form = app.querySelector('#contactForm');
  const email = app.querySelector('#emailInput');
  const feedback = app.querySelector('#formFeedback');
  const toast = app.querySelector('#demoToast');
  let toastTimer;
  function notify(message) {
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { toast.classList.remove('is-visible'); }, 2400);
  }
  navButton.addEventListener('click', function () {
    const open = nav.classList.toggle('is-open');
    navButton.setAttribute('aria-expanded', String(open));
  });
  nav.addEventListener('click', function (event) {
    if (event.target.closest('a')) {
      nav.classList.remove('is-open');
      navButton.setAttribute('aria-expanded', 'false');
    }
  });
  themeButton.addEventListener('click', function () {
    const light = app.classList.toggle('is-light');
    themeButton.querySelector('span:last-child').textContent = light ? 'Dark mode' : 'Light mode';
    themeButton.setAttribute('aria-label', light ? 'Switch to dark theme' : 'Switch to light theme');
    notify(light ? 'Light theme enabled' : 'Dark theme enabled');
  });
  filters.forEach(function (button) {
    button.addEventListener('click', function () {
      const selected = button.dataset.filter;
      let count = 0;
      filters.forEach(function (item) {
        const active = item === button;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-pressed', String(active));
      });
      cards.forEach(function (card) {
        const visible = selected === 'all' || card.dataset.category === selected;
        card.hidden = !visible;
        if (visible) count += 1;
      });
      empty.hidden = count > 0;
    });
  });
  form.addEventListener('submit', function (event) {
    event.preventDefault();
    if (!email.checkValidity()) { email.reportValidity(); return; }
    feedback.textContent = 'Thanks! We’ll be in touch at ' + email.value.trim() + '.';
    form.reset();
    notify('Thanks for saying hello!');
  });
  app.querySelector('#currentYear').textContent = String(new Date().getFullYear());
}());`;

        const PRESETS = window.EditorLibraryPresets;

        const LANGS = ['html', 'css', 'js'];

        const outputFrame = document.getElementById('output');
        const editorsBox  = document.getElementById('editors');
        const dirtyBadge  = document.getElementById('dirtyBadge');
        const libsPanel   = document.getElementById('libsPanel');
        const editors     = {};

        const toastController = window.EditorToast.create({
            element: document.getElementById('toast'),
            document: document,
            setTimeout: window.setTimeout.bind(window),
            clearTimeout: window.clearTimeout.bind(window)
        });
        function showToast(messageText, type, actionLabel, onAction) {
            return toastController.show(messageText, type, actionLabel, onAction);
        }

        const STORAGE_KEY = 'html-editor-code-v2';
        const PROJECT_KEY = 'html-editor-project-v3';
        const PROJECT_RECOVERY_KEY = 'html-editor-project-v3-recovery';
        const FONT_KEY    = 'html-editor-font';
        const TAB_KEY     = 'html-editor-tab';
        const LIBS_KEY    = 'html-editor-libs-v1';
        const SPLIT_KEY   = 'html-editor-split-pos';

        let autoPreviewEnabled = true;
        let previewDelayMs = 600;
        let autocompleteEnabled = true;
        let settingsAutoSaveEnabled = true;
        let autoSaveTimer = null;
        let dirtyResetTimer = null;
        let project = null;
        let projectLoadWarning = '';
        let projectRecoveryAvailable = false;
        
        let libraryManager = null;
        let activeTab = 'html';
        let dirty = false;
        const dirtyFileIds = new Set();

        function setDirty(value) {
            const next = !!value;
            const changed = next !== dirty;
            dirty = next;
            if (!next) dirtyFileIds.clear();
            dirtyBadge.hidden = !dirty;
            // Re-render the file list only when the state changes, not on every keystroke.
            if (changed && project) renderFileExplorer();
        }
        window.addEventListener('beforeunload', function (e) {
            if (dirty) { e.preventDefault(); e.returnValue = ''; }
        });

        function storageGet(key) {
            try { return localStorage.getItem(key); } catch (e) { return null; }
        }
        function storageSet(key, value) {
            try { localStorage.setItem(key, value); return true; } catch (e) { return false; }
        }

        function escHtml(s) {
            return String(s)
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&#39;');
        }
        function makeId() {
            return 'f_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
        }

        // ==========================================
        //  Project
        // ==========================================
        function isUntouchedLegacyStarter(files) {
            const names = { html: 'index.html', css: 'style.css', js: 'script.js' };
            const get = function(type) { return files.find(function(file) { return file.type === type; }); };
            const htmlFile = get('html');
            const cssFile = get('css');
            const jsFile = get('js');
            if (!htmlFile || !cssFile || !jsFile ||
                htmlFile.name !== names.html || cssFile.name !== names.css || jsFile.name !== names.js) return false;

            // Upgrade only known untouched starter signatures. Do not replace user-authored files.
            const oldSingleCard = htmlFile.content.includes('<h1>Hello, World!</h1>') &&
                htmlFile.content.includes('<button id="btn">Click Me</button>') &&
                jsFile.content.includes("alert('It works!');");
            const oldTenButtons = htmlFile.content.includes('10 Small Boxes, 10 Buttons') &&
                htmlFile.content.includes('id="boxGrid"') &&
                jsFile.content.includes('function showMessage()') &&
                jsFile.content.includes('function addBox()');
            const oldTwoHundredCodeCards = htmlFile.content.includes('id="codeGrid"') &&
                htmlFile.content.includes('200 Code Boxes') &&
                cssFile.content.includes('.code-card') &&
                jsFile.content.includes('const totalBoxes = 200') &&
                jsFile.content.includes('boxCount.textContent = grid.children.length + " boxes"');
            const oldTagGallery = htmlFile.content.includes('200 Interactive Tag Samples') ||
                htmlFile.content.includes('id="tagGrid"');
            const untouchedMinimalStarter =
                htmlFile.content === '<h1>Hello, world!</h1>' &&
                cssFile.content === 'body { font-family: sans-serif; }' &&
                jsFile.content === 'console.log("Hello, world!");';
            return oldSingleCard || oldTenButtons || oldTwoHundredCodeCards ||
                oldTagGallery || untouchedMinimalStarter;
        }

        let projectSessionStorage = null;
        try { projectSessionStorage = window.sessionStorage; } catch (e) {}
        const projectStore = window.EditorProjectStore.create({
            langs: LANGS,
            makeId: makeId,
            storageGet: storageGet,
            storageSet: storageSet,
            sessionStorage: projectSessionStorage,
            projectKey: PROJECT_KEY,
            legacyKey: STORAGE_KEY,
            recoveryKey: PROJECT_RECOVERY_KEY,
            maxFileNameLength: MAX_FILE_NAME_LENGTH,
            defaults: { html: DEFAULT_HTML, css: DEFAULT_CSS, js: DEFAULT_JS },
            isUntouchedLegacyStarter: isUntouchedLegacyStarter
        });

        function createDefaultProject() {
            return projectStore.createDefaultProject();
        }

        function loadProject() {
            const loaded = projectStore.load();
            projectLoadWarning = projectStore.getLoadWarning();
            projectRecoveryAvailable = projectStore.hasRecoveryCopy();
            return projectStore.getSnapshot();
        }

        function saveProject() {
            const saved = projectStore.save();
            if (!saved) {
                setDirty(true);
                showToast('❌ Saving failed. Check available browser storage.', 'error');
            }
            return saved;
        }

        function scheduleSaveProject() {
            setDirty(true);
            clearTimeout(autoSaveTimer);
            clearTimeout(dirtyResetTimer);
            autoSaveTimer = setTimeout(function() {
                if (saveProject()) {
                    dirtyResetTimer = setTimeout(function() { setDirty(false); }, 700);
                } else {
                    setDirty(true);
                }
            }, 120);
        }

        function syncProjectSnapshot(result) {
            project = projectStore.getSnapshot();
            return result;
        }
        function getFile(id) { return projectStore.getFile(id); }
        function getFileForLang(lang) {
            const file = projectStore.getFileForLang(lang);
            if (file) project = projectStore.getSnapshot();
            return file;
        }

        // The ProjectStore is the single owner behind the stable projectPort contract.
        const projectPort = Object.freeze({
            getSnapshot: function () { return projectStore.getSnapshot(); },
            getFile: function (id) { return projectStore.getFile(id); },
            getFileForLang: function (lang) {
                const file = projectStore.getFileForLang(lang);
                if (file) project = projectStore.getSnapshot();
                return file;
            },
            createFile: function (file) {
                const result = projectStore.createFile(file);
                return result ? syncProjectSnapshot(result) : null;
            },
            renameFile: function (id, name) {
                const result = projectStore.renameFile(id, name);
                return result ? syncProjectSnapshot(result) : false;
            },
            deleteFile: function (id) {
                const result = projectStore.deleteFile(id);
                return result ? syncProjectSnapshot(result) : null;
            },
            restoreDeletedFile: function (info) {
                const result = projectStore.restoreDeletedFile(info);
                return result ? syncProjectSnapshot(result) : false;
            },
            setActiveFile: function (id) {
                const result = projectStore.setActiveFile(id);
                return result ? syncProjectSnapshot(result) : false;
            },
            setActiveLanguageFile: function (lang) {
                const file = projectStore.getFileForLang(lang);
                if (!file || !projectStore.setActiveFile(file.id)) return null;
                return syncProjectSnapshot(projectStore.getFile(file.id));
            },
            updateFileContent: function (id, content) {
                const result = projectStore.updateFileContent(id, content);
                return result ? syncProjectSnapshot(result) : false;
            },
            requestSave: function () { scheduleSaveProject(); return true; }
        });

        const fileManagerController = window.EditorFileManagerController.create({
            projectPort: projectPort,
            makeId: makeId,
            maxFileNameLength: MAX_FILE_NAME_LENGTH
        });

        // ==========================================
        //  File Explorer
        // ==========================================
        const feList      = document.getElementById('feList');
        const fileTabs    = document.getElementById('fileTabs');
        const feAddBtn    = document.getElementById('feAddBtn');
        const fileExplorer = document.getElementById('fileExplorer');
        const fileManagerOpenButton = document.getElementById('fileManagerOpenButton');
        const feSearch = document.getElementById('feSearch');
        const feTypeFilter = document.getElementById('feTypeFilter');
        const feGroupMode = document.getElementById('feGroupMode');

        // تمام باز و بسته‌شدن‌ها از کنترل‌کنندهٔ پنل کشویی عبور می‌کنند تا انیمیشن و پس‌زمینه هماهنگ بمانند.
        function setFileExplorerCollapsed(collapsed) {
            if (collapsed) {
                if (fileExplorer.classList.contains('file-manager-drawer-open') && fileManagerOpenButton) {
                    fileManagerOpenButton.click();
                }
                return;
            }
            if (fileManagerOpenButton && !fileExplorer.classList.contains('file-manager-drawer-open')) {
                fileManagerOpenButton.click();
            }
        }
        // پنل بسته آغاز می‌شود؛ این وضعیت در HTML و کنترل‌کنندهٔ کشویی مدیریت می‌شود.
        if (fileManagerOpenButton) fileManagerOpenButton.setAttribute('aria-expanded', 'false');
        const feNewForm   = document.getElementById('feNewForm');
        const feNewName   = document.getElementById('feNewName');
        const feLibraryBtn = document.getElementById('feLibraryBtn');
        const feNewCreate = document.getElementById('feNewCreate');
        const feNewCancel = document.getElementById('feNewCancel');

        function renderFileTabs() {
            if (!fileTabs || !project) return;
            const activeId = project.activeFileId;
            fileTabs.innerHTML = project.files.map(function(file) {
                const active = file.id === activeId;
                const extensionMatch = String(file.name).match(/(\.[^.]+)$/);
                const extension = extensionMatch ? extensionMatch[1] : '';
                const baseName = extension ? String(file.name).slice(0, -extension.length) : String(file.name);
                return '<button type="button" class="file-tab file-tab-' + escHtml(file.type) + (active ? ' active' : '') +
                    '" role="tab" data-file-tab-id="' + escHtml(file.id) +
                    '" aria-selected="' + (active ? 'true' : 'false') +
                    '" title="' + escHtml(file.name) + '">' +
                    '<span class="file-tab-name">' + escHtml(baseName) + '</span>' +
                    (extension ? '<span class="file-tab-extension">' + escHtml(extension) + '</span>' : '') +
                    '</button>';
            }).join('');
        }

        function renderFileExplorer() {
            if (!project) return;
            renderFileTabs();
            const query = feSearch ? feSearch.value.trim().toLowerCase() : '';
            const typeFilter = feTypeFilter ? feTypeFilter.value : 'all';
            const groupMode = feGroupMode ? feGroupMode.value : 'manual';
            const files = fileManagerController.listFiles({
                query: query,
                type: typeFilter,
                group: groupMode
            });
            const html = window.FileManagerView.render(files, project.activeFileId, dirtyFileIds, escHtml);
            feList.innerHTML = html || '<div class="fe-empty" role="status">' + (query || typeFilter !== 'all' ? 'No matching files' : 'No files yet') + '</div>';
        }
        let feSearchTimer = null;
        if (feSearch) {
            feSearch.addEventListener('input', function() {
                clearTimeout(feSearchTimer);
                feSearchTimer = setTimeout(renderFileExplorer, 120);
            });
        }
        [feTypeFilter, feGroupMode].forEach(function(control) {
            if (control) control.addEventListener('change', renderFileExplorer);
        });

        feLibraryBtn.addEventListener('click', function() {
            activateTab('libs');
            if (window.matchMedia('(max-width: 768px)').matches) setFileExplorerCollapsed(true);
        });
        document.getElementById('btnHelp').addEventListener('click', function() {
            activateTab('help');
        });

        const appMenuBar = document.querySelector('.app-menu-bar');
        const clickById = function(id) { document.getElementById(id).click(); };
        const appMenuController = window.EditorAppMenu.create({
            element: appMenuBar,
            document: document,
            actions: {
                'new-file': function() { clickById('feAddBtn'); },
                'open-files': function() { clickById('fileManagerOpenButton'); },
                'save-project': function() {
                    clearTimeout(autoSaveTimer);
                    clearTimeout(dirtyResetTimer);
                    if (saveProject()) {
                        setDirty(false);
                        showToast('✅ Project saved locally', 'success');
                    }
                },
                download: function() { clickById('btnDownload'); },
                backup: function() {
                    clickById('btnSettings');
                    const backupSection = document.querySelector('[data-settings-nav="settingsBackupRestoreCard"]');
                    if (backupSection) backupSection.click();
                },
                undo: function() { clickById('btnUndo'); },
                redo: function() { clickById('btnRedo'); },
                find: function() { clickById('searchExpandButton'); },
                'clear-file': function() { clickById('btnClear'); },
                'clear-all': function() { clickById('btnClearAll'); },
                'font-increase': function() { clickById('btnFontInc'); },
                'font-decrease': function() { clickById('btnFontDec'); },
                'view-html': function() { clickById('tab-html'); },
                'view-css': function() { clickById('tab-css'); },
                'view-js': function() { clickById('tab-js'); },
                'refresh-preview': function() { window.dispatchEvent(new Event('editor-refresh-preview')); },
                'editor-tools': function() { clickById('toolbarSidebarOpen'); },
                settings: function() { clickById('btnSettings'); },
                help: function() { clickById('btnHelp'); },
                libraries: function() { clickById('feLibraryBtn'); }
            }
        });

        feAddBtn.addEventListener('click', function() {
            if (!fileExplorer.classList.contains('file-manager-drawer-open')) {
                setFileExplorerCollapsed(false);
            }
            feNewForm.hidden = !feNewForm.hidden;
            if (!feNewForm.hidden) {
                feNewName.value = '';
                setTimeout(function() { feNewName.focus(); }, 30);
            }
        });

        feNewCancel.addEventListener('click', function() { feNewForm.hidden = true; });

        function fileNameError(name, type, excludeId) {
            return fileManagerController.validateName(name, excludeId);
        }
        function fileNameWarning(name, type) {
            return fileManagerController.getExtensionWarning(name, type);
        }
        feNewCreate.addEventListener('click', function() {
            const fallbackType = LANGS.includes(activeTab) ? activeTab : 'html';
            const result = fileManagerController.createFileFromName(feNewName.value, fallbackType);
            if (result.error) {
                showToast('❌ ' + result.error, 'error');
                feNewName.focus();
                return;
            }
            const name = result.name;
            const file = result.file;
            renderFileExplorer();
            feNewForm.hidden = true;
            const saved = openFile(file.id);
            if (window.matchMedia('(max-width: 768px)').matches) setFileExplorerCollapsed(true);
            showToast(
                saved ? '✅ File “' + name + '” created' : '⚠ File created in this session, but could not be saved.',
                saved ? 'success' : 'error'
            );
        });

        feNewName.addEventListener('keydown', function(e) {
            if (e.key === 'Enter') { e.preventDefault(); feNewCreate.click(); }
            else if (e.key === 'Escape') { e.preventDefault(); feNewForm.hidden = true; }
        });

        if (fileTabs) {
            fileTabs.addEventListener('click', function(e) {
                const tab = e.target.closest('[data-file-tab-id]');
                if (tab) openFile(tab.dataset.fileTabId);
            });
        }

        feList.addEventListener('click', function(e) {
            const renameBtn = e.target.closest('[data-action="rename"]');
            if (renameBtn) {
                const item = renameBtn.closest('.fe-item');
                if (item) startRename(item, item.dataset.id);
                return;
            }
            const delBtn = e.target.closest('[data-action="delete"]');
            if (delBtn) {
                const item = delBtn.closest('.fe-item');
                if (item) deleteFile(item.dataset.id);
                return;
            }
            if (e.target.matches('input.fe-rename-input')) return;
            const item = e.target.closest('.fe-item');
            if (item) {
                openFile(item.dataset.id);
                if (window.matchMedia('(max-width: 768px)').matches) setFileExplorerCollapsed(true);
            }
        });
        feList.addEventListener('keydown', function(e) {
            const item = e.target.closest('.fe-item');
            if (!item || e.target.matches('input.fe-rename-input')) return;
            if (e.key === 'F2' && !e.target.closest('[data-action="delete"], [data-action="rename"]')) {
                e.preventDefault();
                startRename(item, item.dataset.id);
            }
            // Open/rename/delete controls retain their native keyboard activation.
        });

        feList.addEventListener('dblclick', function(e) {
            const nameEl = e.target.closest('[data-role="name"]');
            if (!nameEl) return;
            const item = nameEl.closest('.fe-item');
            if (!item) return;
            startRename(item, item.dataset.id);
        });

        function startRename(itemEl, fileId) {
            const file = getFile(fileId);
            if (!file) return;
            const nameEl = itemEl.querySelector('[data-role="name"]');
            if (!nameEl) return;

            const input = document.createElement('input');
            input.type = 'text';
            input.className = 'fe-rename-input';
            input.value = file.name;
            input.maxLength = MAX_FILE_NAME_LENGTH;
            input.spellcheck = false;
            nameEl.replaceWith(input);
            input.focus();
            input.select();

            let committed = false;
            function commit() {
                if (committed) return;
                committed = true;
                const newName = input.value.trim();
                if (!newName) { showToast('❌ File name cannot be empty.', 'error'); renderFileExplorer(); return; }
                const error = fileNameError(newName, file.type, file.id);
                if (error) { showToast('❌ ' + error, 'error'); renderFileExplorer(); return; }
                const warning = fileNameWarning(newName, file.type);
                if (warning && !window.confirm(warning + ' Rename anyway?')) {
                    renderFileExplorer();
                    return;
                }
                if (!fileManagerController.renameFile(file.id, newName)) {
                    showToast('❌ ' + fileNameError(newName, file.type, file.id), 'error');
                    renderFileExplorer();
                    return;
                }
                const saved = saveProject();
                if (saved) setDirty(false);
                renderFileExplorer();
                if (!saved) {
                    showToast('⚠ Rename is only in this session; browser storage could not save it.', 'error');
                } else {
                    const successMessage = '✅ File renamed to “' + newName + '”' +
                        (warning ? ' (the extension differs from the file type)' : '');
                    showToast(successMessage, 'success');
                }
            }
            function cancel() {
                if (committed) return;
                committed = true;
                renderFileExplorer();
            }
            input.addEventListener('blur', commit);
            input.addEventListener('keydown', function(e) {
                if (e.key === 'Enter') { e.preventDefault(); input.blur(); }
                else if (e.key === 'Escape') {
                    e.preventDefault();
                    input.removeEventListener('blur', commit);
                    cancel();
                }
            });
        }

        function deleteFile(fileId) {
            const file = getFile(fileId);
            if (!file) return;
            const wasActive = project.activeFileId === fileId;
            const currentLang = LANGS.includes(activeTab) ? activeTab : file.type;
            const warning = (wasActive ? ' This is the active file.' : '') + (dirty ? ' There are unsaved editor changes.' : '');
            if (!window.confirm('Delete “' + file.name + '”?' + warning + '\n\nYou can undo this deletion from the notification.')) return;

            const undoInfo = fileManagerController.deleteFile(fileId, currentLang);
            if (!undoInfo) return;

            if (wasActive && undoInfo.nextActiveFile) {
                const next = undoInfo.nextActiveFile;
                const ed = editors[next.type];
                if (ed) {
                    ed.ta.value = next.content;
                    ed.refresh();
                }
            }

            const saved = saveProject();
            if (saved) setDirty(false);
            renderFileExplorer();
            previewController.updateNow();

            // On small screens, close the file drawer before showing Undo so the
            // closing backdrop animation cannot intercept the first tap.
            const isMobileViewport = window.matchMedia('(max-width: 768px)').matches;
            if (isMobileViewport) setFileExplorerCollapsed(true);
            const showDeleteUndo = function() {
                showToast(
                    saved ? '🗑 “' + file.name + '” deleted' : '⚠ File deleted in this session, but could not be saved.',
                    saved ? 'info' : 'error',
                    'Undo',
                    function() { restoreDeletedFile(undoInfo); }
                );
            };
            if (isMobileViewport) window.setTimeout(showDeleteUndo, 320);
            else showDeleteUndo();
        }

        function restoreDeletedFile(info) {
            const file = info.file;
            if (!fileManagerController.restoreDeletedFile(info)) return;

            if (info.wasActive) {
                projectPort.setActiveFile(file.id);
                const ed = editors[file.type];
                if (ed) { ed.ta.value = file.content; ed.refresh(); }
                activateTab(file.type);
            }

            const saved = saveProject();
            if (saved) setDirty(false);
            renderFileExplorer();
            previewController.updateNow();
            showToast(saved ? '↩ File restored' : '⚠ File restored in this session, but could not be saved.', saved ? 'success' : 'error');
        }

        // ==========================================
        //  Open file
        // ==========================================
        function openFile(fileId) {
            const file = fileManagerController.selectFile(fileId);
            if (!file) return;

            const ed = editors[file.type];
            if (ed) {
                // Avoid resetting the textarea value when it already matches; this preserves native undo history.
                if (ed.ta.value !== file.content) {
                    ed.ta.value = file.content;
                    ed.refresh();
                }
            }

            activateTab(file.type);
            const saved = saveProject();
            if (saved) setDirty(false);
            previewController.updateNow();
            return saved;
        }

        function activateTab(lang) {
            if (lang !== 'libs' && lang !== 'help' && !editors[lang]) lang = 'html';
            picker.close();
            IntelliSense.hide();
            activeTab = lang;
            renderSymbolToolbar(lang);

            LANGS.forEach(function(l) { editors[l].wrap.hidden = true; });
            libsPanel.hidden = true;
            document.getElementById('helpPanel').hidden = true;
            if (lang === 'libs') libsPanel.hidden = false;
            else if (lang === 'help') document.getElementById('helpPanel').hidden = false;
            else if (editors[lang]) editors[lang].wrap.hidden = false;

            if (fileTabs) {
                const activeFileId = project && project.activeFileId;
                fileTabs.querySelectorAll('[data-file-tab-id]').forEach(function(b) {
                    const on = b.dataset.fileTabId === activeFileId;
                    b.classList.toggle('active', on);
                    b.setAttribute('aria-selected', on ? 'true' : 'false');
                });
            }

            if (LANGS.includes(lang)) {
                editors[lang].syncScroll();
                fileManagerController.selectLanguageFile(lang);
                renderFileExplorer();
                // Matches are offsets into one editor; recompute them for the newly shown editor.
                if (editorSearch.getQuery()) editorSearch.scheduleSearch();
            } else {
                editorSearch.resetSearch();
            }

            storageSet(TAB_KEY, lang);
        }

        function switchTab(lang) {
            if (lang === 'libs' || lang === 'help') { activateTab(lang); return; }
            const file = getFileForLang(lang);
            if (file) openFile(file.id);
            else activateTab(lang);
        }



        // Library Manager owns library persistence, UI, and CDN download lifecycle.



        const markupTools = window.EditorMarkupTools;
        const documentBuilder = window.EditorDocumentBuilder.create({
            projectPort: projectPort,
            markupTools: markupTools,
            document: document,
            DOMParser: DOMParser,
            escapeHtml: escHtml,
            getEnabledLibraries: function (type) { return libraryManager ? libraryManager.getEnabled(type) : []; },
            getPreviewBridgeSource: function () {
                return window.ElementInspectorPreviewBridge ? window.ElementInspectorPreviewBridge.getSource() : '';
            }
        });
        const pasteHandler = window.EditorPasteHandler.create({
            editors: editors,
            markupTools: markupTools,
            projectPort: projectPort,
            showToast: showToast,
            Event: Event
        });

        // انتقال محافظه‌کارانه CSS و JavaScript هنگام Paste در تب HTML
        const previewController = window.EditorPreviewController.create({
            window: window,
            outputFrame: outputFrame,
            buildDocument: function () { return documentBuilder.buildDocument(false); },
            getAutoPreviewEnabled: function () { return autoPreviewEnabled; },
            getDelay: function () { return previewDelayMs; },
            showToast: showToast,
            saveCode: saveCode
        });

        // ==========================================
        //  Insert / Undo / Redo
        // ==========================================
        
        // ==========================================
        const editorHistory = window.EditorHistory.create({
            document: document,
            Event: Event,
            setTimeout: setTimeout,
            getActiveTab: function() { return activeTab; },
            editors: editors,
            setDirty: setDirty,
            schedulePreview: function() { previewController.schedule(); }
        });
        function insertText(ta, text) {
            editorHistory.insertText(ta, text);
        }

        // نوار درج سریع در ماژول مستقل نگهداری می‌شود؛ وابستگی‌ها از محیط ویرایشگر تزریق می‌شوند.
        const quickInsertToolbar = window.EDITOR_QUICK_INSERT.create({
            getActiveTab: function() { return activeTab; },
            languages: LANGS,
            editors: editors,
            getSymbolSelections: function() { return symbolSelections; },
            escapeHtml: escHtml
        });
        const renderSymbolToolbar = quickInsertToolbar.render;
        renderSymbolToolbar(activeTab);

        function doUndo() {
            editorHistory.undo();
        }
        function doRedo() {
            editorHistory.redo();
        }

        // ==========================================
        const indentation = window.EditorIndentation.create({ insertText: insertText });

        // ==========================================
        //  IntelliSense
        // ==========================================
        
        // ==========================================
        const IntelliSense = window.EditorIntelliSenseEngine.create({
            document: document,
            window: window,
            getComputedStyle: getComputedStyle,
            escapeHtml: escHtml,
            insertText: insertText,
            languages: LANGS,
            editors: editors
        });

        // ==========================================
        //  Color Picker
        // ==========================================
        const picker = window.EditorColorPicker.create({
            document: document,
            window: window,
            getComputedStyle: getComputedStyle,
            NodeFilter: NodeFilter,
            insertText: insertText,
            closeIntelliSense: function () { IntelliSense.hide(); }
        });

        // ==========================================
        const editorSearch = window.EditorSearch.create({
            document: document,
            NodeFilter: NodeFilter,
            languages: LANGS,
            editors: editors,
            getActiveTab: function () { return activeTab; }
        });

        // ==========================================
        //  Create editor
        // ==========================================
        
        // ==========================================
        const VOID_TAGS = ['area','base','br','col','embed','hr','img','input',
                           'link','meta','param','source','track','wbr'];

        

        function createEditor(lang) {
            const wrap = document.createElement('div');
            wrap.className = 'editor-wrap';
            wrap.id = 'panel-' + lang;
            wrap.setAttribute('role', 'tabpanel');
            wrap.setAttribute('aria-labelledby', 'tab-' + lang);
            wrap.hidden = true;
            wrap.innerHTML =
                '<div class="line-numbers">1</div>' +
                '<div class="code-wrap">' +
                    '<pre class="highlight" aria-hidden="true"><code></code></pre>' +
                    '<textarea class="input" wrap="off" spellcheck="false" autocomplete="off" ' +
                    'autocorrect="off" autocapitalize="off" aria-label="Editor ' + lang + '"></textarea>' +
                '</div>';
            editorsBox.appendChild(wrap);

            const lineNumbers = wrap.querySelector('.line-numbers');
            const pre         = wrap.querySelector('.highlight');
            const code        = pre.querySelector('code');
            const ta          = wrap.querySelector('textarea');
            const highlight   = window.EditorSyntaxHighlighter.get(lang);

            function syncScroll() {
                // هماهنگی با محدودهٔ قابل‌نمایش textarea؛ نوارهای پیمایش از فضای متن کم می‌کنند.
                const width = ta.clientWidth;
                const height = ta.clientHeight;
                if (pre.style.width !== width + 'px') pre.style.width = width + 'px';
                if (pre.style.height !== height + 'px') pre.style.height = height + 'px';
                pre.scrollTop = ta.scrollTop;
                pre.scrollLeft = ta.scrollLeft;
                lineNumbers.scrollTop = ta.scrollTop;
            }

            // محل متن را از هندسهٔ واقعی لایهٔ رندرشده می‌خوانیم؛ شمارهٔ خط منطقی
            // در حالت شکستن خطوط، تعداد ردیف‌های دیداری را نشان نمی‌دهد.
            function scrollToPosition(position, visibleLines) {
                if (!code || typeof document.createRange !== 'function') return false;
                const renderedText = code.textContent || '';
                if (!renderedText.length || renderedText.slice(0, ta.value.length) !== ta.value) return false;

                let target = Math.max(0, Math.min(ta.value.length, Number(position) || 0));
                while (target < renderedText.length && renderedText.charAt(target) === '\n') target++;
                if (target >= renderedText.length) {
                    target = Math.min(ta.value.length, renderedText.length - 1);
                    while (target > 0 && renderedText.charAt(target) === '\n') target--;
                }

                const walker = document.createTreeWalker(code, NodeFilter.SHOW_TEXT);
                let node = null;
                let offset = target;
                while (walker.nextNode()) {
                    const current = walker.currentNode;
                    const length = current.nodeValue ? current.nodeValue.length : 0;
                    if (!length) continue;
                    if (offset < length) {
                        node = current;
                        break;
                    }
                    offset -= length;
                }
                if (!node) return false;

                syncScroll();
                const range = document.createRange();
                range.setStart(node, offset);
                range.setEnd(node, Math.min(node.nodeValue.length, offset + 1));
                const rect = range.getBoundingClientRect();
                if (!rect || !Number.isFinite(rect.top) || rect.height === 0) return false;

                const containerTop = pre.getBoundingClientRect().top;
                const contentTop = rect.top - containerTop + pre.scrollTop;
                const metrics = getComputedStyle(ta);
                const lineHeight = parseFloat(metrics.lineHeight) ||
                    (parseFloat(metrics.fontSize) || 15) * 1.5;
                const offsetTop = Math.max(0, Number(visibleLines) || 0) * lineHeight;
                ta.scrollTop = Math.max(0, contentTop - offsetTop);
                syncScroll();
                return true;
            }
            function refresh() {
                code.innerHTML = highlight(ta.value) + '\n';
                editorSearch.applyHighlights(code, editorSearch.getQuery());
                const count = ta.value.split('\n').length;
                const parts = new Array(count);
                for (let i = 0; i < count; i++) parts[i] = i + 1;
                lineNumbers.textContent = parts.join('\n');
                syncScroll();
            }

            if (typeof ResizeObserver === 'function') {
                const editorResizeObserver = new ResizeObserver(syncScroll);
                editorResizeObserver.observe(ta);
            } else {
                window.addEventListener('resize', syncScroll);
            }
            syncScroll();

            if (lang === 'html') ta.addEventListener('paste', pasteHandler.handleHtmlEditorPaste);

            ta.addEventListener('input', function(e) {
                const wasDirty = dirty;
                let addedDirtyFile = false;
                const file = projectPort.getFileForLang(lang);
                if (file) {
                    projectPort.updateFileContent(file.id, ta.value);
                    if (!dirtyFileIds.has(file.id)) {
                        dirtyFileIds.add(file.id);
                        addedDirtyFile = true;
                    }
                }

                window.dispatchEvent(new Event('editor:sourcechange'));
                refresh();
                setDirty(true);
                if (addedDirtyFile && wasDirty) renderFileExplorer();
                scheduleSaveProject();
                previewController.schedule();
                if (autocompleteEnabled) IntelliSense.onInput(ta, lang, e);
                else IntelliSense.hide();
                picker.onInput(ta, lang, e);
            });

            ta.addEventListener('click', function() {
                picker.onSelection(ta, lang);
            });
            ta.addEventListener('keyup', function(e) {
                if (e.key === 'Shift' || e.key.startsWith('Arrow') || e.key === 'Home' || e.key === 'End') {
                    picker.onSelection(ta, lang);
                }
            });

            ta.addEventListener('scroll', function() {
                syncScroll();
                picker.closeIfOpen();
                IntelliSense.hide();
            });

            ta.addEventListener('keydown', function(e) {
                if (e.isComposing) return;

                if (autocompleteEnabled && IntelliSense.onKeyDown(e)) return;
                if (!autocompleteEnabled) IntelliSense.hide();
                picker.close();

                if (e.key === 'Tab' && !e.ctrlKey && !e.metaKey && !e.altKey) {
                    e.preventDefault();
                    indentation.indentSelection(ta, e.shiftKey);
                    return;
                }
                if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey) {
                    indentation.handleEnter(e, ta, lang);
                    return;
                }
                if (lang === 'html' && e.key === '>' && !e.ctrlKey && !e.metaKey && !e.altKey &&
                    ta.selectionStart === ta.selectionEnd) {
                    const start  = ta.selectionStart;
                    const before = ta.value.substring(0, start);
                    const match  = before.match(/<([a-zA-Z][\w:-]*)(?:\s[^<>]*)?$/);
                    if (match && !before.endsWith('/')) {
                        const tagName = match[1].toLowerCase();
                        if (!VOID_TAGS.includes(tagName)) {
                            e.preventDefault();
                            insertText(ta, '></' + match[1] + '>');
                            ta.setSelectionRange(start + 1, start + 1);
                        }
                    }
                }
            });

            return { lang, wrap, ta, refresh, syncScroll, scrollToPosition };
        }

        // ==========================================
        //  Save / Download
        // ==========================================
        function saveCode() {
            if (!saveProject()) {
                setDirty(true);
                return;
            }
            setDirty(false);
            showToast('✅ Saved successfully.', 'success');
        }

        const exportController = window.EditorExportController.create({
            window: window,
            document: document,
            URL: URL,
            Blob: Blob,
            projectPort: projectPort,
            documentBuilder: documentBuilder,
            getEnabledLibraries: function () { return libraryManager ? libraryManager.getEnabled() : []; },
            showToast: showToast,
            setTimeout: setTimeout
        });

        const nameModal = document.getElementById('nameModal');
        function openNameModal() {
            nameModal.hidden = false;
        }
        function closeNameModal() { nameModal.hidden = true; }
        document.getElementById('modalCancel').addEventListener('click', closeNameModal);
        document.getElementById('modalDownloadSingle').addEventListener('click', function() {
            const name = exportController.getDownloadBaseName();
            closeNameModal();
            exportController.downloadSingle(name);
        });
        document.getElementById('modalDownloadBundle').addEventListener('click', function() {
            const name = exportController.getDownloadBaseName();
            closeNameModal();
            exportController.downloadBundle(name);
        });
        nameModal.addEventListener('click', function(e) { if (e.target === nameModal) closeNameModal(); });

        // ==========================================
        //  Toast / Font
        // ==========================================

        const layoutController = window.EditorLayoutController.create({
            root: document.documentElement,
            window: window,
            document: document,
            divider: document.getElementById('divider'),
            container: document.querySelector('.container'),
            storageGet: storageGet,
            storageSet: storageSet,
            fontKey: FONT_KEY,
            splitKey: SPLIT_KEY,
            initialFontSize: 15,
            initialSplitRatio: 60,
            isAutoSaveEnabled: function() { return settingsAutoSaveEnabled; },
            getActiveEditor: function() { return editors[activeTab]; }
        });
        function applyFontSize(persist, notify) {
            return layoutController.applyFontSize(persist, notify);
        }
        function applySplitRatio(value, persist) {
            return layoutController.applySplitRatio(value, persist);
        }

        window.addEventListener('editor-settings-change', function(event) {
            const detail = event.detail || {};
            const key = detail.key;
            const value = String(detail.value);
            const root = document.documentElement;

            if (key === 'autoSaveSettings') {
                settingsAutoSaveEnabled = value === 'on';
            } else if (key === 'fontSize') {
                layoutController.setFontSize(value, settingsAutoSaveEnabled, false);
            } else if (key === 'lineNumbers') {
                root.dataset.lineNumbers = value;
            } else if (key === 'wrapLines') {
                root.dataset.wrapLines = value;
                LANGS.forEach(function(lang) {
                    const editor = editors[lang];
                    if (!editor) return;
                    editor.ta.wrap = value === 'on' ? 'soft' : 'off';
                    editor.refresh();
                });
            } else if (key === 'autocomplete') {
                autocompleteEnabled = value === 'on';
                if (!autocompleteEnabled) IntelliSense.hide();
            } else if (key === 'autoPreview') {
                autoPreviewEnabled = value === 'on';
                previewController.cancel();
                if (autoPreviewEnabled) previewController.schedule();
            } else if (key === 'previewDelay') {
                previewDelayMs = Math.max(100, Number(value) || 600);
                if (autoPreviewEnabled) previewController.schedule();
            } else if (key === 'splitRatio') {
                applySplitRatio(value, false);
            } else if (key === 'layout') {
                root.dataset.layout = value;
                applySplitRatio(layoutController.getSplitRatio(), false);
            }
        });

        window.addEventListener('editor-refresh-preview', previewController.updateNow);

        // ==========================================
        //  Buttons
        // ==========================================
        document.getElementById('btnDownload').addEventListener('click', openNameModal);
        document.getElementById('btnUndo').addEventListener('click', doUndo);
        document.getElementById('btnRedo').addEventListener('click', doRedo);

        document.getElementById('btnReset').addEventListener('click', function() {
            if (confirm('All files will be restored to their defaults. Are you sure?')) {
                clearTimeout(autoSaveTimer);
                clearTimeout(dirtyResetTimer);
                project = projectStore.reset();
                const resetSaved = saveProject();
                LANGS.forEach(function(lang) {
                    const f = getFileForLang(lang);
                    if (f) {
                        editors[lang].ta.value = f.content;
                        editors[lang].refresh();
                    }
                });
                renderFileExplorer();
                if (activeTab !== 'libs') {
                    const f = getFileForLang(activeTab);
                    if (f) projectPort.setActiveFile(f.id);
                }
                previewController.updateNow();
                setDirty(!resetSaved);
                showToast(resetSaved ? '🔁 Reset complete' : '⚠ Reset is active only in this session; download a backup.', resetSaved ? 'info' : 'error');
            }
        });

        document.getElementById('btnClear').addEventListener('click', function() {
            if (activeTab === 'libs') {
                document.getElementById('libName').value = '';
                document.getElementById('libCode').value = '';
                showToast('🗑 Editor cleared', 'info');
                return;
            }
            const ed = editors[activeTab];
            if (!ed) { showToast('Open an HTML, CSS or JS tab to clear a file', 'info'); return; }
            const f = getFileForLang(activeTab);
            ed.ta.value = '';
            if (f) projectPort.updateFileContent(f.id, '');
            ed.refresh();
            setDirty(true);
            scheduleSaveProject();
            previewController.updateNow();
            showToast('🗑 File cleared', 'info');
        });

        document.getElementById('btnClearAll').addEventListener('click', function() {
            projectStore.getSnapshot().files.forEach(function(file) { projectPort.updateFileContent(file.id, ''); });
            LANGS.forEach(function(lang) {
                editors[lang].ta.value = '';
                editors[lang].refresh();
            });
            const saved = saveProject();
            if (saved) setDirty(false);
            previewController.updateNow();
            showToast(saved ? '🧹 All files cleared' : '⚠ Files cleared in this session, but could not be saved.', saved ? 'info' : 'error');
        });

        document.getElementById('btnFontInc').addEventListener('click', function() {
            layoutController.changeFontSize(1);
            showToast('Font size: ' + layoutController.getFontSize() + 'px', 'info');
        });
        document.getElementById('btnFontDec').addEventListener('click', function() {
            layoutController.changeFontSize(-1);
            showToast('Font size: ' + layoutController.getFontSize() + 'px', 'info');
        });

        // ==========================================
        //  Shortcuts
        // ==========================================
        const keyboardShortcuts = window.EditorKeyboardShortcuts.create({
            document: document,
            nameModal: nameModal,
            getActiveTab: function() { return activeTab; },
            actions: {
                closeNameModal: closeNameModal,
                saveAs: openNameModal,
                save: function() {
                    if (project) {
                        clearTimeout(autoSaveTimer);
                        if (saveProject()) {
                            setDirty(false);
                            showToast('✅ Auto-saved', 'success');
                        }
                    }
                },
                find: function() {
                    if (window.EditorSearchHeader) window.EditorSearchHeader.open({ focus: false, select: true });
                    editorSearch.focusInput(true);
                },
                undo: doUndo,
                redo: doRedo
            }
        });

        // ==========================================
        //  Init
        // ==========================================
        LANGS.forEach(function(l) { editors[l] = createEditor(l); });

        const symbolSelections = Object.create(null);
        LANGS.forEach(function(lang) {
            const editor = editors[lang];
            if (!editor || !editor.ta) return;
            const ta = editor.ta;
            const rememberSelection = function() {
                symbolSelections[lang] = {
                    start: ta.selectionStart,
                    end: ta.selectionEnd,
                    direction: ta.selectionDirection || 'none'
                };
            };
            ['select', 'keyup', 'click', 'input', 'pointerup'].forEach(function(eventName) {
                ta.addEventListener(eventName, rememberSelection);
            });
            rememberSelection();
        });

        LANGS.forEach(function(l) {
            editors[l].ta.addEventListener('input', function() {
                if (editorSearch.getQuery()) editorSearch.scheduleSearch();
            });
        });

        project = loadProject();
        projectStore.ensureRequiredFiles();
        project = projectStore.getSnapshot();

        LANGS.forEach(function(lang) {
            const f = getFileForLang(lang);
            if (f) {
                editors[lang].ta.value = f.content;
                editors[lang].refresh();
            }
        });

        libraryManager = window.EditorLibraryManager.create({
            document: document,
            storageGet: storageGet,
            storageSet: storageSet,
            storageKey: LIBS_KEY,
            presets: PRESETS,
            showToast: showToast,
            updatePreview: previewController.updateNow,
            escapeHtml: escHtml
        });
        libraryManager.initialize();
        renderFileExplorer();

        applyFontSize();
        const savedEditorTab = storageGet(TAB_KEY);
        // Auxiliary panels are not source editors; always reopen a code tab after reload.
        activateTab(LANGS.includes(savedEditorTab) ? savedEditorTab : 'html');

        /* دسترسی فقط‌خواندنی به وضعیت زندهٔ پروژه پیش از تکمیل autosave */
        window.EditorBackupAPI = window.EditorBackupAPI || {};
        window.EditorBackupAPI.getProject = function () {
            return JSON.parse(JSON.stringify(project));
        };
        window.EditorBackupAPI.getLibraries = function () {
            return libraryManager.getAll();
        };
        window.EditorBackupAPI.getActiveTab = function () {
            return activeTab;
        };

        window.EditorVEditorAPI = Object.freeze({
            getFiles: function () {
                return project.files.map(function (file) {
                    return { id: file.id, name: file.name, type: file.type, content: file.content };
                });
            },
            openSource: function (fileId, start, end) {
                const file = getFile(fileId);
                if (!file || !Number.isInteger(start) || !Number.isInteger(end)) return false;
                openFile(fileId);
                const editor = editors[file.type];
                if (!editor || !editor.ta) return false;
                const textarea = editor.ta;
                const safeStart = Math.max(0, Math.min(start, textarea.value.length));
                const safeEnd = Math.max(safeStart, Math.min(end, textarea.value.length));
                textarea.focus();
                textarea.setSelectionRange(safeStart, safeEnd);
                const lineHeight = parseFloat(window.getComputedStyle(textarea).lineHeight) || 20;
                const lineNumber = textarea.value.slice(0, safeStart).split('\n').length;
                textarea.scrollTop = Math.max(0, (lineNumber - 2) * lineHeight);
                editor.syncScroll();
                return true;
            }
        });


        setDirty(false);
        previewController.updateNow();
        if (projectLoadWarning) {
            if (projectRecoveryAvailable) {
                showToast(projectLoadWarning, 'error', 'Download recovery', function() {
                    const recovery = storageGet(PROJECT_RECOVERY_KEY);
                    if (recovery) exportController.downloadFile(recovery, 'project-recovery.json', 'application/json;charset=utf-8');
                });
            } else {
                showToast(projectLoadWarning, 'error');
            }
        }


    })();
    
