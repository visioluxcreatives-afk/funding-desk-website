// POST /api/join {email} -> inserts into the waitlist table (insert-only for the publishable key).
const json = (b, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
export default async (req) => {
  if (req.method !== 'POST') return json({ error: 'Use POST.' }, 405);
  if (req.headers.get('x-requested-with') !== 'fundingdesk') return json({ error: 'Bad request.' }, 400);
  const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key || /^sb_secret_/.test(key) || key.split('.').length === 3 && /service_role/.test(atob(key.split('.')[1] || ''))) return json({ error: 'Sign-up is not configured.' }, 500);
  let email;
  try { email = String((await req.json()).email || '').trim(); } catch { return json({ error: 'Enter your email.' }, 400); }
  if (email.length < 5 || email.length > 254 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json({ error: 'Enter a valid email address.' }, 400);
  const r = await fetch(`${url}/rest/v1/waitlist`, { method: 'POST', headers: { apikey: key, authorization: `Bearer ${key}`, 'content-type': 'application/json', prefer: 'return=minimal' }, body: JSON.stringify({ email }) });
  if (r.ok || r.status === 409) return json({ ok: true });
  return json({ error: 'Could not save your email. Try again.' }, 502);
};
export const config = { path: '/api/join', rateLimit: { windowLimit: 10, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
