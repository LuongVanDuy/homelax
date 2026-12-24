import type { Request, Response, NextFunction } from 'express';
import { isIP } from 'node:net';

/** Cloudflared connects on loopback; Caddy forwards through the explicitly trusted Docker proxy. */
export function publicOriginMiddleware(origin: string, proxyMode: 'cloudflare' | 'caddy') {
  return (request: Request, response: Response, next: NextFunction) => {
    // The Cloudflare tunnel is a preview; on the live domain only API responses stay out of search results.
    if (proxyMode === 'cloudflare' || /^\/api(?:\/|$)/.test(request.path)) {
      response.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
    }
    if (proxyMode === 'cloudflare') {
      const visitor = request.get('cf-connecting-ip');
      delete request.headers['x-forwarded-for'];
      if (visitor && isIP(visitor)) request.headers['x-forwarded-for'] = visitor;
      request.headers['x-forwarded-proto'] = 'https';
    } else {
      // Direct DNS does not pass Cloudflare. Never promote a client-supplied CF header.
      // Express accepts Caddy's X-Forwarded-For only for TRUSTED_PROXY_CIDRS.
      delete request.headers['cf-connecting-ip'];
    }
    if (request.get('origin') && request.get('origin') !== origin) {
      response.status(403).json({ success: false, error: 'Nguồn truy cập không được phép.' });
      return;
    }
    if (request.path.split('/').some(part => part.startsWith('.')) || /^\/api\/v2\/docs(?:\/|-|$)/.test(request.path)) {
      response.sendStatus(404); return;
    }
    next();
  };
}
