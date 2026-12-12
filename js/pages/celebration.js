/* Celebration page: 3D cake, candles, balloons, confetti, sparks */
(function () {
  "use strict";

  var M = window.MAUSA;
  var REDUCED = M.REDUCED;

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

  function makeSmokeTexture() {
    var c = document.createElement("canvas");
    c.width = c.height = 64;
    var g = c.getContext("2d");
    var gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, "rgba(120,125,150,0.5)");
    gr.addColorStop(1, "rgba(120,125,150,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  }

  function init() {
    var holder = document.getElementById("scene");
    var hint = document.getElementById("hint");
    if (!holder || !window.THREE) return;

    var renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
    renderer.setSize(window.innerWidth, window.innerHeight);
    holder.appendChild(renderer.domElement);

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 60);
    camera.position.set(0, 1.1, 9.2);

    scene.add(new THREE.AmbientLight(0x2a3358, 1.1));
    var warm = new THREE.PointLight(0xffd9a3, 2.2, 20);
    warm.position.set(0, 3.4, 3.6);
    scene.add(warm);
    var cool = new THREE.DirectionalLight(0x8f9bff, 0.5);
    cool.position.set(-5, 4, 5);
    scene.add(cool);

    var glow = makeGlowTexture();

    /* ---------- cake ---------- */
    var cake = new THREE.Group();
    scene.add(cake);

    var creamMat = new THREE.MeshStandardMaterial({ color: 0xf1e7d0, roughness: 0.8, metalness: 0.05 });
    var goldMat = new THREE.MeshStandardMaterial({ color: 0xd9b46a, roughness: 0.35, metalness: 0.55 });

    function cylinder(r, h, y, mat, seg) {
      var m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg || 48), mat);
      m.position.y = y;
      cake.add(m);
      return m;
    }

    cylinder(2.55, 0.14, 0.07, new THREE.MeshStandardMaterial({ color: 0xcdb98f, roughness: 0.4, metalness: 0.4 }));
    cylinder(2.05, 1.18, 0.66, creamMat);
    cylinder(1.55, 1.0, 1.75, creamMat);
    cylinder(1.05, 0.84, 2.67, creamMat);

    /* gold bands between tiers */
    function band(r, y) {
      var b = new THREE.Mesh(new THREE.TorusGeometry(r, 0.035, 12, 64), goldMat);
      b.rotation.x = Math.PI / 2;
      b.position.y = y;
      cake.add(b);
    }
    band(2.05, 1.26);
    band(1.55, 2.26);
    band(1.05, 3.1);

    /* dome top */
    var dome = new THREE.Mesh(new THREE.SphereGeometry(1.05, 40, 24, 0, Math.PI * 2, 0, Math.PI / 2), creamMat);
    dome.scale.set(1, 0.42, 1);
    dome.position.y = 3.1;
    cake.add(dome);

    var CANDLE_BASE = 3.5;
    var candles = [];
    var flameSprites = [];

    function makeCandle(i) {
      var g = new THREE.Group();
      var stick = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.06, 0.48, 12),
        new THREE.MeshStandardMaterial({ color: 0xf6ecd8, roughness: 0.7 })
      );
      stick.position.y = CANDLE_BASE + 0.24;
      stick.userData.pickable = true;
      g.add(stick);

      /* invisible generous hit zone so taps are forgiving */
      var hit = new THREE.Mesh(
        new THREE.CylinderGeometry(0.26, 0.26, 1.05, 10),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hit.position.y = CANDLE_BASE + 0.55;
      hit.userData.pickable = true;
      g.add(hit);

      var wick = new THREE.Mesh(
        new THREE.CylinderGeometry(0.012, 0.012, 0.1, 6),
        new THREE.MeshBasicMaterial({ color: 0x3a3a44 })
      );
      wick.position.y = CANDLE_BASE + 0.53;
      g.add(wick);

      var flame = new THREE.Mesh(
        new THREE.ConeGeometry(0.07, 0.2, 10),
        new THREE.MeshBasicMaterial({ color: 0xffe9b8, transparent: true, opacity: 0.95 })
      );
      flame.position.y = CANDLE_BASE + 0.68;
      g.add(flame);

      var spriteMat = new THREE.SpriteMaterial({
        map: glow,
        color: 0xffd9a3,
        transparent: true,
        opacity: 0.8,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
      var sprite = new THREE.Sprite(spriteMat);
      sprite.position.y = CANDLE_BASE + 0.66;
      sprite.scale.setScalar(0.62);
      g.add(sprite);
      flameSprites.push(sprite);

      var angle = (i / 5) * Math.PI * 2 - Math.PI / 2;
      g.position.set(Math.cos(angle) * 0.42, 0, Math.sin(angle) * 0.42);
      g.userData = {
        alive: true,
        flame: flame,
        sprite: sprite,
        phase: i * 1.9 + 1,
        fixedY: CANDLE_BASE + 0.68
      };
      cake.add(g);
      candles.push(g);
      return g;
    }

    for (var ci = 0; ci < 5; ci++) makeCandle(ci);

    /* ---------- balloons ---------- */
    var balloonColors = [0xd9b46a, 0xecd9a8, 0xf7f0df, 0xc98d84, 0x7b74a3];
    var balloons = [];
    for (var bi = 0; bi < 11; bi++) {
      var col = balloonColors[bi % balloonColors.length];
      var bMat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.55, metalness: 0.05, transparent: true, opacity: 0.92 });
      var body = new THREE.Mesh(new THREE.SphereGeometry(0.62, 24, 20), bMat);
      body.scale.set(1, 1.22, 1);
      var knot = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.18, 8), bMat);
      knot.position.y = -0.72;
      var bg = new THREE.Group();
      bg.add(body);
      bg.add(knot);
      bg.position.set(M.rand(-5, 5), M.rand(0.5, 4.5), M.rand(-4, 1.5));
      bg.userData = {
        baseY: bg.position.y,
        sp: M.rand(0.25, 0.5),
        ph: M.rand(0, Math.PI * 2),
        spd: M.rand(0.12, 0.3),
        amp: M.rand(0.25, 0.6)
      };
      scene.add(bg);
      balloons.push(bg);
    }

    /* ---------- ambient gold motes ---------- */
    var MOTES = 150;
    var mPos = new Float32Array(MOTES * 3);
    var mSeed = [];
    for (var mi = 0; mi < MOTES; mi++) {
      mPos[mi * 3] = M.rand(-6, 6);
      mPos[mi * 3 + 1] = M.rand(-1, 5);
      mPos[mi * 3 + 2] = M.rand(-4, 3);
      mSeed.push({ sp: M.rand(0.1, 0.35), ph: M.rand(0, Math.PI * 2), x: mPos[mi * 3] });
    }
    var mGeo = new THREE.BufferGeometry();
    mGeo.setAttribute("position", new THREE.BufferAttribute(mPos, 3));
    var motes = new THREE.Points(
      mGeo,
      new THREE.PointsMaterial({
        size: 0.04,
        map: glow,
        color: 0xecd9a8,
        transparent: true,
        opacity: 0.7,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      })
    );
    scene.add(motes);

    /* ---------- confetti system (instanced planes) ---------- */
    var CF_COUNT = 260;
    var cfGeo = new THREE.PlaneGeometry(0.16, 0.24);
    var cfMat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, transparent: true, opacity: 0.95 });
    var confetti = new THREE.InstancedMesh(cfGeo, cfMat, CF_COUNT);
    confetti.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    var dummy = new THREE.Object3D();
    var cf = [];
    for (var k = 0; k < CF_COUNT; k++) {
      cf.push({ active: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, rx: 0, ry: 0, rz: 0, vrx: 0, vry: 0, vrz: 0, life: 0, max: 1, color: new THREE.Color() });
    }
    var confettiColors = [0xd9b46a, 0xecd9a8, 0xf7f0df, 0xc98d84, 0x7b74a3];
    (function () {
      for (var i = 0; i < CF_COUNT; i++) confetti.setColorAt(i, new THREE.Color(confettiColors[i % confettiColors.length]));
      confetti.instanceColor.needsUpdate = true;
    })();
    scene.add(confetti);

    function spawnConfetti(x, y, z, spread, burst) {
      for (var i = 0; i < CF_COUNT; i++) {
        if (cf[i].active) continue;
        var p = cf[i];
        p.active = true;
        p.x = x + M.rand(-spread, spread);
        p.y = y;
        p.z = z + M.rand(-spread, spread);
        if (burst) {
          var ang = M.rand(0, Math.PI * 2);
          var sp2 = M.rand(1.5, 4.2);
          p.vx = Math.cos(ang) * sp2;
          p.vz = Math.sin(ang) * sp2;
          p.vy = M.rand(1.5, 4.5);
        } else {
          p.vx = M.rand(-1.2, 1.2);
          p.vy = M.rand(0.4, 1.4);
          p.vz = M.rand(-0.6, 0.6);
        }
        p.vrx = M.rand(-6, 6);
        p.vry = M.rand(-6, 6);
        p.vrz = M.rand(-6, 6);
        p.rx = M.rand(0, Math.PI * 2);
        p.ry = M.rand(0, Math.PI * 2);
        p.rz = M.rand(0, Math.PI * 2);
        p.life = 0;
        p.max = M.rand(2.4, 4.2);
        return true;
      }
      return false;
    }

    function confettiRain() {
      spawnConfetti(M.rand(-3, 3), 8.5, M.rand(-2.5, 1.5), 0.4, false);
    }
    function confettiBurst(x, y, z) {
      var spawned = 0;
      for (var i = 0; i < 60 && spawned < 60; i++) {
        if (spawnConfetti(x + M.rand(-0.4, 0.4), y, z + M.rand(-0.4, 0.4), 0.2, true)) spawned++;
      }
    }

    /* ---------- sparkle burst (small) ---------- */
    var SPARKS = 60;
    var sGeo = new THREE.BufferGeometry();
    var sPos = new Float32Array(SPARKS * 3);
    sGeo.setAttribute("position", new THREE.BufferAttribute(sPos, 3));
    var sMat = new THREE.PointsMaterial({
      size: 0.07,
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
    function sparksAt(x, y, z) {
      var any = false;
      for (var i = 0; i < SPARKS; i++) {
        var p = sparkData[i];
        if (p.active) continue;
        p.active = true;
        p.x = x; p.y = y; p.z = z;
        var a = M.rand(0, Math.PI * 2);
        var s = M.rand(0.6, 2.2);
        p.vx = Math.cos(a) * s;
        p.vz = Math.sin(a) * s;
        p.vy = M.rand(0.4, 2);
        p.life = 0;
        p.max = M.rand(0.5, 1.1);
        any = true;
      }
      if (any) sparks.visible = true;
    }

    /* puff smoke */
    var puffs = [];
    var smokeTex = makeSmokeTexture();
    function puffAt(x, y, z) {
      var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, transparent: true, opacity: 0.55, depthWrite: false }));
      sp.position.set(x, y, z);
      sp.scale.setScalar(0.01);
      scene.add(sp);
      puffs.push({ s: sp, life: 0, max: 1.2 });
    }

    /* ---------- interaction ---------- */
    var raycaster = new THREE.Raycaster();
    var mouse = new THREE.Vector2();
    var aliveCount = 5;

    function extinguish(candle) {
      if (!candle.userData.alive) return;
      candle.userData.alive = false;
      aliveCount--;
      var f = candle.userData.flame;
      var sp = candle.userData.sprite;
      var tip = new THREE.Vector3();
      candle.getWorldPosition(tip);
      tip.y += 0.85;

      if (window.gsap && !REDUCED) {
        gsap.to(f.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.4, ease: "power2.in" });
        gsap.to(sp.scale, { x: 0.01, y: 0.01, z: 0.01, duration: 0.35, ease: "power2.in" });
      } else {
        f.visible = false;
        sp.visible = false;
      }
      puffAt(tip.x, tip.y, tip.z);
      sparksAt(tip.x, tip.y, tip.z);
      blip(660);
      if (aliveCount <= 0) {
        setTimeout(function () {
          confettiBurst(0, 4.2, 0);
          M.toast("A wish has been made");
          if (hint) hint.textContent = "Your wish is on its way";
        }, 500);
      }
    }

    function onPointer(e) {
      var rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);
      var meshes = [];
      candles.forEach(function (cg) {
        cg.traverse(function (o) { if (o.isMesh && o.userData.pickable) meshes.push(o); });
      });
      var hits = raycaster.intersectObjects(meshes, false);
      if (hits.length) {
        var node = hits[0].object;
        while (node && !("alive" in node.userData)) node = node.parent;
        if (node) extinguish(node);
      }
    }
    holder.addEventListener("pointerdown", onPointer);

    document.getElementById("confettiBtn").addEventListener("click", function () {
      if (REDUCED) { confettiBurst(0, 4.5, 0); return; }
      for (var i = 0; i < 5; i++) {
        setTimeout(function () { confettiBurst(0, M.rand(3.5, 5.2), M.rand(-1, 1)); }, i * 140);
      }
      M.toast("Celebration!");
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

      /* cake subtle float */
      cake.position.y = Math.sin(t * 0.4) * 0.03;

      /* flames flicker */
      candles.forEach(function (cg) {
        if (!cg.userData.alive) return;
        var s = 1 + Math.sin(t * 9 + cg.userData.phase) * 0.14;
        cg.userData.flame.scale.set(s * 0.9, s, s * 0.9);
        cg.userData.sprite.material.opacity = 0.65 + Math.sin(t * 11 + cg.userData.phase) * 0.15;
      });

      /* balloons */
      balloons.forEach(function (bg) {
        var d = bg.userData;
        bg.position.y = d.baseY + Math.sin(t * d.sp + d.ph) * d.amp;
        bg.position.x += Math.sin(t * d.sp * 0.7 + d.ph) * 0.0009;
        bg.rotation.z = Math.sin(t * d.sp + d.ph) * 0.1;
        bg.position.y += d.spd * dt;
        if (bg.position.y > 9) { bg.position.y = -1.5; d.baseY = -1.5; }
      });

      /* motes */
      var arr = mGeo.attributes.position.array;
      for (var i = 0; i < MOTES; i++) {
        var sd = mSeed[i];
        arr[i * 3] = sd.x + Math.sin(t * sd.sp + sd.ph) * 0.6;
        arr[i * 3 + 1] += 0.0008;
        if (arr[i * 3 + 1] > 5.2) arr[i * 3 + 1] = -1;
      }
      mGeo.attributes.position.needsUpdate = true;

      /* confetti update */
      var anyCf = false;
      for (var c = 0; c < CF_COUNT; c++) {
        var p = cf[c];
        if (!p.active) { dummy.position.set(0, -20, 0); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(0.01); confetti.setMatrixAt(c, dummy.matrix); continue; }
        p.life += dt;
        if (p.life > p.max) { p.active = false; continue; }
        p.vy -= 2.6 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.z += p.vz * dt;
        p.rx += p.vrx * dt;
        p.ry += p.vry * dt;
        p.rz += p.vrz * dt;
        var fade = p.life > p.max * 0.7 ? 1 - (p.life - p.max * 0.7) / (p.max * 0.3) : 1;
        dummy.position.set(p.x, p.y, p.z);
        dummy.rotation.set(p.rx, p.ry, p.rz);
        dummy.scale.setScalar(fade);
        confetti.setMatrixAt(c, dummy.matrix);
        anyCf = true;
      }
      if (anyCf) confetti.instanceMatrix.needsUpdate = true;

      /* rain */
      if (!REDUCED) {
        rainTimer += dt;
        if (rainTimer > 0.22) { rainTimer = 0; confettiRain(); }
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
        spd.vy -= 3.2 * dt;
        spd.x += spd.vx * dt;
        spd.y += spd.vy * dt;
        spd.z += spd.vz * dt;
        spArr[s2 * 3] = spd.x;
        spArr[s2 * 3 + 1] = spd.y;
        spArr[s2 * 3 + 2] = spd.z;
        anySp = true;
      }
      sparks.visible = anySp;
      if (anySp) sGeo.attributes.position.needsUpdate = true;
      if (anySp) sMat.opacity = 0.85;

      /* puffs */
      for (var pi = puffs.length - 1; pi >= 0; pi--) {
        var pf = puffs[pi];
        pf.life += dt;
        pf.s.position.y += dt * 0.7;
        var sc = 0.2 + pf.life * 1.3;
        pf.s.scale.setScalar(sc);
        pf.s.material.opacity = Math.max(0, 0.55 * (1 - pf.life / pf.max));
        if (pf.life >= pf.max) {
          scene.remove(pf.s);
          pf.s.material.dispose();
          puffs.splice(pi, 1);
        }
      }

      /* gentle auto sparkle on a random live candle */
      if (!REDUCED) {
        autoSparkle += dt;
        if (autoSparkle > 4.5) {
          autoSparkle = 0;
          var live = candles.filter(function (cg) { return cg.userData.alive; });
          if (live.length) {
            var chosen = live[(Math.random() * live.length) | 0];
            var tip = new THREE.Vector3();
            chosen.getWorldPosition(tip);
            sparksAt(tip.x, tip.y + 0.8, tip.z);
          }
        }
      }

      /* camera sway */
      camBase += dt * 0.1;
      camera.position.x = Math.sin(camBase) * 0.55;
      camera.position.y = 1.1 + Math.sin(camBase * 0.7) * 0.12;
      camera.lookAt(0, 2, 0);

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
    t.from("#hud", { opacity: 0, y: 30, duration: 1 }, 0.4)
      .from(".celebrate-actions .btn", { opacity: 0, y: 18, duration: 0.9 }, 0.9);
  }

  M.ensure3D().then(init).catch(function (e) { console.warn("[celebration] 3D unavailable:", e); });
  M.boot(intro);
})();
