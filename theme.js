// Loaded in <head> without defer, so the theme is set before the page is first rendered.
const THEME_KEY = 'pomoc-theme';
const SYSTEM_DARK = window.matchMedia('(prefers-color-scheme: dark)');

/** Uses the saved choice, or the system theme until the visitor makes one. */
function applyTheme() {
  const isDark = (localStorage.getItem(THEME_KEY) || (SYSTEM_DARK.matches ? 'dark' : 'light')) === 'dark';
  document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
  document.querySelector('meta[name="theme-color"]').content = isDark ? '#28322c' : '#f4f6f1';

  const toggle = document.querySelector('.ThemeToggle');
  if (toggle) {
    toggle.title = `Přepnout na ${isDark ? 'světlý' : 'tmavý'} režim`;
    toggle.setAttribute('aria-label', toggle.title);
  }
}

applyTheme();
SYSTEM_DARK.addEventListener('change', applyTheme);

document.addEventListener('DOMContentLoaded', () => {
  applyTheme();
  document.querySelector('.ThemeToggle')?.addEventListener('click', () => {
    const isDark = document.documentElement.dataset.theme === 'dark';
    localStorage.setItem(THEME_KEY, isDark ? 'light' : 'dark');
    applyTheme();
  });
});
