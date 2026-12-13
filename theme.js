(function () {
  var KEY = "theme", root = document.documentElement, stored = null;
  try { stored = localStorage.getItem(KEY); } catch (e) {}
  var mq = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  var MOON = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
  var SUN = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';

  function current() { return stored || (mq && mq.matches ? "dark" : "light"); }

  function apply(theme) {
    root.setAttribute("data-theme", theme);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "dark" ? "#151913" : "#f5f3ed");
    var btn = document.getElementById("theme-toggle");
    if (btn) {
      var dark = theme === "dark";
      btn.setAttribute("aria-checked", dark ? "true" : "false");
      btn.querySelector(".knob").innerHTML = dark ? MOON : SUN;
    }
  }

  apply(current()); // runs in <head>, so the page never flashes the wrong theme

  if (mq && mq.addEventListener) {
    mq.addEventListener("change", function (e) { if (!stored) apply(e.matches ? "dark" : "light"); });
  }

  document.addEventListener("DOMContentLoaded", function () {
    var nav = document.querySelector(".nav");
    if (!nav) return;
    var btn = document.createElement("button");
    btn.id = "theme-toggle"; btn.type = "button"; btn.className = "theme-toggle";
    btn.setAttribute("role", "switch"); btn.setAttribute("aria-label", "Dark mode");
    btn.innerHTML = '<span class="knob"></span>';
    nav.appendChild(btn);
    apply(current());
    btn.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      stored = next;
      try { localStorage.setItem(KEY, next); } catch (e) {}
      apply(next);
    });
  });
})();
