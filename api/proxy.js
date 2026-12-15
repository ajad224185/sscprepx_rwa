const RWA_HOST = process.env.RWA_HOST || 'https://dorarwa.edgeone.dev';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=300');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    const endpoint = req.query.endpoint || '';
    if (!endpoint) return res.status(400).json({ error: 'endpoint required' });

    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(req.query)) {
      if (k === 'endpoint') continue;
      if (v != null) sp.set(k, String(v));
    }
    const qs = sp.toString();
    const upstream = `${RWA_HOST}/api/proxy?endpoint=${encodeURIComponent(endpoint)}${qs ? '&' + qs : ''}`;
    const r = await fetch(upstream, {
      headers: { Accept: 'application/json', 'User-Agent': 'SSC-PrepX/1.0' },
    });
    const text = await r.text();
    res.status(r.status);
    res.setHeader('Content-Type', r.headers.get('content-type') || 'application/json');
    return res.send(text);
  } catch (e) {
    return res.status(502).json({ error: e.message || 'Upstream failed', host: RWA_HOST });
  }
}
