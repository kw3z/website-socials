export {};

import { randomizeSnowCaps } from './christmas-snow';

type Wish = { id: string; ornament: string; sender: string; isPublic: boolean; mine: boolean; message: string | null; createdAt: string };
type TreeData = {
  tree: { slug: string; name: string; accepting: boolean; revealAt: string; acceptUntil: string; createdAt: string };
  isOwner: boolean;
  revealed: boolean;
  wishes: Wish[];
  limits: { maxWishes: number };
};

const root = document.querySelector<HTMLElement>('#tree-app');
const ownerTokens = new Map<string, string>();
const kinds = [
  { id: 'bauble-red', label: 'Red bauble', glyph: '●', color: '#d96d62' },
  { id: 'bauble-blue', label: 'Blue bauble', glyph: '●', color: '#70bbc7' },
  { id: 'bell', label: 'Bell', glyph: '♢', color: '#e6c36a' },
  { id: 'candy-cane', label: 'Candy cane', glyph: '♧', color: '#d96d62' },
  { id: 'snowflake', label: 'Snowflake', glyph: '❄', color: '#90cbd4' },
  { id: 'gift', label: 'Gift', glyph: '▣', color: '#5c9b75' },
  { id: 'star', label: 'Star', glyph: '★', color: '#e6c36a' },
  { id: 'gingerbread', label: 'Gingerbread', glyph: '♟', color: '#bc8659' },
  { id: 'stocking', label: 'Stocking', glyph: '♨', color: '#d96d62' },
  { id: 'mitten', label: 'Mittens', glyph: '♥', color: '#70bbc7' },
  { id: 'cocoa', label: 'Cocoa', glyph: '☕', color: '#bc8659' },
  { id: 'holly', label: 'Holly', glyph: '✿', color: '#5c9b75' },
];

if (root) void init();

async function init() {
  root!.setAttribute('aria-busy', 'false');
  document.documentElement.dataset.season = 'christmas';
  consumeOwnerLink();
  await loadTree('main');
}

function ownerKey(slug: string) { return `quesz.christmas.owner.${slug}`; }
function receiptKey(slug: string) { return `quesz.christmas.receipt.${slug}`; }
function getOwnerToken(slug: string) {
  if (ownerTokens.has(slug)) return ownerTokens.get(slug)!;
  try { return localStorage.getItem(ownerKey(slug)) || ''; } catch { return ''; }
}
function consumeOwnerLink() {
  const hash = new URLSearchParams(location.hash.slice(1));
  const token = hash.get('owner');
  if (!token) return;
  ownerTokens.set('main', token);
  try { localStorage.setItem(ownerKey('main'), token); } catch { /* The owner key remains in the current link. */ }
  history.replaceState(null, '', `${location.pathname}${location.search}`);
}
function newToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
}
function publicUrl(_slug = 'main') {
  return new URL('/tree/', location.origin).toString();
}
function ownerUrl(slug = 'main', token = getOwnerToken('main')) {
  return `${publicUrl(slug)}#owner=${encodeURIComponent(token)}`;
}
async function api<T>(path: string, options: RequestInit = {}, slug = ''): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body) headers.set('Content-Type', 'application/json');
  const token = slug && getOwnerToken(slug);
  const receipt = slug && safeGet(receiptKey(slug));
  if (token) headers.set('Authorization', `Bearer ${token}`);
  if (receipt && !headers.has('X-Wish-Receipt')) headers.set('X-Wish-Receipt', receipt);
  const response = await fetch(path, { ...options, headers, credentials: 'same-origin' });
  const data = await response.json().catch(() => ({})) as T & { error?: string };
  if (!response.ok) throw new Error(data.error || `The tree service returned ${response.status}.`);
  return data;
}
function safeGet(key: string) { try { return localStorage.getItem(key) || ''; } catch { return ''; } }
function setStatus(message: string, bad = false) {
  const status = root!.querySelector<HTMLElement>('[data-tree-status]');
  if (!status) return;
  status.textContent = message;
  status.classList.toggle('error', bad);
}
function showConfigError(error: unknown) {
  const message = error instanceof Error ? error.message : 'The tree service could not be reached.';
  root!.innerHTML = `<div class="tree-panel service-note"><span class="tree-kicker">PERSONAL WISH TREE</span><h2>Your tree is almost ready</h2><p data-error></p><p class="tree-help">The site owner needs to connect the tree database and private owner key in Cloudflare before guests can hang gifts.</p><a class="tree-button secondary" href="/">Back to the site</a></div>`;
  root!.querySelector('[data-error]')!.textContent = message;
}

