(() => {
  const KEY = 'stockfishvision-theme';
  let saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  const initial = saved === 'dark' || saved === 'light'
    ? saved
    : (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  document.documentElement.dataset.theme = initial;

  const mount = () => {
    const button = document.getElementById('sv-theme-toggle');
    if (!button) return;
    const paint = () => {
      const dark = document.documentElement.dataset.theme === 'dark';
      button.textContent = dark ? 'Switch to light mode' : 'Switch to dark mode';
      button.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
      button.setAttribute('aria-pressed', String(dark));
    };
    button.addEventListener('click', () => {
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = next;
      try { localStorage.setItem(KEY, next); } catch (e) {}
      paint();
    });
    paint();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount, { once: true });
  else mount();
})();