(function () {
    "use strict";

    var STORAGE_KEY = "mondafono.lang";

    function normalizeLang(value) {
        return value === "en" ? "en" : "es";
    }

    function readStoredLang() {
        try {
            var saved = window.localStorage.getItem(STORAGE_KEY);
            if (saved === "es" || saved === "en") {
                return saved;
            }
        } catch (err) {
            return null;
        }
        return null;
    }

    function writeStoredLang(lang) {
        try {
            window.localStorage.setItem(STORAGE_KEY, lang);
        } catch (err) {
            return;
        }
    }

    function detectInitialLang() {
        try {
            var params = new URLSearchParams(window.location.search);
            var queryLang = params.get("lang");
            if (queryLang === "es" || queryLang === "en") {
                return queryLang;
            }
        } catch (err) {
        }
        var stored = readStoredLang();
        if (stored) {
            return stored;
        }
        var navLang = (navigator.language || "es").toLowerCase();
        return navLang.indexOf("en") === 0 ? "en" : "es";
    }

    function syncSeoMeta(lang) {
        var body = document.body;
        if (!body) {
            return;
        }
        var title = body.getAttribute("data-title-" + lang);
        var desc = body.getAttribute("data-desc-" + lang);
        if (title) {
            document.title = title;
        }
        if (desc) {
            var metaDesc = document.querySelector('meta[name="description"]');
            if (metaDesc) {
                metaDesc.setAttribute("content", desc);
            }
        }
    }

    function syncLinks(lang) {
        var links = document.querySelectorAll("[data-keep-lang]");
        for (var i = 0; i < links.length; i++) {
            var link = links[i];
            var base = link.getAttribute("data-keep-lang");
            if (base) {
                var hashIndex = base.indexOf("#");
                var pathPart = hashIndex >= 0 ? base.slice(0, hashIndex) : base;
                var hashPart = hashIndex >= 0 ? base.slice(hashIndex) : "";
                var sep = pathPart.indexOf("?") >= 0 ? "&" : "?";
                link.setAttribute("href", pathPart + sep + "lang=" + lang + hashPart);
            }
        }
    }

    function syncButtons(lang) {
        var buttons = document.querySelectorAll("[data-lang-switch]");
        for (var i = 0; i < buttons.length; i++) {
            var btn = buttons[i];
            var isTarget = btn.getAttribute("data-lang-switch") === lang;
            btn.classList.toggle("btn--active", isTarget);
            btn.setAttribute("aria-pressed", isTarget ? "true" : "false");
        }
    }

    function applyLanguage(lang, persist) {
        var normalized = normalizeLang(lang);
        document.documentElement.setAttribute("lang", normalized);
        document.documentElement.setAttribute("data-lang", normalized);
        syncSeoMeta(normalized);
        syncButtons(normalized);
        syncLinks(normalized);
        if (persist) {
            writeStoredLang(normalized);
        }
        document.dispatchEvent(new CustomEvent("mondafono:langchange", { detail: { lang: normalized } }));
    }

    function bindSwitchers() {
        var buttons = document.querySelectorAll("[data-lang-switch]");
        for (var i = 0; i < buttons.length; i++) {
            buttons[i].addEventListener("click", function (event) {
                var target = event.currentTarget.getAttribute("data-lang-switch");
                applyLanguage(target, true);
            });
        }
    }

    function init() {
        bindSwitchers();
        applyLanguage(detectInitialLang(), false);
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
