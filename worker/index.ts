// Cloudflare Worker entry point.
// Requests to /api/* run here; everything else is the static Astro site in ./dist,
// served straight from Cloudflare's edge (see "assets" in wrangler.jsonc).

import { handleRequest, type Env } from './request';

interface WorkerEnv extends Env {
  ASSETS: { fetch: (request: Request) => Promise<Response> };
}

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const { pathname } = new URL(request.url);

    if (pathname === '/api/request') {
      if (request.method !== 'POST') {
        return new Response('Method Not Allowed', { status: 405, headers: { allow: 'POST' } });
      }
      return handleRequest(request, env);
    }
    if (pathname.startsWith('/api/')) return new Response('Not Found', { status: 404 });

    return env.ASSETS.fetch(request);
  },
};
