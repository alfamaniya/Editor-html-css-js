/* Curated JavaScript next-word completion rules. */
(function (global) {
    'use strict';
    global.EDITOR_NEXT_WORD_RULES = global.EDITOR_NEXT_WORD_RULES || {};
    var rules = [
            { pattern: /\bnew$/i, items: [
                { label: ' Map()', insert: ' Map()', description: 'Create a Map collection' },
                { label: ' Set()', insert: ' Set()', description: 'Create a Set collection' },
                { label: ' Date()', insert: ' Date()', description: 'Create a date object' },
                { label: ' URL(\'url\')', insert: ' URL(\'url\')', description: 'Parse a URL', caret: 7 },
                { label: ' AbortController()', insert: ' AbortController()', description: 'Create a request cancellation controller' },
                { label: ' IntersectionObserver(callback)', insert: ' IntersectionObserver(callback)', description: 'Observe element visibility' }
            ]},
            { pattern: /\bawait$/i, items: [
                { label: ' fetch(\'url\')', insert: ' fetch(\'url\')', description: 'Wait for a network response', caret: 8 },
                { label: ' Promise.resolve(value)', insert: ' Promise.resolve(value)', description: 'Await a promise value' },
                { label: ' response.json()', insert: ' response.json()', description: 'Parse a JSON response body' }
            ]},
            { pattern: /\bthrow$/i, items: [
                { label: ' new Error(\'message\');', insert: ' new Error(\'message\');', description: 'Throw an error', caret: 15 },
                { label: ' new TypeError(\'message\');', insert: ' new TypeError(\'message\');', description: 'Throw a type error', caret: 19 }
            ]},
            { pattern: /\btry$/i, items: [
                { label: ' { … } catch (error) { … }', insert: ' {\n    \n} catch (error) {\n    console.error(error);\n}', description: 'Create a try/catch block', caret: 4 }
            ]},
            { pattern: /\bcatch$/i, items: [
                { label: ' (error) { … }', insert: ' (error) {\n    console.error(error);\n}', description: 'Handle a caught error', caret: 2 }
            ]},
            { pattern: /\bcatch\s*\(\s*$/i, items: [
                { label: 'error', insert: 'error' }, { label: 'err', insert: 'err' }
            ]},
            { pattern: /\basync$/i, items: [
                { label: ' function name() { … }', insert: ' function name() {\n    \n}', description: 'Declare an asynchronous function', caret: 16 },
                { label: ' () => { … }', insert: ' () => {\n    \n}', description: 'Create an async arrow function', caret: 3 }
            ]},
            { pattern: /\bclass$/i, items: [
                { label: ' Name { constructor() { … } }', insert: ' Name {\n    constructor() {\n        \n    }\n}', description: 'Create a class declaration', caret: 7 }
            ]},
            { pattern: /\bfor$/i, items: [
                { label: ' (let i = 0; i < length; i++) { … }', insert: ' (let i = 0; i < length; i++) {\n    \n}', description: 'Create a counted loop', caret: 2 },
                { label: ' (const item of items) { … }', insert: ' (const item of items) {\n    \n}', description: 'Iterate over an iterable', caret: 2 }
            ]},
            { pattern: /\bfor\s*\(\s*$/i, items: [
                { label: 'let i = 0; i < items.length; i++', insert: 'let i = 0; i < items.length; i++' },
                { label: 'const item of items', insert: 'const item of items' },
                { label: 'const [key, value] of Object.entries(object)', insert: 'const [key, value] of Object.entries(object)' }
            ]},
            { pattern: /\bPromise$/i, items: [
                { label: '.resolve(value)', insert: '.resolve(value)' }, { label: '.all(items)', insert: '.all(items)' },
                { label: '.allSettled(items)', insert: '.allSettled(items)' }, { label: '.reject(error)', insert: '.reject(error)' }
            ]},
            { pattern: /\bJSON$/i, items: [
                { label: '.parse(text)', insert: '.parse(text)' }, { label: '.stringify(value, null, 2)', insert: '.stringify(value, null, 2)' }
            ]},
            { pattern: /\.(?:map|filter|forEach|find|some|every)$/i, items: [
                { label: '((item) => item)', insert: '((item) => item)', description: 'Pass a callback function', caret: 2 },
                { label: '((item) => item.property)', insert: '((item) => item.property)', description: 'Access an item property', caret: 2 }
            ]},
            {
                pattern: /\b(?:const|let|var)\s+[A-Za-z_$][\w$]*\s*=\s*$/i,
                items: [
                    { label: 'null', insert: 'null', description: 'Initialize with null' },
                    { label: '[]', insert: '[]', description: 'Initialize an array' },
                    { label: '{}', insert: '{}', description: 'Initialize an object' },
                    { label: 'false', insert: 'false', description: 'Initialize a boolean' },
                    { label: '0', insert: '0', description: 'Initialize a number' },
                    { label: 'document.querySelector()', insert: 'document.querySelector(\'\')', description: 'Initialize from a selected DOM element', caret: 24 },
                    { label: 'new Map()', insert: 'new Map()', description: 'Initialize a map' },
                    { label: 'new Set()', insert: 'new Set()', description: 'Initialize a set' },
                    { label: 'async () => { … }', insert: 'async () => {\n    \n}', description: 'Initialize with an async arrow function', caret: 15 }
                ]
            },
            {
                pattern: /\b(?:const|let|var)$/i,
                items: [
                    { label: 'name = …', insert: ' name = ', description: 'Create a variable assignment and continue to its value', caret: 8 },
                    { label: 'element = document.querySelector(…)', insert: ' element = document.querySelector(\'\')', description: 'Create a DOM element reference', caret: 37 },
                    { label: 'items = []', insert: ' items = []', description: 'Create an array variable', caret: 11 }
                ]
            },
            {
                pattern: /\bfunction$/i,
                items: [
                    { label: 'name() { … }', insert: ' name() {\n    \n}', description: 'Create a function declaration', caret: 5 },
                    { label: 'name(value) { return value; }', insert: ' name(value) {\n    return value;\n}', description: 'Create a function that returns a value', caret: 5 }
                ]
            },
            {
                pattern: /\bif$/i,
                items: [
                    { label: '(condition) { … }', insert: ' (condition) {\n    \n}', description: 'Create an if block', caret: 2 },
                    { label: '(!condition) return;', insert: ' (!condition) return;', description: 'Early-return guard', caret: 3 }
                ]
            },
            {
                pattern: /\bif\s*\(\s*$/i,
                items: [
                    { label: 'condition', insert: 'condition', description: 'Generic condition' },
                    { label: 'element', insert: 'element', description: 'Check a DOM element' },
                    { label: 'event.target', insert: 'event.target', description: 'Check the event target' },
                    { label: 'value !== null', insert: 'value !== null', description: 'Check for a non-null value' }
                ]
            },
            {
                pattern: /\bdocument$/i,
                items: [
                    { label: '.querySelector(\'\')', insert: '.querySelector(\'\')', description: 'Select the first matching element', caret: 16 },
                    { label: '.getElementById(\'id\')', insert: '.getElementById(\'id\')', description: 'Select by element ID', caret: 17 },
                    { label: '.createElement(\'div\')', insert: '.createElement(\'div\')', description: 'Create an HTML element', caret: 16 },
                    { label: '.querySelectorAll(\'\')', insert: '.querySelectorAll(\'\')', description: 'Select all matching elements', caret: 19 }
                ]
            },
            {
                pattern: /\bconsole$/i,
                items: [
                    { label: '.log(value);', insert: '.log(value);', description: 'Write a value to the console', caret: 5 },
                    { label: '.warn(message);', insert: '.warn(message);', description: 'Write a warning', caret: 6 },
                    { label: '.error(error);', insert: '.error(error);', description: 'Write an error', caret: 7 },
                    { label: '.table(data);', insert: '.table(data);', description: 'Display tabular data', caret: 7 }
                ]
            },
            {
                pattern: /\bwindow$/i,
                items: [
                    { label: '.addEventListener()', insert: '.addEventListener(\'\', () => {})', description: 'Listen for a window event', caret: 18 },
                    { label: '.matchMedia(\'(max-width: 768px)\')', insert: '.matchMedia(\'(max-width: 768px)\')', description: 'Check a responsive media query', caret: 20 },
                    { label: '.localStorage', insert: '.localStorage', description: 'Access browser-local storage' },
                    { label: '.location', insert: '.location', description: 'Access the current URL' }
                ]
            },
            {
                pattern: /\bfetch$/i,
                items: [
                    { label: '(\'url\').then(response => …)', insert: '(\'url\').then((response) => response.json())', description: 'Fetch a resource and parse JSON', caret: 2 },
                    { label: '(\'url\', { method: \'POST\' })', insert: '(\'url\', { method: \'POST\' })', description: 'Send a POST request', caret: 2 }
                ]
            },
            {
                pattern: /\baddEventListener$/i,
                items: [
                    { label: '(\'click\', (event) => { … });', insert: '(\'click\', (event) => {\n    \n});', description: 'Add a click handler', caret: 2 },
                    { label: '(\'input\', (event) => { … });', insert: '(\'input\', (event) => {\n    \n});', description: 'Add an input handler', caret: 2 },
                    { label: '(\'submit\', (event) => { … });', insert: '(\'submit\', (event) => {\n    event.preventDefault();\n    \n});', description: 'Add a form submit handler', caret: 2 }
                ]
            },
            {
                pattern: /\b(?:querySelector|getElementById|querySelectorAll|createElement)$/i,
                create: function (match) {
                    const method = match[0];
                    const isId = method === 'getElementById';
                    const isCreate = method === 'createElement';
                    const isAll = method === 'querySelectorAll';
                    const value = isId ? 'id' : (isCreate ? 'div' : '.selector');
                    const insert = '(\'' + value + '\')';
                    return [{
                        label: insert,
                        insert: insert,
                        description: isId ? 'Enter an element ID' : (isCreate ? 'Enter an element tag name' : (isAll ? 'Enter a CSS selector' : 'Enter a CSS selector')),
                        caret: 2
                    }];
                }
            },
            {
                pattern: /\breturn$/i,
                items: [
                    { label: 'value;', insert: ' value;', description: 'Return a value' },
                    { label: 'null;', insert: ' null;', description: 'Return null' },
                    { label: 'Promise.resolve(value);', insert: ' Promise.resolve(value);', description: 'Return a resolved promise' },
                    { label: 'Continue on next line', insert: ';\n', description: 'End the statement and continue on the next line' }
                ]
            },
            {
                pattern: /=>$/i,
                items: [
                    { label: ' { … }', insert: ' {\n    \n}', description: 'Use a block body', caret: 3 },
                    { label: ' value', insert: ' value', description: 'Return an expression' }
                ]
            }
    ];
    var additionalRules = [
        { pattern: /\bswitch$/i, items: [
            { label: ' (expression) { … }', insert: ' (expression) {\n    case value:\n        break;\n    default:\n        break;\n}', description: 'Create a switch statement', caret: 2 }
        ]},
        { pattern: /\bswitch\s*\(\s*$/i, items: [
            { label: 'expression', insert: 'expression' }, { label: 'value', insert: 'value' },
            { label: 'event.key', insert: 'event.key' }, { label: 'status', insert: 'status' }
        ]},
        { pattern: /\bwhile$/i, items: [
            { label: ' (condition) { … }', insert: ' (condition) {\n    \n}', description: 'Create a while loop', caret: 2 }
        ]},
        { pattern: /\bwhile\s*\(\s*$/i, items: [
            { label: 'condition', insert: 'condition' }, { label: 'index < items.length', insert: 'index < items.length' },
            { label: 'element !== null', insert: 'element !== null' }
        ]},
        { pattern: /\bdo$/i, items: [
            { label: ' { … } while (condition);', insert: ' {\n    \n} while (condition);', description: 'Create a do-while loop', caret: 3 }
        ]},
        { pattern: /\belse$/i, items: [
            { label: ' { … }', insert: ' {\n    \n}', description: 'Create an else block', caret: 3 },
            { label: ' if (condition) { … }', insert: ' if (condition) {\n    \n}', description: 'Create an else-if branch', caret: 5 }
        ]},
        { pattern: /\bfinally$/i, items: [
            { label: ' { … }', insert: ' {\n    \n}', description: 'Run cleanup after try/catch', caret: 3 }
        ]},
        { pattern: /\bcase$/i, items: [
            { label: ' value:', insert: ' value:\n    break;', description: 'Add a switch case', caret: 1 },
            { label: ' "name":', insert: ' "name":\n    break;', description: 'Add a string switch case', caret: 2 }
        ]},
        { pattern: /\bdefault$/i, items: [
            { label: ':', insert: ':\n    break;', description: 'Add the default switch branch', caret: 1 }
        ]},
        { pattern: /\bimport$/i, items: [
            { label: ' { name } from "./module.js";', insert: ' { name } from "./module.js";', description: 'Import a named export', caret: 3 },
            { label: ' name from "./module.js";', insert: ' name from "./module.js";', description: 'Import a default export', caret: 1 },
            { label: ' "./module.js";', insert: ' "./module.js";', description: 'Load a module for its side effects', caret: 2 }
        ]},
        { pattern: /\bexport$/i, items: [
            { label: ' default value;', insert: ' default value;', description: 'Export a default value', caret: 8 },
            { label: ' { name };', insert: ' { name };', description: 'Export a named binding', caret: 3 },
            { label: ' function name() { … }', insert: ' function name() {\n    \n}', description: 'Export a function declaration', caret: 10 }
        ]},
        { pattern: /\bMath$/i, items: [
            { label: '.random()', insert: '.random()', description: 'Generate a random number' },
            { label: '.round(value)', insert: '.round(value)', description: 'Round to the nearest integer' },
            { label: '.max(a, b)', insert: '.max(a, b)', description: 'Find the maximum value' },
            { label: '.min(a, b)', insert: '.min(a, b)', description: 'Find the minimum value' },
            { label: '.floor(value)', insert: '.floor(value)', description: 'Round down' },
            { label: '.abs(value)', insert: '.abs(value)', description: 'Get an absolute value' }
        ]},
        { pattern: /\bArray$/i, items: [
            { label: '.isArray(value)', insert: '.isArray(value)', description: 'Check whether a value is an array' },
            { label: '.from(iterable)', insert: '.from(iterable)', description: 'Create an array from an iterable' },
            { label: '.of(value)', insert: '.of(value)', description: 'Create an array from arguments' }
        ]},
        { pattern: /\bObject$/i, items: [
            { label: '.keys(object)', insert: '.keys(object)', description: 'Get an object’s own enumerable keys' },
            { label: '.values(object)', insert: '.values(object)', description: 'Get an object’s own enumerable values' },
            { label: '.entries(object)', insert: '.entries(object)', description: 'Get key/value pairs' },
            { label: '.fromEntries(entries)', insert: '.fromEntries(entries)', description: 'Build an object from key/value pairs' }
        ]},
        { pattern: /\bDate$/i, items: [
            { label: '.now()', insert: '.now()', description: 'Get the current timestamp' },
            { label: '.parse(dateString)', insert: '.parse(dateString)', description: 'Parse a date string' },
            { label: '()', insert: '()', description: 'Call Date() to get the current date and time as a string' }
        ]},
        { pattern: /\bRegExp$/i, items: [
            { label: '(pattern, flags)', insert: '(pattern, flags)', description: 'Create a regular expression' }
        ]},
        { pattern: /\bURL$/i, items: [
            { label: "('https://example.com')", insert: "('https://example.com')", description: 'Parse an absolute URL', caret: 2 },
            { label: '.createObjectURL(blob)', insert: '.createObjectURL(blob)', description: 'Create a temporary URL for a Blob' },
            { label: '.revokeObjectURL(url)', insert: '.revokeObjectURL(url)', description: 'Release a temporary object URL' }
        ]},
        { pattern: /\bURLSearchParams$/i, items: [
            { label: '()', insert: '()', description: 'Create an empty query-parameter list' },
            { label: '(location.search)', insert: '(location.search)', description: 'Parse the current query string', caret: 1 }
        ]},
        { pattern: /\blocalStorage$/i, items: [
            { label: '.getItem("key")', insert: '.getItem("key")', description: 'Read a saved string' },
            { label: '.setItem("key", value)', insert: '.setItem("key", value)', description: 'Save a string value' },
            { label: '.removeItem("key")', insert: '.removeItem("key")', description: 'Remove one saved item' },
            { label: '.clear()', insert: '.clear()', description: 'Remove all saved items for this origin' }
        ]},
        { pattern: /\bsessionStorage$/i, items: [
            { label: '.getItem("key")', insert: '.getItem("key")', description: 'Read a session value' },
            { label: '.setItem("key", value)', insert: '.setItem("key", value)', description: 'Save a session value' },
            { label: '.removeItem("key")', insert: '.removeItem("key")', description: 'Remove one session item' }
        ]},
        { pattern: /\bnavigator$/i, items: [
            { label: '.clipboard', insert: '.clipboard', description: 'Access clipboard operations (permission/security rules apply)' },
            { label: '.geolocation', insert: '.geolocation', description: 'Access geolocation (permission required)' },
            { label: '.mediaDevices', insert: '.mediaDevices', description: 'Access media device APIs (permission/security rules apply)' },
            { label: '.onLine', insert: '.onLine', description: 'Check the browser’s online status' },
            { label: '.language', insert: '.language', description: 'Read the preferred browser language' }
        ]},
        { pattern: /\blocation$/i, items: [
            { label: '.href', insert: '.href', description: 'Read or navigate to the current URL' },
            { label: '.pathname', insert: '.pathname', description: 'Read the URL path' },
            { label: '.search', insert: '.search', description: 'Read the query string' },
            { label: '.reload()', insert: '.reload()', description: 'Reload the current page' }
        ]},
        { pattern: /\bhistory$/i, items: [
            { label: '.back()', insert: '.back()', description: 'Navigate to the previous history entry' },
            { label: '.forward()', insert: '.forward()', description: 'Navigate to the next history entry' },
            { label: '.pushState(state, "", url)', insert: '.pushState(state, "", url)', description: 'Add a same-origin history entry' },
            { label: '.replaceState(state, "", url)', insert: '.replaceState(state, "", url)', description: 'Replace the current history entry' }
        ]},
        { pattern: /\bcrypto$/i, items: [
            { label: '.randomUUID()', insert: '.randomUUID()', description: 'Generate a cryptographically random UUID' },
            { label: '.getRandomValues(array)', insert: '.getRandomValues(array)', description: 'Fill a typed array with random values' },
            { label: '.subtle.digest("SHA-256", data)', insert: '.subtle.digest("SHA-256", data)', description: 'Calculate a cryptographic digest' }
        ]},
        { pattern: /\bperformance$/i, items: [
            { label: '.now()', insert: '.now()', description: 'Get a high-resolution timestamp' },
            { label: '.mark("name")', insert: '.mark("name")', description: 'Create a performance mark' },
            { label: '.measure("name", "start", "end")', insert: '.measure("name", "start", "end")', description: 'Measure between performance marks' }
        ]},
        { pattern: /\bsetTimeout$/i, items: [
            { label: '(() => { … }, delay)', insert: '(() => {\n    \n}, delay)', description: 'Schedule a one-time callback', caret: 13 }
        ]},
        { pattern: /\bsetInterval$/i, items: [
            { label: '(() => { … }, delay)', insert: '(() => {\n    \n}, delay)', description: 'Schedule a repeating callback', caret: 13 }
        ]},
        { pattern: /\brequestAnimationFrame$/i, items: [
            { label: '((timestamp) => { … })', insert: '((timestamp) => {\n    \n})', description: 'Schedule work before the next repaint', caret: 2 }
        ]}
    ];
    global.EDITOR_NEXT_WORD_RULES.js = rules.concat(additionalRules);
})(window);
