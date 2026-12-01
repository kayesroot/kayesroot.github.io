(function () {
  const S = window.SITE;
  if (!S) return;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTouch = window.matchMedia("(pointer: coarse)").matches;

  /* ---------- render content ---------- */
  $("#about-text").textContent = S.about;
  $("#status-avail").textContent = S.person.availability;
  $("#year").textContent = String(new Date().getFullYear());
  $("#download-cv").setAttribute("href", S.person.cvPath);

  const skillsGrid = $("#skills-grid");
  Object.entries(S.skills).forEach(([group, items], i) => {
    const card = document.createElement("article");
    card.className = "glass skill-group reveal";
    card.style.transitionDelay = `${i * 60}ms`;
    card.innerHTML = `<h3>// ${group}</h3>`;
    const wrap = document.createElement("div");
    wrap.className = "chip-wrap";
    items.forEach((skill) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "chip";
      chip.textContent = skill;
      wrap.appendChild(chip);
    });
    card.appendChild(wrap);
    skillsGrid.appendChild(card);
  });

  const expList = $("#experience-list");
  S.experience.forEach((job, i) => {
    const card = document.createElement("article");
    card.className = "glass exp-card reveal";
    card.style.transitionDelay = `${i * 80}ms`;
    card.innerHTML = `
      <h3>${escapeHtml(job.title)} — ${escapeHtml(job.company)}</h3>
      <div class="exp-meta">
        <span>${escapeHtml(job.dates)}</span>
        <span>${escapeHtml(job.location)}</span>
        <span>${escapeHtml(job.type)}</span>
      </div>
      <ul>${job.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join("")}</ul>
    `;
    expList.appendChild(card);
  });

  const projectsGrid = $("#projects-grid");
  S.projects.forEach((p, i) => {
    const card = document.createElement("article");
    card.className = "glass project-card reveal";
    card.style.transitionDelay = `${i * 70}ms`;
    const badge =
      p.status === "coming-soon"
        ? `<span class="badge soon">coming soon</span>`
        : `<span class="badge">shipped</span>`;
    const demo =
      p.links.demo
        ? `<a href="${p.links.demo}" target="_blank" rel="noopener noreferrer">Demo</a>`
        : `<span class="placeholder-note">Demo [PLACEHOLDER]</span>`;
    const repo =
      p.links.repo
        ? `<a href="${p.links.repo}" target="_blank" rel="noopener noreferrer">Repo</a>`
        : "";
    card.innerHTML = `
      <div class="project-media">
        <img src="${p.image}" alt="" loading="lazy" width="800" height="500" />
        ${badge}
      </div>
      <div class="project-body">
        <div class="sub">${escapeHtml(p.subtitle)}</div>
        <h3>${escapeHtml(p.title)}</h3>
        <p>${escapeHtml(p.blurb)}</p>
        <div class="chip-wrap">${p.stack.map((t) => `<span class="chip">${escapeHtml(t)}</span>`).join("")}</div>
        <div class="project-links">${demo}${repo}</div>
      </div>
    `;
    projectsGrid.appendChild(card);
  });

  const edu = S.education;
  $("#education-card").innerHTML = `
    <h3 style="margin:0 0 .35rem">${escapeHtml(edu.degree)}</h3>
    <p style="margin:0;color:var(--muted)">${escapeHtml(edu.school)} · ${escapeHtml(edu.location)}</p>
    <p class="exp-meta" style="margin-top:.5rem">${escapeHtml(edu.dates)}</p>
  `;

  $("#contact-availability").textContent = `${S.person.availability} · ${S.person.location}`;
  $("#contact-actions").innerHTML = `
    <a class="btn btn-primary magnetic" href="mailto:${S.person.email}">Email me</a>
    <button class="btn btn-ghost magnetic" type="button" id="copy-email">Copy email</button>
    <a class="btn btn-ghost magnetic" href="#terminal">Chat</a>
    <a class="btn btn-ghost magnetic" href="${S.person.linkedin}" target="_blank" rel="noopener noreferrer">LinkedIn</a>
    <a class="btn btn-ghost magnetic" href="${S.person.github}" target="_blank" rel="noopener noreferrer">GitHub</a>
  `;

  /* ---------- typing hero ---------- */
  const lines = [
    { el: "#term-line-1", prompt: "$", cmd: "whoami", out: S.person.name, glitch: true },
    { el: "#term-line-2", prompt: "$", cmd: "role", out: S.person.role },
    { el: "#term-line-3", prompt: "$", cmd: "building", out: S.person.building },
  ];

  async function typeHero() {
    for (const line of lines) {
      const el = $(line.el);
      el.innerHTML = `<span class="prompt">${line.prompt}</span> <span class="cmd">${line.cmd}</span> <span class="out"></span><span class="cursor-blink"></span>`;
      const out = el.querySelector(".out");
      const cursor = el.querySelector(".cursor-blink");
      if (reduceMotion) {
        out.textContent = line.out;
        cursor.remove();
        continue;
      }
      await typeText(out, line.out, line.glitch);
      cursor.remove();
      await wait(180);
    }
  }

  async function typeText(node, text, glitch) {
    if (glitch) node.classList.add("glitch", "decoding");
    let i = 0;
    while (i <= text.length) {
      if (glitch && i < text.length) {
        const junk = scramble(text.slice(i, Math.min(text.length, i + 3)));
        node.textContent = text.slice(0, i) + junk;
      } else {
        node.textContent = text.slice(0, i);
      }
      i++;
      await wait(18 + Math.random() * 28);
    }
    node.textContent = text;
    node.classList.remove("glitch", "decoding");
  }

  function scramble(s) {
    const chars = "░▒▓█<>_/\\|01";
    return [...s].map(() => chars[(Math.random() * chars.length) | 0]).join("");
  }

  function wait(ms) {
    return new Promise((r) => setTimeout(r, ms));
  }

  typeHero();

  /* ---------- scroll reveals + timeline ---------- */
  const reveals = $$(".reveal");
  if (reduceMotion) {
    reveals.forEach((el) => el.classList.add("in"));
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    reveals.forEach((el) => io.observe(el));
  }

  const timeline = $("#timeline");
  function updateTimeline() {
    if (!timeline) return;
    const rect = timeline.getBoundingClientRect();
    const view = window.innerHeight * 0.65;
    const total = rect.height;
    const progressed = Math.min(Math.max(view - rect.top, 0), total);
    const pct = total ? (progressed / total) * 100 : 0;
    timeline.style.setProperty("--timeline-progress", `${pct}%`);
  }
  window.addEventListener("scroll", updateTimeline, { passive: true });
  updateTimeline();

  /* ---------- theme ---------- */
  const root = document.documentElement;
  const savedTheme = localStorage.getItem("theme");
  if (savedTheme) root.setAttribute("data-theme", savedTheme);
  $("#theme-toggle").addEventListener("click", toggleTheme);

  function toggleTheme() {
    const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    root.setAttribute("data-theme", next);
    localStorage.setItem("theme", next);
    toast(`theme → ${next}`);
  }

  /* ---------- mobile nav ---------- */
  const mobileNav = $("#mobile-nav");
  const menuBtn = $("#menu-toggle");
  menuBtn.addEventListener("click", () => {
    const open = mobileNav.classList.toggle("open");
    mobileNav.hidden = !open;
    menuBtn.setAttribute("aria-expanded", String(open));
  });
  $$("#mobile-nav a").forEach((a) =>
    a.addEventListener("click", () => {
      mobileNav.classList.remove("open");
      mobileNav.hidden = true;
      menuBtn.setAttribute("aria-expanded", "false");
    })
  );

  /* ---------- copy email / toast ---------- */
  $("#copy-email").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(S.person.email);
      toast("email copied");
    } catch {
      toast(S.person.email);
    }
  });

  function toast(msg) {
    const el = $("#toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove("show"), 1800);
  }

  /* ---------- status clock ---------- */
  function tickClock() {
    try {
      const fmt = new Intl.DateTimeFormat("en-GB", {
        timeZone: S.person.timezone,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      });
      $("#status-time").textContent = `Sylhet · ${fmt.format(new Date())} · ${S.person.timezoneLabel}`;
    } catch {
      $("#status-time").textContent = `Sylhet · ${S.person.timezoneLabel}`;
    }
  }
  tickClock();
  setInterval(tickClock, 1000);

  /* ---------- magnetic buttons ---------- */
  if (!reduceMotion && !isTouch) {
    $$(".magnetic").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const r = btn.getBoundingClientRect();
        const x = e.clientX - (r.left + r.width / 2);
        const y = e.clientY - (r.top + r.height / 2);
        btn.style.transform = `translate(${x * 0.12}px, ${y * 0.18}px)`;
      });
      btn.addEventListener("pointerleave", () => {
        btn.style.transform = "";
      });
    });
  }

  /* ---------- custom cursor ---------- */
  if (!reduceMotion && !isTouch) {
    document.body.classList.add("has-custom-cursor");
    const dot = $(".cursor-dot");
    const ring = $(".cursor-ring");
    let mx = 0,
      my = 0,
      rx = 0,
      ry = 0;
    window.addEventListener(
      "pointermove",
      (e) => {
        mx = e.clientX;
        my = e.clientY;
        dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
      },
      { passive: true }
    );
    function loopCursor() {
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
      requestAnimationFrame(loopCursor);
    }
    loopCursor();
    document.addEventListener("pointerover", (e) => {
      if (e.target.closest("a, button, .chip")) ring.classList.add("hot");
      else ring.classList.remove("hot");
    });
  }

  /* ---------- command palette ---------- */
  const commands = [
    { label: "Go → About", run: () => location.hash = "#about" },
    { label: "Go → Skills", run: () => location.hash = "#skills" },
    { label: "Go → Experience", run: () => location.hash = "#experience" },
    { label: "Go → Projects", run: () => location.hash = "#projects" },
    { label: "Go → Contact", run: () => location.hash = "#contact" },
    { label: "Copy email", run: () => $("#copy-email").click() },
    { label: "Open GitHub", run: () => window.open(S.person.github, "_blank", "noopener") },
    { label: "Open LinkedIn", run: () => window.open(S.person.linkedin, "_blank", "noopener") },
    { label: "Download CV", run: () => $("#download-cv").click() },
    { label: "Toggle theme", run: toggleTheme },
    { label: "Toggle matrix rain", run: toggleMatrix },
  ];

  const palette = $("#palette");
  const paletteInput = $("#palette-input");
  const paletteList = $("#palette-list");
  let selected = 0;
  let filtered = commands;

  function openPalette() {
    palette.hidden = false;
    palette.classList.add("open");
    paletteInput.value = "";
    renderPalette();
    paletteInput.focus();
  }
  function closePalette() {
    palette.classList.remove("open");
    palette.hidden = true;
  }
  function renderPalette() {
    const q = paletteInput.value.trim().toLowerCase();
    filtered = commands.filter((c) => c.label.toLowerCase().includes(q));
    selected = 0;
    paletteList.innerHTML = filtered
      .map(
        (c, i) =>
          `<li><button type="button" role="option" aria-selected="${i === 0}" data-i="${i}">${escapeHtml(
            c.label
          )}</button></li>`
      )
      .join("");
  }

  $("#cmd-open").addEventListener("click", openPalette);
  palette.addEventListener("click", (e) => {
    if (e.target === palette) closePalette();
  });
  paletteInput.addEventListener("input", renderPalette);
  paletteList.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-i]");
    if (!btn) return;
    filtered[Number(btn.dataset.i)].run();
    closePalette();
  });
  paletteInput.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closePalette();
    if (e.key === "ArrowDown") {
      e.preventDefault();
      selected = Math.min(selected + 1, filtered.length - 1);
      syncSel();
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      selected = Math.max(selected - 1, 0);
      syncSel();
    }
    if (e.key === "Enter" && filtered[selected]) {
      filtered[selected].run();
      closePalette();
    }
  });
  function syncSel() {
    $$("#palette-list button").forEach((b, i) => b.setAttribute("aria-selected", String(i === selected)));
  }

  window.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      palette.classList.contains("open") ? closePalette() : openPalette();
    }
  });

  /* ---------- matrix easter egg ---------- */
  let matrixOn = false;
  let matrixRaf = 0;
  const matrixCanvas = $("#matrix-canvas");
  const matrixBuf = [];
  let matrixSeq = "";
  const konami = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
  let konamiIdx = 0;

  window.addEventListener("keydown", (e) => {
    if (e.target.matches("input, textarea")) {
      if (!palette.classList.contains("open")) matrixSeq += e.key.toLowerCase();
      if (matrixSeq.includes("matrix")) {
        matrixSeq = "";
        toggleMatrix();
      }
      if (matrixSeq.length > 12) matrixSeq = matrixSeq.slice(-12);
      return;
    }
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (key === konami[konamiIdx]) {
      konamiIdx++;
      if (konamiIdx === konami.length) {
        konamiIdx = 0;
        toggleMatrix();
      }
    } else {
      konamiIdx = key === konami[0] ? 1 : 0;
    }
  });

  function toggleMatrix() {
    if (reduceMotion) {
      toast("matrix disabled (reduced motion)");
      return;
    }
    matrixOn = !matrixOn;
    matrixCanvas.classList.toggle("on", matrixOn);
    toast(matrixOn ? "matrix mode on" : "matrix mode off");
    if (matrixOn) startMatrix();
    else cancelAnimationFrame(matrixRaf);
  }

  function startMatrix() {
    const ctx = matrixCanvas.getContext("2d");
    const resize = () => {
      matrixCanvas.width = window.innerWidth;
      matrixCanvas.height = window.innerHeight;
      const cols = Math.floor(matrixCanvas.width / 14);
      matrixBuf.length = 0;
      for (let i = 0; i < cols; i++) matrixBuf[i] = Math.random() * matrixCanvas.height;
    };
    resize();
    window.addEventListener("resize", resize);
    const glyphs = "01アイウエオカキクケコ<>[]";
    function draw() {
      if (!matrixOn) return;
      ctx.fillStyle = "rgba(5,7,13,0.12)";
      ctx.fillRect(0, 0, matrixCanvas.width, matrixCanvas.height);
      ctx.fillStyle = "#4ADE80";
      ctx.font = "12px JetBrains Mono, monospace";
      matrixBuf.forEach((y, i) => {
        const x = i * 14;
        const ch = glyphs[(Math.random() * glyphs.length) | 0];
        ctx.fillText(ch, x, y);
        matrixBuf[i] = y > matrixCanvas.height + Math.random() * 40 ? 0 : y + 14;
      });
      matrixRaf = requestAnimationFrame(draw);
    }
    draw();
  }

  /* ---------- chat + Telegram bridge ---------- */
  const log = $("#term-log");
  const form = $("#term-form");
  const KNOWN = new Set(["help", "whoami", "skills", "projects", "experience", "contact", "clear", "matrix", "whatsapp"]);
  let sending = false;
  let sessionId = localStorage.getItem("kayes_chat_session") || "";
  let lastReplyTs = Number(localStorage.getItem("kayes_chat_after") || "0") || 0;
  let pollTimer = 0;
  let pollInflight = false;
  const seenReplies = new Set();

  botSay(`Hey — I'm kayes.ai.\nAsk about skills / projects / experience, or leave a message for Kayes.`);

  startReplyPolling();

  const nameInput = $("#chat-name");
  const contactInput = $("#chat-contact");
  if (nameInput) nameInput.value = localStorage.getItem("kayes_chat_name") || "";
  if (contactInput) contactInput.value = localStorage.getItem("kayes_chat_contact") || "";

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const input = $("#term-input");
    const raw = input.value.trim();
    const visitor = getVisitor();
    if (!raw || sending) return;
    if (!visitor.name || !visitor.contact) {
      botSay("Add your name and email/phone so Kayes can reach you back.");
      (visitor.name ? contactInput : nameInput)?.focus();
      return;
    }
    input.value = "";
    localStorage.setItem("kayes_chat_name", visitor.name);
    localStorage.setItem("kayes_chat_contact", visitor.contact);
    userSay(raw);
    handleChat(raw, visitor);
  });

  $$("#chat-hints [data-hint]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const text = btn.getAttribute("data-hint") || "";
      const visitor = getVisitor();
      if (sending) return;
      // Local FAQ chips don't need contact; "message Kayes" does
      const needsContact = !KNOWN.has(text.toLowerCase().trim().split(/\s+/)[0]) && text.toLowerCase() !== "help";
      if (needsContact && text.toLowerCase() !== "help" && text.toLowerCase() !== "skills" && text.toLowerCase() !== "projects") {
        if (!visitor.name || !visitor.contact) {
          botSay("Add your name and email/phone above, then tap again.");
          (visitor.name ? contactInput : nameInput)?.focus();
          return;
        }
        localStorage.setItem("kayes_chat_name", visitor.name);
        localStorage.setItem("kayes_chat_contact", visitor.contact);
      }
      userSay(text);
      handleChat(text, visitor);
    });
  });

  function getVisitor() {
    return {
      name: (nameInput?.value || "").trim(),
      contact: (contactInput?.value || "").trim(),
    };
  }

  function userSay(text) {
    appendBubble("user", "you", text);
  }

  function botSay(text) {
    appendBubble("bot", "kayes.ai", text);
  }

  function kayesSay(text) {
    appendBubble("bot kayes", "Kayes", text);
  }

  function appendBubble(role, who, text) {
    const el = document.createElement("div");
    el.className = `chat-bubble ${role}`;
    el.innerHTML = `<span class="who">${escapeHtml(who)}</span>${escapeHtml(text)}`;
    log.appendChild(el);
    log.scrollTop = log.scrollHeight;
  }

  async function handleChat(raw, visitor = getVisitor()) {
    const cmd = raw.toLowerCase().trim();

    if (cmd === "help" || cmd === "?") {
      botSay(
        "I can answer: help · whoami · skills · projects · experience · contact\nAny other message is sent to Kayes — he'll reply here shortly.\nShortcuts: clear · matrix"
      );
      return;
    }
    if (cmd === "whoami") {
      botSay(`${S.person.name}\n${S.person.role}\n${S.person.location}`);
      return;
    }
    if (cmd === "skills") {
      botSay(Object.keys(S.skills).map((k) => `${k}\n- ${S.skills[k].join(", ")}`).join("\n\n"));
      return;
    }
    if (cmd === "projects") {
      botSay(S.projects.map((p) => `• ${p.title} — ${p.subtitle}\n  ${p.blurb}`).join("\n\n"));
      return;
    }
    if (cmd === "experience") {
      botSay(
        S.experience
          .map((j) => `${j.title} @ ${j.company} (${j.dates})\n${j.bullets.map((b) => `• ${b}`).join("\n")}`)
          .join("\n\n")
      );
      return;
    }
    if (cmd === "contact") {
      botSay(`Email: ${S.person.email}\nType any message here to reach Kayes.`);
      return;
    }
    if (cmd === "clear") {
      log.innerHTML = "";
      botSay("chat cleared.");
      return;
    }
    if (cmd === "matrix") {
      toggleMatrix();
      botSay(matrixOn ? "matrix rain enabled." : "matrix rain disabled.");
      return;
    }
    if (cmd === "whatsapp") {
      openWhatsApp(`Hi Kayes — I found your portfolio (kayesroot.github.io).`);
      return;
    }

    if (!KNOWN.has(cmd)) {
      await sendTelegram(raw, visitor);
    }
  }

  async function sendTelegram(message, visitor = getVisitor()) {
    const endpoint = (S.person.telegramEndpoint || "").trim();
    if (!endpoint) {
      botSay("Chat bridge offline. Email " + S.person.email);
      return;
    }

    sending = true;
    const sendBtn = $("#chat-send");
    if (sendBtn) sendBtn.disabled = true;

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          message,
          name: visitor.name,
          contact: visitor.contact,
          sessionId: sessionId || undefined,
          page: location.href,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        throw new Error(data.error || `HTTP ${res.status}`);
      }
      if (data.sessionId) {
        sessionId = data.sessionId;
        localStorage.setItem("kayes_chat_session", sessionId);
      }
      botSay("Got it — Kayes will reply shortly.");
      startReplyPolling();
    } catch (err) {
      botSay(`Couldn't send. Try again or email ${S.person.email}.`);
    } finally {
      sending = false;
      if (sendBtn) sendBtn.disabled = false;
    }
  }

  function startReplyPolling() {
    if (pollTimer) return;
    const endpoint = (S.person.telegramEndpoint || "").trim();
    if (!endpoint) return;

    const tick = async () => {
      if (!sessionId || pollInflight) return;
      pollInflight = true;
      try {
        const url = `${endpoint}?session=${encodeURIComponent(sessionId)}&after=${lastReplyTs}`;
        const res = await fetch(url);
        const data = await res.json().catch(() => ({}));
        if (!data.ok || !Array.isArray(data.messages)) return;
        for (const m of data.messages) {
          if (!m || !m.text) continue;
          const id = String(m.id || `${m.ts}:${m.text}`);
          if (seenReplies.has(id)) continue;
          seenReplies.add(id);
          kayesSay(m.text);
          if (m.ts > lastReplyTs) lastReplyTs = m.ts;
        }
        localStorage.setItem("kayes_chat_after", String(lastReplyTs));
      } catch {
        /* ignore transient poll errors */
      } finally {
        pollInflight = false;
      }
    };

    tick();
    pollTimer = window.setInterval(tick, 2000);
  }

  function openWhatsApp(message) {
    const phone = (S.person.whatsapp || "").replace(/\D/g, "");
    if (!phone) {
      botSay(`Email ${S.person.email}`);
      return;
    }
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, "_blank", "noopener,noreferrer");
  }

  function escapeHtml(str) {
    return String(str)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }
})();
