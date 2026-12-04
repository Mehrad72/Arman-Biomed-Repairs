import { defineConfig } from 'astro/config';
import { loadEnv } from 'vite';

const env = loadEnv(process.env.NODE_ENV ?? 'production', process.cwd(), '');

// Static site. The form backend lives in /functions (Cloudflare Pages Functions).
export default defineConfig({
  // The live address, used for canonical URLs, the sitemap and Google structured data.
  // Set PUBLIC_SITE_URL in Cloudflare build variables (or .env) once you know your final domain.
  site: env.PUBLIC_SITE_URL || 'https://arman-repair.pages.dev',
  output: 'static',
  trailingSlash: 'ignore',
});
