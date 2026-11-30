/* Experiments section behavior: theme toggle (shares the site's
   theme-preference key) and the floating "On this page" list. */
(function () {
  "use strict";
  var html = document.documentElement;

  var themeBtn = document.querySelector(".xp-theme");
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = (html.getAttribute("data-theme") || "dark") === "dark" ? "light" : "dark";
      html.setAttribute("data-theme", next);
      try { localStorage.setItem("theme-preference", next); } catch (e) {}
    });
  }

  var toc = document.querySelector(".xp-toc");
  if (!toc) return;
  var toggle = toc.querySelector(".xp-toc-toggle");
  var wide = window.matchMedia("(min-width: 1280px)");
  var KEY = "xp-toc-open";

  function setOpen(open, remember) {
    toc.setAttribute("data-open", open ? "true" : "false");
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    if (remember && wide.matches) {
      try { localStorage.setItem(KEY, open ? "true" : "false"); } catch (e) {}
    }
  }

  function initialOpen() {
    if (!wide.matches) return false; // phones and tablets start with one button
    try { return localStorage.getItem(KEY) !== "false"; } catch (e) { return true; }
  }

  setOpen(initialOpen(), false);
  wide.addEventListener("change", function () { setOpen(initialOpen(), false); });

  toggle.addEventListener("click", function () {
    setOpen(toc.getAttribute("data-open") !== "true", true);
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !wide.matches && toc.getAttribute("data-open") === "true") {
      setOpen(false, false);
      toggle.focus();
    }
  });

  var links = Array.prototype.slice.call(toc.querySelectorAll('.xp-toc-list a[href^="#"]'));
  links.forEach(function (a) {
    a.addEventListener("click", function () { if (!wide.matches) setOpen(false, false); });
  });

  if (!("IntersectionObserver" in window)) return;
  var byId = {};
  links.forEach(function (a) { byId[a.getAttribute("href").slice(1)] = a; });
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      links.forEach(function (a) { a.removeAttribute("aria-current"); });
      var link = byId[entry.target.id];
      if (link) link.setAttribute("aria-current", "true");
    });
  }, { rootMargin: "-20% 0px -70% 0px" });
  Object.keys(byId).forEach(function (id) {
    var el = document.getElementById(id);
    if (el) observer.observe(el);
  });
})();
