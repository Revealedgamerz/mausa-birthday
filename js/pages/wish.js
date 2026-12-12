/* Wish page: gentle drifting embers + scroll-triggered verse reveals */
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
    gr.addColorStop(0.35, "rgba(255,232,184,0.45)");
    gr.addColorStop(1, "rgba(255,232,184,0)");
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
    camera.position.set(0, 0, 8);

    var COUNT = 130;
    var pos = new Float32Array(COUNT * 3);
    var seed = [];
    for (var i = 0; i < COUNT; i++) {
      pos[i * 3] = M.rand(-8, 8);
      pos[i * 3 + 1] = M.rand(-5, 5);
      pos[i * 3 + 2] = M.rand(-5, 1);
      seed.push({ sp: M.rand(0.12, 0.4), ph: M.rand(0, Math.PI * 2), x: pos[i * 3] });
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    var mat = new THREE.PointsMaterial({
      size: 0.05,
      map: makeGlowTexture(),
      color: 0xecd9a8,
      transparent: true,
      opacity: 0.6,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    var pts = new THREE.Points(geo, mat);
    scene.add(pts);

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
      var arr = geo.attributes.position.array;
      for (var i = 0; i < COUNT; i++) {
        var s = seed[i];
        arr[i * 3] = s.x + Math.sin(t * s.sp + s.ph) * 0.5;
        arr[i * 3 + 1] += 0.0016;
        if (arr[i * 3 + 1] > 5.5) { arr[i * 3 + 1] = -5.5; }
      }
      geo.attributes.position.needsUpdate = true;
      pts.rotation.z = Math.sin(t * 0.06) * 0.02;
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
    t.from(".wish-heading", { opacity: 0, y: 30, duration: 1 }, 0.2)
      .from(".kicker", { opacity: 0, y: 16, duration: 0.8 }, 0.1)
      .from(".ornament", { opacity: 0, duration: 0.9 }, 0.6);

    window.gsap.registerPlugin(ScrollTrigger);

    var verse = document.querySelectorAll("#verse p");
    window.gsap.from(verse, {
      opacity: 0,
      y: 30,
      duration: 1,
      stagger: 0.16,
      ease: "power3.out",
      scrollTrigger: { trigger: "#verse", start: "top 80%" }
    });
    window.gsap.from(".wish-sign", {
      opacity: 0,
      y: 24,
      duration: 1,
      ease: "power3.out",
      scrollTrigger: { trigger: ".wish-sign", start: "top 90%" }
    });
  }

  M.ensure3D().then(initScene).catch(function (e) { console.warn("[wish] 3D unavailable:", e); });
  M.boot(intro);
})();