function showMissingApiError() {
  root!.innerHTML = `<div class="tree-panel service-note"><span class="tree-kicker">PERSONAL WISH TREE</span><h2>The tree service is not deployed</h2><p>The page loaded, but its <code>/api/tree</code> endpoint returned 404.</p><p class="tree-help">Deploy this site on Cloudflare Pages with the project-root <code>functions/api/tree.ts</code> function included. For local testing, use the Cloudflare Pages runtime; Astro’s regular dev server does not run Pages Functions.</p><a class="tree-button secondary" href="/">Back to the site</a></div>`;
}

async function loadTree(slug: string) {
  root!.setAttribute('aria-busy', 'true');
  try {
    const data = await api<TreeData>('/api/tree', {}, slug);
    renderTree(data);
  } catch (error) {
    root!.setAttribute('aria-busy', 'false');
    const message = error instanceof Error ? error.message : '';
    if (/returned 404\b/i.test(message)) { showMissingApiError(); return; }
    if (/database|storage|service|secret|binding|migration/i.test(message)) { showConfigError(error); return; }
    root!.innerHTML = `<div class="tree-panel service-note"><span class="tree-kicker">PERSONAL WISH TREE</span><h2 data-title>The tree is unavailable</h2><p data-error></p><a class="tree-button secondary" href="/">Back to the site</a></div>`;
    root!.querySelector('[data-error]')!.textContent = message;
  }
}

const treeSvg = `<svg class="tree-illustration" viewBox="0 0 240 300" aria-hidden="true"><defs><linearGradient id="wish-tree-green" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#3b9161"/><stop offset="1" stop-color="#14533f"/></linearGradient></defs><ellipse cx="120" cy="278" rx="84" ry="12" fill="#102b23" opacity=".22"/><path d="M106 231h28v42h-28z" fill="#805034"/><path d="m120 15 48 64h-26l47 59h-34l54 68H71l54-68H91l47-59h-26z" fill="url(#wish-tree-green)" stroke="#c4dfb9" stroke-opacity=".6" stroke-width="3" stroke-linejoin="round"/><path d="M86 202c22 10 46 12 68 0M99 144c14 7 28 8 42 0M110 83c7 4 13 4 20 0" fill="none" stroke="#a8ce8f" stroke-width="3" stroke-linecap="round" opacity=".75"/><path d="m120 2 7 14 16 2-12 11 3 16-14-8-14 8 3-16-12-11 16-2z" fill="#f0c969" stroke="#fff0be" stroke-width="2" stroke-linejoin="round"/><path d="M49 266h62v31H49z" fill="#c75d53"/><path d="M74 266v31m-25-20h62" stroke="#f6d98a" stroke-width="5"/><path d="M133 261h58v36h-58z" fill="#518c67"/><path d="M156 261v36m-23-22h58" stroke="#e5c36b" stroke-width="5"/></svg>`;
const ornamentsPerBranch = [2, 3, 4, 5, 6, 7, 8, 8, 8, 9];
const positions = ornamentsPerBranch.flatMap((count, row) => {
  const branchWidth = 12 + row * 2.2;
  return Array.from({ length: count }, (_, column) => [
    count === 1 ? 50 : 50 + ((column / (count - 1)) * 2 - 1) * branchWidth,
    18 + row * 7.25,
  ]);
});

