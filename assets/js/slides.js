/* ==========================================================================
   과학 수업 발표자료실 — 1920×1080 Slide Engine (Vanilla JS)
   Windows 100%/125% DPI safe scaling · Keyboard/Mouse/Touch · Timer · PDF
   ========================================================================== */
(() => {
  'use strict';

  const STAGE_W = 1920;
  const STAGE_H = 1080;
  const THEME_KEY = 'ys-slides-theme';
  const FOCUS_KEY = 'ys-slides-pointer-focus';

  const params = new URLSearchParams(window.location.search);
  const isDebug = params.get('debug') === '1';
  const isPrint = params.get('print') === '1';
  const isLite = params.get('lite') === '1' || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const forcedTransition = params.get('t') || '';

  const html = document.documentElement;
  const body = document.body;

  if (isLite) html.classList.add('is-lite');

  let stage = null;
  let slides = [];
  let current = 0;
  let hud = null;
  let hudTimer = 0;
  let progressBar = null;
  let counterEl = null;
  let overviewEl = null;
  let overviewGrid = null;
  let hudLocked = false;
  let pointerFocusOn = true;

  /* ---------- Pointer Text Highlight (미려한 포인터 텍스트 강조) ---------- */
  function applyPointerFocus(on) {
    pointerFocusOn = !!on;
    html.classList.toggle('pointer-focus-on', pointerFocusOn && !isPrint);
    try { localStorage.setItem(FOCUS_KEY, pointerFocusOn ? '1' : '0'); } catch (_) {}
    const btn = hud && hud.querySelector('[data-act="focus"]');
    if (btn) {
      btn.classList.toggle('is-on', pointerFocusOn);
      btn.setAttribute('aria-pressed', String(pointerFocusOn));
    }
  }

  function togglePointerFocus() {
    applyPointerFocus(!pointerFocusOn);
    showHud(true);
  }

  function wrapHeadingTextRuns(el) {
    if (!el || el.querySelector('.text-focus-inline')) return;
    Array.from(el.childNodes).forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE && node.textContent.trim().length > 0) {
        const span = document.createElement('span');
        span.className = 'text-focus-inline';
        span.textContent = node.textContent;
        el.replaceChild(span, node);
      }
    });
  }

  function initPointerFocus() {
    if (isPrint) return;
    let saved = null;
    try { saved = localStorage.getItem(FOCUS_KEY); } catch (_) {}
    applyPointerFocus(saved !== '0');

    // 1) Wrap heading text runs for luminous underline sweep
    const headingSelector = '.slide-title, .cover-title, .divider-title, .principle-quote, .frame-card-principle, .lens-card-principle, .dialogue-q';
    stage.querySelectorAll(headingSelector).forEach((el) => {
      if (el.closest('[contenteditable="true"]')) return;
      wrapHeadingTextRuns(el);
    });

    // 2) Tag readable text blocks for graceful focus rail + luminous veil
    const blockSelector = [
      '.slide p',
      '.slide li',
      '.slide h3',
      '.slide .callout-desc',
      '.slide .pi-reason',
      '.slide .resp-text',
      '.slide .claim-quote',
      '.slide .contrast-quote',
      '.slide .contrast-body',
      '.slide .topic-question',
      '.slide .data-table td',
      '.slide .frame-tag-box span',
      '.slide .lens-tag-box span',
      '.slide .checkpoint-box',
      '.slide .intent-statement-box',
      '.slide .bridge-prompt-box',
    ].join(', ');

    const skipClosest = [
      '.slide-meta-row',
      '.photo-caption-bar',
      '.timer-widget',
      '.credits-list',
      '[contenteditable="true"]',
      'button',
      '.evidence-strip',
    ].join(', ');

    stage.querySelectorAll(blockSelector).forEach((el) => {
      if (el.closest(skipClosest)) return;
      if (el.classList.contains('photo-credit')) return;
      if (el.classList.contains('principle-quote')) return;
      el.classList.add('text-focus-block');
    });

    // 3) Smooth ambient pointer spotlight following stage coordinates
    if (!isLite) {
      let raf = 0;
      let nextX = 50;
      let nextY = 50;
      stage.addEventListener('pointermove', (e) => {
        if (!pointerFocusOn) return;
        const rect = stage.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        nextX = ((e.clientX - rect.left) / rect.width) * 100;
        nextY = ((e.clientY - rect.top) / rect.height) * 100;
        stage.classList.add('is-pointer-in');
        if (raf) return;
        raf = requestAnimationFrame(() => {
          stage.style.setProperty('--mx', `${nextX.toFixed(2)}%`);
          stage.style.setProperty('--my', `${nextY.toFixed(2)}%`);
          raf = 0;
        });
      }, { passive: true });
      stage.addEventListener('pointerleave', () => {
        stage.classList.remove('is-pointer-in');
      }, { passive: true });
    }
  }

  /* ---------- Theme ---------- */
  function applyTheme(theme) {
    const t = theme === 'light' ? 'light' : 'dark';
    html.setAttribute('data-theme', t);
    try { localStorage.setItem(THEME_KEY, t); } catch (_) {}
    const btn = hud && hud.querySelector('[data-act="theme"]');
    if (btn) btn.textContent = t === 'dark' ? '☀' : '☾';
  }

  function initTheme() {
    let saved = null;
    try { saved = localStorage.getItem(THEME_KEY); } catch (_) {}
    applyTheme(saved || html.getAttribute('data-theme') || 'dark');
  }

  /* ---------- Bulletproof DPI-Safe Scaling (100% & 125% Windows) ---------- */
  function updateScale() {
    if (!stage || isPrint) return;
    const vv = window.visualViewport;
    const vw = vv ? Math.min(window.innerWidth, vv.width) : (document.documentElement.clientWidth || window.innerWidth);
    const vh = vv ? Math.min(window.innerHeight, vv.height) : (document.documentElement.clientHeight || window.innerHeight);
    if (vw <= 0 || vh <= 0) return;
    const scale = Math.min(vw / STAGE_W, vh / STAGE_H);
    html.style.setProperty('--slide-scale', scale.toFixed(6));
  }

  function bindResize() {
    updateScale();
    window.addEventListener('resize', updateScale, { passive: true });
    window.addEventListener('orientationchange', () => setTimeout(updateScale, 120), { passive: true });
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', updateScale, { passive: true });
    }
    if (typeof ResizeObserver === 'function') {
      const ro = new ResizeObserver(updateScale);
      ro.observe(document.documentElement);
    }
  }

  /* ---------- Floating Auto-Hiding HUD ---------- */
  function showHud(autoHide = true) {
    if (!hud) return;
    hud.classList.add('is-visible');
    clearTimeout(hudTimer);
    if (autoHide && !hudLocked) {
      hudTimer = setTimeout(() => hud.classList.remove('is-visible'), 2200);
    }
  }

  function buildChrome() {
    const homeHref = body.getAttribute('data-home') || '../../index.html';

    // Progress bar
    const prog = document.createElement('div');
    prog.className = 'deck-progress';
    progressBar = document.createElement('div');
    progressBar.className = 'deck-progress-bar';
    prog.appendChild(progressBar);
    body.appendChild(prog);

    // Floating HUD
    hud = document.createElement('nav');
    hud.className = 'deck-hud';
    hud.setAttribute('aria-label', '슬라이드 제어');
    hud.innerHTML = `
      <a class="hud-btn" href="${homeHref}" title="목록으로">⌂</a>
      <span class="hud-sep"></span>
      <button type="button" class="hud-btn" data-act="prev" title="이전 (←)">←</button>
      <span class="hud-counter" id="hudCounter">1 / ${slides.length}</span>
      <button type="button" class="hud-btn" data-act="next" title="다음 (→ / Space)">→</button>
      <span class="hud-sep"></span>
      <button type="button" class="hud-btn" data-act="overview" title="개요 (O)">목차</button>
      <button type="button" class="hud-btn" data-act="reveal" title="힌트 공개 (R)">힌트</button>
      <button type="button" class="hud-btn" data-act="focus" title="포인터 텍스트 강조 (G)">강조</button>
      <button type="button" class="hud-btn" data-act="theme" title="테마 전환 (T)">☀</button>
      <button type="button" class="hud-btn" data-act="fullscreen" title="전체화면 (F)">⛶</button>
      <button type="button" class="hud-btn" data-act="print" title="PDF 인쇄 (P)">PDF</button>
    `;
    counterEl = hud.querySelector('#hudCounter');
    body.appendChild(hud);

    hud.addEventListener('pointerenter', () => { hudLocked = true; clearTimeout(hudTimer); });
    hud.addEventListener('pointerleave', () => { hudLocked = false; showHud(true); });
    hud.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-act]');
      if (!btn) return;
      const act = btn.getAttribute('data-act');
      if (act === 'prev') go(current - 1);
      else if (act === 'next') go(current + 1);
      else if (act === 'overview') toggleOverview();
      else if (act === 'reveal') revealNextHint();
      else if (act === 'focus') togglePointerFocus();
      else if (act === 'theme') applyTheme(html.getAttribute('data-theme') === 'light' ? 'dark' : 'light');
      else if (act === 'fullscreen') toggleFullscreen();
      else if (act === 'print') window.print();
    });

    // Overview modal
    overviewEl = document.createElement('div');
    overviewEl.className = 'deck-overview';
    overviewEl.setAttribute('aria-hidden', 'true');
    overviewEl.innerHTML = `
      <div class="overview-head">
        <h2>전체 슬라이드 (${slides.length}장)</h2>
        <button type="button" class="hud-btn" style="border-color:rgba(255,255,255,0.22);color:#fff;" data-act="close-ov">닫기 (Esc)</button>
      </div>
      <div class="overview-grid"></div>
    `;
    overviewGrid = overviewEl.querySelector('.overview-grid');
    slides.forEach((s, idx) => {
      const heading = s.querySelector('h1, h2, .slide-title, .cover-title, .divider-title, .principle-quote');
      const label = heading ? heading.textContent.replace(/\s+/g, ' ').trim().slice(0, 38) : `슬라이드 ${idx + 1}`;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'overview-item';
      btn.innerHTML = `<span class="overview-num">${String(idx + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}</span><span class="overview-label">${label}</span>`;
      btn.addEventListener('click', () => {
        go(idx);
        toggleOverview(false);
      });
      overviewGrid.appendChild(btn);
    });
    overviewEl.addEventListener('click', (e) => {
      if (e.target === overviewEl || e.target.closest('[data-act="close-ov"]')) {
        toggleOverview(false);
      }
    });
    body.appendChild(overviewEl);

    // Sync initial theme icon & pointer focus state
    applyTheme(html.getAttribute('data-theme') || 'dark');
    applyPointerFocus(pointerFocusOn);
  }

  /* ---------- Navigation ---------- */
  function go(index) {
    if (!slides.length) return;
    const target = Math.max(0, Math.min(slides.length - 1, index));
    if (target === current && slides[current].classList.contains('is-active')) return;

    const prevSlide = slides[current];
    const nextSlide = slides[target];

    prevSlide.classList.remove('is-active');
    prevSlide.classList.add('is-leaving');
    setTimeout(() => prevSlide.classList.remove('is-leaving'), 480);

    current = target;
    nextSlide.classList.add('is-active');

    // Retrigger SVG draw animation cleanly on enter
    const draws = nextSlide.querySelectorAll('.svg-draw');
    draws.forEach((el) => {
      el.style.transition = 'none';
      el.style.strokeDashoffset = '1200';
      // force reflow
      void el.getBoundingClientRect();
      el.style.transition = '';
      el.style.strokeDashoffset = '';
    });

    updateUi();
  }

  function updateUi() {
    if (counterEl) {
      counterEl.textContent = `${current + 1} / ${slides.length}`;
    }
    if (progressBar) {
      const pct = slides.length > 1 ? ((current + 1) / slides.length) * 100 : 100;
      progressBar.style.width = `${pct}%`;
    }
    if (overviewGrid) {
      Array.from(overviewGrid.children).forEach((el, idx) => {
        el.classList.toggle('is-current', idx === current);
      });
    }
    try {
      const targetHash = `#${current + 1}`;
      if (window.location.hash !== targetHash) {
        window.history.replaceState(null, '', targetHash);
      }
    } catch (_) {}
  }

  function toggleOverview(force) {
    if (!overviewEl) return;
    const open = typeof force === 'boolean' ? force : !overviewEl.classList.contains('is-open');
    overviewEl.classList.toggle('is-open', open);
    overviewEl.setAttribute('aria-hidden', String(!open));
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  /* ---------- Step-by-Step Hint Reveal ---------- */
  function initHints() {
    document.querySelectorAll('[data-reveal-step]').forEach((el) => {
      if (isPrint) {
        el.classList.add('is-revealed');
        return;
      }
      el.addEventListener('click', () => el.classList.toggle('is-revealed'));
    });
  }

  function revealNextHint() {
    const active = slides[current];
    if (!active) return;
    const hidden = Array.from(active.querySelectorAll('[data-reveal-step]:not(.is-revealed)'))
      .sort((a, b) => Number(a.dataset.revealStep) - Number(b.dataset.revealStep));
    if (hidden.length > 0) {
      hidden[0].classList.add('is-revealed');
    }
  }

  /* ---------- Circular Timer Widget ---------- */
  function initTimers() {
    document.querySelectorAll('.timer-widget').forEach((widget) => {
      const total = Math.max(10, parseInt(widget.getAttribute('data-timer') || '180', 10));
      const label = widget.getAttribute('data-label') || '토론 타이머';
      let remaining = total;
      let running = false;
      let intervalId = 0;

      const r = 54;
      const circ = 2 * Math.PI * r;

      widget.innerHTML = `
        <div class="timer-ring-wrap">
          <svg viewBox="0 0 132 132">
            <circle cx="66" cy="66" r="${r}" fill="none" stroke="var(--border)" stroke-width="10"></circle>
            <circle class="t-arc" cx="66" cy="66" r="${r}" fill="none" stroke="var(--accent)" stroke-width="10" stroke-linecap="round" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="0"></circle>
          </svg>
          <div class="timer-time"></div>
        </div>
        <div class="timer-controls">
          <span class="timer-title">${label}</span>
          <div class="timer-btns">
            <button type="button" class="timer-btn is-primary" data-t-toggle>시작</button>
            <button type="button" class="timer-btn" data-t-reset>초기화</button>
          </div>
        </div>
      `;

      const timeEl = widget.querySelector('.timer-time');
      const arcEl = widget.querySelector('.t-arc');
      const toggleBtn = widget.querySelector('[data-t-toggle]');
      const resetBtn = widget.querySelector('[data-t-reset]');

      function render() {
        const m = String(Math.floor(remaining / 60)).padStart(2, '0');
        const s = String(remaining % 60).padStart(2, '0');
        timeEl.textContent = `${m}:${s}`;
        const frac = remaining / total;
        arcEl.style.strokeDashoffset = String(circ * (1 - frac));
        arcEl.style.stroke = remaining <= 15 ? 'var(--accent-rose)' : 'var(--accent)';
        toggleBtn.textContent = running ? '일시정지' : (remaining === 0 ? '완료' : '시작');
      }

      function stop() {
        running = false;
        clearInterval(intervalId);
        intervalId = 0;
        render();
      }

      toggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (running) {
          stop();
          return;
        }
        if (remaining <= 0) remaining = total;
        running = true;
        render();
        intervalId = setInterval(() => {
          remaining = Math.max(0, remaining - 1);
          render();
          if (remaining === 0) stop();
        }, 1000);
      });

      resetBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        stop();
        remaining = total;
        render();
      });

      render();
    });
  }

  /* ---------- Debug Overflow Diagnostics (?debug=1) ---------- */
  function runDebug() {
    if (!isDebug) return;
    let issues = 0;
    slides.forEach((s, idx) => {
      const prevVis = s.style.visibility;
      const prevOp = s.style.opacity;
      s.style.visibility = 'visible';
      s.style.opacity = '1';
      const overH = s.scrollHeight - s.clientHeight;
      const overW = s.scrollWidth - s.clientWidth;
      const badge = document.createElement('div');
      if (overH > 2 || overW > 2) {
        issues++;
        badge.className = 'debug-badge';
        badge.textContent = `OVERFLOW #${idx + 1} (${overW}×${overH}px)`;
        console.warn(`[slides debug] Slide ${idx + 1} overflow:`, { overW, overH, scrollH: s.scrollHeight, clientH: s.clientHeight });
      } else {
        badge.className = 'debug-badge is-ok';
        badge.textContent = `OK #${idx + 1}`;
      }
      s.appendChild(badge);
      s.style.visibility = prevVis;
      s.style.opacity = prevOp;
    });
    console.info(`[slides debug] checked ${slides.length} slides, overflow issues: ${issues}`);
  }

  /* ---------- Input Handling ---------- */
  function bindInputs() {
    document.addEventListener('keydown', (e) => {
      if (e.target && (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable)) {
        if (e.key === 'Escape') e.target.blur?.();
        return;
      }
      if (overviewEl && overviewEl.classList.contains('is-open')) {
        if (e.key === 'Escape' || e.key === 'o' || e.key === 'O') toggleOverview(false);
        return;
      }
      switch (e.key) {
        case 'ArrowRight':
        case 'PageDown':
        case ' ':
          e.preventDefault();
          go(current + 1);
          break;
        case 'ArrowLeft':
        case 'PageUp':
          e.preventDefault();
          go(current - 1);
          break;
        case 'Home':
          e.preventDefault();
          go(0);
          break;
        case 'End':
          e.preventDefault();
          go(slides.length - 1);
          break;
        case 'f':
        case 'F':
          toggleFullscreen();
          break;
        case 't':
        case 'T':
          applyTheme(html.getAttribute('data-theme') === 'light' ? 'dark' : 'light');
          break;
        case 'o':
        case 'O':
          toggleOverview();
          break;
        case 'r':
        case 'R':
          revealNextHint();
          break;
        case 'g':
        case 'G':
          togglePointerFocus();
          break;
        case 'h':
        case 'H':
          if (hud) hud.classList.toggle('is-visible');
          break;
        case 'p':
        case 'P':
          window.print();
          break;
        case 'Escape':
          toggleOverview(false);
          break;
      }
    });

    // Pointer wake HUD
    let moveThrottle = 0;
    document.addEventListener('pointermove', () => {
      const now = Date.now();
      if (now - moveThrottle < 160) return;
      moveThrottle = now;
      showHud(true);
    }, { passive: true });

    // Touch swipe
    let touchX = 0;
    let touchY = 0;
    document.addEventListener('touchstart', (e) => {
      if (!e.touches.length) return;
      touchX = e.touches[0].clientX;
      touchY = e.touches[0].clientY;
    }, { passive: true });
    document.addEventListener('touchend', (e) => {
      if (!e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - touchX;
      const dy = e.changedTouches[0].clientY - touchY;
      if (Math.abs(dx) > 54 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        if (dx < 0) go(current + 1);
        else go(current - 1);
      }
    }, { passive: true });
  }

  /* ---------- Init ---------- */
  function init() {
    stage = document.querySelector('.deck-stage');
    if (!stage) return;

    slides = Array.from(stage.querySelectorAll('section.slide'));
    if (!slides.length) return;

    const hashMatch = window.location.hash.match(/^#(?:slide=)?(\d+)$/);
    const startIdx = hashMatch
      ? Math.max(0, Math.min(slides.length - 1, parseInt(hashMatch[1], 10) - 1))
      : 0;
    current = startIdx;

    slides.forEach((s, i) => {
      const trans = forcedTransition || s.getAttribute('data-transition') || 'morph';
      s.setAttribute('data-anim', trans === 'slide' ? 'zoom3d' : trans);
      if (i === startIdx) s.classList.add('is-active');
      else s.classList.remove('is-active');
    });

    initTheme();
    initHints();
    initTimers();
    initPointerFocus();
    if (!isPrint) {
      buildChrome();
      bindResize();
      bindInputs();
      updateUi();
      showHud(true);
    }
    if (isDebug) {
      setTimeout(runDebug, 250);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
