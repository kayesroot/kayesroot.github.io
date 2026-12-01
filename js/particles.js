/**
 * Hero WebRTC-style mesh — rAF, pause offscreen, DPR-aware, mouse packets.
 */
(function () {
  const canvas = document.getElementById("hero-canvas");
  if (!canvas) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const coarse = matchMedia("(pointer: coarse)").matches;
  const saveData = navigator.connection && navigator.connection.saveData;
  if (reduce || coarse || saveData) {
    canvas.style.display = "none";
    window.heroMesh = { burst() {}, start() {}, stop() {} };
    return;
  }

  const ctx = canvas.getContext("2d", { alpha: true });
  let nodes = [], raf = 0, w = 0, h = 0, running = false;
  const mouse = { x: null, y: null };
  const packets = [];

  function countFor(area) {
    return Math.max(18, Math.min(70, Math.floor(area / 14000)));
  }

  function resize() {
    const parent = canvas.parentElement;
    const rect = parent.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = rect.width; h = rect.height;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seed();
  }

  function seed() {
    const n = countFor(w * h);
    nodes = Array.from({ length: n }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.32,
      vy: (Math.random() - 0.5) * 0.32,
      r: Math.random() * 1.5 + 0.6,
    }));
    packets.length = 0;
    for (let i = 0; i < Math.min(10, Math.floor(n / 5)); i++) {
      packets.push({ a: (Math.random() * n) | 0, b: (Math.random() * n) | 0, t: Math.random(), fast: false });
    }
  }

  function burst(count = 18) {
    if (!nodes.length) return;
    for (let i = 0; i < count; i++) {
      packets.push({
        a: (Math.random() * nodes.length) | 0,
        b: (Math.random() * nodes.length) | 0,
        t: Math.random() * 0.15,
        fast: true,
      });
    }
    start();
  }

  function step() {
    if (!running) return;
    ctx.clearRect(0, 0, w, h);
    for (const n of nodes) {
      n.x += n.vx; n.y += n.vy;
      if (n.x < 0 || n.x > w) n.vx *= -1;
      if (n.y < 0 || n.y > h) n.vy *= -1;
      if (mouse.x != null) {
        const dx = n.x - mouse.x, dy = n.y - mouse.y, d2 = dx * dx + dy * dy;
        if (d2 < 16000) { n.vx += dx * 0.000015; n.vy += dy * 0.000015; }
      }
    }
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j];
        const dx = a.x - b.x, dy = a.y - b.y, dist = Math.hypot(dx, dy);
        if (dist < 120) {
          ctx.strokeStyle = `rgba(34,211,238,${(1 - dist / 120) * 0.32})`;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
      if (mouse.x != null) {
        const dist = Math.hypot(nodes[i].x - mouse.x, nodes[i].y - mouse.y);
        if (dist < 160) {
          ctx.strokeStyle = `rgba(74,222,128,${(1 - dist / 160) * 0.4})`;
          ctx.beginPath(); ctx.moveTo(nodes[i].x, nodes[i].y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
        }
      }
    }
    for (let i = packets.length - 1; i >= 0; i--) {
      const p = packets[i];
      const a = nodes[p.a % nodes.length], b = nodes[p.b % nodes.length];
      if (!a || !b) { packets.splice(i, 1); continue; }
      p.t += p.fast ? 0.03 : 0.008;
      if (p.t > 1) {
        if (p.fast) { packets.splice(i, 1); continue; }
        p.t = 0;
        p.a = (Math.random() * nodes.length) | 0;
        p.b = (Math.random() * nodes.length) | 0;
      }
      const x = a.x + (b.x - a.x) * p.t;
      const y = a.y + (b.y - a.y) * p.t;
      ctx.fillStyle = p.fast ? "rgba(74,222,128,0.95)" : "rgba(139,92,246,0.9)";
      ctx.beginPath(); ctx.arc(x, y, p.fast ? 3.2 : 2, 0, Math.PI * 2); ctx.fill();
    }
    for (const n of nodes) {
      ctx.fillStyle = "rgba(34,211,238,0.85)";
      ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2); ctx.fill();
    }
    raf = requestAnimationFrame(step);
  }

  function start() { if (running) return; running = true; cancelAnimationFrame(raf); raf = requestAnimationFrame(step); }
  function stop() { running = false; cancelAnimationFrame(raf); }

  const hero = canvas.parentElement;
  hero.addEventListener("pointermove", (e) => {
    const r = hero.getBoundingClientRect();
    mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
  }, { passive: true });
  hero.addEventListener("pointerleave", () => { mouse.x = mouse.y = null; });
  window.addEventListener("resize", () => { resize(); });

  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) start(); else stop(); });
  }, { threshold: 0.05 });
  io.observe(hero);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop(); else if (hero.getBoundingClientRect().bottom > 0) start();
  });

  window.heroMesh = { burst, start, stop };

  resize();
  start();
})();
