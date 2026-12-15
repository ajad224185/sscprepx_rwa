const RWA_HOST = process.env.RWA_HOST || 'https://dorarwa.edgeone.dev';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    const url = req.query.url;
    if (!url) return res.status(400).json({ error: 'url required' });

    const name = req.query.name || '';
    const download = req.query.download || '';
    const sp = new URLSearchParams({ url: String(url) });
    if (name) sp.set('name', String(name));
    if (download) sp.set('download', String(download));

    const upstream = `${RWA_HOST}/api/stream?${sp.toString()}`;

    // Redirect browser straight to upstream stream proxy (no Vercel buffer)
    res.setHeader('Cache-Control', 'public, s-maxage=60');
    return res.redirect(302, upstream);
  } catch (e) {
    return res.status(502).json({ error: e.message || 'Stream failed' });
  }
}
