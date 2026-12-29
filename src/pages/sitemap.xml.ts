import { getAlleTexte } from '../lib/sanity';
import { SITE, textUrl } from '../lib/seo';

export async function GET() {
  const urls = [`${SITE}/`, `${SITE}/werk`, `${SITE}/buch`, `${SITE}/ueber`, ...(await getAlleTexte()).map(textUrl)];
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
      .map((u) => `  <url><loc>${u}</loc></url>`)
      .join('\n')}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
}
