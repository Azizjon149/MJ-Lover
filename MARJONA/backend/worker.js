/**
 * MARJONA — Cloudflare Worker
 * POST /api/submit  -> validates answers and forwards them to the owner's Telegram bot.
 *
 * Secrets (never in code, set with `wrangler secret put`):
 *   TELEGRAM_BOT_TOKEN   token from @BotFather
 *   TELEGRAM_CHAT_ID     your chat id with the bot
 * Plain variable (wrangler.toml [vars]):
 *   ALLOWED_ORIGIN       e.g. https://marjona.pages.dev  (use * only for local tests)
 */

const MAX = { date: 60, time: 60, sweet: 120, message: 500, name: 60 };

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin') || '';
    const allowed = env.ALLOWED_ORIGIN || '';
    const corsOrigin = allowed === '*' ? '*' : (origin === allowed ? origin : allowed);
    const cors = {
      'Access-Control-Allow-Origin': corsOrigin,
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Vary': 'Origin',
    };
    const json = (obj, status = 200) =>
      new Response(JSON.stringify(obj), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

    const url = new URL(request.url);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (url.pathname !== '/api/submit') return json({ error: 'not_found' }, 404);
    if (request.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);

    // Only accept requests from the configured site
    if (allowed !== '*' && origin !== allowed) return json({ error: 'forbidden' }, 403);

    if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) return json({ error: 'server_not_configured' }, 500);

    let body;
    try { body = await request.json(); } catch { return json({ error: 'bad_json' }, 400); }

    // Consent is mandatory; honeypot silently drops bots
    if (body.consent !== true) return json({ error: 'consent_required' }, 400);
    if (body.website) return json({ ok: true });

    const clean = {};
    for (const [k, max] of Object.entries(MAX)) {
      clean[k] = typeof body[k] === 'string' ? body[k].trim().slice(0, max) : '';
    }
    if (!clean.date && !clean.time && !clean.sweet && !clean.message) return json({ error: 'empty' }, 400);

    const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const line = (label, v) => `${label}: ${v ? esc(v) : '—'}`;
    const text = [
      '💌 <b>Marjona ответила!</b>',
      '',
      line('📍 Куда', clean.date),
      line('🕒 Когда', clean.time),
      line('🍰 Сладкое', clean.sweet),
      line('💬 Сообщение', clean.message),
      line('👤 Имя', clean.name),
    ].join('\n');

    const tg = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text, parse_mode: 'HTML' }),
    });
    if (!tg.ok) return json({ error: 'telegram_failed' }, 502);
    return json({ ok: true });
  },
};
