import type { APIRoute } from 'astro';
import { langs } from '../i18n/strings';

// Lists the home page in each language, with hreflang alternates, for search engines.
export const GET: APIRoute = ({ site }) => {
  const u = (l: string) => new URL(`/${l}/`, site).href;
  const alternates = langs.map((l) => `<xhtml:link rel="alternate" hreflang="${l}" href="${u(l)}"/>`).join('');
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${langs.map((l) => `<url><loc>${u(l)}</loc>${alternates}</url>`).join('\n')}
</urlset>`;
  return new Response(body, { headers: { 'content-type': 'application/xml' } });
};
