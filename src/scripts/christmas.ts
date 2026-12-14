export {};

import { randomizeSnowCaps } from './christmas-snow';

const root = document.documentElement;
const toggle = document.querySelector<HTMLButtonElement>('[data-christmas-toggle]');

if (toggle) {
  const update = (enabled: boolean) => {
    if (enabled) root.dataset.season = 'christmas';
    else delete root.dataset.season;
    toggle.setAttribute('aria-pressed', String(enabled));
    toggle.setAttribute('aria-label', enabled ? 'Turn Christmas decorations off' : 'Turn Christmas decorations on');
    toggle.title = enabled ? 'Turn Christmas decorations off' : 'Turn Christmas decorations on';
    if (enabled) randomizeSnowCaps();
  };

  update(root.dataset.season === 'christmas');
  toggle.addEventListener('click', () => {
    const enabled = root.dataset.season !== 'christmas';
    update(enabled);
    try {
      if (enabled) localStorage.setItem('quesz.christmas', 'on');
      else localStorage.removeItem('quesz.christmas');
    } catch { /* The seasonal decoration still works for this visit. */ }
  });
}
