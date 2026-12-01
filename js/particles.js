/**
 * Lightweight particle network (WebRTC-mesh vibe).
 * Lazy-friendly: only runs when motion is allowed and canvas is present.
 */
(function () {
  const canvas = document.getElementById("hero-canvas");
  if (!canvas) return;

  const reduce =
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    window.matchMedia("(pointer: coarse)").matches;

  if (reduce) {
    canvas.style.display = "none";
    return;
  }

  const ctx = canvas.getContext("2d", { alpha: true });
  let nodes = [];
  let raf = 0;
  let w = 0;
  let h = 0;
  let mouse = { x: null, y: null };
  const MAX = 55;

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    w = canvas.width = Math.floor(rect.width * devicePixelRatio);
    h = canvas.height = Math.floor(rect.height * devicePixelRatio);
    canvas.style.width = rect.width + "px";
    canvas.style.height = rect.height + "px";
    ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
    if (!nodes.length) seed();
  }

  function seed() {
    const count = Math.min(MAX, Math.floor((w * h) / (14000 * devicePixelRatio * devicePixelRatio)));
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * (w / devicePixelRatio),
      y: Math.random() * (h / devicePixelRatio),
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r: Math.random() * 1.6 + 0.6,
    }));
  }

  function step() {
    const width = w / devicePixelRatio;
    const height = h / devicePixelRatio;
    ctx.clearRect(0, 0, width, height);

    for (const n of nodes) {
      n.x += n.vx;
      n.y += n.vy;
      if (n.x < 0 || n.x > width) n.vx *= -1;
      if (n.y < 0 || n.y > height) n.vy *= -1;

      if (mouse.x != null) {
        const dx = n.x - mouse.x;
        const dy = n.y - mouse.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < 16000) {
          n.vx += dx * 0.00002;
          n.vy += dy * 0.00002;
        }
      }
    }

    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i];
        const b = nodes[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 130) {
          const alpha = (1 - dist / 130) * 0.35;
          ctx.strokeStyle = `rgba(34, 211, 238, ${alpha})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
      if (mouse.x != null) {
        const dist = Math.hypot(nodes[i].x - mouse.x, nodes[i].y - mouse.y);
        if (dist < 180) {
          ctx.strokeStyle = `rgba(74, 222, 128, ${(1 - dist / 180) * 0.45})`;
          ctx.beginPath();
          ctx.moveTo(nodes[i].x, nodes[i].y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }
      }
    }

    for (const n of nodes) {
      ctx.fillStyle = "rgba(34, 211, 238, 0.85)";
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
      ctx.fill();
    }

    raf = requestAnimationFrame(step);
  }

  const hero = canvas.parentElement;
  hero.addEventListener(
    "pointermove",
    (e) => {
      const rect = hero.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    },
    { passive: true }
  );
  hero.addEventListener("pointerleave", () => {
    mouse.x = mouse.y = null;
  });

  window.addEventListener("resize", () => {
    cancelAnimationFrame(raf);
    resize();
    raf = requestAnimationFrame(step);
  });

  if ("requestIdleCallback" in window) {
    requestIdleCallback(() => {
      resize();
      raf = requestAnimationFrame(step);
    });
  } else {
    setTimeout(() => {
      resize();
      raf = requestAnimationFrame(step);
    }, 50);
  }
})();
