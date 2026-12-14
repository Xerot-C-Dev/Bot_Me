// GET /api/news?q=topic&when=2d  ->  { items: [{title, link, source, date}] }
// Reads Google News RSS (free, no key). Zero dependencies.
const decode = (s) =>
  s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')
    .trim();

const tag = (x, t) => {
  const m = x.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`));
  return m ? decode(m[1]) : '';
};

export function parseRss(xml) {
  return xml
    .split('<item>')
    .slice(1)
    .map((chunk) => {
      let title = tag(chunk, 'title');
      const source = tag(chunk, 'source');
      if (source && title.endsWith(' - ' + source)) title = title.slice(0, -(source.length + 3));
      return { title, link: tag(chunk, 'link'), source, date: tag(chunk, 'pubDate') };
    })
    .filter((i) => i.title && /^https?:\/\//.test(i.link))
    .sort((a, b) => (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0));
}

export default async function handler(req, res) {
  const q = String(req.query.q || '').trim().slice(0, 120);
  const when = /^\d{1,2}[hd]$/.test(req.query.when || '') ? req.query.when : '2d';
  if (!q) return res.status(400).json({ error: 'Missing q' });
  try {
    const url =
      'https://news.google.com/rss/search?q=' +
      encodeURIComponent(`${q} when:${when}`) +
      '&hl=en-IN&gl=IN&ceid=IN:en';
    const r = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; PulseBot/1.0)' },
      signal: AbortSignal.timeout(8000),
    });
    if (!r.ok) throw new Error('News source returned ' + r.status);
    const items = parseRss(await r.text()).slice(0, 12);
    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');
    res.status(200).json({ items });
  } catch (e) {
    res.status(502).json({ error: e.message });
  }
}
