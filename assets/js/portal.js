/* ==========================================================================
   과학 수업 발표자료실 — Portal Interactive Engine
   Features:
   - Interactive Hero Canvas (orbital wave & constellation nodes)
   - Automatic pause when off-screen, tab hidden, or prefers-reduced-motion
   - Scroll-linked progress bar & hero parallax (rAF throttled)
   - 3D perspective tilt on hero specimen & deck cards
   - Sliding grade pill indicator + View Transitions API (with fallback)
   - Theme toggle with circular View Transition reveal
   - Accessible overview & authoring guide modals
   ========================================================================== */

(() => {
  "use strict";

  const THEME_KEY = "science-deck-theme";
  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const prefersReduced = () => reducedMotionQuery.matches;

  const state = {
    lessons: [],
    grade: "all",
    subject: "all",
    query: "",
    lastFocused: null,
  };

  // DOM refs
  const htmlEl = document.documentElement;
  const headerEl = document.querySelector(".site-header");
  const heroEl = document.querySelector(".hero");
  const heroCanvas = document.getElementById("heroCanvas");
  const specimen3d = document.getElementById("specimen3d");
  const themeToggleBtn = document.getElementById("themeToggleBtn");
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

  // ---------- Helpers ----------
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

  function withViewTransition(fn, isThemeReveal = false, originEl = null) {
    if (prefersReduced() || typeof document.startViewTransition !== "function") {
      fn();
      return;
    }
    if (isThemeReveal) {
      let x = window.innerWidth - 48;
      let y = 32;
      if (originEl) {
        const rect = originEl.getBoundingClientRect();
        x = rect.left + rect.width / 2;
        y = rect.top + rect.height / 2;
      }
      const maxR = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );
      htmlEl.style.setProperty("--vt-x", `${x}px`);
      htmlEl.style.setProperty("--vt-y", `${y}px`);
      htmlEl.style.setProperty("--vt-r", `${Math.ceil(maxR)}px`);
      htmlEl.classList.add("vt-theme-running");
    }
    const vt = document.startViewTransition(() => fn());
    if (isThemeReveal) {
      vt.finished.finally(() => {
        htmlEl.classList.remove("vt-theme-running");
      });
    }
  }

  // ---------- Theme ----------
  function applyTheme(theme) {
    const next = theme === "dark" ? "dark" : "light";
    htmlEl.setAttribute("data-theme", next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // ignore storage errors
    }
    if (themeToggleBtn) {
      const isDark = next === "dark";
      themeToggleBtn.setAttribute("aria-pressed", String(isDark));
      themeToggleBtn.setAttribute("aria-label", isDark ? "라이트 모드로 전환" : "다크 모드로 전환");
      const label = themeToggleBtn.querySelector(".theme-label");
      if (label) label.textContent = isDark ? "라이트" : "다크";
      const icon = themeToggleBtn.querySelector("svg");
      if (icon) {
        icon.innerHTML = isDark
          ? '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>'
          : '<circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"></path>';
      }
    }
  }

  function initTheme() {
    let saved = null;
    try {
      saved = localStorage.getItem(THEME_KEY);
    } catch {
      saved = null;
    }
    if (saved === "light" || saved === "dark") {
      applyTheme(saved);
    } else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      applyTheme("dark");
    } else {
      applyTheme("light");
    }
  }

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", () => {
      const next = htmlEl.getAttribute("data-theme") === "dark" ? "light" : "dark";
      withViewTransition(() => applyTheme(next), true, themeToggleBtn);
    });
  }

  // ---------- Scroll-linked Motion ----------
  let scrollTicking = false;
  function updateScrollEffects() {
    scrollTicking = false;
    const scrollY = window.scrollY || window.pageYOffset || 0;
    const docHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const p = Math.min(1, Math.max(0, scrollY / docHeight));
    htmlEl.style.setProperty("--scroll-p", p.toFixed(4));

    if (headerEl) {
      headerEl.classList.toggle("is-scrolled", scrollY > 12);
    }
    if (heroEl && !prefersReduced()) {
      const heroH = Math.max(1, heroEl.offsetHeight);
      const hp = Math.min(1, Math.max(0, scrollY / heroH));
      heroEl.style.setProperty("--hero-scroll", hp.toFixed(4));
    }
  }
  window.addEventListener("scroll", () => {
    if (!scrollTicking) {
      scrollTicking = true;
      window.requestAnimationFrame(updateScrollEffects);
    }
  }, { passive: true });

  // ---------- Reveal on Scroll ----------
  function initReveals() {
    const items = document.querySelectorAll(".reveal");
    if (!items.length) return;
    if (prefersReduced() || !("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const io = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -30px 0px" }
    );
    items.forEach((el) => io.observe(el));
  }

  // ---------- Hero 3D Specimen Tilt ----------
  function initSpecimenTilt() {
    if (!heroEl || !specimen3d) return;
    heroEl.addEventListener("pointermove", (e) => {
      if (prefersReduced() || e.pointerType === "touch") return;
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

  // ---------- Hero Observatory Canvas (Low-End Friendly) ----------
  function initHeroCanvas() {
    if (!heroCanvas || !heroEl) return;
    const ctx = heroCanvas.getContext("2d");
    if (!ctx) return;

    let rafId = null;
    let isVisible = true;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let pointerX = 0.5;
    let pointerY = 0.5;
    let nodes = [];
    let t = 0;

    function createNodes() {
      const count = width < 700 ? 24 : 44;
      nodes = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.28,
        vy: (Math.random() - 0.5) * 0.24,
        r: 1.4 + (i % 4) * 0.85,
        phase: Math.random() * Math.PI * 2,
      }));
    }

    function resize() {
      const rect = heroEl.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      heroCanvas.width = Math.floor(width * dpr);
      heroCanvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      createNodes();
      if (prefersReduced()) drawFrame(0);
    }

    function getPalette() {
      const isDark = htmlEl.getAttribute("data-theme") === "dark";
      return isDark
        ? {
            node: "rgba(130, 195, 255, 0.72)",
            teal: "rgba(45, 212, 191, 0.65)",
            amber: "rgba(251, 191, 36, 0.55)",
            link: "rgba(110, 175, 255,",
            orbit: "rgba(120, 180, 255, 0.14)",
            wave: "rgba(45, 212, 191, 0.16)",
          }
        : {
            node: "rgba(20, 86, 217, 0.42)",
            teal: "rgba(12, 138, 123, 0.42)",
            amber: "rgba(194, 106, 10, 0.36)",
            link: "rgba(20, 86, 217,",
            orbit: "rgba(20, 86, 217, 0.10)",
            wave: "rgba(12, 138, 123, 0.12)",
          };
    }

    function drawFrame(step) {
      t += step;
      const pal = getPalette();
      ctx.clearRect(0, 0, width, height);

      // Subtle harmonic science wave lines
      ctx.lineWidth = 1.25;
      for (let w = 0; w < 2; w++) {
        ctx.beginPath();
        ctx.strokeStyle = w === 0 ? pal.wave : pal.orbit;
        const baseY = height * (w === 0 ? 0.74 : 0.68);
        const amp = w === 0 ? 22 : 16;
        const freq = w === 0 ? 0.0052 : 0.004;
        for (let x = 0; x <= width; x += 24) {
          const y = baseY + Math.sin(x * freq + t * (0.012 + w * 0.005) + pointerX * 1.4) * amp;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      // Faint orbital ellipse centered behind hero right side
      const ox = width * 0.74 + (pointerX - 0.5) * 18;
      const oy = height * 0.46 + (pointerY - 0.5) * 14;
      ctx.save();
      ctx.translate(ox, oy);
      ctx.rotate(-0.28 + Math.sin(t * 0.004) * 0.04);
      ctx.strokeStyle = pal.orbit;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(0, 0, Math.min(width * 0.28, 300), Math.min(height * 0.22, 120), 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.rotate(0.56);
      ctx.beginPath();
      ctx.ellipse(0, 0, Math.min(width * 0.23, 240), Math.min(height * 0.16, 92), 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Update & draw nodes + links
      const linkDist = width < 700 ? 105 : 140;
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (!prefersReduced()) {
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < -10) n.x = width + 10;
          if (n.x > width + 10) n.x = -10;
          if (n.y < -10) n.y = height + 10;
          if (n.y > height + 10) n.y = -10;
        }

        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const dx = n.x - m.x;
          const dy = n.y - m.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < linkDist * linkDist) {
            const alpha = (1 - Math.sqrt(d2) / linkDist) * 0.24;
            ctx.strokeStyle = `${pal.link} ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.stroke();
          }
        }

        const pulse = 0.78 + Math.sin(t * 0.03 + n.phase) * 0.22;
        ctx.fillStyle = i % 7 === 0 ? pal.amber : i % 3 === 0 ? pal.teal : pal.node;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r * pulse, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function loop() {
      if (!isVisible || document.hidden || prefersReduced()) {
        rafId = null;
        return;
      }
      drawFrame(1);
      rafId = window.requestAnimationFrame(loop);
    }

    function start() {
      if (prefersReduced()) {
        drawFrame(0);
        return;
      }
      if (!rafId && isVisible && !document.hidden) {
        rafId = window.requestAnimationFrame(loop);
      }
    }

    function stop() {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    resize();
    window.addEventListener("resize", () => {
      resize();
    }, { passive: true });

    heroEl.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      const rect = heroEl.getBoundingClientRect();
      pointerX = (e.clientX - rect.left) / Math.max(1, rect.width);
      pointerY = (e.clientY - rect.top) / Math.max(1, rect.height);
    }, { passive: true });

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stop();
      else start();
    });

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          isVisible = entries[0]?.isIntersecting ?? true;
          heroEl.classList.toggle("is-offscreen", !isVisible);
          if (isVisible) start();
          else stop();
        },
        { threshold: 0.02 }
      );
      io.observe(heroEl);
    } else {
      start();
    }

    if (typeof reducedMotionQuery.addEventListener === "function") {
      reducedMotionQuery.addEventListener("change", () => {
        if (prefersReduced()) {
          stop();
          drawFrame(0);
        } else {
          start();
        }
      });
    }

    // Repaint once on theme change when reduced-motion is on
    const mo = new MutationObserver(() => {
      if (prefersReduced() || !rafId) drawFrame(0);
    });
    mo.observe(htmlEl, { attributes: true, attributeFilter: ["data-theme"] });
  }

  // ---------- Sliding Grade Pill Indicator ----------
  function movePillIndicator() {
    if (!gradePillsWrap || !pillIndicator) return;
    const active = gradePillsWrap.querySelector('.pill-btn[aria-pressed="true"]');
    if (!active) return;
    const wrapRect = gradePillsWrap.getBoundingClientRect();
    const btnRect = active.getBoundingClientRect();
    const left = btnRect.left - wrapRect.left + gradePillsWrap.scrollLeft - 4;
    pillIndicator.style.width = `${Math.round(btnRect.width)}px`;
    pillIndicator.style.transform = `translate3d(${Math.round(left)}px, 0, 0)`;
  }

  // ---------- Card Art SVG ----------
  function coverSvgArt(theme) {
    if (theme === "teal") {
      return `<svg class="cover-art" viewBox="0 0 400 225" fill="none" aria-hidden="true">
        <path d="M-10 150 Q 90 60 190 140 T 410 110" stroke="rgba(255,255,255,0.4)" stroke-width="1.6"/>
        <path d="M-10 175 Q 110 95 210 165 T 410 135" stroke="rgba(94,234,212,0.5)" stroke-width="1.4"/>
        <circle cx="315" cy="70" r="38" stroke="rgba(255,255,255,0.28)" stroke-width="1.2"/>
        <circle cx="315" cy="70" r="5" fill="#5eead4"/>
      </svg>`;
    }
    if (theme === "amber") {
      return `<svg class="cover-art" viewBox="0 0 400 225" fill="none" aria-hidden="true">
        <polygon points="310,24 385,155 235,155" stroke="rgba(254,240,138,0.45)" stroke-width="1.5"/>
        <circle cx="310" cy="112" r="24" stroke="rgba(255,255,255,0.3)" stroke-width="1.2"/>
        <line x1="20" y1="185" x2="210" y2="65" stroke="rgba(251,191,36,0.4)" stroke-width="1.2"/>
      </svg>`;
    }
    return `<svg class="cover-art" viewBox="0 0 400 225" fill="none" aria-hidden="true">
      <ellipse cx="320" cy="100" rx="88" ry="32" transform="rotate(-24 320 100)" stroke="rgba(147,197,253,0.52)" stroke-width="1.4"/>
      <ellipse cx="320" cy="100" rx="64" ry="22" transform="rotate(34 320 100)" stroke="rgba(94,234,212,0.46)" stroke-width="1.3"/>
      <circle cx="320" cy="100" r="6" fill="#fde68a"/>
      <circle cx="256" cy="130" r="3" fill="#93c5fd"/>
      <circle cx="372" cy="74" r="3" fill="#5eead4"/>
    </svg>`;
  }

  // ---------- Filtering & Rendering ----------
  function populateSubjects() {
    if (!subjectSelect) return;
    const subjects = [...new Set(state.lessons.map((item) => item.subject).filter(Boolean))].sort();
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
      const hay = [
        item.title,
        item.grade,
        item.subject,
        item.summary,
        ...(Array.isArray(item.tags) ? item.tags : []),
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }

  function bindCardTilt(card) {
    card.addEventListener("pointermove", (e) => {
      if (prefersReduced() || e.pointerType === "touch") return;
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const nx = x / rect.width - 0.5;
      const ny = y / rect.height - 0.5;
      card.style.setProperty("--mx", `${x.toFixed(0)}px`);
      card.style.setProperty("--my", `${y.toFixed(0)}px`);
      card.style.setProperty("--cry", `${(nx * 5).toFixed(2)}deg`);
      card.style.setProperty("--crx", `${(-ny * 4).toFixed(2)}deg`);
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

    if (filtered.length === 0) {
      cardsGrid.innerHTML = "";
      emptyState.hidden = false;
      if (state.lessons.length === 0) {
        emptyTitle.textContent = "등록된 발표자료가 아직 없습니다";
        emptyDesc.textContent = "data/lessons.json에 새 발표자료를 추가하면 이곳에 자동으로 표시됩니다.";
      } else {
        emptyTitle.textContent = "조건에 맞는 발표자료가 없습니다";
        emptyDesc.textContent = "선택한 학년·과목 필터나 검색어를 초기화해 다시 확인해 보세요.";
      }
      return;
    }

    emptyState.hidden = true;
    cardsGrid.innerHTML = filtered
      .map((item, idx) => {
        const href = safeUrl(item.url);
        const printHref = href.includes("?") ? `${href}&print=1` : `${href}?print=1`;
        const coverTheme = ["cobalt", "teal", "amber", "slate"].includes(item.coverTheme)
          ? item.coverTheme
          : "cobalt";
        const tags = Array.isArray(item.tags) ? item.tags : [];
        return `
          <article class="deck-card" style="animation-delay:${Math.min(idx * 65, 320)}ms;view-transition-name:card-${escapeHtml(item.id || idx)}">
            <a href="${escapeHtml(href)}" class="card-cover" data-cover="${coverTheme}" aria-label="${escapeHtml(item.title)} 바로 발표하기">
              ${coverSvgArt(coverTheme)}
              <div class="cover-top">
                <div class="cover-badges">
                  ${item.isExample ? '<span class="cover-pill cover-pill-example">예시</span>' : ""}
                  <span class="cover-pill">${escapeHtml(item.grade)} · ${escapeHtml(item.subject)}</span>
                </div>
                <span class="cover-count">${Number(item.slideCount) || 0}장</span>
              </div>
              <div class="cover-title-preview">${escapeHtml(item.title)}</div>
              <div class="cover-bottom">
                <span class="cover-count">16:9 SLIDE DECK</span>
                <span class="cover-count">열기 →</span>
              </div>
            </a>
            <div class="card-body">
              <div class="card-meta-row">
                <span>${escapeHtml(item.subject)} · ${escapeHtml(item.grade)}</span>
                <span>업데이트 ${escapeHtml(item.updated || "-")}</span>
              </div>
              <p class="card-summary">${escapeHtml(item.summary)}</p>
              ${
                tags.length
                  ? `<div class="card-tags">${tags.map((t) => `<span class="tag-chip">#${escapeHtml(t)}</span>`).join("")}</div>`
                  : ""
              }
              <div class="card-actions">
                <a class="btn btn-primary btn-sm" href="${escapeHtml(href)}">바로 발표하기</a>
                <button type="button" class="btn btn-sm" data-overview-id="${escapeHtml(item.id)}">개요 보기</button>
                <a class="btn btn-sm" href="${escapeHtml(printHref)}">인쇄·PDF</a>
              </div>
            </div>
          </article>`;
      })
      .join("");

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
    if (gradePillsWrap) {
      gradePillsWrap.querySelectorAll(".pill-btn").forEach((btn) => {
        btn.setAttribute("aria-pressed", String(btn.dataset.grade === grade));
      });
      movePillIndicator();
    }
    withViewTransition(() => renderCards());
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
    window.requestAnimationFrame(() => modalCloseBtn?.focus());
  }

  function closeModal() {
    if (!portalModal || portalModal.hidden) return;
    portalModal.hidden = true;
    document.body.style.overflow = "";
    if (state.lastFocused && typeof state.lastFocused.focus === "function") {
      state.lastFocused.focus();
    }
  }

  function openOverviewModal(item) {
    const href = safeUrl(item.url);
    const printHref = href.includes("?") ? `${href}&print=1` : `${href}?print=1`;
    const objectives = Array.isArray(item.objectives) ? item.objectives : [];
    const slides = Array.isArray(item.slides) ? item.slides : [];
    const parts = [];

    parts.push(`<div class="modal-section"><p style="margin:0;color:var(--ink-2)">${escapeHtml(item.summary)}</p></div>`);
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
        <h3>1. 템플릿 복사 및 슬라이드 작성</h3>
        <ul class="modal-list">
          <li><code>templates/slide-deck-template.html</code>을 <code>lessons/&lt;단원명&gt;/index.html</code>로 복사합니다.</li>
          <li>복사한 파일 상단 주석에 따라 상대 경로(<code>../</code> → <code>../../</code>)를 수정합니다.</li>
          <li>각 <code>&lt;section class="slide"&gt;</code>에 <code>data-transition</code>으로 원하는 전환 효과(<code>morph</code>, <code>cube3d</code>, <code>flip3d</code>, <code>mask</code>, <code>iris</code>, <code>particle</code>, <code>slide</code>)를 지정할 수 있습니다.</li>
        </ul>
      </div>
      <div class="modal-section">
        <h3>2. 목록 파일(data/lessons.json)에 등록</h3>
        <pre class="modal-code">{
  "id": "unit-slug",
  "title": "새 수업 제목",
  "grade": "중1",
  "subject": "과학",
  "coverTheme": "teal",
  "slideCount": 8,
  "updated": "2026-12-26",
  "url": "lessons/unit-slug/index.html",
  "summary": "수업 한 줄 요약",
  "tags": ["중1", "단원키워드"]
}</pre>
      </div>
      <div class="modal-tip">
        <strong>CLI 도우미:</strong> 저장소 루트에서 <code>python3 scripts/pages_tool.py add-lesson ...</code>를 실행하면 파일 생성과 목록 등록을 한 번에 할 수 있습니다.
      </div>`;
    openModal(
      "새 발표자료 제작 안내",
      body,
      `<a class="btn btn-sm" href="templates/slide-deck-template.html">템플릿 미리보기</a>
       <button type="button" class="btn btn-primary btn-sm" id="guideOkBtn">확인</button>`
    );
    document.getElementById("guideOkBtn")?.addEventListener("click", closeModal);
  }

  // ---------- Event Bindings ----------
  function bindEvents() {
    openGuideBtn?.addEventListener("click", openGuideModal);
    heroGuideBtn?.addEventListener("click", openGuideModal);
    modalCloseBtn?.addEventListener("click", closeModal);
    portalModal?.addEventListener("click", (e) => {
      if (e.target === portalModal) closeModal();
    });

    gradePillsWrap?.addEventListener("click", (e) => {
      const btn = e.target.closest(".pill-btn");
      if (!btn) return;
      setGrade(btn.dataset.grade || "all");
    });

    subjectSelect?.addEventListener("change", () => {
      state.subject = subjectSelect.value || "all";
      withViewTransition(() => renderCards());
    });

    let searchTimer = null;
    searchInput?.addEventListener("input", () => {
      window.clearTimeout(searchTimer);
      searchTimer = window.setTimeout(() => {
        state.query = searchInput.value || "";
        withViewTransition(() => renderCards());
      }, 90);
    });

    resetFiltersBtn?.addEventListener("click", resetFilters);
    emptyAction?.addEventListener("click", resetFilters);

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeModal();
        return;
      }
      if (
        e.key === "/" &&
        document.activeElement !== searchInput &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        portalModal?.hidden !== false &&
        !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || "")
      ) {
        e.preventDefault();
        searchInput?.focus();
      }
    });

    window.addEventListener("resize", movePillIndicator, { passive: true });
  }

  // ---------- Data Load ----------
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

  // ---------- Boot ----------
  initTheme();
  updateScrollEffects();
  initReveals();
  initSpecimenTilt();
  initHeroCanvas();
  bindEvents();
  movePillIndicator();
  loadLessons();
})();
