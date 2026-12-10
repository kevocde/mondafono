(function () {
    "use strict";

    function syncScreenshotLanguage(lang) {
        var normalized = lang === "en" ? "en" : "es";
        var images = document.querySelectorAll("[data-presentation-img]");
        for (var i = 0; i < images.length; i++) {
            var img = images[i];
            var nextSrc = img.getAttribute("data-src-" + normalized);
            var nextAlt = img.getAttribute("data-alt-" + normalized);
            if (nextSrc && img.getAttribute("src") !== nextSrc) {
                img.setAttribute("src", nextSrc);
            }
            if (nextAlt) {
                img.setAttribute("alt", nextAlt);
            }
        }
    }

    function activateTab(tabs, panels, index, moveFocus) {
        var safeIndex = (index + tabs.length) % tabs.length;
        for (var i = 0; i < tabs.length; i++) {
            var isActive = i === safeIndex;
            var tab = tabs[i];
            var targetId = tab.getAttribute("aria-controls");
            tab.classList.toggle("tabs__tab--active", isActive);
            tab.setAttribute("aria-selected", isActive ? "true" : "false");
            tab.setAttribute("tabindex", isActive ? "0" : "-1");
            for (var j = 0; j < panels.length; j++) {
                if (panels[j].id === targetId) {
                    panels[j].hidden = !isActive;
                }
            }
        }
        if (moveFocus) {
            tabs[safeIndex].focus();
        }
    }

    function bindPresentationGuard() {
        var images = document.querySelectorAll("[data-presentation-img]");
        for (var i = 0; i < images.length; i++) {
            images[i].addEventListener("contextmenu", function (event) {
                event.preventDefault();
            });
            images[i].addEventListener("dragstart", function (event) {
                event.preventDefault();
            });
        }
    }

    function init() {
        var tabs = document.querySelectorAll("[data-screen-tab]");
        var panels = document.querySelectorAll("[data-screen-panel]");
        if (tabs.length === 0 || panels.length === 0) {
            return;
        }
        for (var i = 0; i < tabs.length; i++) {
            (function (idx) {
                tabs[idx].addEventListener("click", function () {
                    activateTab(tabs, panels, idx, false);
                });
                tabs[idx].addEventListener("keydown", function (event) {
                    if (event.key === "ArrowRight") {
                        event.preventDefault();
                        activateTab(tabs, panels, idx + 1, true);
                    } else if (event.key === "ArrowLeft") {
                        event.preventDefault();
                        activateTab(tabs, panels, idx - 1, true);
                    } else if (event.key === "Home") {
                        event.preventDefault();
                        activateTab(tabs, panels, 0, true);
                    } else if (event.key === "End") {
                        event.preventDefault();
                        activateTab(tabs, panels, tabs.length - 1, true);
                    }
                });
            })(i);
        }
        bindPresentationGuard();
        syncScreenshotLanguage(document.documentElement.getAttribute("data-lang"));
        document.addEventListener("mondafono:langchange", function (event) {
            if (event.detail && event.detail.lang) {
                syncScreenshotLanguage(event.detail.lang);
            }
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
