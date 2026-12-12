/* Finale page: starfield, fireworks, golden mist, cinematic reveal */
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

  function init() {
    var holder = document.getElementById("scene");
    if (!holder || !window.THREE) return;

    var renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
    renderer.setSize(window.innerWidth, window.innerHeight);
    holder.appendChild(renderer.domElement);

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 60);
    camera.position.set(0, 0, 10);

    var glow = makeGlowTexture();

    /* starfield */
    var STARS = 500;
    var sPos = new Float32Array(STARS * 3);
    for (var i = 0; i < STARS; i++) {
      sPos[i * 3] = M.rand(-18, 18);
      sPos[i * 3 + 1] = M.rand(-10, 10);
      sPos[i * 3 + 2] = M.rand(-14, -2);
    }
    var sGeo = new THREE.BufferGeometry();
    sGeo.setAttribute("position", new THREE.BufferAttribute(sPos, 3));
    var starMat = new THREE.PointsMaterial({
      size: 0.035,
      map: glow,
      color: 0xecd9a8,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    var stars = new THREE.Points(sGeo, starMat);
    scene.add(stars);

    /* fireworks pool */
    var BURST_MAX = 9;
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
    var spawnTimer = REDUCED ? 9999 : 0.8;
    var launchCount = 0;

    function launchFirework() {
      if (bursts.length >= BURST_MAX / 2) return false;
      if (launchCount >= 12 && REDUCED) return false;
      var start = bursts.length * PER_BURST;
      var x = M.rand(-5, 5);
      var y = M.rand(1.5, 4.6);
      var z = M.rand(-2, 1);
      var palette = [0xffe3ae, 0xecd9a8, 0xf7f0df, 0xd9b46a, 0xc98d84];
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
      return true;
    }

    /* golden mist sprites near bottom */
    var mist = [];
    for (var mi = 0; mi < 6; mi++) {
      var mMat = new THREE.SpriteMaterial({ map: glow, color: 0xd9b46a, transparent: true, opacity: M.rand(0.05, 0.1), depthWrite: false, blending: THREE.AdditiveBlending });
      var sp = new THREE.Sprite(mMat);
      sp.position.set(M.rand(-9, 9), M.rand(-6, -2.5), M.rand(-4, 0));
      sp.scale.setScalar(M.rand(6, 11));
      scene.add(sp);
      mist.push({ s: sp, p: M.rand(0, Math.PI * 2) });
    }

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

      mist.forEach(function (o) {
        o.s.position.x += Math.sin(t * 0.2 + o.p) * 0.0015;
        o.s.position.y += Math.sin(t * 0.14 + o.p) * 0.001;
      });

      if (!REDUCED) {
        spawnTimer -= dt;
        if (spawnTimer <= 0) {
          var launched = launchFirework();
          spawnTimer = launched ? M.rand(1.1, 2.0) : 0.6;
        }
      }

      var any = false;
      for (var b = bursts.length - 1; b >= 0; b--) {
        var bu = bursts[b];
        bu.life += dt;
        if (bu.life > bu.max) {
          bursts.splice(b, 1);
          /* release slots */
          continue;
        }
        var fade = bu.life > bu.max * 0.65 ? 1 - (bu.life - bu.max * 0.65) / (bu.max * 0.35) : 1;
        for (var i = 0; i < PER_BURST; i++) {
          var fr = bu.frames[i];
          var idx = bu.start + i;
          var gx = fr.ox + fr.vx * bu.life;
          var gy = fr.oy + fr.vy * bu.life - 1.4 * bu.life * bu.life;
          var gz = fr.oz + fr.vz * bu.life;
          fPos[idx * 3] = gx;
          fPos[idx * 3 + 1] = gy;
          fPos[idx * 3 + 2] = gz;
          fCol[idx * 3] *= 1;
        }
        fMat.opacity = 0.95 * fade;
        any = true;
      }
      fw.visible = bursts.length > 0;
      if (any) {
        fGeo.attributes.position.needsUpdate = true;
      }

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
    t.from("#finaleTitle", { opacity: 0, y: 40, scale: 0.98, duration: 1.4 }, 0.3)
      .from("#finaleLine", { opacity: 0, y: 24, duration: 1.1 }, 0.9)
      .from("#medallion", { opacity: 0, scale: 0.6, rotation: -40, duration: 1.2, ease: "back.out(1.6)" }, 1.3)
      .from("#finaleActions .btn", { opacity: 0, y: 20, duration: 0.9 }, 1.8)
      .from(".site-foot", { opacity: 0, duration: 0.8 }, 2.1);
  }

  M.ensure3D().then(init).catch(function (e) { console.warn("[finale] 3D unavailable:", e); });
  M.boot(intro);
})();
