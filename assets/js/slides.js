/* ==========================================================================
   과학 수업 발표자료실 — Cinematic Fullscreen Slide Engine (v3.1 Luminous Observatory)
   - Fixed 1920×1080 logical stage with live viewport proportional scaling
   - Full-bleed dual aurora + perspective horizon grid + vignette backdrop
   - Background-only smoothed mouse parallax (--px / --py, zero text wobble)
   - Multi-depth ambient Canvas (stars + constellation + orbital arcs) + FX burst
   - Tab-hidden CSS/Canvas animation pause (html.is-tab-hidden)
   - 7 unified cinematic transitions (rapid-key-press safe)
   - Auto-hiding floating glass HUD dock (mouse move / H key, 2.2s idle fade)
   - Circular SVG ring timer, progressive reveal (R), Overview (O), Notes (N)
   - Built-in overflow detector (?debug=1) & A4 landscape print mode (?print=1)
   ========================================================================== */

(() => {
  "use strict";

  const STAGE_W = 1920;
  const STAGE_H = 1080;
  const HUD_IDLE_MS = 2200;
  const THEME_KEY = "science-deck-theme";
  const LITE_KEY = "science-deck-lite";
  const TRANSITION_LIST = ["morph", "cube3d", "flip3d", "iris", "mask", "particle", "zoom3d", "none"];
  const TRANSITION_LABELS = {
    morph: "모프",
    cube3d: "3D 큐브",
    flip3d: "3D 플립",
    iris: "아이리스",
    mask: "마스크",
    particle: "파티클",
    zoom3d: "줌 슬라이드",
    none: "즉시 전환",
  };
  const TRANSITION_MS = {
    morph: 620,
    cube3d: 680,
    flip3d: 680,
    iris: 660,
    mask: 620,
    particle: 640,
    zoom3d: 580,
    none: 0,
  };

  const SUBJECT_PALETTES = {
    physics: { a: "90, 176, 255", b: "46, 230, 255", c: "251, 191, 36" },
    chemistry: { a: "45, 212, 191", b: "167, 139, 250", c: "252, 211, 77" },
    biology: { a: "52, 211, 153", b: "56, 189, 248", c: "253, 224, 71" },
    earth: { a: "56, 189, 248", b: "45, 212, 191", c: "251, 146, 60" },
    general: { a: "99, 164, 255", b: "46, 230, 197", c: "251, 191, 36" },
  };

  const htmlEl = document.documentElement;
  const bodyEl = document.body;
  const params = new URLSearchParams(window.location.search);
  const isPrintMode = params.get("print") === "1" || params.get("print") === "true";
  const isDebugMode = params.get("debug") === "1" || params.get("debug") === "true";
  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  const prefersReduced = () => reducedMotionQuery.matches;

  function loadLiteMode() {
    const q = params.get("lite");
    if (q === "1" || q === "true") {
      try { localStorage.setItem(LITE_KEY, "1"); } catch {}
      return true;
    }
    if (q === "0" || q === "false") {
      try { localStorage.setItem(LITE_KEY, "0"); } catch {}
      return false;
    }
    try { return localStorage.getItem(LITE_KEY) === "1"; } catch { return false; }
  }

  let liteMode = loadLiteMode();
  let forcedTransition = params.get("t") || "";
  if (forcedTransition === "slide") forcedTransition = "zoom3d";
  if (!TRANSITION_LIST.includes(forcedTransition)) forcedTransition = "";

  const subjectKey = (bodyEl.dataset.subject || "general").toLowerCase();
  const palette = SUBJECT_PALETTES[subjectKey] || SUBJECT_PALETTES.general;

  // Locate or wrap deck stage
  const slides = Array.from(document.querySelectorAll("section.slide"));
  if (!slides.length) return;

  let stageViewport = document.getElementById("stageViewport");
  let stageShell = document.getElementById("stageShell");
  let deckStage = document.querySelector(".deck-stage");

  if (!stageViewport) {
    stageViewport = document.createElement("main");
    stageViewport.id = "stageViewport";
    stageViewport.className = "stage-viewport";
    stageViewport.setAttribute("aria-label", "슬라이드 발표 무대");

    stageShell = document.createElement("div");
    stageShell.id = "stageShell";
    stageShell.className = "stage-shell";

    if (!deckStage) {
      deckStage = document.createElement("div");
      deckStage.className = "deck-stage";
      slides[0].parentNode.insertBefore(deckStage, slides[0]);
      slides.forEach((s) => deckStage.appendChild(s));
    }
    deckStage.parentNode.insertBefore(stageViewport, deckStage);
    stageShell.appendChild(deckStage);
    stageViewport.appendChild(stageShell);
  } else if (!stageShell) {
    stageShell = document.createElement("div");
    stageShell.id = "stageShell";
    stageShell.className = "stage-shell";
    if (deckStage) {
      stageViewport.appendChild(stageShell);
      stageShell.appendChild(deckStage);
    }
  }

  // Inject ambient background layers + FX canvas + Progress rail if missing
  function ensureEl(id, tag, className, prepend = false) {
    let el = document.getElementById(id);
    if (!el) {
      el = document.createElement(tag);
      el.id = id;
      el.className = className;
      el.setAttribute("aria-hidden", "true");
      if (prepend) bodyEl.insertBefore(el, bodyEl.firstChild);
      else bodyEl.appendChild(el);
    }
    return el;
  }

  const ambientCanvas = ensureEl("ambientCanvas", "canvas", "", true);
  ensureEl("ambientVignette", "div", "ambient-vignette", true);
  ensureEl("ambientGrid", "div", "ambient-grid", true);
  ensureEl("ambientPerspective", "div", "ambient-perspective", true);
  ensureEl("ambientAurora2", "div", "ambient-aurora-2", true);
  ensureEl("ambientMesh", "div", "ambient-mesh", true);
  const fxCanvas = ensureEl("fxCanvas", "canvas", "", false);

  let progressRail = document.getElementById("progressRail");
  let progressFill = document.getElementById("progressFill");
  if (!progressRail) {
    progressRail = document.createElement("div");
    progressRail.id = "progressRail";
    progressRail.className = "progress-rail";
    progressRail.setAttribute("aria-hidden", "true");
    progressFill = document.createElement("div");
    progressFill.id = "progressFill";
    progressFill.className = "progress-fill";
    progressRail.appendChild(progressFill);
    bodyEl.appendChild(progressRail);
  }

  // Determine portal home href
  const homeHref = bodyEl.dataset.home || "../../index.html";

  // Build Auto-Hiding Floating Glass HUD Dock
  const hud = document.createElement("nav");
  hud.id = "hudDock";
  hud.className = "hud-dock";
  hud.setAttribute("aria-label", "발표 컨트롤");
  hud.innerHTML = `
    <a class="hud-btn" href="${homeHref}" title="포털 홈">홈</a>
    <span class="hud-sep" aria-hidden="true"></span>
    <button type="button" class="hud-btn" id="hudPrev" title="이전 (←)">◀</button>
    <span class="hud-counter" id="hudCounter">01 / ${String(slides.length).padStart(2, "0")}</span>
    <button type="button" class="hud-btn" id="hudNext" title="다음 (→ / Space)">▶</button>
    <span class="hud-sep" aria-hidden="true"></span>
    <select class="hud-select" id="hudTransition" aria-label="전환 효과 선택" title="전환 효과">
      <option value="auto">전환: 자동</option>
      ${TRANSITION_LIST.map((t) => `<option value="${t}">${TRANSITION_LABELS[t]}</option>`).join("")}
    </select>
    <button type="button" class="hud-btn" id="hudOverview" title="개요 (O)">개요</button>
    <button type="button" class="hud-btn" id="hudNotes" title="교사 메모 (N)">메모</button>
    <button type="button" class="hud-btn" id="hudTheme" title="테마 (T)">테마</button>
    <button type="button" class="hud-btn" id="hudFullscreen" title="전체화면 (F)">전체화면</button>
    <button type="button" class="hud-btn" id="hudLite" title="안전모드">안전모드</button>
    <button type="button" class="hud-btn" id="hudPrint" title="A4 가로 PDF 인쇄">인쇄</button>
  `;
  bodyEl.appendChild(hud);

  // Overview Overlay (O)
  const overviewOverlay = document.createElement("div");
  overviewOverlay.id = "overviewOverlay";
  overviewOverlay.className = "overlay-backdrop";
  overviewOverlay.hidden = true;
  overviewOverlay.innerHTML = `
    <div class="overlay-head">
      <h2>전체 슬라이드 개요 (${slides.length}장)</h2>
      <button type="button" class="hud-btn is-active" id="closeOverview">닫기 (Esc)</button>
    </div>
    <div class="overview-grid" id="overviewGrid"></div>
  `;
  bodyEl.appendChild(overviewOverlay);

  // Notes Drawer (N)
  const notesDrawer = document.createElement("aside");
  notesDrawer.id = "notesDrawer";
  notesDrawer.className = "notes-drawer";
  notesDrawer.hidden = true;
  notesDrawer.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;">
      <strong style="font-size:18px;">교사 메모 (N)</strong>
      <button type="button" class="hud-btn" id="closeNotes">닫기</button>
    </div>
    <div class="notes-body" id="notesBody"></div>
  `;
  bodyEl.appendChild(notesDrawer);

  // HUD Refs
  const hudPrev = document.getElementById("hudPrev");
  const hudNext = document.getElementById("hudNext");
  const hudCounter = document.getElementById("hudCounter");
  const hudTransition = document.getElementById("hudTransition");
  const hudOverview = document.getElementById("hudOverview");
  const hudNotes = document.getElementById("hudNotes");
  const hudTheme = document.getElementById("hudTheme");
  const hudFullscreen = document.getElementById("hudFullscreen");
  const hudLite = document.getElementById("hudLite");
  const hudPrint = document.getElementById("hudPrint");
  const overviewGrid = document.getElementById("overviewGrid");
  const closeOverview = document.getElementById("closeOverview");
  const notesBody = document.getElementById("notesBody");
  const closeNotes = document.getElementById("closeNotes");

  if (forcedTransition && hudTransition) {
    hudTransition.value = forcedTransition;
  }

  // ---------- Stage Auto-Scaling (Exact 1920×1080 Logical Canvas) ----------
  function updateStageScale() {
    if (isPrintMode) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const scale = Math.min(vw / STAGE_W, vh / STAGE_H);
    htmlEl.style.setProperty("--stage-scale", Math.abs(scale - 1) < 0.001 ? "1" : scale.toFixed(5));
  }

  window.addEventListener("resize", updateStageScale, { passive: true });
  window.addEventListener("orientationchange", updateStageScale, { passive: true });
  document.addEventListener("fullscreenchange", () => {
    updateStageScale();
    if (hudFullscreen) {
      const isFs = Boolean(document.fullscreenElement);
      hudFullscreen.classList.toggle("is-active", isFs);
      hudFullscreen.textContent = isFs ? "창모드" : "전체화면";
    }
  });

  // ---------- Theme (Dark Cinematic Default) ----------
  function applyTheme(theme) {
    const next = theme === "light" ? "light" : "dark";
    htmlEl.setAttribute("data-theme", next);
    try { localStorage.setItem(THEME_KEY, next); } catch {}
    if (hudTheme) {
      hudTheme.textContent = next === "dark" ? "라이트" : "다크";
    }
  }

  function initTheme() {
    let saved = null;
    try { saved = localStorage.getItem(THEME_KEY); } catch {}
    if (saved === "light" || saved === "dark") applyTheme(saved);
    else applyTheme("dark");
  }

  // ---------- Lite / Safe Mode & Background-Only Parallax ----------
  let ambientCtrl = null;
  let parallaxCtrl = null;
  const parallax = { targetX: 0, targetY: 0, curX: 0, curY: 0 };

  function syncTabHidden() {
    htmlEl.classList.toggle("is-tab-hidden", document.hidden);
    if (document.hidden) {
      ambientCtrl?.stop();
      parallaxCtrl?.stop();
    } else if (!liteMode && !prefersReduced() && !isPrintMode) {
      ambientCtrl?.start();
    }
  }
  document.addEventListener("visibilitychange", syncTabHidden);

  function initParallax() {
    let rafId = null;

    function applyVars() {
      htmlEl.style.setProperty("--px", parallax.curX.toFixed(4));
      htmlEl.style.setProperty("--py", parallax.curY.toFixed(4));
    }

    function step() {
      if (document.hidden || liteMode || prefersReduced() || isPrintMode) {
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
      if (!rafId && !document.hidden && !liteMode && !prefersReduced() && !isPrintMode) {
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

    parallaxCtrl = { stop, reset };
    applyVars();

    window.addEventListener("pointermove", (e) => {
      if (prefersReduced() || liteMode || document.hidden || isPrintMode || e.pointerType === "touch") return;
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

  function applyLiteMode(enabled, persist = true) {
    liteMode = Boolean(enabled);
    htmlEl.classList.toggle("is-lite", liteMode);
    if (persist) {
      try { localStorage.setItem(LITE_KEY, liteMode ? "1" : "0"); } catch {}
    }
    if (hudLite) {
      hudLite.classList.toggle("is-active", liteMode);
      hudLite.textContent = liteMode ? "안전모드 ON" : "안전모드";
    }
    if (liteMode) {
      ambientCtrl?.stop();
      parallaxCtrl?.reset();
    } else {
      ambientCtrl?.start();
    }
  }

  // ---------- Multi-Depth Ambient Scientific Canvas ----------
  function initAmbientCanvas() {
    const ctx = ambientCanvas.getContext("2d");
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let dpr = 1;
    let rafId = null;
    let tick = 0;
    let stars = [];
    let nodes = [];

    function createScene() {
      const starCount = w < 900 ? 34 : 68;
      stars = Array.from({ length: starCount }, (_, i) => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 0.7 + (i % 3) * 0.5,
        depth: 0.25 + Math.random() * 0.75,
        phase: Math.random() * Math.PI * 2,
        speed: 0.012 + Math.random() * 0.022,
      }));

      const count = w < 900 ? 22 : 40;
      nodes = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.20,
        vy: (Math.random() - 0.5) * 0.16,
        r: 1.4 + (i % 4) * 0.85,
        depth: 0.7 + (i % 3) * 0.28,
        phase: Math.random() * Math.PI * 2,
      }));
    }

    function resize() {
      w = Math.max(1, window.innerWidth);
      h = Math.max(1, window.innerHeight);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      ambientCanvas.width = Math.floor(w * dpr);
      ambientCanvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      createScene();
      if (liteMode || prefersReduced()) draw(0);
    }

    function draw(dt) {
      tick += dt;
      ctx.clearRect(0, 0, w, h);
      const isLight = htmlEl.getAttribute("data-theme") === "light";
      const alphaScale = isLight ? 0.45 : 1;
      const px = parallax.curX;
      const py = parallax.curY;

      // Subtle drifting orbital curves (deep layer)
      ctx.save();
      ctx.translate(w * 0.5 + px * -10, h * 0.5 + py * -8);
      ctx.rotate(tick * 0.00045);
      ctx.strokeStyle = `rgba(${palette.a}, ${(0.095 * alphaScale).toFixed(3)})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(0, 0, w * 0.45, h * 0.26, -0.25, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = `rgba(${palette.b}, ${(0.075 * alphaScale).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(0, 0, w * 0.37, h * 0.32, 0.35, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Far twinkling starfield (slower parallax)
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const sx = (s.x + px * -14 * s.depth + w) % w;
        const sy = (s.y + py * -10 * s.depth + h) % h;
        const tw = 0.42 + 0.58 * (0.5 + 0.5 * Math.sin(tick * s.speed + s.phase));
        const rgb = isLight ? palette.a : (i % 5 === 0 ? palette.c : i % 3 === 0 ? palette.b : "236, 244, 255");
        ctx.fillStyle = `rgba(${rgb}, ${(tw * 0.52 * alphaScale).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Mid constellation nodes (stronger parallax)
      const projected = new Array(nodes.length);
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (!liteMode && !prefersReduced()) {
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < -20) n.x = w + 20;
          if (n.x > w + 20) n.x = -20;
          if (n.y < -20) n.y = h + 20;
          if (n.y > h + 20) n.y = -20;
        }
        projected[i] = {
          x: n.x + px * -24 * n.depth,
          y: n.y + py * -16 * n.depth,
          r: n.r,
          phase: n.phase,
        };
      }

      const maxD = w < 900 ? 110 : 155;
      for (let i = 0; i < projected.length; i++) {
        const n = projected[i];
        for (let j = i + 1; j < projected.length; j++) {
          const m = projected[j];
          const dx = n.x - m.x;
          const dy = n.y - m.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < maxD * maxD) {
            const a = (1 - Math.sqrt(d2) / maxD) * 0.16 * alphaScale;
            ctx.strokeStyle = `rgba(${palette.a}, ${a.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.stroke();
          }
        }
        const glow = 0.72 + Math.sin(tick * 0.025 + n.phase) * 0.28;
        const rgb = i % 7 === 0 ? palette.c : i % 3 === 0 ? palette.b : palette.a;
        ctx.fillStyle = `rgba(${rgb}, ${(0.58 * glow * alphaScale).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function loop() {
      if (liteMode || prefersReduced() || document.hidden || isPrintMode) {
        rafId = null;
        return;
      }
      draw(1);
      rafId = window.requestAnimationFrame(loop);
    }

    function start() {
      if (liteMode || prefersReduced() || document.hidden || isPrintMode) return;
      if (!rafId) rafId = window.requestAnimationFrame(loop);
    }

    function stop() {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    ambientCtrl = { start, stop };
    resize();
    window.addEventListener("resize", resize, { passive: true });
    start();
  }

  // ---------- Transition FX Particle Burst ----------
  function triggerFxBurst(kind) {
    if (liteMode || prefersReduced() || isPrintMode || kind === "none") return;
    const ctx = fxCanvas.getContext("2d");
    if (!ctx) return;

    const w = window.innerWidth;
    const h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    fxCanvas.width = Math.floor(w * dpr);
    fxCanvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = kind === "particle" ? 48 : 18;
    const parts = Array.from({ length: count }, (_, i) => {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = (kind === "particle" ? 3.5 : 2.2) + Math.random() * 6.5;
      return {
        x: w * 0.5,
        y: h * 0.5,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        r: 2 + Math.random() * 4.5,
        life: 1,
        rgb: i % 3 === 0 ? palette.c : i % 2 === 0 ? palette.b : palette.a,
      };
    });

    let frame = 0;
    const maxFrames = 28;
    function step() {
      frame += 1;
      ctx.clearRect(0, 0, w, h);
      const t = frame / maxFrames;

      // Soft light streak flash
      if (t < 0.45) {
        const flashA = (1 - t / 0.45) * 0.14;
        const grad = ctx.createRadialGradient(w * 0.5, h * 0.5, 10, w * 0.5, h * 0.5, w * 0.55);
        grad.addColorStop(0, `rgba(${palette.b}, ${flashA.toFixed(3)})`);
        grad.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
      }

      for (const p of parts) {
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.94;
        p.vy *= 0.94;
        p.life = Math.max(0, 1 - t);
        ctx.fillStyle = `rgba(${p.rgb}, ${(p.life * 0.78).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * (0.6 + p.life * 0.4), 0, Math.PI * 2);
        ctx.fill();
      }

      if (frame < maxFrames) window.requestAnimationFrame(step);
      else ctx.clearRect(0, 0, w, h);
    }
    window.requestAnimationFrame(step);
  }

  // ---------- Auto-Hiding Floating Glass HUD ----------
  let hudHideTimer = null;
  let hudPinned = false;

  function showHud(autoHide = true) {
    if (isPrintMode) return;
    hud.classList.add("is-visible");
    window.clearTimeout(hudHideTimer);
    if (autoHide && !hudPinned) {
      hudHideTimer = window.setTimeout(() => {
        if (!hudPinned && !hud.matches(":hover") && !hud.contains(document.activeElement)) {
          hud.classList.remove("is-visible");
        }
      }, HUD_IDLE_MS);
    }
  }

  function toggleHudManual() {
    if (hud.classList.contains("is-visible")) {
      hudPinned = false;
      window.clearTimeout(hudHideTimer);
      hud.classList.remove("is-visible");
    } else {
      hudPinned = true;
      showHud(false);
    }
  }

  window.addEventListener("pointermove", () => {
    hudPinned = false;
    showHud(true);
  }, { passive: true });
  hud.addEventListener("pointerenter", () => window.clearTimeout(hudHideTimer));
  hud.addEventListener("pointerleave", () => {
    if (!hudPinned) showHud(true);
  });

  // ---------- Slide State & 7 Cinematic Transitions ----------
  let currentIndex = 0;
  let transitionGen = 0;
  let transitionTimer = null;

  function resolveTransition(targetSlide) {
    if (liteMode || prefersReduced()) return "none";
    if (forcedTransition) return forcedTransition;
    const raw = (targetSlide.dataset.transition || "morph").toLowerCase();
    if (raw === "slide") return "zoom3d";
    return TRANSITION_LIST.includes(raw) ? raw : "morph";
  }

  function clearTransitionClasses(slide) {
    Array.from(slide.classList).forEach((cls) => {
      if (cls.startsWith("tr-") || cls === "is-entering" || cls === "is-leaving") {
        slide.classList.remove(cls);
      }
    });
  }

  function updateChrome() {
    const numStr = String(currentIndex + 1).padStart(2, "0");
    const totalStr = String(slides.length).padStart(2, "0");
    if (hudCounter) hudCounter.textContent = `${numStr} / ${totalStr}`;
    if (progressFill) {
      const pct = slides.length > 1 ? ((currentIndex) / (slides.length - 1)) * 100 : 100;
      progressFill.style.width = `${pct.toFixed(2)}%`;
    }
    if (hudPrev) hudPrev.disabled = currentIndex === 0;
    if (hudNext) hudNext.disabled = currentIndex === slides.length - 1;
    updateNotes();
    updateOverviewHighlight();
  }

  function goToSlide(nextIndex, options = {}) {
    const clamped = Math.max(0, Math.min(slides.length - 1, nextIndex));
    if (clamped === currentIndex && !options.force) return;

    const prevIndex = currentIndex;
    const prevSlide = slides[prevIndex];
    const nextSlide = slides[clamped];
    const dir = clamped >= prevIndex ? 1 : -1;
    const kind = options.instant ? "none" : resolveTransition(nextSlide);
    const dur = TRANSITION_MS[kind] || 0;

    // Rapid-key-press safety: clean up any in-flight transition immediately
    transitionGen += 1;
    const myGen = transitionGen;
    window.clearTimeout(transitionTimer);
    slides.forEach((s, i) => {
      clearTransitionClasses(s);
      if (i !== prevIndex && i !== clamped) s.classList.remove("is-active");
    });

    currentIndex = clamped;
    try { history.replaceState(null, "", `#${currentIndex + 1}`); } catch {}
    updateChrome();

    if (kind === "none" || dur === 0 || prevIndex === clamped) {
      prevSlide.classList.remove("is-active");
      nextSlide.classList.add("is-active");
      return;
    }

    triggerFxBurst(kind);
    prevSlide.classList.remove("is-active");
    prevSlide.classList.add("is-leaving");
    nextSlide.classList.add("is-active", "is-entering");

    if (kind === "cube3d" || kind === "flip3d" || kind === "zoom3d") {
      prevSlide.classList.add(`tr-${kind}-out-${dir > 0 ? "fwd" : "rev"}`);
      nextSlide.classList.add(`tr-${kind}-in-${dir > 0 ? "fwd" : "rev"}`);
    } else if (kind === "mask") {
      prevSlide.classList.add("tr-mask-out");
      nextSlide.classList.add(`tr-mask-in-${dir > 0 ? "fwd" : "rev"}`);
    } else {
      prevSlide.classList.add(`tr-${kind}-out`);
      nextSlide.classList.add(`tr-${kind}-in`);
    }

    transitionTimer = window.setTimeout(() => {
      if (myGen !== transitionGen) return;
      clearTransitionClasses(prevSlide);
      clearTransitionClasses(nextSlide);
    }, dur + 40);
  }

  // ---------- Progressive Reveal ([data-reveal-step]) ----------
  function initReveals() {
    slides.forEach((slide) => {
      const steps = Array.from(slide.querySelectorAll("[data-reveal-step]"));
      steps.sort((a, b) => Number(a.dataset.revealStep) - Number(b.dataset.revealStep));
      steps.forEach((el) => {
        if (isPrintMode) el.classList.add("is-revealed");
        el.addEventListener("click", () => {
          el.classList.toggle("is-revealed");
        });
      });
    });
  }

  function revealNextStep() {
    const active = slides[currentIndex];
    if (!active) return false;
    const steps = Array.from(active.querySelectorAll("[data-reveal-step]"))
      .sort((a, b) => Number(a.dataset.revealStep) - Number(b.dataset.revealStep));
    const nextHidden = steps.find((el) => !el.classList.contains("is-revealed"));
    if (nextHidden) {
      nextHidden.classList.add("is-revealed");
      return true;
    }
    return false;
  }

  // ---------- Circular SVG Classroom Timer ----------
  function initTimers() {
    const widgets = document.querySelectorAll("[data-timer]");
    const CIRC = 2 * Math.PI * 96; // r=96

    widgets.forEach((widget) => {
      const total = Math.max(5, Number(widget.dataset.timer) || 180);
      let remaining = total;
      let timerId = null;

      widget.innerHTML = `
        <div class="timer-ring-box">
          <svg viewBox="0 0 220 220" aria-hidden="true">
            <circle class="timer-ring-bg" cx="110" cy="110" r="96"></circle>
            <circle class="timer-ring-fg" cx="110" cy="110" r="96" stroke-dasharray="${CIRC.toFixed(1)}" stroke-dashoffset="0"></circle>
          </svg>
          <span class="timer-digits">00:00</span>
        </div>
        <div class="timer-actions">
          <button type="button" class="timer-btn is-primary" data-timer-toggle>시작</button>
          <button type="button" class="timer-btn" data-timer-reset>초기화</button>
        </div>
      `;

      const fg = widget.querySelector(".timer-ring-fg");
      const digits = widget.querySelector(".timer-digits");
      const toggleBtn = widget.querySelector("[data-timer-toggle]");
      const resetBtn = widget.querySelector("[data-timer-reset]");

      function render() {
        const m = Math.floor(remaining / 60);
        const s = remaining % 60;
        digits.textContent = `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
        const frac = 1 - remaining / total;
        fg.style.strokeDashoffset = (CIRC * frac).toFixed(1);
        fg.classList.toggle("is-urgent", remaining <= Math.min(30, total * 0.2));
      }

      function stop() {
        if (timerId) {
          window.clearInterval(timerId);
          timerId = null;
        }
        toggleBtn.textContent = "시작";
      }

      toggleBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (timerId) {
          stop();
        } else {
          if (remaining <= 0) remaining = total;
          toggleBtn.textContent = "일시정지";
          timerId = window.setInterval(() => {
            remaining = Math.max(0, remaining - 1);
            render();
            if (remaining === 0) stop();
          }, 1000);
        }
      });

      resetBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        stop();
        remaining = total;
        render();
      });

      render();
    });
  }

  // ---------- Overview & Teacher Notes ----------
  function buildOverview() {
    overviewGrid.innerHTML = slides
      .map((slide, idx) => {
        const titleEl = slide.querySelector(".slide-title, .cover-title, .divider-title");
        const title = titleEl ? titleEl.textContent.replace(/\s+/g, " ").trim() : `슬라이드 ${idx + 1}`;
        const tr = slide.dataset.transition || "morph";
        return `
          <button type="button" class="overview-item" data-ov-idx="${idx}">
            <span class="ov-meta">${String(idx + 1).padStart(2, "0")} · ${tr}</span>
            <span class="ov-title">${title}</span>
          </button>
        `;
      })
      .join("");
    overviewGrid.querySelectorAll("[data-ov-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.ovIdx);
        overviewOverlay.hidden = true;
        goToSlide(idx);
      });
    });
  }

  function updateOverviewHighlight() {
    overviewGrid.querySelectorAll(".overview-item").forEach((el, i) => {
      el.classList.toggle("is-current", i === currentIndex);
    });
  }

  function updateNotes() {
    const active = slides[currentIndex];
    const note = active?.querySelector(".speaker-notes, aside.notes")?.textContent?.trim()
      || active?.dataset.note
      || "이 슬라이드에 등록된 교사 메모가 없습니다.";
    notesBody.textContent = note;
  }

  function toggleOverview() {
    overviewOverlay.hidden = !overviewOverlay.hidden;
    if (!overviewOverlay.hidden) notesDrawer.hidden = true;
  }

  function toggleNotes() {
    notesDrawer.hidden = !notesDrawer.hidden;
    if (!notesDrawer.hidden) overviewOverlay.hidden = true;
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  // ---------- Debug Overflow Detector (?debug=1) ----------
  function runDebugAudit() {
    const issues = [];
    const savedIndex = currentIndex;
    const prevVisibility = slides.map((s) => s.style.visibility);
    const prevOpacity = slides.map((s) => s.style.opacity);
    const prevDisplay = slides.map((s) => s.style.display);

    slides.forEach((slide, idx) => {
      slide.style.visibility = "visible";
      slide.style.opacity = "1";
      slide.style.display = "flex";

      const stageRect = slide.getBoundingClientRect();
      const slideNum = idx + 1;

      if (slide.scrollHeight > slide.clientHeight + 2) {
        issues.push({ slide: slideNum, type: "slide-overflow-y", detail: `${slide.scrollHeight} > ${slide.clientHeight}` });
      }
      if (slide.scrollWidth > slide.clientWidth + 2) {
        issues.push({ slide: slideNum, type: "slide-overflow-x", detail: `${slide.scrollWidth} > ${slide.clientWidth}` });
      }

      const cards = slide.querySelectorAll(
        ".glass-card, .card, .intent-card, .contrast-card, .spectrum-card, .diagram-callout, .summary-row, .bridge-panel, .dialogue-prompt-card, .timer-widget"
      );
      cards.forEach((card, cIdx) => {
        if (card.scrollHeight > card.clientHeight + 2) {
          issues.push({
            slide: slideNum,
            type: "card-overflow-y",
            detail: `${card.className.split(" ")[0]}#${cIdx}: ${card.scrollHeight} > ${card.clientHeight}`,
          });
        }
        const r = card.getBoundingClientRect();
        if (
          r.right > stageRect.right + 4 ||
          r.bottom > stageRect.bottom + 4 ||
          r.left < stageRect.left - 4 ||
          r.top < stageRect.top - 4
        ) {
          issues.push({
            slide: slideNum,
            type: "stage-escape",
            detail: `${card.className.split(" ")[0]}#${cIdx}`,
          });
        }
      });

      slide.style.visibility = prevVisibility[idx];
      slide.style.opacity = prevOpacity[idx];
      slide.style.display = prevDisplay[idx];
    });

    window.__SLIDE_DEBUG_REPORT__ = {
      slideCount: slides.length,
      issueCount: issues.length,
      issues,
    };

    const badge = document.createElement("div");
    badge.className = `debug-badge${issues.length ? " has-error" : ""}`;
    badge.textContent = issues.length
      ? `DEBUG: 오버플로 ${issues.length}건 (콘솔 확인)`
      : `DEBUG: 전 슬라이드(${slides.length}장) 짤림 0건 ✓`;
    bodyEl.appendChild(badge);

    if (issues.length) console.warn("[SLIDE DEBUG] Overflow/Boundary issues:", issues);
    else console.info("[SLIDE DEBUG] All slides passed 1920x1080 boundary audit.", window.__SLIDE_DEBUG_REPORT__);

    currentIndex = savedIndex;
  }

  // ---------- Event Bindings ----------
  hudPrev?.addEventListener("click", () => goToSlide(currentIndex - 1));
  hudNext?.addEventListener("click", () => goToSlide(currentIndex + 1));
  hudTransition?.addEventListener("change", () => {
    const val = hudTransition.value;
    forcedTransition = val === "auto" ? "" : val;
  });
  hudOverview?.addEventListener("click", toggleOverview);
  closeOverview?.addEventListener("click", () => { overviewOverlay.hidden = true; });
  hudNotes?.addEventListener("click", toggleNotes);
  closeNotes?.addEventListener("click", () => { notesDrawer.hidden = true; });
  hudTheme?.addEventListener("click", () => {
    applyTheme(htmlEl.getAttribute("data-theme") === "dark" ? "light" : "dark");
  });
  hudFullscreen?.addEventListener("click", toggleFullscreen);
  hudLite?.addEventListener("click", () => applyLiteMode(!liteMode));
  hudPrint?.addEventListener("click", () => {
    const url = new URL(window.location.href);
    url.searchParams.set("print", "1");
    window.location.href = url.toString();
  });

  window.addEventListener("keydown", (e) => {
    if (isPrintMode) return;
    const tag = document.activeElement?.tagName || "";
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(tag)) return;

    if (e.key === "Escape") {
      overviewOverlay.hidden = true;
      notesDrawer.hidden = true;
      return;
    }
    if (!overviewOverlay.hidden) return;

    switch (e.key) {
      case "ArrowRight":
      case "PageDown":
      case " ":
        e.preventDefault();
        goToSlide(currentIndex + 1);
        break;
      case "ArrowLeft":
      case "PageUp":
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
      case "r":
      case "R":
        e.preventDefault();
        revealNextStep();
        break;
      case "o":
      case "O":
        e.preventDefault();
        toggleOverview();
        break;
      case "n":
      case "N":
        e.preventDefault();
        toggleNotes();
        break;
      case "t":
      case "T":
        e.preventDefault();
        applyTheme(htmlEl.getAttribute("data-theme") === "dark" ? "light" : "dark");
        break;
      case "f":
      case "F":
        e.preventDefault();
        toggleFullscreen();
        break;
      case "h":
      case "H":
        e.preventDefault();
        toggleHudManual();
        break;
      default:
        break;
    }
  });

  // Touch Swipe
  let touchStartX = null;
  stageViewport.addEventListener("touchstart", (e) => {
    touchStartX = e.changedTouches[0]?.clientX ?? null;
  }, { passive: true });
  stageViewport.addEventListener("touchend", (e) => {
    if (touchStartX === null) return;
    const dx = (e.changedTouches[0]?.clientX ?? touchStartX) - touchStartX;
    touchStartX = null;
    if (Math.abs(dx) > 50) {
      goToSlide(dx < 0 ? currentIndex + 1 : currentIndex - 1);
    }
  }, { passive: true });

  // ---------- Boot ----------
  initTheme();
  applyLiteMode(liteMode, false);
  initReveals();
  initTimers();
  buildOverview();

  if (isPrintMode) {
    htmlEl.classList.add("is-print");
    slides.forEach((s) => s.classList.add("is-active"));
    window.setTimeout(() => {
      if (params.get("autoprint") === "1") window.print();
    }, 350);
  } else {
    updateStageScale();
    initParallax();
    initAmbientCanvas();
    syncTabHidden();
    const hashNum = Number(window.location.hash.replace("#", ""));
    const startIdx = Number.isInteger(hashNum) && hashNum >= 1 && hashNum <= slides.length ? hashNum - 1 : 0;
    slides.forEach((s, i) => s.classList.toggle("is-active", i === startIdx));
    currentIndex = startIdx;
    updateChrome();
    if (isDebugMode) {
      window.setTimeout(runDebugAudit, 250);
    }
  }

  // Expose minimal API for automation/verification
  window.__SLIDE_DECK__ = {
    count: slides.length,
    getIndex: () => currentIndex,
    goTo: (i, opts) => goToSlide(i, opts),
    runDebugAudit,
    toggleHud: toggleHudManual,
  };
})();
