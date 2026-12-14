import { checkRateLimit, cleanText, configured, json, ownerAuthorized, sameOrigin, sha256, type ChristmasEnv, type D1Database, type PagesContext } from '../_lib/christmas';

const TREE_SLUG = 'main';
const MAX_WISHES = 60;
const ORNAMENTS = new Set(['bauble-red', 'bauble-blue', 'bell', 'candy-cane', 'snowflake', 'gift', 'star', 'gingerbread', 'stocking', 'mitten', 'cocoa', 'holly']);

async function ensurePersonalTree(env: ChristmasEnv & { TREE_DB: D1Database; TREE_OWNER_TOKEN: string }) {
  const name = cleanText(env.TREE_NAME || 'Quesz’s Christmas tree', 40) || 'Quesz’s Christmas tree';
  const ownerHash = await sha256(env.TREE_OWNER_TOKEN);
  const existing = await env.TREE_DB.prepare('SELECT slug, name, owner_hash FROM christmas_trees WHERE slug = ?').bind(TREE_SLUG).first<{ slug: string; name: string; owner_hash: string }>();
  if (!existing) {
    const now = new Date();
    const year = now.getUTCFullYear();
    const currentReveal = new Date(Date.UTC(year, 11, 24, 18, 30)); // Midnight on Dec 25 in India.
    const nextLocalMidnight = new Date(Date.UTC(year, 11, 25, 18, 30));
    const reveal = now >= nextLocalMidnight ? new Date(Date.UTC(year + 1, 11, 24, 18, 30)) : currentReveal;
    const acceptUntil = new Date(Date.UTC(reveal.getUTCFullYear(), 0, 1, 18, 30)); // Midnight on Jan 2 in India.
    await env.TREE_DB.prepare('INSERT OR IGNORE INTO christmas_trees (slug, name, owner_hash, reveal_at, accept_until) VALUES (?, ?, ?, ?, ?)')
      .bind(TREE_SLUG, name, ownerHash, reveal.toISOString(), acceptUntil.toISOString()).run();
  } else if (existing.name !== name || existing.owner_hash !== ownerHash) {
    await env.TREE_DB.prepare('UPDATE christmas_trees SET name = ?, owner_hash = ? WHERE slug = ?')
      .bind(name, ownerHash, TREE_SLUG).run();
  }
}

export async function onRequestGet({ request, env }: PagesContext) {
  if (!configured(env)) return json({ error: 'The personal tree needs its Cloudflare database and owner secrets.' }, 503);
  try {
    await ensurePersonalTree(env);
    const tree = await env.TREE_DB.prepare('SELECT slug, name, accepting, reveal_at, accept_until, created_at FROM christmas_trees WHERE slug = ?')
      .bind(TREE_SLUG).first<{ slug: string; name: string; accepting: number; reveal_at: string; accept_until: string; created_at: string }>();
    if (!tree) return json({ error: 'Your tree could not be loaded.' }, 500);

    const hasOwnerToken = request.headers.has('Authorization');
    const isOwner = await ownerAuthorized(env.TREE_DB, TREE_SLUG, request);
    if (hasOwnerToken && !isOwner && !await checkRateLimit(env.TREE_DB, request, 'personal-tree-owner', 'owner-auth', 10, env.TREE_RATE_LIMIT_SECRET)) {
      return json({ error: 'Too many owner-key attempts. Please try again later.' }, 429);
    }
    const receipt = request.headers.get('X-Wish-Receipt') ?? '';
    const receiptHash = receipt.length >= 32 && receipt.length <= 128 ? await sha256(receipt) : '';
    const revealed = Date.now() >= Date.parse(tree.reveal_at);
    const { results: wishes } = await env.TREE_DB.prepare('SELECT id, ornament, sender_name, anonymous, is_public, message, receipt_hash, created_at FROM christmas_wishes WHERE tree_slug = ? ORDER BY created_at DESC LIMIT 60')
      .bind(TREE_SLUG).all<{ id: string; ornament: string; sender_name: string; anonymous: number; is_public: number; message: string; receipt_hash: string; created_at: string }>();

    return json({
      tree: { slug: tree.slug, name: tree.name, accepting: Boolean(tree.accepting) && Date.now() < Date.parse(tree.accept_until), revealAt: tree.reveal_at, acceptUntil: tree.accept_until, createdAt: tree.created_at },
      isOwner,
      revealed,
      wishes: wishes.map((wish) => {
        const isMine = Boolean(receiptHash && wish.receipt_hash === receiptHash);
        const canRead = revealed && (isOwner || isMine || Boolean(wish.is_public));
        return { id: wish.id, ornament: wish.ornament, sender: wish.anonymous ? 'Anonymous' : wish.sender_name || 'A friend', isPublic: Boolean(wish.is_public), mine: isMine, message: canRead ? wish.message : null, createdAt: wish.created_at };
      }),
      limits: { maxWishes: MAX_WISHES },
    });
  } catch {
    return json({ error: 'The tree database is not ready yet. Check the D1 binding and migration.' }, 503);
  }
}

