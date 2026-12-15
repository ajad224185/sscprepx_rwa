const RWA_HOST = process.env.RWA_HOST || 'https://dorarwa.edgeone.dev';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Cache-Control', 'public, s-maxage=180, stale-while-revalidate=900');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    const qs = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '';
    const upstream = `${RWA_HOST}/api/batches${qs}`;
    const r = await fetch(upstream, {
      headers: { Accept: 'application/json', 'User-Agent': 'SSC-PrepX/1.0' },
    });
    const text = await r.text();
    res.status(r.status);
    res.setHeader('Content-Type', r.headers.get('content-type') || 'application/json');
    return res.send(text);
  } catch (e) {
    return res.status(502).json({ error: e.message || 'Upstream failed' });
  }
}
