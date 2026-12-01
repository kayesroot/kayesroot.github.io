(function () {
  const S = window.SITE;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const touch = matchMedia("(pointer: coarse)").matches;
  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- theme ---------- */
  const root = document.documentElement;
  const pref = localStorage.getItem("theme") || (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
  root.setAttribute("data-theme", pref);
  $("#theme-toggle")?.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    root.setAttribute("data-theme", next);
    localStorage.setItem("theme", next);
    toast("theme → " + next);
  });

  /* ---------- boot sequence ---------- */
  const boot = $("#boot");
  if (boot && !reduce && !sessionStorage.getItem("kayes_booted")) {
    boot.hidden = false;
    const lines = ["initializing node…", "connecting mesh…", "hydrating portfolio…", "ready."];
    const log = $("#boot-log");
    let i = 0;
    const t = setInterval(() => {
      if (!log) return;
      log.textContent += (log.textContent ? "\n" : "") + "> " + lines[i++];
      if (i >= lines.length) {
        clearInterval(t);
        setTimeout(finishBoot, 350);
      }
    }, 380);
    const skip = () => { clearInterval(t); finishBoot(); };
    window.addEventListener("keydown", skip, { once: true });
    boot.addEventListener("click", skip, { once: true });
    function finishBoot() {
      boot.hidden = true;
      sessionStorage.setItem("kayes_booted", "1");
      startTyping();
    }
  } else if (boot) {
    boot.hidden = true;
    startTyping();
  } else startTyping();

  /* ---------- hero typing / decode ---------- */
  function startTyping() {
    if (reduce) return;
    const seq = [
      { el: "#term-line-1 .out", text: S.person.name, glitch: true },
      { el: "#term-line-2 .out", text: S.person.role },
      { el: "#term-line-3 .out", text: S.person.building },
    ];
    (async () => {
      for (const line of seq) {
        const node = $(line.el);
        if (!node) continue;
        node.textContent = "";
        const cursor = document.createElement("span");
        cursor.className = "cursor-blink";
        node.parentElement.appendChild(cursor);
        await typeText(node, line.text, line.glitch);
        cursor.remove();
        await wait(120);
      }
    })();
  }

  async function typeText(node, text, glitch) {
    if (glitch) node.classList.add("glitch", "decoding");
    const chars = "░▒▓█<>_/\\|01";
    for (let i = 0; i <= text.length; i++) {
      if (glitch && i < text.length) {
        const junk = [...text.slice(i, i + 3)].map(() => chars[(Math.random() * chars.length) | 0]).join("");
        node.textContent = text.slice(0, i) + junk;
      } else node.textContent = text.slice(0, i);
      await wait(16 + Math.random() * 24);
    }
    node.textContent = text;
    node.classList.remove("glitch", "decoding");
  }
  function wait(ms) { return new Promise((r) => setTimeout(r, ms)); }

  function scrambleHeading(el) {
    if (reduce || !el || el.dataset.decoded) return;
    el.dataset.decoded = "1";
    const text = el.textContent;
    const chars = "01<>_/\\|";
    let frame = 0;
    const id = setInterval(() => {
      el.textContent = [...text].map((c, i) => (i < frame ? text[i] : chars[(Math.random() * chars.length) | 0])).join("");
      frame += 1;
      if (frame > text.length) { el.textContent = text; clearInterval(id); }
    }, 28);
  }

  /* ---------- reveals + git line + heading decode ---------- */
  const reveals = $$(".reveal");
  if (reduce) reveals.forEach((el) => el.classList.add("in"));
  else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          const h = e.target.querySelector?.(".decode-target") || (e.target.classList.contains("decode-target") ? e.target : null);
          if (h) scrambleHeading(h);
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach((el) => io.observe(el));
    $$(".section-head .decode-target").forEach((el) => {
      const io2 = new IntersectionObserver((entries) => {
        entries.forEach((e) => { if (e.isIntersecting) { scrambleHeading(e.target); io2.unobserve(e.target); } });
      }, { threshold: 0.4 });
      io2.observe(el);
    });
  }

  const git = $("#git-log");
  function updateGit() {
    if (!git) return;
    const rect = git.getBoundingClientRect();
    const view = innerHeight * 0.65;
    const total = rect.height;
    const progressed = Math.min(Math.max(view - rect.top, 0), total);
    git.style.setProperty("--git-progress", (total ? (progressed / total) * 100 : 0) + "%");
  }
  addEventListener("scroll", updateGit, { passive: true });
  updateGit();

  /* ---------- skills filter + drill-down ---------- */
  $$(".skill-filter").forEach((btn) => {
    btn.addEventListener("click", () => {
      $$(".skill-filter").forEach((b) => { b.classList.remove("is-active"); b.setAttribute("aria-pressed", "false"); });
      btn.classList.add("is-active");
      btn.setAttribute("aria-pressed", "true");
      const f = btn.dataset.filter;
      $$(".skill-group").forEach((g) => {
        g.hidden = !(f === "all" || g.dataset.category === f);
      });
    });
  });

  const skillProofs = S.skillProofs || {};
  $$(".dep-list li").forEach((li) => {
    li.setAttribute("role", "button");
    li.setAttribute("aria-pressed", "false");
    const activate = () => {
      const key = (li.querySelector(".dep-name")?.textContent || "").replace(/"/g, "").trim().toLowerCase();
      const label = li.querySelector(".dep-meta")?.textContent || key;
      const proof = skillProofs[key];
      $$(".dep-list li.is-on").forEach((el) => { el.classList.remove("is-on"); el.setAttribute("aria-pressed", "false"); });
      li.classList.add("is-on");
      li.setAttribute("aria-pressed", "true");
      toast(proof ? `${label} → ${proof}` : `${label} — used in production work`);
    };
    li.addEventListener("click", activate);
    li.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); activate(); }
    });
  });

  /* ---------- architecture node tooltips (delegated) ---------- */
  (function initArchTips() {
    const tip = $("#arch-tip");
    if (!tip) return;
    let active = null;

    function nodeFrom(t) { return t?.closest?.(".arch-node") || null; }
    function show(node, clientX, clientY) {
      const text = node.getAttribute("data-tip");
      if (!text) return;
      if (active && active !== node) active.classList.remove("is-hot");
      active = node;
      tip.textContent = text;
      tip.hidden = false;
      tip.classList.add("show");
      position(clientX, clientY);
      node.classList.add("is-hot");
    }
    function position(x, y) {
      const pad = 14;
      const tw = tip.offsetWidth || 200;
      const th = tip.offsetHeight || 40;
      let left = x + pad;
      let top = y + pad;
      if (left + tw > innerWidth - 8) left = x - tw - pad;
      if (top + th > innerHeight - 8) top = y - th - pad;
      tip.style.transform = `translate(${Math.max(8, left)}px,${Math.max(8, top)}px)`;
    }
    function hide() {
      if (active) active.classList.remove("is-hot");
      active = null;
      tip.classList.remove("show");
      tip.hidden = true;
    }

    document.addEventListener("pointerover", (e) => {
      const node = nodeFrom(e.target);
      if (!node || node === active) return;
      show(node, e.clientX, e.clientY);
    });
    document.addEventListener("pointermove", (e) => {
      if (!active) return;
      if (!nodeFrom(e.target)) { hide(); return; }
      position(e.clientX, e.clientY);
    });
    document.addEventListener("pointerout", (e) => {
      const node = nodeFrom(e.target);
      if (!node || node !== active) return;
      if (node.contains(e.relatedTarget)) return;
      hide();
    });
    document.addEventListener("focusin", (e) => {
      const node = nodeFrom(e.target);
      if (!node) return;
      const r = node.getBoundingClientRect();
      show(node, r.left + r.width / 2, r.bottom);
    });
    document.addEventListener("focusout", (e) => {
      if (nodeFrom(e.target) === active) hide();
    });
    document.addEventListener("click", (e) => {
      const node = nodeFrom(e.target);
      const text = node?.getAttribute("data-tip");
      if (text) toast(text);
    });
  })();

  /* ---------- project tilt + case study ---------- */
  if (!reduce && !touch) {
    $$(".tilt").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(800px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`;
      });
      card.addEventListener("pointerleave", () => { card.style.transform = ""; });
    });
  }

  const caseOverlay = $("#case-overlay");
  const caseMap = Object.fromEntries((S.projects || []).map((p) => [p.id, p]));
  function openCase(id) {
    const p = caseMap[id];
    if (!p || !caseOverlay) return false;
    $("#case-title").textContent = p.title;
    $("#case-sub").textContent = p.subtitle;
    $("#case-problem").textContent = p.problem;
    $("#case-role").textContent = p.role;
    $("#case-stack").textContent = p.stack.join(" · ");
    $("#case-outcome").textContent = p.outcome;
    const diagram = $(`.project-card[data-project="${id}"] .project-visual`)?.innerHTML || "";
    $("#case-diagram").innerHTML = diagram;
    caseOverlay.hidden = false;
    caseOverlay.classList.add("open");
    $("#case-close")?.focus();
    return true;
  }
  $$(".case-btn").forEach((btn) => {
    btn.addEventListener("click", () => openCase(btn.dataset.case));
  });
  function closeCase() {
    caseOverlay?.classList.remove("open");
    if (caseOverlay) caseOverlay.hidden = true;
  }
  $("#case-close")?.addEventListener("click", closeCase);
  caseOverlay?.addEventListener("click", (e) => { if (e.target === caseOverlay) closeCase(); });

  /* ---------- signal ping (hero ONLINE) ---------- */
  $("#signal-ping")?.addEventListener("click", () => {
    const node = $("#core-node");
    node?.classList.remove("signaling");
    void node?.offsetWidth;
    node?.classList.add("signaling");
    window.heroMesh?.burst?.(22);
    toast("peer connected · signaling ok");
    setTimeout(() => node?.classList.remove("signaling"), 2200);
  });

  /* ---------- experience ↔ projects highlight ---------- */
  (function crossLink() {
    const clear = () => {
      $$(".commit.is-linked, .project-card.is-linked").forEach((el) => el.classList.remove("is-linked"));
    };
    $$(".commit[data-projects]").forEach((commit) => {
      const ids = (commit.dataset.projects || "").split(",").map((s) => s.trim()).filter(Boolean);
      const on = () => {
        clear();
        commit.classList.add("is-linked");
        ids.forEach((id) => $(`.project-card[data-project="${id}"]`)?.classList.add("is-linked"));
      };
      commit.addEventListener("pointerenter", on);
      commit.addEventListener("focusin", on);
      commit.addEventListener("pointerleave", clear);
      commit.addEventListener("focusout", clear);
    });
    $$(".project-card[data-exp]").forEach((card) => {
      const hash = card.dataset.exp;
      const on = () => {
        clear();
        card.classList.add("is-linked");
        $(`.commit[data-hash="${hash}"]`)?.classList.add("is-linked");
      };
      card.addEventListener("pointerenter", on);
      card.addEventListener("focusin", on);
      card.addEventListener("pointerleave", clear);
      card.addEventListener("focusout", clear);
    });
  })();

  /* ---------- GitHub activity strip ---------- */
  (function loadGithub() {
    const strip = $("#gh-strip");
    if (!strip) return;
    const user = S.person.githubUser || "kayesroot";
    const cacheKey = "kayes_gh_strip_v1";
    const cached = (() => {
      try { return JSON.parse(sessionStorage.getItem(cacheKey) || "null"); } catch { return null; }
    })();

    function render(data) {
      const repos = data.repos || [];
      const events = data.events || [];
      if (!repos.length && !events.length) {
        strip.innerHTML = `<div class="gh-fallback glass">Couldn’t load live data. <a href="${S.person.github}" target="_blank" rel="noopener noreferrer">Visit GitHub →</a></div>`;
        return;
      }
      const repoCards = repos.slice(0, 4).map((r, i) => `
        <a class="gh-card glass reveal in" style="--d:${i * 60}ms" href="${escapeHtml(r.html_url)}" target="_blank" rel="noopener noreferrer">
          <span class="gh-kind">repo</span>
          <strong>${escapeHtml(r.name)}</strong>
          <span class="gh-meta">${escapeHtml(r.language || "code")} · ★ ${r.stargazers_count || 0}</span>
          <span class="gh-desc">${escapeHtml(r.description || "No description")}</span>
        </a>`).join("");
      const eventCards = events.slice(0, 4).map((ev, i) => {
        const when = ev.created_at ? new Date(ev.created_at).toLocaleDateString() : "";
        return `<div class="gh-card gh-event glass reveal in" style="--d:${(i + 4) * 60}ms">
          <span class="gh-kind">${escapeHtml(ev.type.replace("Event", "").toLowerCase())}</span>
          <strong>${escapeHtml(ev.repo || "activity")}</strong>
          <span class="gh-meta">${escapeHtml(when)}</span>
          <span class="gh-desc">${escapeHtml(ev.summary || "")}</span>
        </div>`;
      }).join("");
      strip.innerHTML = `<div class="gh-grid">${repoCards}${eventCards}</div>`;
    }

    function summarizeEvent(ev) {
      const repo = (ev.repo?.name || "").replace(/^[^/]+\//, "");
      const type = ev.type || "Event";
      let summary = type;
      if (type === "PushEvent") summary = `pushed ${(ev.payload?.commits || []).length || 1} commit(s)`;
      else if (type === "CreateEvent") summary = `created ${ev.payload?.ref_type || "ref"}`;
      else if (type === "WatchEvent") summary = "starred a repo";
      else if (type === "ForkEvent") summary = "forked a repo";
      else if (type === "IssuesEvent") summary = `${ev.payload?.action || "updated"} an issue`;
      else if (type === "PullRequestEvent") summary = `${ev.payload?.action || "updated"} a PR`;
      else if (type === "PublicEvent") summary = "made a repo public";
      return { type, repo, created_at: ev.created_at, summary };
    }

    async function fetchLive() {
      const headers = { Accept: "application/vnd.github+json" };
      const [reposRes, eventsRes] = await Promise.all([
        fetch(`https://api.github.com/users/${user}/repos?sort=updated&per_page=6`, { headers }),
        fetch(`https://api.github.com/users/${user}/events/public?per_page=8`, { headers }),
      ]);
      if (!reposRes.ok && !eventsRes.ok) throw new Error("github api");
      const repos = reposRes.ok ? await reposRes.json() : [];
      const eventsRaw = eventsRes.ok ? await eventsRes.json() : [];
      const data = {
        repos: (Array.isArray(repos) ? repos : []).filter((r) => !r.fork).map((r) => ({
          name: r.name, html_url: r.html_url, description: r.description, language: r.language, stargazers_count: r.stargazers_count,
        })),
        events: (Array.isArray(eventsRaw) ? eventsRaw : []).map(summarizeEvent),
      };
      try { sessionStorage.setItem(cacheKey, JSON.stringify(data)); } catch (_) { /* ignore */ }
      return data;
    }

    (async () => {
      try {
        if (cached?.repos) render(cached);
        const data = await fetchLive();
        render(data);
      } catch (_) {
        if (cached?.repos) render(cached);
        else render({ repos: [], events: [] });
      }
    })();
  })();

  /* ---------- mobile nav ---------- */
  const mobileNav = $("#mobile-nav");
  const menuBtn = $("#menu-toggle");
  menuBtn?.addEventListener("click", () => {
    const open = mobileNav.classList.toggle("open");
    mobileNav.hidden = !open;
    menuBtn.setAttribute("aria-expanded", String(open));
  });
  $$("#mobile-nav a").forEach((a) => a.addEventListener("click", () => {
    mobileNav.classList.remove("open"); mobileNav.hidden = true; menuBtn.setAttribute("aria-expanded", "false");
  }));

  /* ---------- copy email / toast ---------- */
  $("#copy-email")?.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(S.person.email); toast("email copied"); }
    catch { toast(S.person.email); }
  });
  function toast(msg) {
    const el = $("#toast"); if (!el) return;
    el.textContent = msg; el.classList.add("show");
    clearTimeout(toast._t);
    const hold = msg.length > 60 ? 3200 : 1800;
    toast._t = setTimeout(() => el.classList.remove("show"), hold);
  }

  /* ---------- status clock ---------- */
  function tickClock() {
    const el = $("#status-time"); if (!el) return;
    try {
      const fmt = new Intl.DateTimeFormat("en-GB", { timeZone: S.person.timezone, hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
      el.textContent = `Sylhet · ${fmt.format(new Date())} · ${S.person.timezoneLabel}`;
    } catch { el.textContent = `Sylhet · ${S.person.timezoneLabel}`; }
  }
  tickClock(); setInterval(tickClock, 1000);

  $("#status-widget")?.addEventListener("click", () => {
    location.hash = "#chat";
  });
  $("#status-widget")?.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); location.hash = "#chat"; }
  });
  const statusWidget = $("#status-widget");
  if (statusWidget) {
    statusWidget.setAttribute("role", "link");
    statusWidget.tabIndex = 0;
  }

  /* ---------- magnetic + cursor ---------- */
  if (!reduce && !touch) {
    $$(".magnetic").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const r = btn.getBoundingClientRect();
        btn.style.transform = `translate(${(e.clientX - (r.left + r.width / 2)) * 0.12}px, ${(e.clientY - (r.top + r.height / 2)) * 0.18}px)`;
      });
      btn.addEventListener("pointerleave", () => { btn.style.transform = ""; });
    });
    document.body.classList.add("has-custom-cursor");
    const dot = $(".cursor-dot"), ring = $(".cursor-ring");
    let mx = 0, my = 0, rx = 0, ry = 0;
    addEventListener("pointermove", (e) => { mx = e.clientX; my = e.clientY; if (dot) dot.style.transform = `translate(${mx}px,${my}px) translate(-50%,-50%)`; }, { passive: true });
    (function loop() { rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18; if (ring) ring.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`; requestAnimationFrame(loop); })();
    document.addEventListener("pointerover", (e) => { ring?.classList.toggle("hot", !!e.target.closest("a,button,.dep-list li")); });
  }

  /* ---------- lab unlock + signal playground ---------- */
  let labUnlocked = localStorage.getItem("kayes_lab") === "1";
  function unlockLab(scroll) {
    const lab = $("#lab");
    if (!lab) return;
    lab.hidden = false;
    lab.classList.add("lab-unlocked");
    labUnlocked = true;
    localStorage.setItem("kayes_lab", "1");
    if (scroll) {
      requestAnimationFrame(() => lab.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" }));
    }
    initLab();
  }
  if (labUnlocked) unlockLab(false);

  let labReady = false;
  function initLab() {
    if (labReady) return;
    const canvas = $("#lab-canvas");
    const stateEl = $("#lab-state");
    if (!canvas) return;
    labReady = true;
    const ctx = canvas.getContext("2d");
    let raf = 0, phase = null, t0 = 0;

    function drawIdle() {
      const w = canvas.width, h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(34,211,238,0.35)";
      ctx.fillStyle = "rgba(34,211,238,0.12)";
      [[120, h / 2], [w - 120, h / 2]].forEach(([x, y]) => {
        ctx.beginPath(); ctx.arc(x, y, 28, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
      ctx.fillStyle = "#94A3B8";
      ctx.font = "12px JetBrains Mono, monospace";
      ctx.textAlign = "center";
      ctx.fillText("peer A", 120, h / 2 + 48);
      ctx.fillText("peer B", w - 120, h / 2 + 48);
      ctx.strokeStyle = "rgba(148,163,184,0.35)";
      ctx.setLineDash([6, 6]);
      ctx.beginPath(); ctx.moveTo(150, h / 2); ctx.lineTo(w - 150, h / 2); ctx.stroke();
      ctx.setLineDash([]);
    }
    drawIdle();

    function runHandshake() {
      cancelAnimationFrame(raf);
      phase = "offer";
      t0 = performance.now();
      if (stateEl) stateEl.textContent = "sending offer…";
      const tick = (now) => {
        const w = canvas.width, h = canvas.height;
        const elapsed = now - t0;
        drawIdle();
        const progress = Math.min(1, (elapsed % 1600) / 1600);
        if (elapsed < 1600) {
          phase = "offer";
          if (stateEl) stateEl.textContent = "offer →";
          const x = 150 + (w - 300) * progress;
          ctx.fillStyle = "#22D3EE";
          ctx.beginPath(); ctx.arc(x, h / 2 - 10, 5, 0, Math.PI * 2); ctx.fill();
        } else if (elapsed < 3200) {
          phase = "answer";
          if (stateEl) stateEl.textContent = "← answer";
          const x = w - 150 - (w - 300) * ((elapsed - 1600) / 1600);
          ctx.fillStyle = "#4ADE80";
          ctx.beginPath(); ctx.arc(x, h / 2 + 10, 5, 0, Math.PI * 2); ctx.fill();
        } else if (elapsed < 4200) {
          phase = "connected";
          if (stateEl) stateEl.textContent = "connected · ice complete";
          ctx.strokeStyle = "rgba(74,222,128,0.8)";
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(150, h / 2); ctx.lineTo(w - 150, h / 2); ctx.stroke();
          ctx.lineWidth = 1;
          window.heroMesh?.burst?.(10);
        } else {
          if (stateEl) stateEl.textContent = "idle";
          drawIdle();
          return;
        }
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }

    $("#lab-ping")?.addEventListener("click", runHandshake);
    $("#lab-reset")?.addEventListener("click", () => {
      cancelAnimationFrame(raf);
      if (stateEl) stateEl.textContent = "idle";
      drawIdle();
    });
  }

  /* ---------- deep links ---------- */
  function applyDeepLink() {
    const raw = location.hash.replace(/^#/, "");
    if (!raw) return;
    if (raw.startsWith("project=")) {
      const id = decodeURIComponent(raw.slice(8));
      location.hash = "#projects";
      setTimeout(() => {
        $(`.project-card[data-project="${id}"]`)?.classList.add("is-linked", "flash-in");
        openCase(id);
      }, 60);
      return;
    }
    if (raw.startsWith("skill=")) {
      const key = decodeURIComponent(raw.slice(6)).toLowerCase();
      location.hash = "#skills";
      setTimeout(() => {
        const li = $$(".dep-list li").find((el) =>
          (el.querySelector(".dep-name")?.textContent || "").replace(/"/g, "").toLowerCase() === key
        );
        if (li) {
          $$(".dep-list li.is-on").forEach((el) => el.classList.remove("is-on"));
          li.classList.add("is-on", "flash-in");
          li.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
          li.click();
        }
      }, 60);
      return;
    }
    if (raw === "lab") {
      unlockLab(true);
    }
  }
  addEventListener("hashchange", applyDeepLink);
  setTimeout(applyDeepLink, 100);

  /* ---------- command palette ---------- */
  const commands = [
    { label: "Go → About", run: () => (location.hash = "#about") },
    { label: "Go → GitHub strip", run: () => (location.hash = "#github") },
    { label: "Go → Skills", run: () => (location.hash = "#skills") },
    { label: "Go → Experience", run: () => (location.hash = "#experience") },
    { label: "Go → Projects", run: () => (location.hash = "#projects") },
    { label: "Go → Education", run: () => (location.hash = "#education") },
    { label: "Go → Terminal", run: () => (location.hash = "#terminal") },
    { label: "Go → Lab", run: () => { unlockLab(true); location.hash = "#lab"; } },
    { label: "Go → Chat", run: () => (location.hash = "#chat") },
    { label: "Go → Contact", run: () => (location.hash = "#contact") },
    { label: "Copy email", run: () => $("#copy-email")?.click() },
    {
      label: "Copy recruiter blurb",
      run: async () => {
        const text = S.person.recruiterBlurb || `${S.person.name} — ${S.person.role}. ${S.person.email}`;
        try { await navigator.clipboard.writeText(text); toast("recruiter blurb copied"); }
        catch { toast(text); }
      },
    },
    { label: "Ping WebRTC mesh", run: () => $("#signal-ping")?.click() },
    { label: "Open GitHub", run: () => open(S.person.github, "_blank", "noopener") },
    { label: "Open LinkedIn", run: () => open(S.person.linkedin, "_blank", "noopener") },
    { label: "Download CV", run: () => { const a = document.createElement("a"); a.href = S.person.cvPath; a.download = ""; a.click(); } },
    { label: "Toggle theme", run: () => $("#theme-toggle")?.click() },
    { label: "Toggle matrix rain", run: toggleMatrix },
  ];
  const palette = $("#palette");
  const paletteInput = $("#palette-input");
  const paletteList = $("#palette-list");
  let selected = 0, filtered = commands;

  function openPalette() {
    palette.hidden = false; palette.classList.add("open");
    paletteInput.value = ""; renderPalette(); paletteInput.focus();
  }
  function closePalette() { palette.classList.remove("open"); palette.hidden = true; }
  function renderPalette() {
    const q = paletteInput.value.trim().toLowerCase();
    filtered = commands.filter((c) => c.label.toLowerCase().includes(q));
    selected = 0;
    paletteList.innerHTML = filtered.map((c, i) => `<li><button type="button" role="option" aria-selected="${i === 0}" data-i="${i}">${escapeHtml(c.label)}</button></li>`).join("");
  }
  $("#cmd-open")?.addEventListener("click", openPalette);
  palette?.addEventListener("click", (e) => { if (e.target === palette) closePalette(); });
  paletteInput?.addEventListener("input", renderPalette);
  paletteList?.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-i]"); if (!btn) return;
    filtered[Number(btn.dataset.i)].run(); closePalette();
  });
  paletteInput?.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closePalette();
    if (e.key === "ArrowDown") { e.preventDefault(); selected = Math.min(selected + 1, filtered.length - 1); syncSel(); }
    if (e.key === "ArrowUp") { e.preventDefault(); selected = Math.max(selected - 1, 0); syncSel(); }
    if (e.key === "Enter" && filtered[selected]) { filtered[selected].run(); closePalette(); }
  });
  function syncSel() { $$("#palette-list button").forEach((b, i) => b.setAttribute("aria-selected", String(i === selected))); }
  addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); palette.classList.contains("open") ? closePalette() : openPalette(); }
    if (e.key === "Escape") { closePalette(); closeCase(); }
  });

  /* ---------- Telegram chat ---------- */
  (function initChat() {
    const endpoint = (S.person.telegramEndpoint || "").trim();
    const chatLog = $("#chat-log");
    const chatForm = $("#chat-form");
    if (!chatLog || !chatForm) return;

    const nameInput = $("#chat-name");
    const contactInput = $("#chat-contact");
    const msgInput = $("#chat-input");
    const sendBtn = $("#chat-send");
    const chatDot = $("#chat-dot");
    const chatSub = $("#chat-sub");
    const typingEl = $("#chat-typing");
    if (nameInput) nameInput.value = localStorage.getItem("kayes_chat_name") || "";
    if (contactInput) contactInput.value = localStorage.getItem("kayes_chat_contact") || "";

    let sessionId = localStorage.getItem("kayes_chat_session") || "";
    let lastReplyTs = Number(localStorage.getItem("kayes_chat_after") || "0") || 0;
    let sending = false;
    let pollTimer = 0;
    let pollInflight = false;
    let awaitingReply = localStorage.getItem("kayes_chat_await") === "1";
    const seenReplies = new Set();

    bubble("bot", "kayes.ai", "Hey — leave your name, contact, and a message. Kayes will reply here shortly.");
    syncAwaitUI();

    chatForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (sending) return;
      const name = (nameInput?.value || "").trim();
      const contact = (contactInput?.value || "").trim();
      const message = (msgInput?.value || "").trim();
      if (!name || !contact) {
        bubble("bot", "kayes.ai", "Add your name and email/phone so Kayes can reach you.");
        (name ? contactInput : nameInput)?.focus();
        return;
      }
      if (!message) return;
      if (!endpoint) {
        bubble("bot", "kayes.ai", "Chat is offline right now. Email " + S.person.email);
        return;
      }

      localStorage.setItem("kayes_chat_name", name);
      localStorage.setItem("kayes_chat_contact", contact);
      msgInput.value = "";
      bubble("user", "you", message);

      sending = true;
      if (sendBtn) sendBtn.disabled = true;
      try {
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ message, name, contact, sessionId: sessionId || undefined, page: location.href }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.ok) throw new Error(data.error || ("HTTP " + res.status));
        if (data.sessionId) {
          sessionId = data.sessionId;
          localStorage.setItem("kayes_chat_session", sessionId);
        }
        bubble("bot", "kayes.ai", "Got it — Kayes will reply shortly.");
        setAwaiting(true);
        startPolling();
      } catch (err) {
        bubble("bot", "kayes.ai", "Couldn't send. Try again or email " + S.person.email + ".");
        setAwaiting(false);
      } finally {
        sending = false;
        if (sendBtn) sendBtn.disabled = false;
      }
    });

    function bubble(role, who, text) {
      const el = document.createElement("div");
      el.className = "chat-bubble " + role + (who === "Kayes" ? " kayes" : "");
      el.innerHTML = `<span class="who">${escapeHtml(who)}</span>${escapeHtml(text)}`;
      chatLog.appendChild(el);
      chatLog.scrollTop = chatLog.scrollHeight;
    }

    function setAwaiting(on) {
      awaitingReply = on;
      localStorage.setItem("kayes_chat_await", on ? "1" : "0");
      syncAwaitUI();
    }

    function syncAwaitUI() {
      chatDot?.classList.toggle("pending", awaitingReply);
      if (typingEl) typingEl.hidden = !awaitingReply;
      if (chatSub) chatSub.textContent = awaitingReply ? "awaiting reply…" : "portfolio chat";
    }

    function startPolling() {
      if (pollTimer || !endpoint) return;
      const tick = async () => {
        if (!sessionId || pollInflight) return;
        pollInflight = true;
        try {
          const res = await fetch(`${endpoint}?session=${encodeURIComponent(sessionId)}&after=${lastReplyTs}`);
          const data = await res.json().catch(() => ({}));
          if (!data.ok || !Array.isArray(data.messages)) return;
          let got = false;
          for (const m of data.messages) {
            if (!m || !m.text) continue;
            const id = String(m.id || `${m.ts}:${m.text}`);
            if (seenReplies.has(id)) continue;
            seenReplies.add(id);
            bubble("bot", "Kayes", m.text);
            if (m.ts > lastReplyTs) lastReplyTs = m.ts;
            got = true;
          }
          localStorage.setItem("kayes_chat_after", String(lastReplyTs));
          if (got) {
            setAwaiting(false);
            chatDot?.classList.add("pulse-in");
            setTimeout(() => chatDot?.classList.remove("pulse-in"), 1200);
          }
        } catch (_) {
          /* ignore */
        } finally {
          pollInflight = false;
        }
      };
      tick();
      pollTimer = setInterval(tick, 2000);
    }

    if (sessionId) startPolling();
  })();

  /* ---------- local terminal ---------- */
  const log = $("#term-log");
  const form = $("#term-form");
  const history = [];
  let histIdx = -1;
  printTerm("session started · local demo · type help");
  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    const input = $("#term-input");
    const cmd = input.value.trim();
    if (!cmd) return;
    history.push(cmd); histIdx = history.length;
    printTerm("> " + cmd);
    runTerm(cmd);
    input.value = "";
  });
  $("#term-input")?.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!history.length) return;
      histIdx = Math.max(0, histIdx - 1);
      e.target.value = history[histIdx] || "";
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      histIdx = Math.min(history.length, histIdx + 1);
      e.target.value = history[histIdx] || "";
    }
  });
  function printTerm(line) {
    if (!log) return;
    log.textContent += (log.textContent ? "\n" : "") + line;
    log.scrollTop = log.scrollHeight;
  }
  async function runTerm(raw) {
    const cmd = raw.toLowerCase().trim();
    if (cmd === "npm install kayes" || cmd === "npm i kayes") {
      printTerm("installing kayes@latest…");
      const steps = ["resolve deps", "fetch tarball", "extract", "link bin", "done"];
      for (const s of steps) {
        await wait(reduce ? 40 : 280);
        printTerm("  · " + s);
      }
      printTerm("added 1 package · unlocked Signal Lab");
      unlockLab(true);
      toast("lab unlocked");
      return;
    }
    switch (cmd) {
      case "help":
      case "?":
        printTerm("commands: help | whoami | skills | projects | experience | contact | lab | npm install kayes | clear | matrix");
        break;
      case "whoami":
        printTerm(`${S.person.name} — ${S.person.role}`);
        break;
      case "skills":
        printTerm(Object.keys(S.skills).map((k) => `${k}: ${S.skills[k].join(", ")}`).join("\n"));
        break;
      case "projects":
        printTerm(S.projects.map((p) => `- ${p.title} [${p.status}]`).join("\n"));
        break;
      case "experience":
        printTerm(S.experience.map((j) => `${j.hash} ${j.title} @ ${j.company} (${j.dates})`).join("\n"));
        break;
      case "contact":
        printTerm(`${S.person.email}\n${S.person.linkedin}\n${S.person.github}`);
        break;
      case "lab":
        if (!labUnlocked) {
          printTerm("lab locked — run: npm install kayes");
        } else {
          printTerm("opening signal lab…");
          unlockLab(true);
          location.hash = "#lab";
        }
        break;
      case "clear":
        log.textContent = "";
        break;
      case "matrix":
        toggleMatrix();
        break;
      default:
        printTerm("command not found: " + cmd + " — try help");
    }
  }

  /* ---------- matrix easter egg ---------- */
  let matrixOn = false, matrixRaf = 0, matrixSeq = "", konamiIdx = 0;
  const konami = ["ArrowUp","ArrowUp","ArrowDown","ArrowDown","ArrowLeft","ArrowRight","ArrowLeft","ArrowRight","b","a"];
  const matrixCanvas = $("#matrix-canvas");
  addEventListener("keydown", (e) => {
    if (e.target.matches("input,textarea")) {
      matrixSeq += e.key.toLowerCase();
      if (matrixSeq.includes("matrix")) { matrixSeq = ""; toggleMatrix(); }
      if (matrixSeq.length > 12) matrixSeq = matrixSeq.slice(-12);
      return;
    }
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (key === konami[konamiIdx]) { konamiIdx++; if (konamiIdx === konami.length) { konamiIdx = 0; toggleMatrix(); } }
    else konamiIdx = key === konami[0] ? 1 : 0;
  });
  function toggleMatrix() {
    if (reduce) { toast("matrix disabled (reduced motion)"); return; }
    matrixOn = !matrixOn;
    matrixCanvas?.classList.toggle("on", matrixOn);
    toast(matrixOn ? "matrix mode on" : "matrix mode off");
    if (matrixOn) startMatrix(); else cancelAnimationFrame(matrixRaf);
  }
  function startMatrix() {
    if (!matrixCanvas) return;
    const ctx = matrixCanvas.getContext("2d");
    const cols = [];
    const resize = () => {
      matrixCanvas.width = innerWidth; matrixCanvas.height = innerHeight;
      const n = Math.floor(matrixCanvas.width / 14);
      cols.length = 0; for (let i = 0; i < n; i++) cols[i] = Math.random() * matrixCanvas.height;
    };
    resize();
    const glyphs = "01アイウエオ<>[]";
    function draw() {
      if (!matrixOn) return;
      ctx.fillStyle = "rgba(5,7,13,0.12)"; ctx.fillRect(0, 0, matrixCanvas.width, matrixCanvas.height);
      ctx.fillStyle = "#4ADE80"; ctx.font = "12px JetBrains Mono, monospace";
      cols.forEach((y, i) => {
        ctx.fillText(glyphs[(Math.random() * glyphs.length) | 0], i * 14, y);
        cols[i] = y > matrixCanvas.height + Math.random() * 40 ? 0 : y + 14;
      });
      matrixRaf = requestAnimationFrame(draw);
    }
    draw();
    setTimeout(() => { if (matrixOn) toggleMatrix(); }, 8000);
  }

  console.log("%c kayes/root ", "background:#05070D;color:#22D3EE;padding:4px 8px;border:1px solid #22D3EE", "curious? try the terminal or ⌘K · github.com/kayesroot");

  function escapeHtml(str) {
    return String(str).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
  }
})();
