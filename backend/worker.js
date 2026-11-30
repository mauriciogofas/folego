/**
 * Stub do backend de Web Push e lembretes para o Folego (Cloudflare Workers Free + D1/SQLite).
 * Substitui subscribe.php, reminders.php, ping.php e send_reminders.php.
 */

const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

function corsHeaders(env) {
  return {
    'Access-Control-Allow-Origin': env.ALLOWED_ORIGIN || 'https://folego.gofas.org',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };
}

function json(data, status, env) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...corsHeaders(env) },
  });
}

async function handleSubscribe(request, env) {
  const sub = await request.json().catch(() => null);
  const p256dh = sub?.keys?.p256dh;
  const auth = sub?.keys?.auth;
  if (!sub?.endpoint || !p256dh || !auth) return json({ ok: false }, 400, env);

  await env.DB.prepare(
    `INSERT INTO subscriptions (endpoint, p256dh, auth, updated_at)
     VALUES (?1, ?2, ?3, datetime('now'))
     ON CONFLICT(endpoint) DO UPDATE SET
       p256dh = excluded.p256dh,
       auth = excluded.auth,
       updated_at = datetime('now')`
  ).bind(sub.endpoint, p256dh, auth).run();

  return json({ ok: true }, 200, env);
}

async function handleGetReminders(url, env) {
  const endpoint = url.searchParams.get('endpoint') || '';
  if (!endpoint) return json({ times: [] }, 200, env);

  const { results } = await env.DB.prepare(
    'SELECT time_hhmm FROM reminders WHERE endpoint = ?1 ORDER BY time_hhmm'
  ).bind(endpoint).all();

  return json({ times: (results || []).map((r) => r.time_hhmm) }, 200, env);
}

async function handlePostReminders(request, env) {
  const body = await request.json().catch(() => null);
  if (!body?.endpoint) return json({ ok: false }, 400, env);

  const rawTimes = Array.isArray(body.times) ? body.times : [];
  const times = [...new Set(rawTimes.filter((t) => typeof t === 'string' && TIME_RE.test(t)))].sort().slice(0, 12);
  const tz = typeof body.tz === 'string'
    ? body.tz.replace(/[^A-Za-z0-9_/+\-]/g, '').slice(0, 40) || 'America/Sao_Paulo'
    : 'America/Sao_Paulo';

  const stmts = [env.DB.prepare('DELETE FROM reminders WHERE endpoint = ?1').bind(body.endpoint)];
  for (const t of times) {
    stmts.push(
      env.DB.prepare(
        `INSERT INTO reminders (endpoint, time_hhmm, tz, updated_at)
         VALUES (?1, ?2, ?3, datetime('now'))`
      ).bind(body.endpoint, t, tz)
    );
  }
  await env.DB.batch(stmts);

  return json({ ok: true, times }, 200, env);
}

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(env) });
    }
    const url = new URL(request.url);
    if (url.pathname === '/subscribe' && request.method === 'POST') return handleSubscribe(request, env);
    if (url.pathname === '/reminders' && request.method === 'GET') return handleGetReminders(url, env);
    if (url.pathname === '/reminders' && request.method === 'POST') return handlePostReminders(request, env);
    if (url.pathname === '/ping' && request.method === 'POST') return new Response(null, { status: 204, headers: corsHeaders(env) });
    return json({ ok: false, error: 'Not found' }, 404, env);
  },

  async scheduled(_event, env, _ctx) {
    // TODO: implementar envio Web Push (RFC 8291 + VAPID ES256 via crypto.subtle):
    // 1. Ler assinaturas + horarios em `reminders JOIN subscriptions`.
    // 2. Converter `Date.now()` para o `tz` de cada linha via `Intl.DateTimeFormat` e casar janela do cron.
    // 3. Assinar JWT VAPID usando `env.VAPID_PUBLIC_KEY`, `env.VAPID_PRIVATE_KEY` e `env.VAPID_SUBJECT`.
    // 4. Enviar POST para `endpoint`; remover inscricoes que retornarem 404/410.
    void env;
  },
};
