export {};

type Choice = 'light' | 'dark' | 'terminal' | 'pixel' | 'os';
const root = document.documentElement;
const buttons = document.querySelectorAll<HTMLButtonElement>('[data-theme-choice]');

function current(): Choice {
  try {
    const v = localStorage.getItem('quesz.theme');
    if (v === 'light' || v === 'dark' || v === 'terminal' || v === 'pixel' || v === 'os') return v;
  } catch { /* use the OS theme */ }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function restoreAfterDesktopReturn() {
  if (location.pathname.startsWith('/macos/')) return;
  let saved: string | null = null;
  try { saved = localStorage.getItem('quesz.theme'); } catch { /* use the current page theme */ }
  if (saved !== 'os') return;
  try { localStorage.removeItem('quesz.theme'); } catch { /* restore this page anyway */ }
  delete root.dataset.mode;
  delete root.dataset.theme;
  syncButtons();
}

function syncButtons() {
  buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.themeChoice === current())));
}

function apply(choice: Choice) {
  if (choice === 'os') {
    try { localStorage.setItem('quesz.theme', 'os'); } catch { /* The desktop still opens for this visit. */ }
    window.location.assign('/macos/');
    return;
  }
  const run = () => {
    if (choice === 'terminal' || choice === 'pixel') {
      root.dataset.mode = choice;
    } else {
      delete root.dataset.mode;
      root.dataset.theme = choice;
    }
  };
  const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
  if (doc.startViewTransition) doc.startViewTransition(run);
  else run();
  try {
    localStorage.setItem('quesz.theme', choice);
  } catch { /* storage unavailable */ }
  buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.themeChoice === choice)));
}

buttons.forEach((b) => b.addEventListener('click', () => apply(b.dataset.themeChoice as Choice)));
restoreAfterDesktopReturn();
syncButtons();
window.addEventListener('pageshow', restoreAfterDesktopReturn);
