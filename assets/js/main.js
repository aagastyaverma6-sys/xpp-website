/* ==========================================================================
 * X++ site — shared behaviour: theme, nav, tabs, copy buttons, code blocks.
 * ========================================================================== */
(function () {
  'use strict';

  /* ---------------------------------------------------------------- theme */
  const saved = (() => {
    try { return localStorage.getItem('xpp-theme'); } catch (e) { return null; }
  })();
  const prefersLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
  const theme = saved || (prefersLight ? 'light' : 'dark');
  document.documentElement.setAttribute('data-theme', theme);

  window.XPP_setTheme = function (t) {
    document.documentElement.setAttribute('data-theme', t);
    try { localStorage.setItem('xpp-theme', t); } catch (e) { }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', t === 'dark' ? '#0b0a14' : '#f6f5fb');
    document.querySelectorAll('[data-theme-toggle]').forEach((b) => {
      b.setAttribute('aria-label', t === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    });
    /* The glass engine snapshots the backdrop's computed background when a
       surface attaches; theme tokens change that background, so re-seat. */
    document.querySelectorAll('lg-panel, lg-segmented, lg-navbar, lg-dock, lg-menubar').forEach((el) => {
      if (typeof el.detach === 'function' && typeof el.attach === 'function') { el.detach(); el.attach(); }
    });
  };

  document.addEventListener('DOMContentLoaded', function () {
    /* theme toggle buttons */
    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      btn.addEventListener('click', function () {
        const cur = document.documentElement.getAttribute('data-theme');
        window.XPP_setTheme(cur === 'dark' ? 'light' : 'dark');
      });
    });

    /* mobile nav */
    const burger = document.querySelector('[data-nav-burger]');
    const links = document.querySelector('.nav-links');
    if (burger && links) {
      const setOpen = function (open) {
        links.classList.toggle('open', open);
        burger.setAttribute('aria-expanded', String(open));
        burger.setAttribute('aria-label', open ? 'Close menu' : 'Menu');
      };
      burger.setAttribute('aria-expanded', 'false');
      burger.setAttribute('aria-controls', 'nav-links');
      burger.addEventListener('click', function () {
        setOpen(!links.classList.contains('open'));
      });
      links.addEventListener('click', function (e) {
        if (e.target.closest('a')) setOpen(false);
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && links.classList.contains('open')) {
          setOpen(false);
          burger.focus();
        }
      });
      document.addEventListener('click', function (e) {
        if (links.classList.contains('open') && !e.target.closest('.nav')) setOpen(false);
      });
    }

    /* tabs (supports both .tab buttons and <lg-segmented>) */
    document.querySelectorAll('[data-tabs]').forEach((group) => {
      const tabs = group.querySelectorAll('.tab');
      const panels = group.querySelectorAll('.tab-panel');
      const activate = (target) => {
        tabs.forEach((t) => t.classList.toggle('active', t.getAttribute('data-tab') === target));
        panels.forEach((p) => p.classList.toggle('active', p.id === target));
      };
      tabs.forEach((tab) => {
        tab.addEventListener('click', function () {
          activate(tab.getAttribute('data-tab'));
        });
      });
      const seg = group.querySelector('lg-segmented');
      if (seg) {
        seg.addEventListener('change', () => activate(seg.value));
        seg.addEventListener('select', (e) => activate(e.detail?.value || seg.value));
      }
    });

    /* copy buttons */
    document.addEventListener('click', function (e) {
      const btn = e.target.closest('[data-copy]');
      if (!btn) return;
      const sel = btn.getAttribute('data-copy');
      const el = sel === 'self' ? btn : document.querySelector(sel);
      let text = '';
      if (sel === 'self') {
        text = btn.getAttribute('data-copy-text') || '';
      } else if (el) {
        text = el.tagName === 'TEXTAREA' ? el.value : el.textContent;
      }
      const done = function () {
        const prev = btn.textContent;
        btn.textContent = 'copied ✓';
        btn.classList.add('done');
        import('../vendor/liquid-glass/components.min.js')
          .then(function (m) { if (m && m.toast) m.toast('Copied to clipboard', { icon: 'check', duration: 1800 }); })
          .catch(function () {});
        setTimeout(function () { btn.textContent = prev; btn.classList.remove('done'); }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { legacyCopy(text); done(); });
      } else { legacyCopy(text); done(); }
    });

    function legacyCopy(text) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch (e) { }
      document.body.removeChild(ta);
    }

    /* activate <pre data-lang="xpp"> code blocks: highlight + chrome */
    document.querySelectorAll('pre[data-lang="xpp"], pre[data-lang="sh"]').forEach((pre) => {
      if (pre.closest('.code-block')) return;                    // already wrapped
      const wrap = document.createElement('div');
      wrap.className = 'code-block';
      const name = pre.getAttribute('data-name') || 'program.xp';
      const runnable = pre.getAttribute('data-open-in-playground') === 'yes';
      pre.parentNode.insertBefore(wrap, pre);

      const head = document.createElement('div');
      head.className = 'cb-head';
      head.innerHTML =
        '<span class="cb-dots"><i></i><i></i><i></i></span>' +
        '<span class="cb-name">' + name + '</span>' +
        '<span class="cb-actions">' +
        (runnable ? '<button class="copy-btn" data-open-pg>▶ playground</button>' : '') +
        '<button class="copy-btn" data-copy-self>copy</button></span>';
      wrap.appendChild(head);

      if (pre.getAttribute('data-lang') === 'xpp' && window.XPPHL) {
        const code = pre.textContent.replace(/\n$/, '');
        pre.innerHTML = window.XPPHL.highlight(code);
      }
      wrap.appendChild(pre);

      const selfBtn = head.querySelector('[data-copy-self]');
      if (selfBtn) {
        selfBtn.setAttribute('data-copy', 'self');
        selfBtn.setAttribute('data-copy-text', pre.textContent);
      }
      const pgBtn = head.querySelector('[data-open-pg]');
      if (pgBtn) {
        pgBtn.addEventListener('click', function () {
          const code = pre.textContent;
          window.open('playground.html#code=' + encodeURIComponentXPP(code), '_self');
        });
      }
    });

    function encodeURIComponentXPP(s) {
      return encodeURIComponent(btoa(unescape(encodeURIComponent(s))))
        .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    }

    /* docs: scrollspy for the TOC */
    const tocLinks = document.querySelectorAll('.toc a[href^="#"]');
    if (tocLinks.length && 'IntersectionObserver' in window) {
      const map = {};
      tocLinks.forEach((a) => { map[a.getAttribute('href').slice(1)] = a; });
      const obs = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            tocLinks.forEach((a) => a.classList.remove('active'));
            const a = map[en.target.id];
            if (a) a.classList.add('active');
          }
        });
      }, { rootMargin: '-84px 0px -70% 0px' });
      document.querySelectorAll('.doc section[id]').forEach((s) => obs.observe(s));
    }

    /* example filter buttons & search */
    const filterBtns = document.querySelectorAll('#ex-filters .tab');
    const searchInput = document.querySelector('#ex-search');
    
    function applyExampleFilter() {
      const activeTab = document.querySelector('#ex-filters .tab.active');
      const filter = activeTab ? activeTab.getAttribute('data-filter') : 'all';
      const q = searchInput ? searchInput.value.toLowerCase().trim() : '';
      const cards = document.querySelectorAll('.example-card');

      cards.forEach((card) => {
        /* data-tags is a space-separated token list; match whole tokens so
           "math" does not also match the "mathx" library tag (and "web"
           does not match "xwview"/"webview"). */
        const tagList = (card.getAttribute('data-tags') || '').toLowerCase().split(/\s+/);
        const text = card.textContent.toLowerCase();
        const matchesFilter = (filter === 'all' || tagList.includes(filter));
        const matchesQuery = (!q || text.includes(q) || tagList.some((t) => t.includes(q)));
        card.style.display = (matchesFilter && matchesQuery) ? '' : 'none';
      });
    }

    if (filterBtns.length) {
      filterBtns.forEach((btn) => {
        btn.addEventListener('click', function () {
          filterBtns.forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          applyExampleFilter();
        });
      });
    }
    if (searchInput) {
      searchInput.addEventListener('input', applyExampleFilter);
    }

  });
})();
