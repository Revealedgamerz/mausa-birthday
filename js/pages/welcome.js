/* Welcome page: golden dust, bokeh, slow ring, cinematic title reveal */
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

  function initScene() {
    var holder = document.getElementById("scene");
    if (!holder || !window.THREE) return;

    var renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
    renderer.setSize(window.innerWidth, window.innerHeight);
    holder.appendChild(renderer.domElement);

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 40);
    camera.position.set(0, 0, 7.2);

    var glow = makeGlowTexture();

    /* golden dust */
    var COUNT = 380;
    var pos = new Float32Array(COUNT * 3);
    for (var i = 0; i < COUNT; i++) {
      pos[i * 3] = M.rand(-7, 7);
      pos[i * 3 + 1] = M.rand(-4.5, 4.5);
      pos[i * 3 + 2] = M.rand(-4, 2);
    }
    var dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    var dustMat = new THREE.PointsMaterial({
      size: 0.055,
      map: glow,
      color: 0xd9b46a,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    var dust = new THREE.Points(dustGeo, dustMat);
    scene.add(dust);

    /* bokeh sprites */
    var bokeh = [];
    for (var b = 0; b < 9; b++) {
      var mat = new THREE.SpriteMaterial({
        map: glow,
        color: b % 3 === 0 ? 0xecd9a8 : 0xd9b46a,
        transparent: true,
        opacity: M.rand(0.04, 0.1),
        depthWrite: false,
        blending: THREE.AdditiveBlending
      });
      var sp = new THREE.Sprite(mat);
      sp.position.set(M.rand(-8, 8), M.rand(-5, 5), M.rand(-5, -1));
      sp.scale.setScalar(M.rand(2.2, 6.5));
      scene.add(sp);
      bokeh.push({ s: sp, p: M.rand(0, Math.PI * 2), ry: M.rand(0.1, 0.3), rx: M.rand(0.05, 0.18) });
    }

    /* slow gold ring */
    var ring = new THREE.Mesh(
      new THREE.TorusGeometry(2.75, 0.012, 8, 180),
      new THREE.MeshBasicMaterial({ color: 0xd9b46a, transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    ring.rotation.x = 1.25;
    ring.position.z = -1.2;
    scene.add(ring);

    var ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(3.4, 0.008, 8, 180),
      new THREE.MeshBasicMaterial({ color: 0xecd9a8, transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    ring2.rotation.x = 1.32;
    ring2.rotation.y = 0.6;
    ring2.position.z = -2;
    scene.add(ring2);

    /* pointer parallax */
    var px = 0, py = 0, tx = 0, ty = 0;
    window.addEventListener("pointermove", function (e) {
      tx = (e.clientX / window.innerWidth - 0.5) * 2;
      ty = (e.clientY / window.innerHeight - 0.5) * 2;
    });

    var clock = new THREE.Clock();
    var running = true;
    document.addEventListener("visibilitychange", function () {
      running = !document.hidden;
      if (running) clock.getDelta();
    });

    function tick() {
      if (!running) return;
      requestAnimationFrame(tick);
      var t = clock.getElapsedTime();

      px += (tx - px) * 0.04;
      py += (ty - py) * 0.04;

      camera.position.x = px * 0.45;
      camera.position.y = py * 0.3;
      camera.lookAt(0, 0, 0);

      dust.rotation.y = t * 0.02;
      dust.rotation.z = Math.sin(t * 0.08) * 0.02;

      for (var i = 0; i < bokeh.length; i++) {
        var o = bokeh[i];
        o.s.position.y += Math.sin(t * o.ry + o.p) * 0.0012;
        o.s.position.x += Math.cos(t * o.rx + o.p) * 0.0008;
      }

      ring.rotation.z = t * 0.05;
      ring2.rotation.z = -t * 0.035;

      if (!REDUCED) {
        dustMat.opacity = 0.7 + Math.sin(t * 0.6) * 0.15;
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
    t.from("#kicker", { opacity: 0, y: 18, duration: 0.9 }, 0.15)
      .from("#heroTitle .line > span", { yPercent: 115, duration: 1.25, stagger: 0.14 }, 0.3)
      .from("#heroSub", { opacity: 0, y: 22, duration: 1 }, 1.0)
      .from("#heroEnter .btn", { opacity: 0, y: 26, scale: 0.96, duration: 0.9, ease: "power3.out" }, 1.3)
      .from(".site-foot", { opacity: 0, duration: 0.8 }, 1.7);
  }

  M.ensure3D().then(initScene).catch(function (e) { console.warn("[welcome] 3D unavailable:", e); });
  M.boot(intro);
})();
