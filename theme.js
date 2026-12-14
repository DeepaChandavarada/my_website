(function () {
  var KEY = "theme", root = document.documentElement, stored = null;
  try { stored = localStorage.getItem(KEY); } catch (e) {}
  var mq = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  var MOON = '<svg viewBox="0 0 24 24" width="9" height="9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
  var SUN = '<svg viewBox="0 0 24 24" width="9" height="9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';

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
/* ===== Click-to-enlarge images (lightbox) =====
   Works on: images inside .diagram, images inside figure.shot, and any <img class="zoomable"> */
(function () {
  var SELECTOR = ".diagram img, figure.shot img, img.zoomable";
  var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3M11 8v6M8 11h6"/></svg>';
  var CLOSE = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  var overlay = null, lastFocus = null;

  function build() {
    overlay = document.createElement("div");
    overlay.className = "lb"; overlay.hidden = true;
    overlay.setAttribute("role", "dialog"); overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "Image preview");
    overlay.innerHTML =
      '<button type="button" class="lb-close" aria-label="Close image">' + CLOSE + '</button>' +
      '<div class="lb-stage"><img class="lb-img" alt=""></div>' +
      '<p class="lb-cap"></p><p class="lb-hint">Click the image to zoom in or out · Esc to close</p>';
    document.body.appendChild(overlay);
    overlay.addEventListener("click", function (e) {
      if (e.target === overlay || e.target.classList.contains("lb-stage")) close();
    });
    overlay.querySelector(".lb-close").addEventListener("click", close);
    overlay.querySelector(".lb-img").addEventListener("click", function () {
      overlay.classList.toggle("lb-full");
    });
    document.addEventListener("keydown", function (e) {
      if (overlay.hidden) return;
      if (e.key === "Escape") close();
      if (e.key === "Tab") { e.preventDefault(); overlay.querySelector(".lb-close").focus(); }
    });
  }

  function open(img, trigger) {
    if (!overlay) build();
    lastFocus = trigger;
    var big = overlay.querySelector(".lb-img");
    big.src = img.currentSrc || img.src;
    big.alt = img.alt || "";
    var fig = img.closest("figure"), cap = fig && fig.querySelector("figcaption");
    var text = cap ? cap.textContent : (img.alt && img.alt.length <= 100 ? img.alt : "");
    overlay.querySelector(".lb-cap").textContent = text;
    overlay.classList.remove("lb-full");
    overlay.hidden = false;
    document.documentElement.classList.add("lb-open");
    overlay.querySelector(".lb-close").focus();
  }

  function close() {
    overlay.hidden = true;
    document.documentElement.classList.remove("lb-open");
    overlay.querySelector(".lb-img").removeAttribute("src");
    if (lastFocus) lastFocus.focus();
  }

  function init() {
    var imgs = document.querySelectorAll(SELECTOR);
    for (var i = 0; i < imgs.length; i++) {
      (function (img) {
        var btn = document.createElement("button");
        btn.type = "button"; btn.className = "zoom-btn";
        btn.setAttribute("aria-label", "Enlarge image" + (img.alt ? ": " + img.alt : ""));
        img.parentNode.insertBefore(btn, img);
        btn.appendChild(img);
        var badge = document.createElement("span");
        badge.className = "zoom-badge"; badge.setAttribute("aria-hidden", "true");
        badge.innerHTML = ICON + '<span class="zb-click">Click to enlarge</span><span class="zb-tap">Tap to enlarge</span>';
        btn.appendChild(badge);
        btn.addEventListener("click", function () { open(img, btn); });
      })(imgs[i]);
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
