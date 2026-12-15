const RWA_HOST = process.env.RWA_HOST || 'https://dorarwa.edgeone.dev';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    const url = req.query.url;
    if (!url) return res.status(400).json({ error: 'url required' });

    // Prefer upstream stream proxy (handles HLS rewrite)
    const name = req.query.name || '';
    const download = req.query.download || '';
    const sp = new URLSearchParams({ url: String(url) });
    if (name) sp.set('name', String(name));
    if (download) sp.set('download', String(download));

    const upstream = `${RWA_HOST}/api/stream?${sp.toString()}`;
    const r = await fetch(upstream, {
      headers: {
        Accept: req.headers.accept || '*/*',
        'User-Agent': 'SSC-PrepX/1.0',
        ...(req.headers.range ? { Range: req.headers.range } : {}),
      },
    });

    res.status(r.status);
    const pass = ['content-type', 'content-length', 'content-range', 'accept-ranges', 'cache-control', 'content-disposition'];
    for (const h of pass) {
      const v = r.headers.get(h);
      if (v) res.setHeader(h, v);
    }
    const buf = Buffer.from(await r.arrayBuffer());
    return res.send(buf);
  } catch (e) {
    return res.status(502).json({ error: e.message || 'Stream failed' });
  }
}
