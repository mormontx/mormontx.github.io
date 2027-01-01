/** Site-wide light/dark theme toggle, persisted in localStorage (`tb-theme`). */
const KEY = 'tb-theme';

function isDark(): boolean {
  return document.documentElement.classList.contains('dark');
}

function syncButtons(dark: boolean): void {
  const label = dark ? 'Switch to light mode' : 'Switch to dark mode';
  for (const btn of document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]')) {
    btn.setAttribute('aria-pressed', String(dark));
    btn.setAttribute('aria-label', label);
    btn.setAttribute('title', label);
  }
}

export function setTheme(dark: boolean): void {
  document.documentElement.classList.toggle('dark', dark);
  try {
    localStorage.setItem(KEY, dark ? 'dark' : 'light');
  } catch {
    /* ignore storage errors (e.g. private window) */
  }
  syncButtons(dark);
  window.dispatchEvent(new CustomEvent('tb-theme-change', { detail: { dark } }));
}

function init(): void {
  syncButtons(isDark());
  for (const btn of document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]')) {
    if (btn.dataset.themeBound === '1') continue;
    btn.dataset.themeBound = '1';
    btn.addEventListener('click', () => setTheme(!isDark()));
  }
}

init();
