// Color Picker extracted from script.js; color parsing and interaction rules are preserved.
(function (global) {
    'use strict';

    function create(options) {
        const config = options || {};
        const document = config.document || global.document;
        const window = config.window || global;
        const getComputedStyle = config.getComputedStyle || window.getComputedStyle.bind(window);
        const NodeFilter = config.NodeFilter || window.NodeFilter;
        const insertText = config.insertText;
        const closeIntelliSense = typeof config.closeIntelliSense === 'function'
            ? config.closeIntelliSense : function () {};
        const setTimeout = config.setTimeout || window.setTimeout.bind(window);
        const clearTimeout = config.clearTimeout || window.clearTimeout.bind(window);

        if (!document || !window || typeof insertText !== 'function') {
            throw new TypeError('ColorPicker requires document, window, and insertText.');
        }

            const SV_SIZE = 108, RING_R = 90, CENTER = 100;
            const el = document.createElement('div');
            el.className = 'cp';
            el.hidden = true;
            el.innerHTML =
                '<div class="cp-wheel"><div class="cp-ring"></div><div class="cp-inner"></div>' +
                '<div class="cp-sv"><div class="cp-sv-handle"></div></div><div class="cp-ring-handle"></div></div>' +
                '<div class="cp-row"><div class="cp-swatch"><span class="cp-old"></span><span class="cp-new"></span></div>' +
                '<input class="cp-text" type="text" spellcheck="false" autocomplete="off">' +
                '<select class="cp-fmt"><option value="hex">HEX</option><option value="rgb">RGB</option><option value="hsl">HSL</option></select></div>' +
                '<div class="cp-actions"><button type="button" class="cp-ok">✔ Apply Color</button>' +
                '<button type="button" class="cp-cancel">Cancel</button></div>';
            document.body.appendChild(el);

            const wheel = el.querySelector('.cp-wheel');
            const ring = el.querySelector('.cp-ring');
            const ringHandle = el.querySelector('.cp-ring-handle');
            const sv = el.querySelector('.cp-sv');
            const svHandle = el.querySelector('.cp-sv-handle');
            const oldSw = el.querySelector('.cp-old');
            const newSw = el.querySelector('.cp-new');
            const textIn = el.querySelector('.cp-text');
            const fmtSel = el.querySelector('.cp-fmt');

            let h = 204, s = 0.7626, v = 0.8588;
            let alpha = null;
            let ctx = null;
            let timer = null;
            let applying = false;

            function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
            function hsvToRgb(hh, ss, vv) {
                const c = vv * ss;
                const x = c * (1 - Math.abs((hh / 60) % 2 - 1));
                const m = vv - c;
                let r, g, b;
                if (hh < 60)       { r = c; g = x; b = 0; }
                else if (hh < 120) { r = x; g = c; b = 0; }
                else if (hh < 180) { r = 0; g = c; b = x; }
                else if (hh < 240) { r = 0; g = x; b = c; }
                else if (hh < 300) { r = x; g = 0; b = c; }
                else               { r = c; g = 0; b = x; }
                return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)];
            }
            function rgbToHsv(r, g, b) {
                r /= 255; g /= 255; b /= 255;
                const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
                let hh = 0;
                if (d !== 0) {
                    if (max === r)      hh = 60 * (((g - b) / d) % 6);
                    else if (max === g) hh = 60 * ((b - r) / d + 2);
                    else                hh = 60 * ((r - g) / d + 4);
                    if (hh < 0) hh += 360;
                }
                return { h: hh, s: max === 0 ? 0 : d / max, v: max };
            }
            function rgbToHsl(r, g, b) {
                r /= 255; g /= 255; b /= 255;
                const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
                const l = (max + min) / 2;
                let hh = 0, ss = 0;
                if (d !== 0) {
                    ss = d / (1 - Math.abs(2 * l - 1));
                    if (max === r)      hh = 60 * (((g - b) / d) % 6);
                    else if (max === g) hh = 60 * ((b - r) / d + 2);
                    else                hh = 60 * ((r - g) / d + 4);
                    if (hh < 0) hh += 360;
                }
                return [Math.round(hh), Math.round(ss * 100), Math.round(l * 100)];
            }
            function toHex(rgb) {
                return '#' + rgb.map(function(n) {
                    return clamp(n, 0, 255).toString(16).padStart(2, '0');
                }).join('');
            }
            function formatColor(rgb, alphaOverride) {
                const f = fmtSel.value;
                const currentAlpha = arguments.length > 1 ? alphaOverride : alpha;
                const hasAlpha = currentAlpha !== null && Number.isFinite(currentAlpha);
                const alphaText = hasAlpha ? String(Math.round(clamp(currentAlpha, 0, 1) * 1000) / 1000) : '';
                if (f === 'rgb') {
                    const fn = hasAlpha ? 'rgba' : 'rgb';
                    return fn + '(' + rgb[0] + ', ' + rgb[1] + ', ' + rgb[2] +
                        (hasAlpha ? ', ' + alphaText : '') + ')';
                }
                if (f === 'hsl') {
                    const c = rgbToHsl(rgb[0], rgb[1], rgb[2]);
                    const fn = hasAlpha ? 'hsla' : 'hsl';
                    return fn + '(' + c[0] + ', ' + c[1] + '%, ' + c[2] + '%' +
                        (hasAlpha ? ', ' + alphaText : '') + ')';
                }
                const hex = toHex(rgb);
                return hasAlpha
                    ? hex + Math.round(clamp(currentAlpha, 0, 1) * 255).toString(16).padStart(2, '0')
                    : hex;
            }

            // شفافیت رنگ را در قالب‌های HEX/RGBA/HSLA تشخیص می‌دهیم تا هنگام
            // تغییر رنگ، کانال آلفای موجود ناخواسته حذف نشود.
            function colorAlpha(value) {
                const str = String(value || '').trim();
                let match = str.match(/^#?([0-9a-f]{4}|[0-9a-f]{8})$/i);
                if (match) {
                    const hex = match[1];
                    const pair = hex.length === 4
                        ? hex.charAt(3) + hex.charAt(3)
                        : hex.slice(6, 8);
                    return parseInt(pair, 16) / 255;
                }

                match = str.match(/\/\s*(\d*\.?\d+%?)\s*\)$/i);
                let rawAlpha = match ? match[1] : null;
                if (!rawAlpha) {
                    match = str.match(/^(?:rgba|hsla)\(.*?,\s*([+-]?(?:\d+\.?\d*|\.\d+)%?)\s*\)$/i);
                    if (match) rawAlpha = match[1];
                }
                if (!rawAlpha) return null;

                const parsed = parseFloat(rawAlpha);
                if (!Number.isFinite(parsed)) return null;
                return clamp(rawAlpha.endsWith('%') ? parsed / 100 : parsed, 0, 1);
            }
            function parseColor(str) {
                str = (str || '').trim();
                let m = str.match(/^#?([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i);
                if (m) {
                    let x = m[1];
                    if (x.length === 3 || x.length === 4) {
                        x = x.slice(0, 3).split('').map(function(ch) { return ch + ch; }).join('');
                    } else if (x.length === 8) {
                        // رابط رنگ، شفافیت را جداگانه نگه می‌دارد؛ HSV فقط RGB را دریافت می‌کند.
                        x = x.slice(0, 6);
                    }
                    return rgbToHsv(parseInt(x.substr(0, 2), 16), parseInt(x.substr(2, 2), 16), parseInt(x.substr(4, 2), 16));
                }
                m = str.match(/^rgba?\(\s*(\d{1,3})\s*[, ]\s*(\d{1,3})\s*[, ]\s*(\d{1,3})/i);
                if (m) return rgbToHsv(clamp(+m[1], 0, 255), clamp(+m[2], 0, 255), clamp(+m[3], 0, 255));
                m = str.match(/^hsla?\(\s*(\d{1,3}(?:\.\d+)?)\s*[, ]\s*(\d{1,3}(?:\.\d+)?)%\s*[, ]\s*(\d{1,3}(?:\.\d+)?)%/i);
                if (m) {
                    const hh = (+m[1]) % 360, ss = clamp(+m[2], 0, 100) / 100, ll = clamp(+m[3], 0, 100) / 100;
                    const vv = ll + ss * Math.min(ll, 1 - ll);
                    return { h: hh, s: vv === 0 ? 0 : 2 * (1 - ll / vv), v: vv };
                }
                const probe = document.createElement('span');
                probe.style.color = '';
                probe.style.color = str;
                if (!probe.style.color) return null;
                probe.style.position = 'fixed';
                probe.style.visibility = 'hidden';
                document.body.appendChild(probe);
                const computed = getComputedStyle(probe).color;
                probe.remove();
                m = computed.match(/^rgba?\(\s*(\d{1,3})\s*[, ]\s*(\d{1,3})\s*[, ]\s*(\d{1,3})/i);
                if (m) return rgbToHsv(+m[1], +m[2], +m[3]);
                return null;
            }
            function render(skipText) {
                const rgb = hsvToRgb(h, s, v);
                sv.style.backgroundColor = 'hsl(' + h + ',100%,50%)';
                svHandle.style.left = (s * SV_SIZE) + 'px';
                svHandle.style.top = ((1 - v) * SV_SIZE) + 'px';
                const rad = h * Math.PI / 180;
                ringHandle.style.left = (CENTER + RING_R * Math.sin(rad)) + 'px';
                ringHandle.style.top = (CENTER - RING_R * Math.cos(rad)) + 'px';
                newSw.style.background = toHex(rgb);
                if (!skipText) textIn.value = formatColor(rgb);
            }
            function setHsv(c, keepHueWhenGray) {
                if (keepHueWhenGray && (c.s === 0 || c.v === 0)) c.h = h;
                h = c.h; s = c.s; v = c.v;
            }
            function bindDrag(target, handler) {
                target.addEventListener('pointerdown', function(e) {
                    e.preventDefault();
                    target.setPointerCapture(e.pointerId);
                    handler(e);
                    function move(ev) { handler(ev); }
                    function up() {
                        target.removeEventListener('pointermove', move);
                        target.removeEventListener('pointerup', up);
                        target.removeEventListener('pointercancel', up);
                    }
                    target.addEventListener('pointermove', move);
                    target.addEventListener('pointerup', up);
                    target.addEventListener('pointercancel', up);
                });
            }
            bindDrag(ring, function(e) {
                const r = wheel.getBoundingClientRect();
                const dx = e.clientX - (r.left + r.width / 2);
                const dy = e.clientY - (r.top + r.height / 2);
                let ang = Math.atan2(dx, -dy) * 180 / Math.PI;
                if (ang < 0) ang += 360;
                h = ang % 360;
                render(false);
            });
            bindDrag(sv, function(e) {
                const r = sv.getBoundingClientRect();
                s = clamp((e.clientX - r.left) / r.width, 0, 1);
                v = 1 - clamp((e.clientY - r.top) / r.height, 0, 1);
                render(false);
            });
            textIn.addEventListener('input', function() {
                const c = parseColor(textIn.value);
                if (c) { setHsv(c, true); render(true); }
            });
            textIn.addEventListener('keydown', function(e) {
                if (e.key === 'Enter') { e.preventDefault(); apply(); }
            });
            fmtSel.addEventListener('change', function() { render(false); });
            el.addEventListener('mousedown', function(e) {
                if (!e.target.closest('input,select')) e.preventDefault();
            });
            function apply() {
                if (!ctx) return;
                const c = ctx;
                close();
                c.ta.focus();
                c.ta.setSelectionRange(c.start, c.end);
                applying = true;
                try { insertText(c.ta, formatColor(hsvToRgb(h, s, v), c.alpha)); }
                finally { applying = false; }
            }
            function close() { clearTimeout(timer); el.hidden = true; ctx = null; }
            el.querySelector('.cp-ok').addEventListener('click', apply);
            el.querySelector('.cp-cancel').addEventListener('click', function() {
                const ta = ctx && ctx.ta; close(); if (ta) ta.focus();
            });
            document.addEventListener('pointerdown', function(e) {
                if (!el.hidden && !el.contains(e.target)) close();
            }, true);
            document.addEventListener('keydown', function(e) {
                if (!el.hidden && e.key === 'Escape') {
                    e.preventDefault();
                    const ta = ctx && ctx.ta; close(); if (ta) ta.focus();
                }
            }, true);
            window.addEventListener('resize', closeIfOpen);

            function isInsideString(val, pos) {
                let quote = '';
                for (let i = 0; i < pos; i++) {
                    if (val[i] === '\\') { i++; continue; }
                    if (quote) {
                        if (val[i] === quote) quote = '';
                    } else if (val[i] === '"' || val[i] === "'" || val[i] === '`') {
                        quote = val[i];
                    }
                }
                return !!quote;
            }
            function isHtmlColorAttribute(val, pos) {
                const tagStart = val.lastIndexOf('<', pos);
                const tagEnd = val.indexOf('>', pos);
                if (tagStart < 0 || tagEnd < 0) return false;
                const attribute = /([\w:-]+)\s*=\s*(["'])([^"']*)$/.exec(val.slice(tagStart, pos));
                return !!attribute && /^(?:color|bgcolor|fill|stroke|stop-color|flood-color|lighting-color)$/i.test(attribute[1]);
            }
            function colorTokenAt(val, start, end, lang) {
                const pattern = /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{4}|[0-9a-f]{3})\b|(?:rgba?|hsla?)\(\s*[^)]*\)|\b[a-z]+\b/gi;
                const nonColorKeywords = new Set(['transparent', 'currentcolor', 'inherit', 'initial', 'unset', 'revert', 'revert-layer']);
                let match;
                while ((match = pattern.exec(val))) {
                    const tokenStart = match.index, tokenEnd = tokenStart + match[0].length;
                    if (end > start && (start < tokenStart || end > tokenEnd)) continue;
                    if (tokenEnd < start || tokenStart > end) continue;
                    if (/^[a-z]+$/i.test(match[0])) {
                        const keyword = match[0].toLowerCase();
                        if (nonColorKeywords.has(keyword)) continue;
                        if (lang === 'js' && !isInsideString(val, tokenStart)) continue;
                        if ((lang === 'css' || lang === 'html') &&
                            !getColorContext(val, Math.min(tokenEnd, tokenStart + 1), lang) &&
                            !(lang === 'html' && isHtmlColorAttribute(val, tokenStart))) continue;
                    }
                    if (!parseColor(match[0])) continue;
                    return { start: tokenStart, end: tokenEnd, value: match[0] };
                }
                return null;
            }
            function getColorContext(val, pos, lang) {
                const before = val.substring(0, pos);
                let declarationStart = 0;
                let declarationEnd = val.length;
                if (lang === 'css') {
                    const segmentStart = Math.max(before.lastIndexOf(';'), before.lastIndexOf('{'), before.lastIndexOf('}')) + 1;
                    const semicolon = val.indexOf(';', pos);
                    const brace = val.indexOf('}', pos);
                    const segmentEnd = semicolon < 0 ? brace : brace < 0 ? semicolon : Math.min(semicolon, brace);
                    declarationStart = segmentStart;
                    declarationEnd = segmentEnd < 0 ? val.length : segmentEnd;
                } else if (lang === 'html') {
                    const tagStart = before.lastIndexOf('<');
                    if (tagStart < 0) return null;
                    const tagEnd = val.indexOf('>', pos);
                    if (tagEnd < 0) return null;
                    const tag = val.slice(tagStart, tagEnd);
                    const styleMatch = /\bstyle\s*=\s*(["'])/i.exec(tag);
                    if (!styleMatch) return null;
                    const contentStart = tagStart + styleMatch.index + styleMatch[0].length;
                    const quoteEnd = val.indexOf(styleMatch[1], contentStart);
                    if (quoteEnd < 0 || pos < contentStart || pos > quoteEnd) return null;
                    const segmentStart = Math.max(val.lastIndexOf(';', pos - 1), contentStart - 1) + 1;
                    const semicolon = val.indexOf(';', pos);
                    declarationStart = segmentStart;
                    declarationEnd = semicolon >= 0 && semicolon < quoteEnd ? semicolon : quoteEnd;
                } else {
                    return null;
                }

                if (pos < declarationStart || pos > declarationEnd) return null;
                const declaration = val.slice(declarationStart, declarationEnd);
                const property = /^\s*([\w-]+)\s*:\s*([\s\S]*)$/.exec(declaration);
                if (!property) return null;
                const name = property[1].toLowerCase();
                const colorProperties = /^(?:color|background|background-image|border|box-shadow|text-shadow|outline|text-decoration|fill|stroke|stop-color|flood-color|lighting-color|accent-color|caret-color)$/;
                if (!colorProperties.test(name) && !/-color$/i.test(name) && !name.startsWith('--')) return null;
                const valueOffset = declaration.indexOf(':') + 1;
                const rawValue = declaration.slice(valueOffset);
                const valueStart = rawValue.trim()
                    ? declarationStart + valueOffset + (rawValue.length - rawValue.trimStart().length)
                    : declarationStart + valueOffset + rawValue.length;
                const valueEnd = rawValue.trim()
                    ? declarationStart + valueOffset + rawValue.trimEnd().length
                    : valueStart;
                if (pos < valueStart || pos > declarationEnd) return null;
                return { start: valueStart, end: valueEnd, value: val.slice(valueStart, valueEnd), insertAt: pos };
            }
            function getTarget(ta, lang, start, end) {
                const val = ta.value;
                const color = colorTokenAt(val, start, end, lang);
                if (color) return color;
                const context = getColorContext(val, start, lang);
                if (!context) return null;
                if (!context.value) return { start: start, end: end, value: '' };
                if (/^(?:#?[a-z0-9-]+|rgba?\([^)]*|hsla?\([^)]*)$/i.test(context.value.trim())) return context;
                return null;
            }
            function caretRect2(ta, pos) {
                const metrics = getComputedStyle(ta);
                const lineHeight = parseFloat(metrics.lineHeight) || (parseFloat(metrics.fontSize) || 15) * 1.5;
                const index = clamp(Number(pos) || 0, 0, ta.value.length);
                const wrap = ta.closest('.code-wrap');
                const code = wrap && wrap.querySelector('.highlight code');
                const renderedText = code ? (code.textContent || '') : '';

                // نخست از متن رندرشده‌ای مختصات می‌گیریم که دقیقاً روی textarea قرار دارد.
                // این روش عرض واقعی نویسه‌ها، Tab و خطوط شکسته را در نظر می‌گیرد.
                if (code && renderedText.slice(0, ta.value.length) === ta.value &&
                    typeof document.createRange === 'function' && typeof document.createTreeWalker === 'function') {
                    const walker = document.createTreeWalker(code, NodeFilter.SHOW_TEXT);
                    let textNode = null;
                    let textOffset = 0;
                    let consumed = 0;
                    while (walker.nextNode()) {
                        const candidate = walker.currentNode;
                        const length = candidate.nodeValue ? candidate.nodeValue.length : 0;
                        if (!length) continue;
                        if (index <= consumed + length) {
                            textNode = candidate;
                            textOffset = index - consumed;
                            break;
                        }
                        consumed += length;
                    }

                    if (textNode) {
                        const range = document.createRange();
                        range.setStart(textNode, textOffset);
                        range.collapse(true);
                        let rect = range.getBoundingClientRect();

                        // بعضی مرورگرها برای مکان‌نمای انتهای گره، مستطیل صفر برمی‌گردانند.
                        if (!rect || !rect.height) {
                            if (textOffset < textNode.nodeValue.length) {
                                range.setStart(textNode, textOffset);
                                range.setEnd(textNode, textOffset + 1);
                                rect = range.getBoundingClientRect();
                            } else if (textOffset > 0) {
                                range.setStart(textNode, textOffset - 1);
                                range.setEnd(textNode, textOffset);
                                rect = range.getBoundingClientRect();
                                if (rect && rect.height) {
                                    return { x: rect.right, bottom: rect.top + lineHeight, lh: lineHeight };
                                }
                            }
                        }
                        if (rect && rect.height) {
                            return { x: rect.left, bottom: rect.top + lineHeight, lh: lineHeight };
                        }
                    }
                }

                // مسیر جایگزین برای مرورگرهایی که Range روی متن هایلایت‌شده مستطیل معتبر نمی‌دهد.
                // ویژگی‌های واقعی textarea به آینه منتقل می‌شوند تا Tab و شکستن خط هم محاسبه شوند.
                const textareaRect = ta.getBoundingClientRect();
                const mirror = document.createElement('div');
                const borderWidth = (parseFloat(metrics.borderLeftWidth) || 0) +
                    (parseFloat(metrics.borderRightWidth) || 0);
                mirror.style.position = 'fixed';
                mirror.style.visibility = 'hidden';
                mirror.style.pointerEvents = 'none';
                mirror.style.left = textareaRect.left + 'px';
                mirror.style.top = textareaRect.top + 'px';
                mirror.style.width = (ta.clientWidth + borderWidth) + 'px';
                mirror.style.height = 'auto';
                mirror.style.minHeight = '0';
                mirror.style.maxHeight = 'none';
                mirror.style.margin = '0';
                mirror.style.boxSizing = metrics.boxSizing;
                [
                    'fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'fontVariant',
                    'fontStretch', 'lineHeight', 'letterSpacing', 'wordSpacing',
                    'textIndent', 'textTransform', 'textAlign', 'direction', 'unicodeBidi',
                    'tabSize', 'whiteSpace', 'overflowWrap', 'wordBreak',
                    'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft',
                    'borderTopWidth', 'borderRightWidth', 'borderBottomWidth', 'borderLeftWidth'
                ].forEach(function(property) {
                    mirror.style[property] = metrics[property];
                });
                mirror.style.borderStyle = 'solid';
                mirror.style.borderColor = 'transparent';
                mirror.style.overflow = 'visible';
                mirror.textContent = ta.value.slice(0, index);
                const marker = document.createElement('span');
                marker.textContent = '\u200b';
                marker.style.cssText = 'display:inline-block;width:0;height:1em;padding:0;border:0;margin:0;overflow:hidden;vertical-align:baseline;';
                mirror.appendChild(marker);
                document.body.appendChild(mirror);
                const markerRect = marker.getBoundingClientRect();
                mirror.remove();

                return {
                    x: markerRect.left - ta.scrollLeft,
                    bottom: markerRect.top + lineHeight - ta.scrollTop,
                    lh: lineHeight
                };
            }
            function openAt(ta, target) {
                const initial = parseColor(target.value);
                alpha = colorAlpha(target.value);
                ctx = { ta: ta, start: target.start, end: target.end, alpha: alpha };
                closeIntelliSense();
                if (initial) setHsv(initial, true);
                else { h = 204; s = 0.7626; v = 0.8588; }
                oldSw.style.background = initial ? toHex(hsvToRgb(h, s, v)) : 'transparent';
                render(false);
                el.hidden = false;
                const c = caretRect2(ta, target.start);
                const w = el.offsetWidth, hgt = el.offsetHeight;
                let left = clamp(c.x, 8, Math.max(8, window.innerWidth - w - 8));
                let top = c.bottom + 6;
                if (top + hgt > window.innerHeight - 8) top = c.bottom - c.lh - hgt - 6;
                top = clamp(top, 8, Math.max(8, window.innerHeight - hgt - 8));
                el.style.left = left + 'px';
                el.style.top = top + 'px';
            }
            function scheduleOpen(ta, lang, start, end) {
                clearTimeout(timer); close();
                const target = getTarget(ta, lang, start, end);
                if (!target) return;
                timer = setTimeout(function() {
                    const current = getTarget(ta, lang, ta.selectionStart, ta.selectionEnd);
                    if (document.activeElement === ta && current) {
                        openAt(ta, current);
                    }
                }, 300);
            }
            function onInput(ta, lang) {
                if (applying) return;
                scheduleOpen(ta, lang, ta.selectionStart, ta.selectionEnd);
            }
            function onSelection(ta, lang) {
                const start = ta.selectionStart, end = ta.selectionEnd;
                const target = getTarget(ta, lang, start, end);
                if (target) {
                    clearTimeout(timer);
                    openAt(ta, target);
                } else if (!target) {
                    closeIfOpen();
                }
            }
            function closeIfOpen() { if (!el.hidden) close(); }
            return { onInput, onSelection, close, closeIfOpen };
    }

    global.EditorColorPicker = Object.freeze({ create: create });
})(window);
