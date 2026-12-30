/* ==========================================================================
   과학 수업 발표자료실 — Portal Interactive Engine (v3.1 Luminous Observatory)
   - Single #liteModeBtn binding (zero duplicate creation)
   - Dark-first cinematic theme with toggle
   - Background-only smoothed mouse parallax (--px / --py, zero text wobble)
   - Multi-depth ambient hero canvas (stars + constellation + orbital arcs)
   - Auto-paused CSS & Canvas animations when tab is hidden / off-screen / lite
   - 3D specimen tilt, card tilt + glass spotlight (--spot-x / --spot-y)
   - Sliding grade pill indicator, search (/), overview & authoring modals
   ========================================================================== */

(() => {
  "use strict";

  const THEME_KEY = "science-deck-theme";
  const LITE_KEY = "science-deck-lite";
  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const prefersReduced = () => reducedMotionQuery.matches;

  function loadLiteMode() {
    try {
      const q = new URLSearchParams(window.location.search).get("lite");
      if (q === "1" || q === "true") {
        localStorage.setItem(LITE_KEY, "1");
        return true;
      }
      if (q === "0" || q === "false") {
        localStorage.setItem(LITE_KEY, "0");
        return false;
      }
    } catch {}
    try { return localStorage.getItem(LITE_KEY) === "1"; } catch { return false; }
  }

  let liteMode = loadLiteMode();
  let heroCanvasController = null;
  let parallaxController = null;

  const state = {
    lessons: [],
    grade: "all",
    subject: "all",
    query: "",
    lastFocused: null,
  };

  const htmlEl = document.documentElement;
  const heroEl = document.querySelector(".hero");
  const heroCanvas = document.getElementById("heroCanvas");
  const specimen3d = document.getElementById("specimen3d");
  const themeToggleBtn = document.getElementById("themeToggleBtn");
  const liteModeBtn = document.getElementById("liteModeBtn");
  const openGuideBtn = document.getElementById("openGuideBtn");
  const heroGuideBtn = document.getElementById("heroGuideBtn");
  const searchInput = document.getElementById("searchInput");
  const subjectSelect = document.getElementById("subjectSelect");
  const gradePillsWrap = document.getElementById("gradePills");
  const pillIndicator = document.getElementById("pillIndicator");
  const resetFiltersBtn = document.getElementById("resetFiltersBtn");
  const resultCount = document.getElementById("resultCount");
  const cardsGrid = document.getElementById("cardsGrid");
  const emptyState = document.getElementById("emptyState");
  const emptyTitle = document.getElementById("emptyTitle");
  const emptyDesc = document.getElementById("emptyDesc");
  const emptyAction = document.getElementById("emptyAction");
  const portalModal = document.getElementById("portalModal");
  const modalTitle = document.getElementById("modalTitle");
  const modalBody = document.getElementById("modalBody");
  const modalFooter = document.getElementById("modalFooter");
  const modalCloseBtn = document.getElementById("modalCloseBtn");

  // Shared smoothed background parallax state (read by CSS vars & hero canvas)
  const parallax = { targetX: 0, targetY: 0, curX: 0, curY: 0 };

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeUrl(url) {
    const val = String(url ?? "").trim();
    if (!val || /^(javascript|data|vbscript):/i.test(val)) return "#";
    return val;
  }

  // ---------- Tab Visibility (pause CSS animations when hidden) ----------
  function syncTabHidden() {
    htmlEl.classList.toggle("is-tab-hidden", document.hidden);
    if (document.hidden) {
      heroCanvasController?.stop();
      parallaxController?.stop();
    } else if (!liteMode && !prefersReduced()) {
      heroCanvasController?.start();
    }
  }
  document.addEventListener("visibilitychange", syncTabHidden);

  // ---------- Theme (Dark Default) ----------
  function applyTheme(theme) {
    const next = theme === "light" ? "light" : "dark";
    htmlEl.setAttribute("data-theme", next);
    try { localStorage.setItem(THEME_KEY, next); } catch {}
    if (themeToggleBtn) {
      const isDark = next === "dark";
      themeToggleBtn.setAttribute("aria-pressed", String(isDark));
      themeToggleBtn.setAttribute("aria-label", isDark ? "라이트 모드로 전환" : "다크 모드로 전환");
      const label = themeToggleBtn.querySelector(".theme-label");
      if (label) label.textContent = isDark ? "라이트" : "다크";
    }
  }

  function initTheme() {
    let saved = null;
    try { saved = localStorage.getItem(THEME_KEY); } catch {}
    if (saved === "light" || saved === "dark") applyTheme(saved);
    else applyTheme("dark");
  }

  themeToggleBtn?.addEventListener("click", () => {
    const next = htmlEl.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
  });

  // ---------- Single Lite Mode Control ----------
  function applyLiteMode(enabled, persist = true) {
    liteMode = Boolean(enabled);
    htmlEl.classList.toggle("is-lite", liteMode);
    if (persist) {
      try { localStorage.setItem(LITE_KEY, liteMode ? "1" : "0"); } catch {}
    }
    if (liteModeBtn) {
      liteModeBtn.classList.toggle("is-lite-on", liteMode);
      liteModeBtn.setAttribute("aria-pressed", String(liteMode));
      liteModeBtn.textContent = liteMode ? "안전모드 ON" : "안전모드";
      liteModeBtn.setAttribute("aria-label", liteMode ? "저사양 안전 모드 끄기" : "저사양 안전 모드 켜기");
    }
    if (liteMode) {
      heroCanvasController?.stop();
      parallaxController?.reset();
    } else {
      heroCanvasController?.start();
    }
  }

  liteModeBtn?.addEventListener("click", () => applyLiteMode(!liteMode));

  // ---------- Background-Only Mouse Parallax (--px / --py) ----------
  function initParallax() {
    let rafId = null;

    function applyVars() {
      htmlEl.style.setProperty("--px", parallax.curX.toFixed(4));
      htmlEl.style.setProperty("--py", parallax.curY.toFixed(4));
    }

    function step() {
      if (document.hidden || liteMode || prefersReduced()) {
        rafId = null;
        return;
      }
      parallax.curX += (parallax.targetX - parallax.curX) * 0.08;
      parallax.curY += (parallax.targetY - parallax.curY) * 0.08;
      applyVars();
      if (
        Math.abs(parallax.targetX - parallax.curX) > 0.001 ||
        Math.abs(parallax.targetY - parallax.curY) > 0.001
      ) {
        rafId = window.requestAnimationFrame(step);
      } else {
        parallax.curX = parallax.targetX;
        parallax.curY = parallax.targetY;
        applyVars();
        rafId = null;
      }
    }

    function kick() {
      if (!rafId && !document.hidden && !liteMode && !prefersReduced()) {
        rafId = window.requestAnimationFrame(step);
      }
    }

    function stop() {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    function reset() {
      stop();
      parallax.targetX = 0;
      parallax.targetY = 0;
      parallax.curX = 0;
      parallax.curY = 0;
      applyVars();
    }

    parallaxController = { stop, reset };
    applyVars();

    window.addEventListener("pointermove", (e) => {
      if (prefersReduced() || liteMode || document.hidden || e.pointerType === "touch") return;
      const vw = Math.max(1, window.innerWidth);
      const vh = Math.max(1, window.innerHeight);
      parallax.targetX = Math.max(-1, Math.min(1, (e.clientX / vw) * 2 - 1));
      parallax.targetY = Math.max(-1, Math.min(1, (e.clientY / vh) * 2 - 1));
      kick();
    }, { passive: true });

    window.addEventListener("pointerleave", () => {
      parallax.targetX = 0;
      parallax.targetY = 0;
      kick();
    }, { passive: true });
  }

  // ---------- Scroll Progress ----------
  let scrollTicking = false;
  function updateScrollProgress() {
    scrollTicking = false;
    const scrollY = window.scrollY || window.pageYOffset || 0;
    const docHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const p = Math.min(1, Math.max(0, scrollY / docHeight));
    htmlEl.style.setProperty("--scroll-p", p.toFixed(4));
  }
  window.addEventListener("scroll", () => {
    if (!scrollTicking) {
      scrollTicking = true;
      window.requestAnimationFrame(updateScrollProgress);
    }
  }, { passive: true });

  // ---------- Scroll Reveal ----------
  function initReveals() {
    const items = document.querySelectorAll(".reveal");
    if (!items.length) return;
    if (prefersReduced() || liteMode || !("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    items.forEach((el) => io.observe(el));
  }

  // ---------- Hero Specimen 3D Tilt ----------
  function initSpecimenTilt() {
    if (!heroEl || !specimen3d) return;
    heroEl.addEventListener("pointermove", (e) => {
      if (prefersReduced() || liteMode || e.pointerType === "touch") return;
      const rect = heroEl.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      specimen3d.style.setProperty("--ry", `${(nx * 14 - 4).toFixed(2)}deg`);
      specimen3d.style.setProperty("--rx", `${(-ny * 10 + 3).toFixed(2)}deg`);
    }, { passive: true });
    heroEl.addEventListener("pointerleave", () => {
      specimen3d.style.setProperty("--rx", "4deg");
      specimen3d.style.setProperty("--ry", "-7deg");
    });
  }

  // ---------- Multi-Depth Hero Ambient Canvas ----------
  function initHeroCanvas() {
    if (!heroCanvas || !heroEl) return;
    const ctx = heroCanvas.getContext("2d");
    if (!ctx) return;

    let rafId = null;
    let isVisible = true;
    let w = 0;
    let h = 0;
    let stars = [];
    let nodes = [];
    let t = 0;

    function createScene() {
      const starCount = w < 700 ? 28 : 54;
      stars = Array.from({ length: starCount }, (_, i) => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 0.7 + (i % 3) * 0.55,
        depth: 0.3 + Math.random() * 0.7,
        phase: Math.random() * Math.PI * 2,
        speed: 0.015 + Math.random() * 0.025,
      }));

      const count = w < 700 ? 20 : 38;
      nodes = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.22,
        vy: (Math.random() - 0.5) * 0.18,
        r: 1.4 + (i % 4) * 0.85,
        depth: 0.75 + (i % 3) * 0.25,
        phase: Math.random() * Math.PI * 2,
      }));
    }

    function resize() {
      const rect = heroEl.getBoundingClientRect();
      w = Math.max(1, Math.floor(rect.width));
      h = Math.max(1, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      heroCanvas.width = Math.floor(w * dpr);
      heroCanvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      createScene();
    }

    function draw() {
      t += 1;
      ctx.clearRect(0, 0, w, h);
      const isDark = htmlEl.getAttribute("data-theme") !== "light";
      const rgb = isDark ? "90, 176, 255" : "20, 88, 214";
      const rgb2 = isDark ? "46, 230, 197" : "10, 143, 126";
      const rgb3 = isDark ? "253, 224, 71" : "199, 107, 6";
      const alphaScale = isDark ? 1 : 0.62;
      const px = parallax.curX;
      const py = parallax.curY;

      // Subtle drifting orbital curves (deep layer)
      ctx.save();
      ctx.translate(w * 0.5 + px * -10, h * 0.5 + py * -8);
      ctx.rotate(t * 0.00045);
      ctx.strokeStyle = `rgba(${rgb}, ${(0.10 * alphaScale).toFixed(3)})`;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.ellipse(0, 0, w * 0.44, h * 0.30, -0.26, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = `rgba(${rgb2}, ${(0.08 * alphaScale).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(0, 0, w * 0.34, h * 0.22, 0.36, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Far twinkling stars (gentle parallax)
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const sx = (s.x + px * -14 * s.depth + w) % w;
        const sy = (s.y + py * -10 * s.depth + h) % h;
        const tw = 0.42 + 0.58 * (0.5 + 0.5 * Math.sin(t * s.speed + s.phase));
        const col = i % 5 === 0 ? rgb3 : i % 3 === 0 ? rgb2 : "235, 244, 255";
        ctx.fillStyle = `rgba(${isDark ? col : rgb}, ${(tw * (isDark ? 0.58 : 0.28)).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Mid constellation nodes (stronger parallax)
      const projected = new Array(nodes.length);
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < -12) n.x = w + 12;
        if (n.x > w + 12) n.x = -12;
        if (n.y < -12) n.y = h + 12;
        if (n.y > h + 12) n.y = -12;
        projected[i] = {
          x: n.x + px * -22 * n.depth,
          y: n.y + py * -16 * n.depth,
          r: n.r,
          phase: n.phase,
        };
      }

      for (let i = 0; i < projected.length; i++) {
        const p = projected[i];
        for (let j = i + 1; j < projected.length; j++) {
          const q = projected[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 142 * 142) {
            const a = (1 - Math.sqrt(d2) / 142) * (isDark ? 0.22 : 0.14);
            ctx.strokeStyle = `rgba(${rgb}, ${a.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
        }
        const glow = 0.72 + Math.sin(t * 0.025 + p.phase) * 0.28;
        ctx.fillStyle = `rgba(${i % 3 === 0 ? rgb2 : rgb}, ${((isDark ? 0.72 : 0.42) * glow).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function loop() {
      if (!isVisible || document.hidden || prefersReduced() || liteMode) {
        rafId = null;
        return;
      }
      draw();
      rafId = window.requestAnimationFrame(loop);
    }

    function start() {
      if (!prefersReduced() && !liteMode && isVisible && !document.hidden && !rafId) {
        rafId = window.requestAnimationFrame(loop);
      }
    }

    function stop() {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    heroCanvasController = { start, stop };
    resize();
    window.addEventListener("resize", resize, { passive: true });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) start();
        else stop();
      }, { threshold: 0.02 }).observe(heroEl);
    }
    start();
  }

  // ---------- Pill Indicator ----------
  function movePillIndicator() {
    if (!gradePillsWrap || !pillIndicator) return;
    const active = gradePillsWrap.querySelector('.pill-btn[aria-pressed="true"]');
    if (!active) return;
    const wrapRect = gradePillsWrap.getBoundingClientRect();
    const btnRect = active.getBoundingClientRect();
    pillIndicator.style.width = `${Math.round(btnRect.width)}px`;
    pillIndicator.style.transform = `translate3d(${Math.round(btnRect.left - wrapRect.left - 4)}px, 0, 0)`;
  }

  // ---------- Cards ----------
  function coverSvgArt(theme) {
    if (theme === "teal") {
      return `<svg class="cover-art" viewBox="0 0 400 225" fill="none" aria-hidden="true">
        <path d="M-10 150 Q 90 60 190 140 T 410 110" stroke="rgba(255,255,255,0.42)" stroke-width="1.6"/>
        <circle cx="315" cy="74" r="38" stroke="rgba(94,234,212,0.52)" stroke-width="1.3"/>
      </svg>`;
    }
    if (theme === "amber") {
      return `<svg class="cover-art" viewBox="0 0 400 225" fill="none" aria-hidden="true">
        <polygon points="310,24 385,155 235,155" stroke="rgba(254,240,138,0.48)" stroke-width="1.5"/>
        <circle cx="310" cy="112" r="24" stroke="rgba(255,255,255,0.34)" stroke-width="1.2"/>
      </svg>`;
    }
    return `<svg class="cover-art" viewBox="0 0 400 225" fill="none" aria-hidden="true">
      <ellipse cx="320" cy="100" rx="88" ry="32" transform="rotate(-24 320 100)" stroke="rgba(147,197,253,0.52)" stroke-width="1.4"/>
      <ellipse cx="320" cy="100" rx="64" ry="22" transform="rotate(34 320 100)" stroke="rgba(94,234,212,0.46)" stroke-width="1.3"/>
      <circle cx="320" cy="100" r="6" fill="#fde68a"/>
    </svg>`;
  }

  function populateSubjects() {
    if (!subjectSelect) return;
    const subjects = [...new Set(state.lessons.map((i) => i.subject).filter(Boolean))].sort();
    subjectSelect.innerHTML =
      '<option value="all">과목 전체</option>' +
      subjects.map((s) => `<option value="${escapeHtml(s)}">${escapeHtml(s)}</option>`).join("");
  }

  function getFilteredLessons() {
    const q = state.query.trim().toLowerCase();
    return state.lessons.filter((item) => {
      if (state.grade !== "all" && item.grade !== state.grade) return false;
      if (state.subject !== "all" && item.subject !== state.subject) return false;
      if (!q) return true;
      const hay = [item.title, item.grade, item.subject, item.summary, ...(Array.isArray(item.tags) ? item.tags : [])]
        .join(" ").toLowerCase();
      return hay.includes(q);
    });
  }

  function bindCardTilt(card) {
    card.addEventListener("pointermove", (e) => {
      if (prefersReduced() || liteMode || e.pointerType === "touch") return;
      const r = card.getBoundingClientRect();
      const pxPct = ((e.clientX - r.left) / r.width) * 100;
      const pyPct = ((e.clientY - r.top) / r.height) * 100;
      const nx = pxPct / 100 - 0.5;
      const ny = pyPct / 100 - 0.5;
      card.style.setProperty("--cry", `${(nx * 5).toFixed(2)}deg`);
      card.style.setProperty("--crx", `${(-ny * 4).toFixed(2)}deg`);
      card.style.setProperty("--spot-x", `${pxPct.toFixed(1)}%`);
      card.style.setProperty("--spot-y", `${pyPct.toFixed(1)}%`);
    }, { passive: true });
    card.addEventListener("pointerleave", () => {
      card.style.setProperty("--crx", "0deg");
      card.style.setProperty("--cry", "0deg");
    });
  }

  function renderCards() {
    if (!cardsGrid || !emptyState || !resultCount) return;
    const filtered = getFilteredLessons();
    resultCount.textContent = `총 ${filtered.length}개 자료`;

    if (!filtered.length) {
      cardsGrid.innerHTML = "";
      emptyState.hidden = false;
      emptyTitle.textContent = state.lessons.length ? "조건에 맞는 발표자료가 없습니다" : "등록된 발표자료가 없습니다";
      emptyDesc.textContent = state.lessons.length
        ? "선택한 학년·과목 필터나 검색어를 초기화해 다시 확인해 보세요."
        : "data/lessons.json에 새 발표자료를 추가하면 자동으로 표시됩니다.";
      return;
    }

    emptyState.hidden = true;
    cardsGrid.innerHTML = filtered.map((item) => {
      const href = safeUrl(item.url);
      const printHref = href.includes("?") ? `${href}&print=1` : `${href}?print=1`;
      const theme = ["cobalt", "teal", "amber", "slate"].includes(item.coverTheme) ? item.coverTheme : "cobalt";
      const tags = Array.isArray(item.tags) ? item.tags : [];
      return `
        <article class="deck-card">
          <a href="${escapeHtml(href)}" class="card-cover" data-cover="${theme}">
            ${coverSvgArt(theme)}
            <div class="cover-top">
              <div class="cover-badges">
                ${item.isExample ? '<span class="cover-pill cover-pill-example">예시</span>' : ""}
                <span class="cover-pill">${escapeHtml(item.grade)} · ${escapeHtml(item.subject)}</span>
              </div>
              <span class="cover-count">${Number(item.slideCount) || 0}장</span>
            </div>
            <div class="cover-title-preview">${escapeHtml(item.title)}</div>
            <div class="cover-bottom">
              <span class="cover-count">1920×1080 STAGE</span>
              <span class="cover-count">열기 →</span>
            </div>
          </a>
          <div class="card-body">
            <div class="card-meta-row">
              <span>${escapeHtml(item.subject)} · ${escapeHtml(item.grade)}</span>
              <span>업데이트 ${escapeHtml(item.updated || "-")}</span>
            </div>
            <p class="card-summary">${escapeHtml(item.summary)}</p>
            ${tags.length ? `<div class="card-tags">${tags.map((t) => `<span class="tag-chip">#${escapeHtml(t)}</span>`).join("")}</div>` : ""}
            <div class="card-actions">
              <a class="btn btn-primary btn-sm" href="${escapeHtml(href)}">바로 발표하기</a>
              <button type="button" class="btn btn-sm" data-overview-id="${escapeHtml(item.id)}">개요 보기</button>
              <a class="btn btn-sm" href="${escapeHtml(printHref)}">인쇄·PDF</a>
            </div>
          </div>
        </article>`;
    }).join("");

    cardsGrid.querySelectorAll(".deck-card").forEach(bindCardTilt);
    cardsGrid.querySelectorAll("[data-overview-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = state.lessons.find((l) => l.id === btn.dataset.overviewId);
        if (target) openOverviewModal(target);
      });
    });
  }

  function setGrade(grade) {
    state.grade = grade;
    gradePillsWrap?.querySelectorAll(".pill-btn").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.grade === grade));
    });
    movePillIndicator();
    renderCards();
  }

  function resetFilters() {
    state.grade = "all";
    state.subject = "all";
    state.query = "";
    if (searchInput) searchInput.value = "";
    if (subjectSelect) subjectSelect.value = "all";
    setGrade("all");
  }

  // ---------- Modals ----------
  function openModal(title, bodyHtml, footerHtml) {
    if (!portalModal) return;
    state.lastFocused = document.activeElement;
    modalTitle.textContent = title;
    modalBody.innerHTML = bodyHtml;
    modalFooter.innerHTML = footerHtml;
    portalModal.hidden = false;
    document.body.style.overflow = "hidden";
    modalCloseBtn?.focus();
  }

  function closeModal() {
    if (!portalModal || portalModal.hidden) return;
    portalModal.hidden = true;
    document.body.style.overflow = "";
    state.lastFocused?.focus?.();
  }

  function openOverviewModal(item) {
    const href = safeUrl(item.url);
    const printHref = href.includes("?") ? `${href}&print=1` : `${href}?print=1`;
    const objectives = Array.isArray(item.objectives) ? item.objectives : [];
    const slides = Array.isArray(item.slides) ? item.slides : [];
    const parts = [`<div class="modal-section"><p style="margin:0;color:var(--ink-2)">${escapeHtml(item.summary)}</p></div>`];
    if (objectives.length) {
      parts.push(`<div class="modal-section"><h3>학습 목표</h3><ul class="modal-list">${objectives.map((o) => `<li>${escapeHtml(o)}</li>`).join("")}</ul></div>`);
    }
    if (slides.length) {
      parts.push(`<div class="modal-section"><h3>슬라이드 구성 (${slides.length}장)</h3><ol class="modal-list">${slides.map((s) => `<li>${escapeHtml(s)}</li>`).join("")}</ol></div>`);
    }
    if (item.teacherTip) {
      parts.push(`<div class="modal-tip"><strong>수업 운영 메모:</strong> ${escapeHtml(item.teacherTip)}</div>`);
    }
    openModal(
      item.title,
      parts.join(""),
      `<a class="btn btn-sm" href="${escapeHtml(printHref)}">인쇄·PDF 열기</a>
       <a class="btn btn-primary btn-sm" href="${escapeHtml(href)}">바로 발표하기</a>`
    );
  }

  function openGuideModal() {
    const body = `
      <div class="modal-section">
        <h3>1. v2.0 마스터 템플릿 복사</h3>
        <ul class="modal-list">
          <li><code>templates/slide-deck-template.html</code> (5구간 10장)을 <code>lessons/&lt;단원명&gt;/index.html</code>로 복사합니다.</li>
          <li><code>../assets/</code> 상대 경로를 <code>../../assets/</code>로 바꿉니다.</li>
          <li><code>&lt;body data-subject="physics|chemistry|biology|earth|general"&gt;</code>으로 과목 톤을 지정합니다.</li>
        </ul>
      </div>
      <div class="modal-section">
        <h3>2. 검증 및 배포</h3>
        <pre class="modal-code">python3 scripts/pages_tool.py add-lesson --slug unit-slug --grade 중2 --subject 물리 --title "수업 제목" --summary "한 줄 요약"
python3 scripts/pages_tool.py validate</pre>
      </div>
      <div class="modal-tip">
        <strong>오버플로 진단:</strong> 어떤 발표자료든 URL 뒤에 <code>?debug=1</code>을 붙이면 1920×1080 경계 이탈과 카드 넘침을 즉시 검사합니다.
      </div>`;
    openModal(
      "새 발표자료 제작 안내",
      body,
      `<a class="btn btn-sm" href="templates/slide-deck-template.html">템플릿 보기</a>
       <button type="button" class="btn btn-primary btn-sm" id="guideOkBtn">확인</button>`
    );
    document.getElementById("guideOkBtn")?.addEventListener("click", closeModal);
  }

  // ---------- Events ----------
  openGuideBtn?.addEventListener("click", openGuideModal);
  heroGuideBtn?.addEventListener("click", openGuideModal);
  modalCloseBtn?.addEventListener("click", closeModal);
  portalModal?.addEventListener("click", (e) => { if (e.target === portalModal) closeModal(); });
  gradePillsWrap?.addEventListener("click", (e) => {
    const btn = e.target.closest(".pill-btn");
    if (btn) setGrade(btn.dataset.grade || "all");
  });
  subjectSelect?.addEventListener("change", () => { state.subject = subjectSelect.value || "all"; renderCards(); });
  searchInput?.addEventListener("input", () => { state.query = searchInput.value || ""; renderCards(); });
  resetFiltersBtn?.addEventListener("click", resetFilters);
  emptyAction?.addEventListener("click", resetFilters);
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { closeModal(); return; }
    if (e.key === "/" && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || "")) {
      e.preventDefault();
      searchInput?.focus();
    }
  });
  window.addEventListener("resize", movePillIndicator, { passive: true });

  async function loadLessons() {
    try {
      const res = await fetch("data/lessons.json", { cache: "no-cache" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      state.lessons = Array.isArray(data) ? data : [];
    } catch {
      state.lessons = [];
    }
    populateSubjects();
    renderCards();
    window.requestAnimationFrame(movePillIndicator);
  }

  // Boot
  initTheme();
  applyLiteMode(liteMode, false);
  initParallax();
  updateScrollProgress();
  initReveals();
  initSpecimenTilt();
  initHeroCanvas();
  syncTabHidden();
  movePillIndicator();
  loadLessons();
})();
