import { SITE } from '../lib/seo';

export const GET = () => new Response(`User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