function renderTree(data: TreeData) {
  root!.setAttribute('aria-busy', 'false');
  const { tree, wishes, isOwner, revealed } = data;
  const revealDate = new Date(tree.revealAt).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'Asia/Kolkata' });
  const accepting = tree.accepting;
  root!.innerHTML = `<section class="tree-panel">
    <header class="tree-card-head"><div><span class="tree-kicker">QUESZ’S HOLIDAY GUESTBOOK</span><h2 data-tree-name></h2><p class="tree-summary" data-summary></p></div><div class="tree-actions"><button class="tree-button secondary" data-action="share">Share tree</button>${isOwner ? '<button class="tree-button quiet" data-action="owner-link">Owner link</button>' : '<button class="tree-button quiet" data-action="owner-login">Owner access</button>'}</div></header>
    <div class="tree-stage"><div class="tree-wrap">${treeSvg}<div class="tree-ornaments" data-ornaments></div></div></div>
    <div class="tree-note"><span class="snowmark" aria-hidden="true">✦</span><span data-reveal-copy></span></div>
    <div class="wish-list-head"><div><span class="tree-kicker">THE ORNAMENTS</span><h3>Little wishes on the branches</h3></div><span class="wish-count" data-count></span></div>
    <div class="wish-list" data-wish-list></div>
    <footer class="tree-footer"><p data-tree-status role="status"></p><button class="tree-button" data-action="leave" ${accepting ? '' : 'disabled'}>${accepting ? 'Leave a gift' : 'Tree closed'}</button></footer>
    ${isOwner ? `<div class="owner-controls"><div><strong>Your tree</strong><span>Share the public link with friends. Keep the owner link private.</span></div><button class="tree-button quiet" data-action="${accepting ? 'close-tree' : 'open-tree'}">${accepting ? 'Stop accepting gifts' : 'Start accepting gifts'}</button></div>` : ''}
    <dialog class="tree-dialog" data-dialog="gift"><form class="dialog-card wish-form"><button class="dialog-x" type="button" data-action="close-dialog" aria-label="Close">×</button><span class="tree-kicker">HANG AN ORNAMENT</span><h3>Leave a little wish</h3><p class="dialog-copy">Your message stays wrapped until ${revealDate}.</p><fieldset class="ornament-picker"><legend>Choose an ornament</legend>${kinds.map((kind) => `<button type="button" class="ornament-choice" data-kind="${kind.id}" aria-label="${kind.label}" title="${kind.label}"><span style="--ornament-color:${kind.color}">${kind.glyph}</span></button>`).join('')}</fieldset><label for="wish-sender">Your name</label><input id="wish-sender" name="sender" maxlength="32" placeholder="Name or nickname" autocomplete="name" /><label class="check-label"><input name="anonymous" type="checkbox" /> Leave anonymously</label><label for="wish-message">Your wish</label><textarea id="wish-message" name="message" maxlength="320" rows="4" placeholder="Write something kind…" required></textarea><div class="char-count"><span>Up to 320 characters</span><span data-char-count>0 / 320</span></div><label class="check-label"><input name="isPublic" type="checkbox" /> Let visitors read it after it opens</label><p class="tree-status" data-dialog-status role="status"></p><button class="tree-button" type="submit">Hang this gift</button></form></dialog>
    <dialog class="tree-dialog" data-dialog="owner"><form class="dialog-card owner-form"><button class="dialog-x" type="button" data-action="close-dialog" aria-label="Close">×</button><span class="tree-kicker">PRIVATE OWNER ACCESS</span><h3>Manage your tree</h3><p class="dialog-copy">Enter the owner key configured for this tree. Keep it private.</p><label for="owner-key">Owner key</label><input id="owner-key" name="ownerToken" type="password" autocomplete="current-password" required minlength="32" /><p class="tree-status" data-owner-status role="status"></p><button class="tree-button" type="submit">Unlock owner controls</button></form></dialog>
    <dialog class="tree-dialog" data-dialog="message"><div class="dialog-card message-card"><button class="dialog-x" type="button" data-action="close-dialog" aria-label="Close">×</button><div data-message-content></div></div></dialog>
  </section>`;
  root!.querySelector<HTMLElement>('[data-tree-name]')!.textContent = tree.name;
  root!.querySelector<HTMLElement>('[data-summary]')!.textContent = `${wishes.length} ${wishes.length === 1 ? 'ornament' : 'ornaments'} · ${accepting ? 'gifts are welcome' : 'this tree is closed'}`;
  root!.querySelector<HTMLElement>('[data-count]')!.textContent = `${wishes.length} / ${data.limits.maxWishes}`;
  root!.querySelector<HTMLElement>('[data-reveal-copy]')!.textContent = revealed
    ? 'The wishes have opened. Private notes stay between the sender and the tree owner.'
    : `Every wish is wrapped until ${revealDate}. You can see the ornaments gather here in the meantime.`;
  drawOrnaments(wishes);
  randomizeSnowCaps(root!);
  drawWishList(wishes, revealed);
  bindTreeEvents(tree.slug, isOwner, accepting, wishes, revealDate);
}

function drawOrnaments(wishes: Wish[]) {
  const host = root!.querySelector<HTMLElement>('[data-ornaments]')!;
  wishes.slice(0, positions.length).forEach((wish, index) => {
    const kind = kinds.find((item) => item.id === wish.ornament) ?? kinds[0]!;
    const pos = positions[index]!;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `tree-ornament ${wish.message ? 'opened' : 'wrapped'}`;
    button.dataset.wishId = wish.id;
    button.style.left = `${pos[0]}%`;
    button.style.top = `${pos[1]}%`;
    button.style.setProperty('--ornament-color', kind.color);
    button.setAttribute('aria-label', wish.message ? `${kind.label} from ${wish.sender}` : `${kind.label}, wrapped wish from ${wish.sender}`);
    button.title = wish.message ? `${kind.label} · ${wish.sender}` : 'A wrapped holiday wish';
    button.textContent = kind.glyph;
    host.append(button);
  });
}

