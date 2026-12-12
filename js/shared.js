/* ============================================================
   Mausa Ji - shared runtime
   Sound, navigation transitions, loader, small utilities
   ============================================================ */
(function () {
  "use strict";

  var doc = document;
  var root = doc.documentElement;

  var REDUCED =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  window.MAUSA = {
    REDUCED: REDUCED,
    rand: function (a, b) { return a + Math.random() * (b - a); },
    pick: function (arr) { return arr[(Math.random() * arr.length) | 0]; },
    clamp: function (v, a, b) { return Math.max(a, Math.min(b, v)); }
  };

  /* ---------- library loading (CDN with fallback) ---------- */

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var s = doc.createElement("script");
      s.src = src;
      s.async = false;
      s.onload = resolve;
      s.onerror = function () { reject(new Error("Failed: " + src)); };
      doc.head.appendChild(s);
    });
  }

  var THREE_URLS = [
    "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js",
    "https://unpkg.com/three@0.160.0/build/three.min.js",
    "https://cdnjs.cloudflare.com/ajax/libs/three.js/0.160.0/three.min.js"
  ];
  var GSAP_URLS = [
    "https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js",
    "https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"
  ];
  var ST_URLS = [
    "https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js",
    "https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js"
  ];

  function firstWorking(urls) {
    return urls.reduce(function (p, url) {
      return p.catch(function () { return loadScript(url); });
    }, Promise.reject(new Error("start")));
  }

  function ensure3D() {
    var p = Promise.resolve();
    if (!window.THREE) p = p.then(function () { return firstWorking(THREE_URLS); });
    if (!window.gsap) p = p.then(function () { return firstWorking(GSAP_URLS); });
    if (!window.ScrollTrigger) p = p.then(function () { return firstWorking(ST_URLS); });
    return p;
  }
  window.MAUSA.ensure3D = ensure3D;

  /* ---------- sound ---------- */

  var MUSIC_URL =
    "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Carefree.mp3";
  var audio = null;
  var pref = null;
  var unavailable = false;
  var soundBtn = null;

  try { pref = localStorage.getItem("mausa-sound") === "on"; } catch (e) { pref = false; }

  function ensureAudio() {
    if (audio) return audio;
    audio = new Audio();
    audio.src = MUSIC_URL;
    audio.loop = true;
    audio.preload = "auto";
    audio.addEventListener("error", function () {
      unavailable = true;
      if (soundBtn) {
        soundBtn.classList.add("is-unavailable");
        soundBtn.setAttribute("aria-disabled", "true");
        soundBtn.setAttribute("title", "Music could not be loaded");
      }
    });
    return audio;
  }

  function syncBtn() {
    if (!soundBtn) return;
    soundBtn.classList.toggle("is-on", pref === true);
    soundBtn.setAttribute("aria-pressed", pref === true ? "true" : "false");
    soundBtn.setAttribute(
      "aria-label",
      pref ? "Mute music" : "Play background music"
    );
  }

  function setPref(on) {
    pref = on;
    try { localStorage.setItem("mausa-sound", on ? "on" : "off"); } catch (e) {}
    syncBtn();
  }

  function playAttempt() {
    if (unavailable || !audio) return;
    try {
      var p = audio.play();
      if (p && p.then) {
        p.then(function () {
          /* gentle fade-in */
          audio.volume = 0;
          var step = 0;
          var ramp = setInterval(function () {
            step += 0.12;
            audio.volume = Math.min(0.9, step);
            if (step >= 0.9 || audio.paused) clearInterval(ramp);
          }, 80);
        }).catch(function () {
          /* autoplay blocked; a later user gesture will retry */
        });
      }
    } catch (e) {}
  }

  function startMusic() {
    if (!pref || unavailable) return;
    if (audio && !audio.paused) return;
    ensureAudio();
    playAttempt();
  }

  function toggleSound() {
    if (unavailable) return;
    var a = ensureAudio();
    if (pref) {
      a.pause();
      setPref(false);
    } else {
      setPref(true);
      playAttempt();
    }
  }

  window.MAUSA.audioState = function () {
    return {
      pref: pref,
      unavailable: unavailable,
      hasAudio: !!audio,
      paused: audio ? audio.paused : null,
      readyState: audio ? audio.readyState : null,
      network: audio ? audio.networkState : null,
      error: audio && audio.error ? audio.error.code : null
    };
  };

  /* resume after a user gesture if they had chosen music on */
  doc.addEventListener(
    "pointerdown",
    function () { startMusic(); },
    { capture: true, passive: true }
  );
  doc.addEventListener(
    "click",
    function () { startMusic(); },
    { capture: true, passive: true }
  );

  /* ---------- curtain + navigation ---------- */

  var PAGES = ["index.html", "wish.html", "celebration.html", "blessings.html", "finale.html"];
  var current = 0;

  function curtainHide(cb) {
    var c = doc.getElementById("curtain");
    if (!c) { if (cb) cb(); return; }
    if (!window.gsap || REDUCED) {
      c.style.transform = "translateY(-101%)";
      c.style.transition = "transform 0.7s " + "cubic-bezier(0.22,1,0.36,1)";
      if (cb) setTimeout(cb, 120);
      return;
    }
    gsap.to(c, {
      yPercent: -101,
      duration: 1.05,
      ease: "power3.inOut",
      onComplete: function () { if (cb) cb(); }
    });
  }

  function curtainShow(cb) {
    var c = doc.getElementById("curtain");
    if (!c) { if (cb) cb(); return; }
    if (!window.gsap || REDUCED) {
      c.style.transform = "translateY(0)";
      c.style.transition = "none";
      if (cb) cb();
      return;
    }
    gsap.set(c, { yPercent: 0 });
    gsap.to(c, {
      yPercent: -101,
      duration: 1.05,
      ease: "power3.inOut",
      onComplete: function () { if (cb) cb(); }
    });
  }

  function goTo(href) {
    if (href === location.pathname.split("/").pop()) return;
    if (!window.gsap || REDUCED) { location.href = href; return; }
    var c = doc.getElementById("curtain");
    if (c) gsap.set(c, { yPercent: 0 });
    gsap.to(c, {
      yPercent: 0,
      duration: 0.72,
      ease: "power3.in",
      onComplete: function () { location.href = href; }
    });
  }

  function initNav() {
    var body = doc.body;
    var idx = parseInt(body.getAttribute("data-page") || "1", 10) - 1;
    current = Math.max(0, Math.min(PAGES.length - 1, idx));

    /* dots */
    var dots = doc.getElementById("dots");
    if (dots) {
      PAGES.forEach(function (_, i) {
        var d = doc.createElement("span");
        d.className = "page-dot" + (i === current ? " is-current" : "");
        d.title = "Page " + (i + 1) + " of " + PAGES.length;
        dots.appendChild(d);
      });
    }

    /* prev / next */
    var prev = doc.getElementById("prevPage");
    var next = doc.getElementById("nextPage");
    if (prev) {
      prev.disabled = current === 0;
      prev.addEventListener("click", function () {
        if (current > 0) goTo(PAGES[current - 1]);
      });
    }
    if (next) {
      next.disabled = current === PAGES.length - 1;
      next.addEventListener("click", function () {
        if (current < PAGES.length - 1) goTo(PAGES[current + 1]);
      });
    }

    /* generic [data-nav] links */
    var links = doc.querySelectorAll("[data-nav]");
    Array.prototype.forEach.call(links, function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        goTo(a.getAttribute("href"));
      });
    });

    /* progress bar */
    var bar = doc.querySelector(".progress i");
    if (bar) {
      var pct = ((current + 1) / PAGES.length) * 100;
      if (REDUCED) { bar.style.width = pct + "%"; }
      else if (window.gsap) { gsap.to(bar, { width: pct + "%", duration: 1, ease: "power2.out" }); }
      else { bar.style.width = pct + "%"; }
    }

    /* sound */
    soundBtn = doc.getElementById("soundBtn");
    if (soundBtn) {
      soundBtn.addEventListener("click", toggleSound);
      syncBtn();
      if (unavailable) {
        soundBtn.classList.add("is-unavailable");
        soundBtn.setAttribute("aria-disabled", "true");
      }
    }
  }

  /* ---------- toast ---------- */

  function toast(msg, ms) {
    var t = doc.getElementById("toast");
    if (!t) {
      t = doc.createElement("div");
      t.id = "toast";
      t.className = "toast";
      t.setAttribute("role", "status");
      t.setAttribute("aria-live", "polite");
      doc.body.appendChild(t);
    }
    t.textContent = msg;
    if (window.gsap && !REDUCED) {
      gsap.timeline()
        .to(t, { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" })
        .to(t, { opacity: 0, y: 16, duration: 0.45, ease: "power2.in" }, "+=1600");
    } else {
      t.style.opacity = 1;
      clearTimeout(toast._t);
      toast._t = setTimeout(function () { t.style.opacity = 0; }, ms || 2200);
    }
  }
  window.MAUSA.toast = toast;

  /* ---------- boot ---------- */

  function boot(ready) {
    initNav();
    var bootEl = doc.getElementById("boot");
    var hideBoot = function () {
      if (!bootEl) return;
      bootEl.classList.add("is-done");
      setTimeout(function () {
        if (bootEl.parentNode) bootEl.parentNode.removeChild(bootEl);
      }, 800);
    };
    var fontsReady = Promise.race([
      doc.fonts ? doc.fonts.ready : Promise.resolve(),
      new Promise(function (res) { setTimeout(res, 2400); })
    ]);
    fontsReady.then(function () {
      curtainHide(function () { hideBoot(); });
      if (ready) ready();
    });
  }

  window.MAUSA.boot = boot;
  window.MAUSA.curtainShow = curtainShow;
  window.MAUSA.goTo = goTo;
})();
