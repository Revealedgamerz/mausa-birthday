/* Blessings page: quiet dust, reveal stagger, card tilt */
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
    gr.addColorStop(0.4, "rgba(255,232,184,0.4)");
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

    var COUNT = 150;
    var pos = new Float32Array(COUNT * 3);
    var seed = [];
    for (var i = 0; i < COUNT; i++) {
      pos[i * 3] = M.rand(-8, 8);
      pos[i * 3 + 1] = M.rand(-5, 5);
      pos[i * 3 + 2] = M.rand(-5, 1);
      seed.push({ sp: M.rand(0.1, 0.35), ph: M.rand(0, Math.PI * 2), x: pos[i * 3] });
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    var mat = new THREE.PointsMaterial({
      size: 0.045,
      map: makeGlowTexture(),
      color: 0xd9b46a,
      transparent: true,
      opacity: 0.55,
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
        arr[i * 3] = s.x + Math.sin(t * s.sp + s.ph) * 0.4;
        arr[i * 3 + 1] += 0.0012;
        if (arr[i * 3 + 1] > 5.5) arr[i * 3 + 1] = -5.5;
      }
      geo.attributes.position.needsUpdate = true;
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
    window.gsap.registerPlugin(ScrollTrigger);

    var t = gsap.timeline({ defaults: { ease: "power4.out" } });
    t.from(".bless-head .kicker", { opacity: 0, y: 16, duration: 0.8 }, 0.1)
      .from(".bless-title", { opacity: 0, y: 30, duration: 1 }, 0.25)
      .from(".bless-sub", { opacity: 0, y: 20, duration: 1 }, 0.55);

    gsap.from("#grid .bless-card", {
      opacity: 0,
      y: 44,
      scale: 0.97,
      duration: 1,
      stagger: 0.12,
      ease: "power3.out",
      scrollTrigger: { trigger: "#grid", start: "top 84%" }
    });
  }

  function tiltCards() {
    if (!window.gsap || REDUCED) return;
    var cards = document.querySelectorAll(".bless-card");
    Array.prototype.forEach.call(cards, function (card) {
      var rx = gsap.quickTo(card, "rotationX", { duration: 0.5, ease: "power3.out" });
      var ry = gsap.quickTo(card, "rotationY", { duration: 0.5, ease: "power3.out" });
      card.addEventListener("pointermove", function (e) {
        var r = card.getBoundingClientRect();
        var nx = (e.clientX - r.left) / r.width - 0.5;
        var ny = (e.clientY - r.top) / r.height - 0.5;
        ry(nx * 8);
        rx(-ny * 8);
        card.style.transform = "perspective(900px) rotateX(" + (-ny * 8) + "deg) rotateY(" + (nx * 8) + "deg)";
      });
      card.addEventListener("pointerleave", function () {
        card.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg)";
      });
      card.addEventListener("pointerdown", function () {
        gsap.to(card, { scale: 0.985, duration: 0.15, yoyo: true, repeat: 1 });
      });
    });
  }

  M.ensure3D().then(initScene).catch(function (e) { console.warn("[blessings] 3D unavailable:", e); });
  M.boot(intro);
  tiltCards();
})();
