/* ==========================================================================
   과학 수업 발표자료실 — Slide Viewer & Transition Engine
   Features:
   - 7 transitions: morph, cube3d, flip3d, mask, iris, particle, slide (+ auto/none)
   - Spam-click / rapid-keypress safe token-based transition state machine
   - Staggered element reveal inside active slide
   - Lightweight canvas particle burst (idle when not transitioning)
   - Overview (O/G), Notes (N), Fullscreen (F), Theme (T), Print (?print=1)
   - Respects prefers-reduced-motion: reduce
   ========================================================================== */

(() => {
  "use strict";

  const THEME_KEY = "science-deck-theme";
  const TRANSITION_KEY = "science-deck-transition";
  const VALID_FX = new Set(["morph", "cube3d", "flip3d", "mask", "iris", "particle", "slide", "none"]);
  const FX_LABELS = {
    auto: "슬라이드별 자동",
    morph: "모프",
    cube3d: "3D 큐브",
    flip3d: "3D 플립",
    mask: "마스크 리빌",
    iris: "렌즈 아이리스",
    particle: "파티클 버스트",
    slide: "공간 슬라이드",
    none: "즉시 전환",
  };
  const ALL_FX_CLASSES = [];
  VALID_FX.forEach((fx) => {
    if (fx === "none") return;
    ALL_FX_CLASSES.push(`t-${fx}-in-fwd`, `t-${fx}-out-fwd`, `t-${fx}-in-bwd`, `t-${fx}-out-bwd`);
  });

  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const prefersReduced = () => reducedMotionQuery.matches;

  const htmlEl = document.documentElement;
  const viewport = document.querySelector(".slides-viewport");
  const slides = Array.from(document.querySelectorAll(".slide"));
  const progressFill = document.getElementById("progressFill");
  const slideCounter = document.getElementById("slideCounter");
  const prevBtn = document.getElementById("prevSlideBtn");
  const nextBtn = document.getElementById("nextSlideBtn");
  const overviewBtn = document.getElementById("overviewBtn");
  const overviewOverlay = document.getElementById("overviewOverlay");
  const overviewGrid = document.getElementById("overviewGrid");
  const overviewCloseBtn = document.getElementById("overviewCloseBtn");
  const notesBtn = document.getElementById("notesBtn");
  const notesDrawer = document.getElementById("notesDrawer");
  const notesContent = document.getElementById("notesContent");
  const printDeckBtn = document.getElementById("printDeckBtn");
  const fullscreenBtn = document.getElementById("fullscreenBtn");
  const deckThemeBtn = document.getElementById("deckThemeBtn");
  const transitionSelect = document.getElementById("transitionSelect");
  const transitionBadge = document.getElementById("transitionBadge");

  if (!slides.length) return;

  // Ensure particle FX canvas exists inside viewport
  let fxCanvas = document.getElementById("fxCanvas");
  if (!fxCanvas && viewport) {
    fxCanvas = document.createElement("canvas");
    fxCanvas.id = "fxCanvas";
    fxCanvas.className = "fx-canvas";
    fxCanvas.setAttribute("aria-hidden", "true");
    viewport.appendChild(fxCanvas);
  }

  let currentIndex = Math.max(
    0,
    slides.findIndex((s) => s.classList.contains("is-active"))
  );
  let transitionMode = loadTransitionMode();
  let transitionToken = 0;
  let cleanupTimer = null;
  let particleRaf = null;
  let lastOverviewFocus = null;

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function loadTransitionMode() {
    try {
      const saved = localStorage.getItem(TRANSITION_KEY);
      if (saved === "auto" || VALID_FX.has(saved)) return saved;
    } catch {
      // ignore
    }
    return "auto";
  }

  function saveTransitionMode(mode) {
    transitionMode = mode;
    try {
      localStorage.setItem(TRANSITION_KEY, mode);
    } catch {
      // ignore
    }
    if (transitionSelect) transitionSelect.value = mode;
    updateTransitionBadge();
  }

  function resolveEffect(targetSlide) {
    if (prefersReduced()) return "none";
    if (transitionMode === "auto") {
      const perSlide = targetSlide?.dataset.transition;
      if (perSlide && VALID_FX.has(perSlide)) return perSlide;
      return "morph";
    }
    return VALID_FX.has(transitionMode) ? transitionMode : "morph";
  }

  function updateTransitionBadge(fxOverride) {
    if (!transitionBadge) return;
    const fx = fxOverride || resolveEffect(slides[currentIndex]);
    transitionBadge.textContent = FX_LABELS[fx] || fx;
  }

  // ---------- Theme ----------
  function applyTheme(theme) {
    const next = theme === "light" ? "light" : "dark";
    htmlEl.setAttribute("data-theme", next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // ignore
    }
    if (deckThemeBtn) {
      deckThemeBtn.textContent = next === "dark" ? "라이트" : "다크";
      deckThemeBtn.setAttribute(
        "aria-label",
        next === "dark" ? "라이트 모드로 전환" : "다크 모드로 전환"
      );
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
    } else {
      applyTheme(htmlEl.getAttribute("data-theme") || "dark");
    }
  }

  // ---------- Staggered Reveal Tagging ----------
  function prepareRevealItems() {
    slides.forEach((slide) => {
      const explicit = slide.querySelectorAll("[data-reveal]");
      if (explicit.length) {
        explicit.forEach((el, idx) => {
          el.classList.add("reveal-item");
          el.style.setProperty("--stagger", String(idx));
        });
        return;
      }
      const candidates = slide.querySelectorAll(
        ".slide-body h1, .slide-body h2, .slide-body .cover-badge-row, .slide-body .slide-lead, .slide-body .panel-box, .slide-body .fx-card, .slide-body .slide-table tbody tr"
      );
      candidates.forEach((el, idx) => {
        el.classList.add("reveal-item");
        el.style.setProperty("--stagger", String(Math.min(idx, 8)));
      });
    });
  }

  // ---------- Particle Burst FX (runs only during transition) ----------
  function stopParticles() {
    if (particleRaf) {
      window.cancelAnimationFrame(particleRaf);
      particleRaf = null;
    }
    if (fxCanvas) {
      const ctx = fxCanvas.getContext("2d");
      if (ctx) ctx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
    }
  }

  function triggerParticleBurst(direction) {
    if (!fxCanvas || prefersReduced()) return;
    stopParticles();
    const rect = viewport.getBoundingClientRect();
    const w = Math.max(1, Math.floor(rect.width));
    const h = Math.max(1, Math.floor(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    fxCanvas.width = Math.floor(w * dpr);
    fxCanvas.height = Math.floor(h * dpr);
    const ctx = fxCanvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const isDark = htmlEl.getAttribute("data-theme") === "dark";
    const colors = isDark
      ? ["#63b0ff", "#2dd4bf", "#fbbf24", "#e0f2fe"]
      : ["#1456d9", "#0c8a7b", "#c26a0a", "#3b82f6"];

    const count = w < 640 ? 34 : 58;
    const particles = Array.from({ length: count }, (_, i) => ({
      x: w * 0.5 + (Math.random() - 0.5) * w * 0.55,
      y: h * 0.5 + (Math.random() - 0.5) * h * 0.55,
      vx: (Math.random() - 0.5) * 9 + direction * 3.2,
      vy: (Math.random() - 0.5) * 7,
      r: 2 + Math.random() * 4.2,
      life: 1,
      decay: 0.022 + Math.random() * 0.018,
      color: colors[i % colors.length],
    }));

    const startTime = performance.now();
    const maxMs = 740;

    function tick(now) {
      if (now - startTime > maxMs) {
        stopParticles();
        return;
      }
      ctx.clearRect(0, 0, w, h);
      let alive = 0;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.96;
        p.vy *= 0.96;
        p.life -= p.decay;
        if (p.life <= 0) continue;
        alive++;
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * p.life, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (alive > 0) {
        particleRaf = window.requestAnimationFrame(tick);
      } else {
        stopParticles();
      }
    }
    particleRaf = window.requestAnimationFrame(tick);
  }

  // ---------- Spam-Proof Slide Transition ----------
  function clearSlideFx(slide) {
    slide.classList.remove("is-entering", "is-leaving", ...ALL_FX_CLASSES);
  }

  function snapAllToCurrent() {
    if (cleanupTimer) {
      window.clearTimeout(cleanupTimer);
      cleanupTimer = null;
    }
    stopParticles();
    slides.forEach((s, i) => {
      clearSlideFx(s);
      s.classList.toggle("is-active", i === currentIndex);
    });
  }

  function updateUI() {
    const total = slides.length;
    const num = currentIndex + 1;
    if (slideCounter) slideCounter.textContent = `${pad2(num)} / ${pad2(total)}`;
    if (progressFill) {
      const pct = total <= 1 ? 100 : ((num - 1) / (total - 1)) * 100;
      progressFill.style.width = `${pct.toFixed(2)}%`;
    }
    if (prevBtn) prevBtn.disabled = currentIndex <= 0;
    if (nextBtn) nextBtn.disabled = currentIndex >= total - 1;

    const noteEl = slides[currentIndex].querySelector(".slide-notes");
    if (notesContent) {
      notesContent.textContent = noteEl ? noteEl.textContent.trim() : "이 슬라이드에는 교사용 메모가 없습니다.";
    }

    if (overviewGrid) {
      overviewGrid.querySelectorAll(".overview-tile").forEach((tile, i) => {
        tile.classList.toggle("is-current", i === currentIndex);
      });
    }

    try {
      const url = new URL(window.location.href);
      url.searchParams.set("s", String(num));
      window.history.replaceState(null, "", url.toString());
    } catch {
      // ignore history errors on file://
    }
  }

  function goToSlide(targetIdx, fxOverride = null) {
    const clamped = Math.max(0, Math.min(slides.length - 1, targetIdx));
    if (clamped === currentIndex && !fxOverride) return;

    const prevIndex = currentIndex;
    const direction = clamped >= prevIndex ? 1 : -1;
    const dirClass = direction >= 0 ? "fwd" : "bwd";

    // Cancel any in-flight transition cleanly so rapid key/click spam never breaks layout
    transitionToken += 1;
    const myToken = transitionToken;
    snapAllToCurrent();

    const leaving = slides[prevIndex];
    const entering = slides[clamped];
    const fx = fxOverride && VALID_FX.has(fxOverride) ? fxOverride : resolveEffect(entering);

    currentIndex = clamped;
    updateUI();
    updateTransitionBadge(fx);

    if (prevIndex === clamped || fx === "none" || prefersReduced()) {
      snapAllToCurrent();
      return;
    }

    leaving.classList.remove("is-active");
    leaving.classList.add("is-leaving", `t-${fx}-out-${dirClass}`);
    entering.classList.remove("is-active");
    entering.classList.add("is-entering", `t-${fx}-in-${dirClass}`);

    if (fx === "particle") {
      triggerParticleBurst(direction);
    }

    const durationMs = fx === "slide" ? 580 : 720;
    cleanupTimer = window.setTimeout(() => {
      if (myToken !== transitionToken) return;
      clearSlideFx(leaving);
      clearSlideFx(entering);
      entering.classList.add("is-active");
      stopParticles();
      cleanupTimer = null;
    }, durationMs);
  }

  // ---------- Overview ----------
  function buildOverview() {
    if (!overviewGrid) return;
    overviewGrid.innerHTML = slides
      .map((slide, idx) => {
        const title = slide.dataset.title || `슬라이드 ${idx + 1}`;
        const fx = slide.dataset.transition || "morph";
        const fxLabel = FX_LABELS[fx] || fx;
        return `<button type="button" class="overview-tile${idx === currentIndex ? " is-current" : ""}" data-slide-index="${idx}">
          <div class="overview-tile-meta">
            <span>${pad2(idx + 1)} / ${pad2(slides.length)}</span>
            <span>${fxLabel}</span>
          </div>
          <div class="overview-tile-title">${title}</div>
        </button>`;
      })
      .join("");
    overviewGrid.querySelectorAll(".overview-tile").forEach((tile) => {
      tile.addEventListener("click", () => {
        const idx = Number(tile.dataset.slideIndex);
        closeOverview();
        goToSlide(idx);
      });
    });
  }

  function openOverview() {
    if (!overviewOverlay) return;
    lastOverviewFocus = document.activeElement;
    buildOverview();
    overviewOverlay.hidden = false;
    overviewBtn?.setAttribute("aria-expanded", "true");
    window.requestAnimationFrame(() => overviewCloseBtn?.focus());
  }

  function closeOverview() {
    if (!overviewOverlay || overviewOverlay.hidden) return;
    overviewOverlay.hidden = true;
    overviewBtn?.setAttribute("aria-expanded", "false");
    if (lastOverviewFocus && typeof lastOverviewFocus.focus === "function") {
      lastOverviewFocus.focus();
    }
  }

  // ---------- Notes & Fullscreen ----------
  function toggleNotes() {
    if (!notesDrawer) return;
    const willOpen = notesDrawer.hidden;
    notesDrawer.hidden = !willOpen;
    notesBtn?.setAttribute("aria-expanded", String(willOpen));
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  // ---------- Bind Events ----------
  prevBtn?.addEventListener("click", () => goToSlide(currentIndex - 1));
  nextBtn?.addEventListener("click", () => goToSlide(currentIndex + 1));
  overviewBtn?.addEventListener("click", () =>
    overviewOverlay?.hidden ? openOverview() : closeOverview()
  );
  overviewCloseBtn?.addEventListener("click", closeOverview);
  notesBtn?.addEventListener("click", toggleNotes);
  printDeckBtn?.addEventListener("click", () => window.print());
  fullscreenBtn?.addEventListener("click", toggleFullscreen);
  deckThemeBtn?.addEventListener("click", () => {
    const next = htmlEl.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
  });

  if (transitionSelect) {
    transitionSelect.value = transitionMode;
    transitionSelect.addEventListener("change", () => {
      saveTransitionMode(transitionSelect.value);
      // Preview the chosen transition immediately on the current slide if valid
      const nextIdx = currentIndex < slides.length - 1 ? currentIndex + 1 : 0;
      goToSlide(nextIdx, resolveEffect(slides[nextIdx]));
    });
  }

  // Optional showcase demo buttons inside slides
  document.querySelectorAll("[data-demo-fx]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const fx = btn.dataset.demoFx;
      if (!fx || !VALID_FX.has(fx)) return;
      saveTransitionMode(fx);
      const nextIdx = (currentIndex + 1) % slides.length;
      goToSlide(nextIdx, fx);
    });
  });

  // Keyboard shortcuts
  window.addEventListener("keydown", (e) => {
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || "")) return;

    if (e.key === "Escape") {
      if (overviewOverlay && !overviewOverlay.hidden) {
        closeOverview();
        return;
      }
      if (notesDrawer && !notesDrawer.hidden) {
        toggleNotes();
      }
      return;
    }
    if (overviewOverlay && !overviewOverlay.hidden) return;

    switch (e.key) {
      case "ArrowRight":
      case "PageDown":
      case " ":
        e.preventDefault();
        goToSlide(currentIndex + 1);
        break;
      case "ArrowLeft":
      case "PageUp":
      case "Backspace":
        e.preventDefault();
        goToSlide(currentIndex - 1);
        break;
      case "Home":
        e.preventDefault();
        goToSlide(0);
        break;
      case "End":
        e.preventDefault();
        goToSlide(slides.length - 1);
        break;
      case "o":
      case "O":
      case "g":
      case "G":
        e.preventDefault();
        openOverview();
        break;
      case "n":
      case "N":
        e.preventDefault();
        toggleNotes();
        break;
      case "f":
      case "F":
        e.preventDefault();
        toggleFullscreen();
        break;
      case "t":
      case "T":
        e.preventDefault();
        applyTheme(htmlEl.getAttribute("data-theme") === "dark" ? "light" : "dark");
        break;
      default:
        break;
    }
  });

  // Touch swipe navigation
  let touchStartX = 0;
  let touchStartY = 0;
  viewport?.addEventListener(
    "touchstart",
    (e) => {
      if (e.touches.length !== 1) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    },
    { passive: true }
  );
  viewport?.addEventListener(
    "touchend",
    (e) => {
      if (e.changedTouches.length !== 1) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        if (dx < 0) goToSlide(currentIndex + 1);
        else goToSlide(currentIndex - 1);
      }
    },
    { passive: true }
  );

  // Stop particle animation cleanly before printing
  window.addEventListener("beforeprint", () => {
    snapAllToCurrent();
  });

  // ---------- Boot ----------
  initTheme();
  prepareRevealItems();

  try {
    const params = new URLSearchParams(window.location.search);
    const startSlide = Number(params.get("s"));
    if (Number.isInteger(startSlide) && startSlide >= 1 && startSlide <= slides.length) {
      currentIndex = startSlide - 1;
    }
  } catch {
    // ignore
  }

  snapAllToCurrent();
  updateUI();
  updateTransitionBadge();

  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get("print") === "1") {
      window.setTimeout(() => window.print(), 450);
    }
  } catch {
    // ignore
  }
})();
