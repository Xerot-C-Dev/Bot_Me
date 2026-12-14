// Optional AI features. GET -> status. POST {q} -> {answer}.
// Needs ANTHROPIC_API_KEY in Vercel. Set ACCESS_KEY too so strangers can't spend your credits.
export default async function handler(req, res) {
  const enabled = !!process.env.ANTHROPIC_API_KEY;
  const locked = !!process.env.ACCESS_KEY;
  if (req.method === 'GET') return res.status(200).json({ enabled, locked });
  if (req.method !== 'POST') return res.status(405).end();
  if (locked && req.headers['x-access-key'] !== process.env.ACCESS_KEY)
    return res.status(401).json({ error: 'Wrong access key' });
  if (!enabled) return res.status(503).json({ error: 'AI is not configured (add ANTHROPIC_API_KEY in Vercel).' });

  const q = String(req.body?.q || '').slice(0, 8000);
  if (!q) return res.status(400).json({ error: 'Empty question' });
  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        model: process.env.AI_MODEL || 'claude-sonnet-5-5',
        max_tokens: 900,
        system: 'You are a concise, helpful personal assistant. Use plain text, no markdown headings.',
        messages: [{ role: 'user', content: q }],
      }),
      signal: AbortSignal.timeout(25000),
    });
    const j = await r.json();
    if (j.error) throw new Error(j.error.message);
    res.status(200).json({ answer: j.content.map((c) => c.text || '').join('') });
  } catch (e) {
    res.status(502).json({ error: e.message });
  }
}
