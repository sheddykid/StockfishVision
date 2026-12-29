(() => {
  'use strict';
  const KEY = 'stockfishvision-theme';
  const root = document.documentElement;

  const readTheme = () => {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved === 'dark' || saved === 'light') return saved;
    } catch (_) {}
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  };

  const paint = () => {
    const dark = root.dataset.theme === 'dark';
    document.querySelectorAll('#sv-theme-toggle').forEach((button) => {
      button.textContent = dark ? 'Switch to light mode' : 'Switch to dark mode';
      button.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
      button.setAttribute('aria-pressed', String(dark));
    });
  };

  const apply = (theme) => {
    root.dataset.theme = theme;
    root.style.colorScheme = theme;
    try { localStorage.setItem(KEY, theme); } catch (_) {}
    paint();
  };

  apply(readTheme());

  // Delegate from document so the control still works if the sidebar is
  // initialized or its contents are replaced after this file loads.
  document.addEventListener('click', (event) => {
    const button = event.target.closest && event.target.closest('#sv-theme-toggle');
    if (!button) return;
    event.preventDefault();
    event.stopPropagation();
    apply(root.dataset.theme === 'dark' ? 'light' : 'dark');
  }, true);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', paint, { once: true });
  } else {
    paint();
  }
})();