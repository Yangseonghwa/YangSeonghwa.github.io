/* ==========================================================================
   Beflower Science Simulation Lab — Classroom Presentation Controller
   ========================================================================== */
(function () {
  'use strict';

  var state = {
    active: false,
    screens: [],
    index: 0,
    adapter: null,
    savedScroll: { x: 0, y: 0 },
    savedAdapterState: null,
    requestedFullscreen: false,
    bar: null,
    launchBtn: null
  };

  function qs(sel, root) {
    return (root || document).querySelector(sel);
  }
  function qsa(sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  }

  function isEditableTarget(el) {
    if (!el) return false;
    var tag = (el.tagName || '').toLowerCase();
    if (tag === 'textarea' || tag === 'select' || el.isContentEditable) return true;
    if (tag === 'input') {
      var type = (el.type || 'text').toLowerCase();
      return type !== 'button' && type !== 'submit' && type !== 'reset' && type !== 'checkbox' && type !== 'radio' && type !== 'range';
    }
    return false;
  }

  function buildLaunchButton() {
    if (state.launchBtn) return state.launchBtn;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'bf-present-launch';
    btn.id = 'bfPresentLaunch';
    btn.setAttribute('aria-label', '수업 발표 모드 시작');
    btn.innerHTML = '<span aria-hidden="true">📽️</span><span>발표 모드</span>';
    btn.addEventListener('click', function () {
      enter();
    });

    var topbarActions = qs('.bf-topbar-actions');
    var topHeader = qs('.top-header');
    if (topbarActions) {
      var themeBtn = qs('#themeToggle, .bf-theme-toggle', topbarActions);
      if (themeBtn) {
        topbarActions.insertBefore(btn, themeBtn);
      } else {
        topbarActions.appendChild(btn);
      }
    } else if (topHeader) {
      var inner = qs('.top-header-right, .header-actions, .top-header-inner', topHeader) || topHeader;
      inner.appendChild(btn);
    } else {
      btn.classList.add('bf-present-launch--floating');
      document.body.appendChild(btn);
    }
    state.launchBtn = btn;
    return btn;
  }

  function buildControlBar() {
    if (state.bar) return state.bar;
    var bar = document.createElement('div');
    bar.className = 'bf-present-bar';
    bar.id = 'bfPresentBar';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', '발표 모드 제어 막대');
    bar.innerHTML =
      '<div class="bf-present-bar-left">' +
        '<button type="button" class="bf-present-btn bf-present-btn--exit" id="bfPresentExit" aria-label="발표 모드 종료">✕ 종료</button>' +
        '<button type="button" class="bf-present-btn" id="bfPresentFs" aria-label="전체화면 전환">⛶ 전체화면</button>' +
        '<span class="bf-present-title" id="bfPresentTitle"></span>' +
      '</div>' +
      '<div class="bf-present-bar-center">' +
        '<button type="button" class="bf-present-btn" id="bfPresentPrev" aria-label="이전 화면">◀ 이전</button>' +
        '<span class="bf-present-counter" id="bfPresentCounter" aria-live="polite">1 / 1</span>' +
        '<div class="bf-present-prog" aria-hidden="true"><i id="bfPresentProgFill"></i></div>' +
        '<button type="button" class="bf-present-btn bf-present-btn--primary" id="bfPresentNext" aria-label="다음 화면">다음 ▶</button>' +
      '</div>' +
      '<div class="bf-present-bar-right">' +
        '<button type="button" class="bf-present-btn" id="bfPresentTheme" aria-label="다크/라이트 테마 전환">🌙 테마</button>' +
      '</div>';

    document.body.appendChild(bar);
    state.bar = bar;

    qs('#bfPresentExit', bar).addEventListener('click', exit);
    qs('#bfPresentPrev', bar).addEventListener('click', prev);
    qs('#bfPresentNext', bar).addEventListener('click', next);
    qs('#bfPresentFs', bar).addEventListener('click', toggleFullscreen);
    qs('#bfPresentTheme', bar).addEventListener('click', function () {
      var pageThemeBtn = qs('#themeToggle, #themeToggleBtn, .bf-theme-toggle, #theme-toggle');
      if (pageThemeBtn) {
        pageThemeBtn.click();
      } else {
        var isDark = document.documentElement.classList.contains('bf-theme-dark') ||
          document.body.classList.contains('bf-theme-dark');
        var nextTheme = isDark ? 'light' : 'dark';
        document.documentElement.setAttribute('data-bf-theme', nextTheme);
        document.documentElement.classList.toggle('bf-theme-dark', nextTheme === 'dark');
        document.documentElement.classList.toggle('bf-theme-light', nextTheme !== 'dark');
        try { localStorage.setItem('bf-theme', nextTheme); } catch (e) {}
      }
      syncThemeButton();
      dispatchChange();
    });

    return bar;
  }

  function syncThemeButton() {
    if (!state.bar) return;
    var btn = qs('#bfPresentTheme', state.bar);
    if (!btn) return;
    var isDark = document.documentElement.classList.contains('bf-theme-dark') ||
      document.documentElement.getAttribute('data-bf-theme') === 'dark' ||
      document.body.classList.contains('bf-theme-dark');
    btn.textContent = isDark ? '☀️ 라이트' : '🌙 다크';
  }

  function syncFullscreenButton() {
    if (!state.bar) return;
    var btn = qs('#bfPresentFs', state.bar);
    if (!btn) return;
    btn.textContent = document.fullscreenElement ? '🗗 창 모드' : '⛶ 전체화면';
  }

  function toggleFullscreen() {
    if (document.fullscreenElement) {
      state.requestedFullscreen = false;
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(function () {});
      }
    } else {
      var el = document.documentElement;
      if (el.requestFullscreen) {
        state.requestedFullscreen = true;
        el.requestFullscreen().catch(function () {
          state.requestedFullscreen = false;
        });
      }
    }
  }

  function collectDefaultScreens() {
    var explicit = qsa('[data-present-screen]');
    if (explicit.length) {
      return explicit.map(function (el, i) {
        return {
          element: el,
          title: el.getAttribute('data-present-title') ||
            el.getAttribute('data-title') ||
            (qs('h1, h2, h3', el) ? qs('h1, h2, h3', el).textContent.trim() : '화면 ' + (i + 1))
        };
      });
    }

    var slides = qsa('.slide, .slide-section');
    if (slides.length) {
      return slides.map(function (el, i) {
        el.setAttribute('data-present-screen', String(i + 1));
        return {
          element: el,
          title: el.getAttribute('data-title') ||
            (qs('h1, h2, h3', el) ? qs('h1, h2, h3', el).textContent.trim() : '슬라이드 ' + (i + 1))
        };
      });
    }

    var tabs = qsa('.tab-panel, .tab-section');
    if (tabs.length) {
      return tabs.map(function (el, i) {
        el.setAttribute('data-present-screen', String(i + 1));
        return {
          element: el,
          title: el.getAttribute('data-title') ||
            (qs('h1, h2, h3', el) ? qs('h1, h2, h3', el).textContent.trim() : '섹션 ' + (i + 1))
        };
      });
    }

    return [];
  }

  function resolveScreens() {
    if (state.adapter && typeof state.adapter.getScreens === 'function') {
      state.screens = state.adapter.getScreens() || [];
    } else {
      state.screens = collectDefaultScreens();
    }
    return state.screens;
  }

  function updateBarUI() {
    if (!state.bar) return;
    var total = state.screens.length || 1;
    var cur = Math.min(Math.max(state.index, 0), total - 1);
    var scr = state.screens[cur];
    var titleEl = qs('#bfPresentTitle', state.bar);
    var counterEl = qs('#bfPresentCounter', state.bar);
    var fillEl = qs('#bfPresentProgFill', state.bar);
    var prevBtn = qs('#bfPresentPrev', state.bar);
    var nextBtn = qs('#bfPresentNext', state.bar);

    var pct = (((cur + 1) / total) * 100).toFixed(1) + '%';
    if (titleEl) titleEl.textContent = (scr && scr.title) ? scr.title : '';
    if (counterEl) counterEl.textContent = (cur + 1) + ' / ' + total;
    if (fillEl) fillEl.style.width = pct;
    state.bar.style.setProperty('--bf-present-progress', pct);
    if (prevBtn) prevBtn.disabled = cur <= 0;
    if (nextBtn) nextBtn.disabled = cur >= total - 1;
    syncThemeButton();
    syncFullscreenButton();
  }

  function dispatchChange() {
    try {
      window.dispatchEvent(new Event('resize'));
      window.dispatchEvent(new CustomEvent('bf-present-change', {
        detail: {
          active: state.active,
          index: state.index,
          total: state.screens.length
        }
      }));
    } catch (e) {}
  }

  function go(idx) {
    if (!state.screens.length) return;
    var target = Math.max(0, Math.min(idx, state.screens.length - 1));
    state.index = target;

    state.screens.forEach(function (s) {
      if (s.element) {
        s.element.classList.remove('bf-present-active');
      }
    });
    if (state.screens[target] && state.screens[target].element) {
      state.screens[target].element.classList.add('bf-present-active');
    }

    var activeScreen = state.screens[target];
    if (activeScreen && typeof activeScreen.activate === 'function') {
      activeScreen.activate(target);
    }

    document.body.scrollTop = 0;
    document.documentElement.scrollTop = 0;
    updateBarUI();
    dispatchChange();
    setTimeout(dispatchChange, 80);
  }

  function next() {
    if (state.index < state.screens.length - 1) {
      go(state.index + 1);
    }
  }

  function prev() {
    if (state.index > 0) {
      go(state.index - 1);
    }
  }

  function enter(startIndex) {
    if (state.active) return;
    state.savedScroll = {
      x: window.scrollX || window.pageXOffset || 0,
      y: window.scrollY || window.pageYOffset || 0
    };
    if (state.adapter && typeof state.adapter.saveState === 'function') {
      state.savedAdapterState = state.adapter.saveState();
    }

    resolveScreens();
    if (!state.screens.length) return;

    buildControlBar();
    state.active = true;
    document.documentElement.classList.add('bf-present-mode');

    if (state.adapter && typeof state.adapter.onEnter === 'function') {
      state.adapter.onEnter();
    }

    var initialIdx = typeof startIndex === 'number' ? startIndex : 0;
    if (typeof startIndex !== 'number' && state.adapter && typeof state.adapter.getInitialIndex === 'function') {
      initialIdx = state.adapter.getInitialIndex() || 0;
    }

    go(initialIdx);

    if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
      state.requestedFullscreen = true;
      document.documentElement.requestFullscreen().catch(function () {
        state.requestedFullscreen = false;
      });
    }
  }

  function exit() {
    if (!state.active) return;
    state.active = false;
    document.documentElement.classList.remove('bf-present-mode');

    state.screens.forEach(function (s) {
      if (s.element) s.element.classList.remove('bf-present-active');
    });

    if (state.adapter && typeof state.adapter.onExit === 'function') {
      state.adapter.onExit(state.savedAdapterState);
    }

    if (document.fullscreenElement && document.exitFullscreen) {
      state.requestedFullscreen = false;
      document.exitFullscreen().catch(function () {});
    }

    window.scrollTo(state.savedScroll.x, state.savedScroll.y);
    dispatchChange();
    setTimeout(dispatchChange, 80);
  }

  function onKeyDown(e) {
    if (!state.active) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      exit();
      return;
    }

    var activeEl = document.activeElement;
    if (isEditableTarget(activeEl)) return;

    var isRange = activeEl && activeEl.tagName && activeEl.tagName.toLowerCase() === 'input' &&
      (activeEl.type || '').toLowerCase() === 'range';
    if (isRange && (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      return;
    }

    if (e.key === 'ArrowRight' || e.key === 'PageDown') {
      e.preventDefault();
      next();
    } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
      e.preventDefault();
      prev();
    } else if (e.key === ' ') {
      var tag = activeEl && activeEl.tagName ? activeEl.tagName.toLowerCase() : '';
      if (tag !== 'button' && tag !== 'a' && tag !== 'summary' && tag !== 'input') {
        e.preventDefault();
        next();
      }
    }
  }

  document.addEventListener('keydown', onKeyDown, true);
  document.addEventListener('fullscreenchange', function () {
    syncFullscreenButton();
    if (!document.fullscreenElement && state.active && state.requestedFullscreen) {
      state.requestedFullscreen = false;
      exit();
    } else if (state.active) {
      dispatchChange();
    }
  });

  function init() {
    buildLaunchButton();
    var params = new URLSearchParams(window.location.search);
    if (params.get('present') === '1' || window.location.hash === '#present') {
      setTimeout(function () { enter(0); }, 60);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  window.BFPresentation = {
    register: function (adapter) {
      state.adapter = adapter;
    },
    enter: enter,
    exit: exit,
    next: next,
    prev: prev,
    go: go,
    isActive: function () { return state.active; },
    refresh: function () {
      if (state.active) {
        resolveScreens();
        updateBarUI();
      }
    }
  };
})();
