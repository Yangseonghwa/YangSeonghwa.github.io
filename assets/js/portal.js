/* ==========================================================================
   과학 수업 발표자료실 — Portal Script (Vanilla JS, zero dependencies)
   Loads data/lessons.json, renders cards, handles filters, search & theme
   ========================================================================== */
(() => {
  'use strict';

  const THEME_KEY = 'ys-slides-theme';
  const html = document.documentElement;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function applyTheme(theme) {
    const t = theme === 'light' ? 'light' : 'dark';
    html.setAttribute('data-theme', t);
    try { localStorage.setItem(THEME_KEY, t); } catch (_) {}
    const btn = document.getElementById('themeToggle');
    if (btn) {
      btn.setAttribute('aria-label', t === 'dark' ? '라이트 모드로 전환' : '다크 모드로 전환');
      btn.textContent = t === 'dark' ? '☀ 라이트' : '☾ 다크';
    }
  }

  function initTheme() {
    let saved = null;
    try { saved = localStorage.getItem(THEME_KEY); } catch (_) {}
    applyTheme(saved || html.getAttribute('data-theme') || 'dark');

    const btn = document.getElementById('themeToggle');
    if (btn) {
      btn.addEventListener('click', () => {
        const next = html.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
        applyTheme(next);
      });
    }
  }

  function initParallax() {
    if (reducedMotion || window.innerWidth < 900) return;
    let raf = 0;
    let tx = 0;
    let ty = 0;
    window.addEventListener('pointermove', (e) => {
      tx = (e.clientX / window.innerWidth - 0.5) * 32;
      ty = (e.clientY / window.innerHeight - 0.5) * 24;
      if (raf) return;
      raf = requestAnimationFrame(() => {
        html.style.setProperty('--px', `${tx.toFixed(1)}px`);
        html.style.setProperty('--py', `${ty.toFixed(1)}px`);
        raf = 0;
      });
    }, { passive: true });
  }

  function escapeHtml(str) {
    return String(str ?? '').replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }[ch]));
  }

  let allLessons = [];
  let activeSubject = 'all';
  let searchQuery = '';

  function renderLessons() {
    const grid = document.getElementById('lessonGrid');
    const countEl = document.getElementById('lessonCount');
    if (!grid) return;

    const q = searchQuery.trim().toLowerCase();
    const filtered = allLessons.filter((item) => {
      const subjectMatch =
        activeSubject === 'all' ||
        item.subjectSkin === activeSubject ||
        item.subject === activeSubject;
      if (!subjectMatch) return false;
      if (!q) return true;
      const hay = [
        item.title,
        item.summary,
        item.grade,
        item.subject,
        ...(Array.isArray(item.tags) ? item.tags : []),
      ].join(' ').toLowerCase();
      return hay.includes(q);
    });

    if (countEl) {
      countEl.textContent = `총 ${filtered.length}개 덱`;
    }

    if (filtered.length === 0) {
      grid.innerHTML = `<div class="empty-state">조건에 맞는 수업 발표자료가 없습니다. 다른 필터나 검색어를 선택해 보세요.</div>`;
      return;
    }

    grid.innerHTML = filtered.map((item) => {
      const theme = ['teal', 'cobalt', 'amber', 'slate'].includes(item.coverTheme) ? item.coverTheme : 'teal';
      const tags = Array.isArray(item.tags) ? item.tags.slice(0, 4) : [];
      const tagsHtml = tags.map((t) => `<span class="tag">#${escapeHtml(t)}</span>`).join('');
      const coverStyle = item.coverImage
        ? ` style="background-image: linear-gradient(180deg, rgba(8,12,20,0.52) 0%, rgba(8,12,20,0.82) 100%), url('${escapeHtml(item.coverImage)}'); background-size: cover; background-position: center;"`
        : '';
      return `
        <a class="lesson-card" href="${escapeHtml(item.url)}">
          <div class="lesson-cover" data-theme="${theme}"${coverStyle}>
            <div class="cover-top">
              <span class="badge">${escapeHtml(item.grade)} · ${escapeHtml(item.subject)}</span>
              <span class="cover-slides-count">${Number(item.slideCount) || 0}장</span>
            </div>
            <h3 class="cover-title" style="color:#f5f7fb;">${escapeHtml(item.title)}</h3>
          </div>
          <div class="lesson-body">
            <p class="lesson-summary">${escapeHtml(item.summary)}</p>
            ${tagsHtml ? `<div class="lesson-tags">${tagsHtml}</div>` : ''}
            <div class="lesson-foot">
              <span>업데이트 ${escapeHtml(item.updated)}</span>
              <span class="lesson-open">발표 열기 →</span>
            </div>
          </div>
        </a>
      `;
    }).join('');
  }

  function bindFilters() {
    const chips = document.querySelectorAll('.filter-chips .chip');
    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        chips.forEach((c) => c.classList.remove('is-active'));
        chip.classList.add('is-active');
        activeSubject = chip.getAttribute('data-filter') || 'all';
        renderLessons();
      });
    });

    const input = document.getElementById('lessonSearch');
    if (input) {
      input.addEventListener('input', () => {
        searchQuery = input.value;
        renderLessons();
      });
    }
  }

  async function loadCatalog() {
    const grid = document.getElementById('lessonGrid');
    try {
      const res = await fetch('data/lessons.json', { cache: 'no-cache' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      allLessons = Array.isArray(data) ? data : [];
      renderLessons();
    } catch (err) {
      if (grid) {
        grid.innerHTML = `<div class="empty-state">수업 목록을 불러오지 못했습니다. (${escapeHtml(err.message)})</div>`;
      }
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initParallax();
    bindFilters();
    loadCatalog();
  });
})();