export async function onRequestPost({ request, env }: PagesContext) {
  if (!configured(env)) return json({ error: 'The personal tree needs its Cloudflare database and owner secrets.' }, 503);
  if (!sameOrigin(request)) return json({ error: 'Cross-site requests are not allowed.' }, 403);
  if (Number(request.headers.get('Content-Length') || 0) > 4096) return json({ error: 'Request is too large.' }, 413);

  let input: { action?: unknown; ornament?: unknown; sender?: unknown; anonymous?: unknown; isPublic?: unknown; message?: unknown; id?: unknown };
  try { input = await request.json() as typeof input; } catch { return json({ error: 'Invalid request body.' }, 400); }
  try {
    await ensurePersonalTree(env);
    if (input.action === 'close' || input.action === 'open' || input.action === 'delete') {
      if (!await ownerAuthorized(env.TREE_DB, TREE_SLUG, request)) return json({ error: 'Only the tree owner can manage this tree.' }, 403);
      if (input.action === 'delete') {
        const id = cleanText(input.id, 64);
        await env.TREE_DB.prepare('DELETE FROM christmas_wishes WHERE tree_slug = ? AND id = ?').bind(TREE_SLUG, id).run();
      } else {
        await env.TREE_DB.prepare('UPDATE christmas_trees SET accepting = ? WHERE slug = ?').bind(Number(input.action === 'open'), TREE_SLUG).run();
      }
      return json({ ok: true });
    }

    const tree = await env.TREE_DB.prepare('SELECT accepting, accept_until FROM christmas_trees WHERE slug = ?')
      .bind(TREE_SLUG).first<{ accepting: number; accept_until: string }>();
    if (!tree) return json({ error: 'The tree could not be loaded.' }, 500);
    if (!tree.accepting || Date.now() >= Date.parse(tree.accept_until)) return json({ error: 'This tree is no longer accepting gifts.' }, 410);
    if (!await checkRateLimit(env.TREE_DB, request, 'personal-tree-wish', 'wish', 5, env.TREE_RATE_LIMIT_SECRET)) {
      return json({ error: 'You have left several gifts recently. Please try again later.' }, 429);
    }

    const ornament = typeof input.ornament === 'string' ? input.ornament : '';
    const message = cleanText(input.message, 320);
    const sender = cleanText(input.sender, 32);
    const anonymous = Boolean(input.anonymous);
    const isPublic = Boolean(input.isPublic);
    if (!ORNAMENTS.has(ornament)) return json({ error: 'Choose one of the available ornaments.' }, 400);
    if (message.length < 2) return json({ error: 'Write a short holiday message first.' }, 400);
    if (!anonymous && !sender) return json({ error: 'Add your name or choose anonymous.' }, 400);

    const receipt = request.headers.get('X-Wish-Receipt') ?? '';
    if (receipt.length < 32 || receipt.length > 128) return json({ error: 'Refresh the page and try again.' }, 400);
    const id = [...crypto.getRandomValues(new Uint8Array(18))].map((byte) => byte.toString(16).padStart(2, '0')).join('');
    const result = await env.TREE_DB.prepare(`INSERT INTO christmas_wishes (id, tree_slug, ornament, sender_name, anonymous, is_public, message, receipt_hash)
      SELECT ?, ?, ?, ?, ?, ?, ?, ? WHERE (SELECT COUNT(*) FROM christmas_wishes WHERE tree_slug = ?) < ?`)
      .bind(id, TREE_SLUG, ornament, anonymous ? '' : sender, Number(anonymous), Number(isPublic), message, await sha256(receipt), TREE_SLUG, MAX_WISHES).run();
    if (!result.meta?.changes) return json({ error: 'The tree is full for now.' }, 409);
    return json({ ok: true, id }, 201);
  } catch {
    return json({ error: 'The tree could not save your gift. Please try again.' }, 503);
  }
}