function drawWishList(wishes: Wish[], revealed: boolean) {
  const host = root!.querySelector<HTMLElement>('[data-wish-list]')!;
  if (!wishes.length) {
    const empty = document.createElement('p');
    empty.className = 'wish-empty';
    empty.textContent = 'The branches are waiting for their first ornament.';
    host.append(empty);
    return;
  }
  wishes.forEach((wish) => {
    const kind = kinds.find((item) => item.id === wish.ornament) ?? kinds[0]!;
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'wish-item';
    card.dataset.wishId = wish.id;
    const icon = document.createElement('span');
    icon.className = 'wish-icon';
    icon.style.setProperty('--ornament-color', kind.color);
    icon.textContent = kind.glyph;
    const copy = document.createElement('span');
    copy.className = 'wish-copy';
    const sender = document.createElement('strong');
    sender.textContent = wish.sender;
    const summary = document.createElement('span');
    summary.textContent = wish.message ? wish.message : wish.mine ? 'Your wish is wrapped until Christmas Day' : revealed ? 'A private wish, sealed for the owner' : 'Wrapped until Christmas Day';
    copy.append(sender, summary);
    const mark = document.createElement('span');
    mark.className = 'wish-mark';
    mark.textContent = wish.message ? 'Read' : '✦';
    card.append(icon, copy, mark);
    host.append(card);
  });
}

