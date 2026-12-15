const RWA_HOST = process.env.RWA_HOST || 'https://dorarwa.edgeone.dev';
const RWA_MEDIA_HOST = process.env.RWA_MEDIA_HOST || 'https://media-legacy.rojgarwithankit.co.in';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=3600');
  return res.status(200).json({ rwaHost: RWA_HOST, mediaHost: RWA_MEDIA_HOST });
}
