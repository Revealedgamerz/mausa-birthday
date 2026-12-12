/* Celebration page: 3D cake, realistic candles, drag-to-spin, confetti */
(function () {
  "use strict";

  var M = window.MAUSA;
  var REDUCED = M.REDUCED;

  var CAKE_SCALE = 0.78;
  var CANDLE_BASE = 3.5;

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

  function makeFireTexture() {
    var c = document.createElement("canvas");
    c.width = c.height = 64;
    var g = c.getContext("2d");
    var gr = g.createRadialGradient(32, 36, 0, 32, 32, 32);
    gr.addColorStop(0, "rgba(255,255,235,1)");
    gr.addColorStop(0.35, "rgba(255,214,130,0.95)");
    gr.addColorStop(0.7, "rgba(255,150,60,0.45)");
    gr.addColorStop(1, "rgba(255,120,40,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }

  function makeSmokeTexture() {
    var c = document.createElement("canvas");
    c.width = c.height = 64;
    var g = c.getContext("2d");
    var gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, "rgba(130,135,160,0.55)");
    gr.addColorStop(1, "rgba(130,135,160,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }

  function init() {
    var holder = document.getElementById("scene");
    var hint = document.getElementById("hint");
    if (!holder || !window.THREE) return;

    /* ---------- renderer / scene / camera ---------- */
    var renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = !REDUCED;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    holder.appendChild(renderer.domElement);

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(52, window.innerWidth / window.innerHeight, 0.1, 60);
    camera.position.set(0, 1.15, 10.6);

    scene.add(new THREE.AmbientLight(0xffffff, 0.28));
    scene.add(new THREE.HemisphereLight(0x3b4a86, 0x241c33, 1.0));
    var key = new THREE.PointLight(0xffd9a3, 1.9, 18, 2);
    key.position.set(2.6, 4.4, 4.6);
    scene.add(key);
    var cool = new THREE.DirectionalLight(0x8f9bff, 0.5);
    cool.position.set(-4, 3, 5);
    scene.add(cool);
    var rim = new THREE.DirectionalLight(0xbfa06a, 0.35);
    rim.position.set(0, 5, -5);
    scene.add(rim);

    /* soft floor receiving shadow */
    var floor = new THREE.Mesh(
      new THREE.CircleGeometry(14, 48),
      new THREE.MeshStandardMaterial({ color: 0x0d1430, roughness: 0.95, metalness: 0, transparent: true, opacity: 0.5, side: THREE.DoubleSide })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0;
    floor.receiveShadow = true;
    scene.add(floor);

    var glow = makeGlowTexture();
    var fireTex = makeFireTexture();
    var smokeTex = makeSmokeTexture();

    /* ---------- cake ---------- */
    var cake = new THREE.Group();
    cake.scale.setScalar(CAKE_SCALE);
    scene.add(cake);

    var creamMat = new THREE.MeshPhysicalMaterial({
      color: 0xf3ead8,
      roughness: 0.62,
      metalness: 0.02,
      clearcoat: 0.35,
      clearcoatRoughness: 0.5
    });
    var goldMat = new THREE.MeshPhysicalMaterial({ color: 0xd9b46a, roughness: 0.32, metalness: 0.6 });

    function cylinder(r, h, y, mat) {
      var m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 80), mat);
      m.position.y = y;
      m.castShadow = true;
      m.receiveShadow = true;
      cake.add(m);
      return m;
    }
    function rimEdge(r, y, tube) {
      var t = new THREE.Mesh(new THREE.TorusGeometry(r, tube || 0.05, 14, 80), creamMat);
      t.rotation.x = Math.PI / 2;
      t.position.y = y;
      t.castShadow = true;
      cake.add(t);
    }
    function goldBand(r, y) {
      var t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.024, 12, 80), goldMat);
      t.rotation.x = Math.PI / 2;
      t.position.y = y;
      cake.add(t);
    }

    /* plate + tiers */
    cylinder(2.5, 0.16, 0.08, new THREE.MeshPhysicalMaterial({ color: 0xcdb98f, roughness: 0.4, metalness: 0.4 }));
    cylinder(1.95, 1.16, 0.66, creamMat);
    rimEdge(1.95, 1.24, 0.055);
    goldBand(1.97, 0.82);
    cylinder(1.48, 0.98, 1.73, creamMat);
    rimEdge(1.48, 2.22, 0.05);
    goldBand(1.5, 1.88);
    cylinder(1.0, 0.82, 2.63, creamMat);
    rimEdge(1.0, 3.04, 0.045);
    goldBand(1.02, 2.76);

    var dome = new THREE.Mesh(new THREE.SphereGeometry(1.0, 44, 26, 0, Math.PI * 2, 0, Math.PI / 2), creamMat);
    dome.scale.set(1, 0.36, 1);
    dome.position.y = 3.04;
    dome.castShadow = true;
    cake.add(dome);

    /* ---------- candles ---------- */
    var candles = [];

    function makeCandle(i) {
      var g = new THREE.Group();

      var stick = new THREE.Mesh(
        new THREE.CylinderGeometry(0.052, 0.058, 0.46, 14),
        new THREE.MeshStandardMaterial({ color: 0xf6ecd8, roughness: 0.65 })
      );
      stick.position.y = CANDLE_BASE + 0.23;
      stick.castShadow = true;
      g.add(stick);

      var wick = new THREE.Mesh(
        new THREE.CylinderGeometry(0.011, 0.011, 0.13, 8),
        new THREE.MeshBasicMaterial({ color: 0x3a3a44 })
      );
      wick.position.y = CANDLE_BASE + 0.53;
      g.add(wick);

      /* layered flame */
      var flameGroup = new THREE.Group();
      flameGroup.position.y = CANDLE_BASE + 0.59;
      var flameParts = [];
      function flameSprite(scale, color, opacity, y) {
        var sp = new THREE.Sprite(new THREE.SpriteMaterial({
          map: fireTex,
          color: color,
          transparent: true,
          opacity: opacity,
          depthWrite: false,
          blending: THREE.AdditiveBlending
        }));
        sp.position.y = y;
        sp.scale.set(scale, scale * 1.45, 1);
        flameGroup.add(sp);
        flameParts.push(sp);
      }
      flameSprite(0.36, 0xff8f33, 0.9, 0.14);  /* outer flame */
      flameSprite(0.22, 0xffcf6e, 0.95, 0.12); /* mid flame */
      flameSprite(0.11, 0xfff3cf, 1, 0.09);    /* core */
      var halo = new THREE.Sprite(new THREE.SpriteMaterial({
        map: glow,
        color: 0xffb85c,
        transparent: true,
        opacity: 0.35,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      }));
      halo.position.y = 0.12;
      halo.scale.setScalar(0.8);
      flameGroup.add(halo);
      flameParts.push(halo);
      g.add(flameGroup);

      /* warm light per candle */
      var cLight = new THREE.PointLight(0xffb869, 0.55, 3.6, 2);
      cLight.position.y = CANDLE_BASE + 0.36;
      g.add(cLight);

      var angle = (i / 5) * Math.PI * 2 - Math.PI / 2;
      g.position.set(Math.cos(angle) * 0.42, 0, Math.sin(angle) * 0.42);
      g.userData = {
        alive: true,
        flameGroup: flameGroup,
        flameParts: flameParts,
        flameSprite: flameParts[0],
        light: cLight,
        phase: i * 1.9 + 1,
        seed: Math.random() * 100
      };
      cake.add(g);
      candles.push(g);
      return g;
    }
    for (var ci = 0; ci < 5; ci++) makeCandle(ci);

    /* invisible generous hit zones */
    candles.forEach(function (cg) {
      var hit = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.28, 1.05, 12),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hit.position.y = CANDLE_BASE + 0.55;
      hit.userData.pickable = true;
      cg.add(hit);
    });

    /* ---------- balloons ---------- */
    var balloonColors = [0xd9b46a, 0xecd9a8, 0xf7f0df, 0xc98d84, 0x7b74a3];
    var balloons = [];
    for (var bi = 0; bi < 10; bi++) {
      var col = balloonColors[bi % balloonColors.length];
      var bMat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.5, metalness: 0.04, transparent: true, opacity: 0.9 });
      var body = new THREE.Mesh(new THREE.SphereGeometry(0.6, 24, 20), bMat);
      body.scale.set(1, 1.22, 1);
      var knot = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.16, 8), bMat);
      knot.position.y = -0.7;
      var bg = new THREE.Group();
      bg.add(body); bg.add(knot);
      bg.position.set(M.rand(-6, 6), M.rand(0.4, 5), M.rand(-4.5, 1.5));
      bg.userData = {
        baseY: bg.position.y,
        sp: M.rand(0.22, 0.45),
        ph: M.rand(0, Math.PI * 2),
        spd: M.rand(0.1, 0.26),
        amp: M.rand(0.2, 0.5),
        wx: M.rand(0.25, 0.7)
      };
      scene.add(bg);
      balloons.push(bg);
    }

    /* ---------- gold motes ---------- */
    var MOTES = 130;
    var mPos = new Float32Array(MOTES * 3);
    var mSeed = [];
    for (var mi = 0; mi < MOTES; mi++) {
      mPos[mi * 3] = M.rand(-7, 7);
      mPos[mi * 3 + 1] = M.rand(-1, 5.5);
      mPos[mi * 3 + 2] = M.rand(-5, 3);
      mSeed.push({ sp: M.rand(0.08, 0.3), ph: M.rand(0, Math.PI * 2), x: mPos[mi * 3] });
    }
    var mGeo = new THREE.BufferGeometry();
    mGeo.setAttribute("position", new THREE.BufferAttribute(mPos, 3));
    var motes = new THREE.Points(mGeo, new THREE.PointsMaterial({
      size: 0.042,
      map: glow,
      color: 0xecd9a8,
      transparent: true,
      opacity: 0.7,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    }));
    scene.add(motes);

    /* ---------- confetti (instanced, physics) ---------- */
    var CF_COUNT = 300;
    var cfGeo = new THREE.PlaneGeometry(0.16, 0.24);
    var cfMat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, transparent: true, opacity: 0.95 });
    var confetti = new THREE.InstancedMesh(cfGeo, cfMat, CF_COUNT);
    confetti.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    var dummy = new THREE.Object3D();
    var cf = [];
    for (var k = 0; k < CF_COUNT; k++) {
      cf.push({
        active: false, x: 0, y: 0, z: 0,
        vx: 0, vy: 0, vz: 0,
        rx: 0, ry: 0, rz: 0,
        vrx: 0, vry: 0, vrz: 0,
        s: M.rand(0.7, 1.5),
        life: 0, max: 1, hue: 0
      });
    }
    var confettiColors = [0xd9b46a, 0xecd9a8, 0xf7f0df, 0xc98d84, 0x7b74a3];
    for (var cc = 0; cc < CF_COUNT; cc++) {
      confetti.setColorAt(cc, new THREE.Color(confettiColors[cc % confettiColors.length]));
    }
    confetti.instanceColor.needsUpdate = true;
    scene.add(confetti);

    function spawnConfetti(x, y, z, spread, burst) {
      for (var i = 0; i < CF_COUNT; i++) {
        var p = cf[i];
        if (p.active) continue;
        p.active = true;
        p.x = x + M.rand(-spread, spread);
        p.y = y;
        p.z = z + M.rand(-spread, spread);
        if (burst) {
          var ang = M.rand(0, Math.PI * 2);
          var sp2 = M.rand(1.6, 4.6);
          p.vx = Math.cos(ang) * sp2;
          p.vz = Math.sin(ang) * sp2;
          p.vy = M.rand(1.6, 4.8);
        } else {
          p.vx = M.rand(-1.1, 1.1);
          p.vy = M.rand(0.4, 1.3);
          p.vz = M.rand(-0.6, 0.6);
        }
        p.vrx = M.rand(-7, 7);
        p.vry = M.rand(-7, 7);
        p.vrz = M.rand(-7, 7);
        p.rx = M.rand(0, Math.PI * 2);
        p.ry = M.rand(0, Math.PI * 2);
        p.rz = M.rand(0, Math.PI * 2);
        p.life = 0;
        p.max = M.rand(2.6, 4.4);
        return true;
      }
      return false;
    }

    function confettiRain() {
      spawnConfetti(M.rand(-3.2, 3.2), 8.6, M.rand(-2.5, 1.5), 0.4, false);
    }
    function confettiBurst(x, y, z) {
      var spawned = 0;
      for (var i = 0; i < 60 && spawned < 60; i++) {
        if (spawnConfetti(x + M.rand(-0.45, 0.45), y, z + M.rand(-0.45, 0.45), 0.2, true)) spawned++;
      }
    }

    /* ---------- sparks ---------- */
    var SPARKS = 70;
    var sGeo = new THREE.BufferGeometry();
    var sPos = new Float32Array(SPARKS * 3);
    sGeo.setAttribute("position", new THREE.BufferAttribute(sPos, 3));
    var sMat = new THREE.PointsMaterial({
      size: 0.075,
      map: glow,
      color: 0xffe0ad,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    var sparks = new THREE.Points(sGeo, sMat);
    sparks.visible = false;
    scene.add(sparks);
    var sparkData = [];
    for (var si = 0; si < SPARKS; si++) {
      sparkData.push({ active: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, life: 0, max: 1 });
    }
    function sparksAt(x, y, z, power) {
      var any = false;
      var pw = power || 1;
      for (var i = 0; i < SPARKS; i++) {
        var p = sparkData[i];
        if (p.active) continue;
        p.active = true;
        p.x = x; p.y = y; p.z = z;
        var a = M.rand(0, Math.PI * 2);
        var s = M.rand(0.6, 2.2) * pw;
        p.vx = Math.cos(a) * s;
        p.vz = Math.sin(a) * s;
        p.vy = M.rand(0.4, 2) * pw;
        p.life = 0;
        p.max = M.rand(0.5, 1.1);
        any = true;
      }
      if (any) sparks.visible = true;
    }

    /* ---------- smoke puffs ---------- */
    var puffs = [];
    function puffAt(x, y, z, delay) {
      setTimeout(function () {
        var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, transparent: true, opacity: 0.5, depthWrite: false }));
        sp.position.set(x, y, z);
        sp.scale.setScalar(0.02);
        scene.add(sp);
        puffs.push({ s: sp, life: 0, max: 1.5, vy: M.rand(0.5, 0.9) });
      }, delay || 0);
    }

    /* ---------- interaction: tap candles + drag rotate ---------- */
    var raycaster = new THREE.Raycaster();
    var mouse = new THREE.Vector2();
    var aliveCount = 5;
    var interactedOnce = false;

    function hideHint() {
      if (interactedOnce) return;
      interactedOnce = true;
      if (!hint) return;
      if (window.gsap && !REDUCED) {
        gsap.to(hint, { opacity: 0, y: 6, duration: 0.6, ease: "power2.out", onComplete: function () { hint.style.visibility = "hidden"; } });
      } else {
        hint.style.opacity = 0;
        hint.style.visibility = "hidden";
      }
    }

    function extinguish(candle) {
      if (!candle.userData.alive) return;
      candle.userData.alive = false;
      aliveCount--;
      hideHint();

      var parts = candle.userData.flameParts;
      var cLight = candle.userData.light;
      var tip = new THREE.Vector3();
      candle.getWorldPosition(tip);
      tip.y += 0.95;

      if (window.gsap && !REDUCED) {
        parts.forEach(function (sp, idx) {
          gsap.to(sp.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.42, ease: "power3.in", delay: idx * 0.03 });
        });
        gsap.to(cLight, { intensity: 0, duration: 0.5, ease: "power2.out" });
      } else {
        parts.forEach(function (sp) { sp.visible = false; });
        cLight.intensity = 0;
      }

      puffAt(tip.x, tip.y, tip.z, 0);
      puffAt(tip.x + M.rand(-0.1, 0.1), tip.y + 0.15, tip.z, 140);
      puffAt(tip.x + M.rand(-0.15, 0.15), tip.y + 0.3, tip.z, 280);
      sparksAt(tip.x, tip.y, tip.z, 0.7);
      blip(660);

      if (aliveCount <= 0) {
        setTimeout(finalCelebration, 520);
      }
    }

    function finalCelebration() {
      var r = 0.9 + CAKE_SCALE * 2.2;
      for (var i = 0; i < 10; i++) {
        var a = (i / 10) * Math.PI * 2;
        confettiBurst(Math.cos(a) * r, 3.4 + Math.sin(i * 3.7) * 0.8, Math.sin(a) * r);
      }
      sparksAt(0, 3.9, 0, 2.2);
      if (hint) hint.textContent = "Your wish is on its way";
      if (window.gsap && !REDUCED) {
        gsap.fromTo(cake.scale, { x: CAKE_SCALE * 0.97, y: CAKE_SCALE * 0.97, z: CAKE_SCALE * 0.97 },
          { x: CAKE_SCALE * 1.05, y: CAKE_SCALE * 1.05, z: CAKE_SCALE * 1.05, duration: 0.5, ease: "power2.out", yoyo: true, repeat: 1 });
      }
      M.toast("A wish has been made");
    }

    /* gesture state */
    var pointerActive = false;
    var startX = 0, startY = 0, lastX = 0;
    var dragging = false;
    var rotVel = 0;
    var CAM_DRIFT = 0.32;

    function raycastAt(clientX, clientY) {
      var rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);
      var meshes = [];
      candles.forEach(function (cg) {
        cg.traverse(function (o) { if (o.isMesh && o.userData.pickable) meshes.push(o); });
      });
      var hits = raycaster.intersectObjects(meshes, false);
      if (!hits.length) return;
      var node = hits[0].object;
      while (node && !("alive" in node.userData)) node = node.parent;
      if (node && node.userData.alive) extinguish(node);
    }

    function isSceneTouch(e) {
      var n = e.target;
      while (n && n !== document) {
        if (n.id === "scene") return true;
        if (n.id === "hud" || n.classList && n.classList.contains("chrome")) return false;
        n = n.parentNode;
      }
      return false;
    }

    document.addEventListener("pointerdown", function (e) {
      if (!isSceneTouch(e)) return;
      pointerActive = true;
      dragging = false;
      startX = lastX = e.clientX;
      startY = e.clientY;
      try { holder.setPointerCapture(e.pointerId); } catch (err) {}
    }, true);

    document.addEventListener("pointermove", function (e) {
      if (!pointerActive) return;
      var dx = e.clientX - lastX;
      lastX = e.clientX;
      if (!dragging && Math.abs(e.clientX - startX) + Math.abs(e.clientY - startY) > 10) {
        dragging = true;
        hideHint();
      }
      if (dragging) {
        if (e.cancelable) e.preventDefault();
        var k = 0.0042;
        cake.rotation.y += dx * k;
        rotVel = dx * 0.002;
        /* subtle camera parallax */
        var targetCamX = Math.max(-CAM_DRIFT, Math.min(CAM_DRIFT, camera.position.x + dx * 0.0006));
        camera.position.x = targetCamX;
      }
    }, { capture: true, passive: false });

    function pointerEnd(e) {
      if (!pointerActive) return;
      pointerActive = false;
      if (!dragging) {
        raycastAt(e.clientX, e.clientY);
        hideHint();
      }
      dragging = false;
    }
    document.addEventListener("pointerup", pointerEnd, true);
    document.addEventListener("pointercancel", function () {
      pointerActive = false;
      dragging = false;
    }, true);

    document.getElementById("confettiBtn").addEventListener("click", function () {
      if (REDUCED) { confettiBurst(0, 4.6, 0); return; }
      for (var i = 0; i < 6; i++) {
        setTimeout(function () { confettiBurst(0, M.rand(3.4, 5.2), M.rand(-1.2, 1.2)); }, i * 130);
      }
      M.toast("Celebration!");
      hideHint();
    });

    /* tiny synth blip */
    function blip(freq) {
      try {
        var stored = localStorage.getItem("mausa-sound");
        if (stored !== "on") return;
        var ctx = blip._ctx || (blip._ctx = new (window.AudioContext || window.webkitAudioContext)());
        var o = ctx.createOscillator();
        var g = ctx.createGain();
        o.type = "sine";
        o.frequency.value = freq;
        g.gain.setValueAtTime(0.0001, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.4);
        o.connect(g).connect(ctx.destination);
        o.start();
        o.stop(ctx.currentTime + 0.45);
      } catch (e) {}
    }

    /* ---------- render loop ---------- */
    var clock = new THREE.Clock();
    var running = true;
    document.addEventListener("visibilitychange", function () {
      running = !document.hidden;
      if (running) clock.getDelta();
    });

    var rainTimer = 0;
    var autoSparkle = 0;
    var camBase = 0;

    function tick() {
      if (!running) return;
      requestAnimationFrame(tick);
      var dt = Math.min(clock.getDelta(), 0.05);
      var t = clock.getElapsedTime();

      /* cake float + inertia rotation (time-based smooth decay) */
      cake.position.y = Math.sin(t * 0.35) * 0.025;
      cake.rotation.y += rotVel * dt;
      rotVel *= Math.exp(-2.4 * dt);

      /* flames */
      candles.forEach(function (cg) {
        var u = cg.userData;
        if (!u.alive) return;
        var flick = Math.sin(t * 13 + u.phase) + Math.sin(t * 7.3 + u.phase * 1.7) + Math.sin(t * 3.1 + u.seed);
        flick = flick / 3;
        var sY = 1 + flick * 0.2;
        var sX = 1 - flick * 0.1;
        u.flameParts[0].scale.set(0.36 * sX, 0.52 * sY, 1);
        u.flameParts[1].scale.set(0.22 * sX, 0.32 * sY, 1);
        u.flameParts[2].scale.set(0.11 * (1 + flick * 0.15), 0.14 * (1 + flick * 0.15), 1);
        u.flameParts[3].scale.setScalar(0.8 * (1 + flick * 0.08));
        u.flameParts[3].material.opacity = 0.3 + flick * 0.08;
        u.flameGroup.rotation.z = flick * 0.08;
        u.light.intensity = 0.55 + flick * 0.15;
      });

      /* balloons */
      balloons.forEach(function (bg) {
        var d = bg.userData;
        bg.position.y = d.baseY + Math.sin(t * d.sp + d.ph) * d.amp;
        bg.position.x += Math.sin(t * d.wx + d.ph) * 0.0012;
        bg.position.z += Math.cos(t * d.wx * 0.8 + d.ph) * 0.0007;
        bg.rotation.z = Math.sin(t * d.sp + d.ph) * 0.12;
        bg.rotation.x = Math.sin(t * d.sp * 0.6 + d.ph) * 0.04;
        var breath = 1 + Math.sin(t * d.sp * 0.9 + d.ph) * 0.04;
        bg.scale.set(breath, breath * 1.22, breath);
        bg.position.y += d.spd * dt;
        if (bg.position.y > 9.4) { bg.position.y = -1.6; d.baseY = -1.6; }
        bg.children[0].material.opacity = 0.9;
      });

      /* motes */
      var arr = mGeo.attributes.position.array;
      for (var i = 0; i < MOTES; i++) {
        var sd = mSeed[i];
        arr[i * 3] = sd.x + Math.sin(t * sd.sp + sd.ph) * 0.6;
        arr[i * 3 + 1] += 0.0008;
        if (arr[i * 3 + 1] > 5.6) arr[i * 3 + 1] = -1;
      }
      mGeo.attributes.position.needsUpdate = true;
      motes.material.opacity = 0.62 + Math.sin(t * 0.5) * 0.12;

      /* confetti */
      var anyCf = false;
      var wind = Math.sin(t * 0.7) * 0.12;
      for (var c = 0; c < CF_COUNT; c++) {
        var p = cf[c];
        if (!p.active) { dummy.position.set(0, -20, 0); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(0.01); confetti.setMatrixAt(c, dummy.matrix); continue; }
        p.life += dt;
        if (p.life > p.max) { p.active = false; continue; }
        p.vy -= 3.1 * dt;
        p.vx *= 1 - 1.6 * dt;
        p.vz *= 1 - 1.6 * dt;
        p.x += (p.vx + wind) * dt;
        p.y += p.vy * dt;
        p.z += p.vz * dt;
        p.rx += p.vrx * dt;
        p.ry += p.vry * dt;
        p.rz += p.vrz * dt;
        var fade = p.life > p.max * 0.7 ? 1 - (p.life - p.max * 0.7) / (p.max * 0.3) : 1;
        dummy.position.set(p.x, p.y, p.z);
        dummy.rotation.set(p.rx, p.ry, p.rz);
        dummy.scale.set(p.s * fade, p.s * fade, 1);
        confetti.setMatrixAt(c, dummy.matrix);
        anyCf = true;
      }
      if (anyCf) confetti.instanceMatrix.needsUpdate = true;

      if (!REDUCED) {
        rainTimer += dt;
        if (rainTimer > 0.24) { rainTimer = 0; confettiRain(); }
      } else if (t < 1) {
        confettiBurst(0, 5, 0);
      }

      /* sparks */
      var anySp = false;
      var spArr = sGeo.attributes.position.array;
      for (var s2 = 0; s2 < SPARKS; s2++) {
        var spd = sparkData[s2];
        if (!spd.active) continue;
        spd.life += dt;
        if (spd.life > spd.max) { spd.active = false; continue; }
        spd.vy -= 3.4 * dt;
        spd.x += spd.vx * dt;
        spd.y += spd.vy * dt;
        spd.z += spd.vz * dt;
        spArr[s2 * 3] = spd.x;
        spArr[s2 * 3 + 1] = spd.y;
        spArr[s2 * 3 + 2] = spd.z;
        anySp = true;
      }
      sparks.visible = anySp;
      if (anySp) {
        sGeo.attributes.position.needsUpdate = true;
        sMat.opacity = 0.85;
      }

      /* puffs */
      for (var pi = puffs.length - 1; pi >= 0; pi--) {
        var pf = puffs[pi];
        pf.life += dt;
        pf.s.position.y += dt * pf.vy;
        pf.s.position.x += Math.sin(t * 2 + pi) * 0.002;
        var sc = 0.25 + pf.life * 1.1;
        pf.s.scale.setScalar(sc);
        pf.s.material.opacity = Math.max(0, 0.5 * (1 - pf.life / pf.max));
        if (pf.life >= pf.max) {
          scene.remove(pf.s);
          pf.s.material.dispose();
          puffs.splice(pi, 1);
        }
      }

      /* gentle auto sparkle on a random live candle */
      if (!REDUCED) {
        autoSparkle += dt;
        if (autoSparkle > 4.8) {
          autoSparkle = 0;
          var live = candles.filter(function (cg) { return cg.userData.alive; });
          if (live.length) {
            var chosen = live[(Math.random() * live.length) | 0];
            var tip = new THREE.Vector3();
            chosen.getWorldPosition(tip);
            sparksAt(tip.x, tip.y + 1, tip.z, 0.5);
          }
        }
      }

      /* camera sway (subtle) */
      camBase += dt * 0.08;
      camera.position.y = 1.15 + Math.sin(camBase * 0.7) * 0.1;
      camera.lookAt(0, 1.7, 0);

      renderer.render(scene, camera);
    }
    tick();

    window.addEventListener("resize", function () {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });

    /* ---------- entrance animation ---------- */
    if (window.gsap && !REDUCED) {
      var tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from(cake.position, { y: -0.55, duration: 1.6 }, 0.1)
        .from(cake.scale, { x: CAKE_SCALE * 0.9, y: CAKE_SCALE * 0.9, z: CAKE_SCALE * 0.9, duration: 1.6 }, 0.1)
        .from(candles.map(function (cg) { return cg.scale; }),
          { x: 0.01, y: 0.01, z: 0.01, duration: 0.7, stagger: 0.08, ease: "back.out(1.8)" }, 0.8)
        .from(balloons.map(function (bg) { return bg.position; }),
          { y: "-=0.9", opacity: 0, duration: 1.4, stagger: 0.06 }, 0.5);
    } else {
      candles.forEach(function (cg) { cg.scale.set(1, 1, 1); });
    }
  }

  function intro() {
    if (!window.gsap) return;
    var t = gsap.timeline({ defaults: { ease: "power4.out" } });
    t.from("#hud", { opacity: 0, y: 30, duration: 1 }, 0.4)
      .from(".celebrate-actions .btn", { opacity: 0, y: 18, duration: 0.9 }, 0.9)
      .from("#hint", { opacity: 0, y: 12, duration: 0.8 }, 1.1);
  }

  M.ensure3D().then(init).catch(function (e) { console.warn("[celebration] 3D unavailable:", e); });
  M.boot(intro);
})();