function bindTreeEvents(slug: string, isOwner: boolean, accepting: boolean, wishes: Wish[], revealDate: string) {
  const giftDialog = root!.querySelector<HTMLDialogElement>('[data-dialog="gift"]')!;
  const messageDialog = root!.querySelector<HTMLDialogElement>('[data-dialog="message"]')!;
  const ownerDialog = root!.querySelector<HTMLDialogElement>('[data-dialog="owner"]')!;
  const form = root!.querySelector<HTMLFormElement>('.wish-form')!;
  const ownerForm = root!.querySelector<HTMLFormElement>('.owner-form')!;
  let selected = kinds[0]!.id;
  let pendingReceipt = '';
  const selectKind = (kind: string) => {
    selected = kind;
    form.querySelectorAll<HTMLButtonElement>('[data-kind]').forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.kind === kind)));
  };

  root!.onclick = async (event) => {
    const target = (event.target as HTMLElement).closest<HTMLElement>('[data-action],[data-kind],[data-wish-id]');
    if (!target) return;
    if (target.dataset.kind) { selectKind(target.dataset.kind); return; }
    if (target.dataset.wishId) {
      const wish = wishes.find((item) => item.id === target.dataset.wishId);
      if (!wish) return;
      const content = messageDialog.querySelector<HTMLElement>('[data-message-content]')!;
      content.replaceChildren();
      const kind = kinds.find((item) => item.id === wish.ornament) ?? kinds[0]!;
      const badge = document.createElement('span'); badge.className = 'message-ornament'; badge.style.setProperty('--ornament-color', kind.color); badge.textContent = kind.glyph;
      const kicker = document.createElement('span'); kicker.className = 'tree-kicker'; kicker.textContent = wish.message ? 'A HOLIDAY WISH' : 'A WRAPPED SURPRISE';
      const title = document.createElement('h3'); title.textContent = wish.message ? `From ${wish.sender}` : 'This wish is still wrapped';
      const paragraph = document.createElement('p'); paragraph.className = 'revealed-message'; paragraph.textContent = wish.message ?? `Come back on ${revealDate} to read this little note.`;
      content.append(badge, kicker, title, paragraph);
      if (isOwner) {
        const remove = document.createElement('button'); remove.type = 'button'; remove.className = 'tree-button quiet'; remove.dataset.deleteWish = wish.id; remove.textContent = 'Remove ornament';
        content.append(remove);
      }
      messageDialog.showModal(); return;
    }
    switch (target.dataset.action) {
      case 'leave':
        if (!accepting) return;
        pendingReceipt = newToken();
        form.reset();
        const senderInput = form.querySelector<HTMLInputElement>('[name=sender]')!;
        senderInput.disabled = false; senderInput.required = true;
        form.querySelector<HTMLElement>('[data-char-count]')!.textContent = '0 / 320';
        selectKind(kinds[0]!.id);
        form.querySelector<HTMLElement>('[data-dialog-status]')!.textContent = '';
        giftDialog.showModal(); break;
      case 'owner-login': ownerDialog.showModal(); break;
      case 'close-dialog': (target.closest('dialog') as HTMLDialogElement | null)?.close(); break;
      case 'share': await copyText(publicUrl(slug), 'Public tree link copied.'); break;
      case 'owner-link': await copyText(ownerUrl(slug, getOwnerToken(slug)), 'Private owner link copied. Keep it secret.'); break;
      case 'close-tree':
        if (!confirm('Stop accepting new gifts? The tree and its existing wishes will stay available.')) return;
        try { await api('/api/tree', { method: 'POST', body: JSON.stringify({ action: 'close' }) }, slug); await loadTree(slug); }
        catch (error) { setStatus(error instanceof Error ? error.message : 'Could not close this tree.', true); }
        break;
      case 'open-tree':
        try { await api('/api/tree', { method: 'POST', body: JSON.stringify({ action: 'open' }) }, slug); await loadTree(slug); }
        catch (error) { setStatus(error instanceof Error ? error.message : 'Could not reopen this tree.', true); }
        break;
    }
  };

  ownerForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const submit = ownerForm.querySelector<HTMLButtonElement>('button[type=submit]')!;
    const token = new FormData(ownerForm).get('ownerToken')?.toString() || '';
    const status = ownerForm.querySelector<HTMLElement>('[data-owner-status]')!;
    submit.disabled = true; submit.textContent = 'Checking owner key…'; status.textContent = '';
    try {
      const response = await fetch('/api/tree', { headers: { Authorization: `Bearer ${token}` }, credentials: 'same-origin' });
      const data = await response.json() as TreeData & { error?: string };
      if (!response.ok) throw new Error(data.error || 'The owner key could not be checked.');
      if (!data.isOwner) throw new Error('That owner key was not accepted.');
      ownerTokens.set(slug, token);
      try { localStorage.setItem(ownerKey(slug), token); } catch { /* Keep owner access for this tab. */ }
      ownerDialog.close(); await loadTree(slug);
    } catch (error) {
      status.textContent = error instanceof Error ? error.message : 'Could not unlock owner controls.';
      status.classList.add('error');
    } finally { submit.disabled = false; submit.textContent = 'Unlock owner controls'; }
  });

  form.querySelector<HTMLTextAreaElement>('[name=message]')!.addEventListener('input', (event) => {
    const value = (event.currentTarget as HTMLTextAreaElement).value.length;
    form.querySelector<HTMLElement>('[data-char-count]')!.textContent = `${value} / 320`;
  });
  form.querySelector<HTMLInputElement>('[name=anonymous]')!.addEventListener('change', (event) => {
    const name = form.querySelector<HTMLInputElement>('[name=sender]')!;
    name.disabled = (event.currentTarget as HTMLInputElement).checked;
    name.required = !name.disabled;
    if (name.disabled) name.value = '';
  });
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const button = form.querySelector<HTMLButtonElement>('button[type=submit]')!;
    const input = new FormData(form);
    const payload = { ornament: selected, sender: input.get('sender')?.toString() ?? '', anonymous: input.has('anonymous'), isPublic: input.has('isPublic'), message: input.get('message')?.toString() ?? '' };
    button.disabled = true; button.textContent = 'Hanging your gift…';
    try {
      const headers = new Headers(); headers.set('X-Wish-Receipt', pendingReceipt);
      await api('/api/tree', { method: 'POST', headers, body: JSON.stringify(payload) });
      try { localStorage.setItem(receiptKey(slug), pendingReceipt); } catch { /* The wish is saved even if this browser cannot retain a receipt. */ }
      giftDialog.close();
      await loadTree(slug);
      setStatus('Your ornament is on the tree. The wish will open on Christmas Day.');
    } catch (error) {
      const status = form.querySelector<HTMLElement>('[data-dialog-status]')!;
      status.textContent = error instanceof Error ? error.message : 'Could not hang the gift.';
      status.classList.add('error');
    } finally { button.disabled = false; button.textContent = 'Hang this gift'; }
  });
  messageDialog.addEventListener('click', async (event) => {
    const button = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-delete-wish]');
    if (!button || !isOwner) return;
    if (!confirm('Remove this ornament and its wish?')) return;
    try {
      await api('/api/tree', { method: 'POST', body: JSON.stringify({ action: 'delete', id: button.dataset.deleteWish }) }, slug);
      messageDialog.close(); await loadTree(slug);
    } catch (error) { setStatus(error instanceof Error ? error.message : 'Could not remove this wish.', true); }
  });
  [giftDialog, messageDialog, ownerDialog].forEach((dialog) => dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); }));
}

async function copyText(value: string, message: string) {
  try {
    await navigator.clipboard.writeText(value);
    setStatus(message);
  } catch {
    setStatus(value);
  }
}
