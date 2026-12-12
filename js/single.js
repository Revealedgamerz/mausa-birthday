/* Single-page Mausa Ji celebration: one shared 3D canvas drives all sections.
   Section 2 (wish) = fully black + fireworks; finale also fireworks; others ambient. */
(function () {
  "use strict";

  var M = window.MAUSA;
  var REDUCED = M.REDUCED;

  var SECS = ["sec-welcome", "sec-wish", "sec-celebration", "sec-blessings", "sec-finale"];
  var FW_SECTIONS = { 1: true, 4: true };
  var active = 0;

  function makeGlowTexture() {
    var c = document.createElement("canvas");
    c.width = c.height = 64;
    var g = c.getContext("2d");
    var gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, "rgba(255,244,214,1)");
    gr.addColorStop(0.3, "rgba(255,236,190,0.5)");
    gr.addColorStop(1, "rgba(255,236,190,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }

  function init() {
    var holder = document.getElementById("scene");
    if (!holder || !window.THREE) return;

    var renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(window.innerWidth, window.innerHeight);
    holder.appendChild(renderer.domElement);

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 60);
    camera.position.set(0, 0, 10);

    var glow = makeGlowTexture();

    /* stars */
    var STARS = 420;
    var sPos = new Float32Array(STARS * 3);
    for (var i = 0; i < STARS; i++) {
      sPos[i * 3] = M.rand(-18, 18);
      sPos[i * 3 + 1] = M.rand(-11, 11);
      sPos[i * 3 + 2] = M.rand(-14, -2);
    }
    var sGeo = new THREE.BufferGeometry();
    sGeo.setAttribute("position", new THREE.BufferAttribute(sPos, 3));
    var starMat = new THREE.PointsMaterial({
      size: 0.035,
      map: glow,
      color: 0xecd9a8,
      transparent: true,
      opacity: 0.6,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    var stars = new THREE.Points(sGeo, starMat);
    scene.add(stars);

    /* warm dust */
    var DUST = 260;
    var dPos = new Float32Array(DUST * 3);
    var dSeed = [];
    for (var d = 0; d < DUST; d++) {
      dPos[d * 3] = M.rand(-9, 9);
      dPos[d * 3 + 1] = M.rand(-6, 6);
      dPos[d * 3 + 2] = M.rand(-5, 2);
      dSeed.push({ sp: M.rand(0.08, 0.3), ph: M.rand(0, Math.PI * 2), x: dPos[d * 3] });
    }
    var dGeo = new THREE.BufferGeometry();
    dGeo.setAttribute("position", new THREE.BufferAttribute(dPos, 3));
    var dustMat = new THREE.PointsMaterial({
      size: 0.05,
      map: glow,
      color: 0xd9b46a,
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    var dust = new THREE.Points(dGeo, dustMat);
    scene.add(dust);

    /* fireworks particle pool */
    var BURST_MAX = 8;
    var PER_BURST = 42;
    var FW_COUNT = BURST_MAX * PER_BURST;
    var fGeo = new THREE.BufferGeometry();
    var fPos = new Float32Array(FW_COUNT * 3);
    var fCol = new Float32Array(FW_COUNT * 3);
    fGeo.setAttribute("position", new THREE.BufferAttribute(fPos, 3));
    fGeo.setAttribute("color", new THREE.BufferAttribute(fCol, 3));
    var fMat = new THREE.PointsMaterial({
      size: 0.09,
      map: glow,
      vertexColors: true,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    var fw = new THREE.Points(fGeo, fMat);
    fw.visible = false;
    scene.add(fw);

    var bursts = [];
    var spawnTimer = REDUCED ? 9999 : 0.9;
    var launchCount = 0;

    function launchFirework(burstMode) {
      var start = bursts.length * PER_BURST;
      var x = M.rand(-5.5, 5.5);
      var y = M.rand(1.5, 4.8);
      var z = M.rand(-2, 1);
      var palette = burstMode
        ? [0xffe3ae, 0xecd9a8, 0xf7f0df, 0xd9b46a, 0xc98d84]
        : [0xffe3ae, 0xecd9a8, 0xf7f0df, 0xc98d84, 0x7b74a3];
      var base = new THREE.Color(palette[(Math.random() * palette.length) | 0]);
      var data = { start: start, life: 0, max: M.rand(2.2, 3.1), frames: [] };
      for (var i = 0; i < PER_BURST; i++) {
        var a = M.rand(0, Math.PI * 2);
        var e = M.rand(0, Math.PI);
        var sp = M.rand(0.8, 4.6);
        data.frames.push({
          vx: Math.sin(e) * Math.cos(a) * sp,
          vy: Math.cos(e) * sp,
          vz: Math.sin(e) * Math.sin(a) * sp,
          ox: x, oy: y, oz: z
        });
        var c = base.clone();
        c.offsetHSL(M.rand(-0.03, 0.03), 0, M.rand(-0.04, 0.04));
        fCol[(start + i) * 3] = c.r;
        fCol[(start + i) * 3 + 1] = c.g;
        fCol[(start + i) * 3 + 2] = c.b;
      }
      bursts.push(data);
      fw.visible = true;
      fGeo.attributes.color.needsUpdate = true;
      launchCount++;
    }

    /* confetti soft burst (one-shot celebration) */
    function confettiBurst() {
      var x = M.rand(-5, 5);
      var y = M.rand(2.5, 4.5);
      for (var i = 0; i < 3; i++) {
        setTimeout(function () { launchFirework(true); }, i * 160);
      }
      launchFirework(true);
      M.toast("Celebration!");
    }

    /* ---------- section awareness ---------- */
    var dots = document.getElementById("dots");
    dots.innerHTML = "";
    SECS.forEach(function (_, i) {
      var d = document.createElement("span");
      d.className = "page-dot" + (i === 0 ? " is-current" : "");
      d.setAttribute("tabindex", "0");
      d.setAttribute("role", "button");
      d.setAttribute("aria-label", "Go to section " + (i + 1));
      d.addEventListener("click", function () { goTo(i); });
      d.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); goTo(i); }
      });
      dots.appendChild(d);
    });

    var dir = document.getElementById("prevPage");
    var next = document.getElementById("nextPage");

    function goTo(i) {
      i = Math.max(0, Math.min(SECS.length - 1, i));
      var el = document.getElementById(SECS[i]);
      if (el) el.scrollIntoView({ behavior: REDUCED ? "auto" : "smooth", block: "start" });
    }

    function setActive(i) {
      if (i === active) return;
      active = i;
      document.body.setAttribute("data-sec", String(i));
      Array.prototype.forEach.call(dots.children, function (d, k) {
        d.classList.toggle("is-current", k === i);
      });
      dir.disabled = i === 0;
      next.disabled = i === SECS.length - 1;
      var fwOn = !REDUCED && !!FW_SECTIONS[i];
      if (fwOn) spawnTimer = 0.9;
    }

    var io = new IntersectionObserver(function (entries) {
      var best = -1, bestR = 0;
      entries.forEach(function (en) {
        var idx = SECS.indexOf(en.target.id);
        if (idx >= 0 && en.intersectionRatio > bestR) { bestR = en.intersectionRatio; best = idx; }
      });
      if (best >= 0 && bestR > 0.35) setActive(best);
    }, { threshold: [0.25, 0.5, 0.75] });
    SECS.forEach(function (id) {
      var el = document.getElementById(id);
      if (el) io.observe(el);
    });

    dir.addEventListener("click", function () { goTo(active - 1); });
    next.addEventListener("click", function () { goTo(active + 1); });
    document.getElementById("enterBtn").addEventListener("click", function () { goTo(1); });
    document.getElementById("topBtn").addEventListener("click", function () { goTo(0); });
    document.getElementById("confettiBtn").addEventListener("click", confettiBurst);

    /* progress bar */
    var bar = document.querySelector(".progress i");
    function onScroll() {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var pct = max > 0 ? (window.scrollY / max) * 100 : 0;
      bar.style.width = pct + "%";
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    /* ---------- loop ---------- */
    var clock = new THREE.Clock();
    var running = true;
    document.addEventListener("visibilitychange", function () {
      running = !document.hidden;
      if (running) clock.getDelta();
    });

    function tick() {
      if (!running) return;
      requestAnimationFrame(tick);
      var dt = Math.min(clock.getDelta(), 0.05);
      var t = clock.getElapsedTime();

      stars.rotation.z = t * 0.005;
      starMat.opacity = 0.5 + Math.sin(t * 0.8) * 0.15;

      var arr = dGeo.attributes.position.array;
      for (var i = 0; i < DUST; i++) {
        var sd = dSeed[i];
        arr[i * 3] = sd.x + Math.sin(t * sd.sp + sd.ph) * 0.55;
        arr[i * 3 + 1] += 0.0012;
        if (arr[i * 3 + 1] > 6.5) arr[i * 3 + 1] = -6.5;
      }
      dGeo.attributes.position.needsUpdate = true;
      dustMat.opacity = 0.62 + Math.sin(t * 0.5) * 0.12;

      var fwOn = FW_SECTIONS[active];
      if (fwOn && !REDUCED) {
        spawnTimer -= dt;
        if (spawnTimer <= 0 && bursts.length < BURST_MAX - 1) {
          launchFirework(false);
          spawnTimer = M.rand(1.1, 2.0);
        }
      }

      var any = false;
      for (var b = bursts.length - 1; b >= 0; b--) {
        var bu = bursts[b];
        bu.life += dt;
        if (bu.life > bu.max) { bursts.splice(b, 1); continue; }
        var fade = bu.life > bu.max * 0.65 ? 1 - (bu.life - bu.max * 0.65) / (bu.max * 0.35) : 1;
        for (var j = 0; j < PER_BURST; j++) {
          var fr = bu.frames[j];
          var idx = bu.start + j;
          fPos[idx * 3] = fr.ox + fr.vx * bu.life;
          fPos[idx * 3 + 1] = fr.oy + fr.vy * bu.life - 1.4 * bu.life * bu.life;
          fPos[idx * 3 + 2] = fr.oz + fr.vz * bu.life;
        }
        fMat.opacity = 0.95 * fade;
        any = true;
      }
      fw.visible = bursts.length > 0;
      if (any) fGeo.attributes.position.needsUpdate = true;

      /* clear color per section: wish = fully black, finale = deep navy, else transparent */
      if (active === 1) renderer.setClearColor(0x000000, 1);
      else if (active === 4) renderer.setClearColor(0x070b1d, 1);
      else renderer.setClearColor(0x000000, 0);

      renderer.render(scene, camera);
    }
    tick();

    window.addEventListener("resize", function () {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });
  }

  function intro() {
    if (!window.gsap) return;
    var t = gsap.timeline({ defaults: { ease: "power4.out" } });
    t.from("#kicker", { opacity: 0, y: 18, duration: 0.9 }, 0.15)
      .from(".hero-title .line > span", { yPercent: 115, duration: 1.25, stagger: 0.14 }, 0.3)
      .from("#heroSub", { opacity: 0, y: 22, duration: 1 }, 1.0)
      .from("#enterBtn", { opacity: 0, y: 26, scale: 0.96, duration: 0.9, ease: "power3.out" }, 1.3);
  }

  M.ensure3D().then(init).catch(function (e) { console.warn("[single] 3D unavailable:", e); });
  M.boot(intro);
})();
