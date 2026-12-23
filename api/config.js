// The two values the browser needs. Both are safe to expose: the database rules do the protecting.
// Never add a secret or service_role key here.
export default function handler(req, res) {
  const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_PUBLISHABLE_KEY;
  res.setHeader('Cache-Control', 'no-store');
  if (!url || !key) return res.status(503).json({ error: 'not_configured' });
  let role = ''; try { role = JSON.parse(Buffer.from(key.split('.')[1], 'base64url')).role } catch {}
  if (key.startsWith('sb_secret_') || role === 'service_role') return res.status(503).json({ error: 'wrong_key' });
  res.status(200).json({ url, key });
}
