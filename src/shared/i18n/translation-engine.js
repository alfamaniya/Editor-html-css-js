/* Dictionary and template translation engine; independent of DOM and storage. */
(function (global) {
  'use strict';

  function create(options) {
    options = options || {};
    const locales = options.locales || {};
    const getLanguage = typeof options.getLanguage === 'function' ? options.getLanguage : function () { return 'en'; };
    const templateCache = new WeakMap();

      function translateFromDictionary(value, dictionary, reverse) {
        if (!dictionary || typeof value !== "string") return null;
        if (!reverse && Object.prototype.hasOwnProperty.call(dictionary, value)) return dictionary[value];
        let cache = templateCache.get(dictionary);
        if (!cache) {
          cache = Object.create(null);
          templateCache.set(dictionary, cache);
        }
        const direction = reverse ? "reverse" : "forward";
        if (!cache[direction]) {
          cache[direction] = Object.keys(dictionary).filter((template) => template.includes("{") && template.includes("}")).map((template) => {
            const sourceTemplate = reverse ? dictionary[template] : template;
            const targetTemplate = reverse ? template : dictionary[template];
            const names = [];
            const pattern = new RegExp("^" + sourceTemplate.split(/(\{[a-zA-Z][\w]*\})/).map((part) => {
              if (/^\{[a-zA-Z][\w]*\}$/.test(part)) {
                names.push(part.slice(1, -1));
                return "([\\s\\S]*?)";
              }
              return part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            }).join("") + "$");
            const literalLength = sourceTemplate.replace(/\{[a-zA-Z][\w]*\}/g, "").length;
            return { targetTemplate, names, pattern, score: literalLength * 100 - names.length };
          }).sort((left, right) => right.score - left.score);
        }
        for (const candidate of cache[direction]) {
          const match = value.match(candidate.pattern);
          if (!match) continue;
          let translated = candidate.targetTemplate;
          candidate.names.forEach((name, index) => {
            let replacement = match[index + 1];
            if (["description", "label", "details", "reason", "section"].includes(name)) {
              replacement = translateText(replacement);
            } else if (name === "summary") {
              const sourceSeparator = getLanguage() === "en" ? "، " : ", ";
              const targetSeparator = getLanguage() === "en" ? ", " : "، ";
              replacement = replacement.split(sourceSeparator).map(translateText).join(targetSeparator);
            }
            if (getLanguage() === "en") replacement = replacement.replace(/[۰-۹]/g, (digit) => "۰۱۲۳۴۵۶۷۸۹".indexOf(digit));
            if (getLanguage() === "fa") replacement = replacement.replace(/[0-9]/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)]);
            translated = translated.replace("{" + name + "}", replacement);
          });
          return translated;
        }
        if (reverse) {
          for (const [source, target] of Object.entries(dictionary)) {
            if (target === value) return source;
          }
        }
        return null;
      }
    
      function translateText(value) {
        if (typeof value !== "string") return value;
        const direct = translateFromDictionary(value, locales[getLanguage()], false);
        if (direct !== null) return direct;
        return translateFromDictionary(value, locales[getLanguage() === "fa" ? "en" : "fa"], true) ?? value;
      }
    
    
    return Object.freeze({
      translateText: translateText,
      translateFromDictionary: translateFromDictionary
    });
  }

  global.EditorTranslationEngine = Object.freeze({ create: create });
})(window);
