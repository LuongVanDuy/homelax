import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { AppModule } from './app.module.js';
import { configureApplication } from './bootstrap/app-bootstrap.js';
import { embedPageSeo, embedPageSettings } from './bootstrap/page-settings.js';
import { publicOriginMiddleware } from './bootstrap/public-origin.js';
import { AffiliateOperationsController } from './modules/affiliate/affiliate-operations.controller.js';
import { robotsTxt, SeoService } from './modules/system/seo.service.js';
import { WebsiteAppearanceController } from './modules/system/website-appearance.controller.js';

// Built same-origin server, behind either loopback cloudflared or a trusted Caddy proxy.
const origin = new URL(process.env.PUBLIC_APP_URL || '');
if (origin.protocol !== 'https:') throw new Error('Tunnel preview requires an HTTPS PUBLIC_APP_URL.');
const proxyMode = process.env.PUBLIC_PROXY_MODE || 'cloudflare';
if (proxyMode !== 'cloudflare' && proxyMode !== 'caddy') throw new Error('Invalid PUBLIC_PROXY_MODE.');
const listenHost = process.env.PUBLIC_LISTEN_HOST || '127.0.0.1';
if (listenHost !== '127.0.0.1' && listenHost !== '0.0.0.0') throw new Error('Invalid PUBLIC_LISTEN_HOST.');
const app = await NestFactory.create(AppModule, { cors: false, bodyParser: false, logger: ['error', 'warn'] });
app.use(publicOriginMiddleware(origin.origin, proxyMode));
configureApplication(app);
const webRoot = path.resolve('dist');
const indexHtml = fs.readFileSync(path.join(webRoot, 'index.html'), 'utf8');
const appearance = app.get(WebsiteAppearanceController, { strict: false });
const operations = app.get(AffiliateOperationsController, { strict: false });
const seo = app.get(SeoService, { strict: false });
async function pageHtml(pathname: string) {
  // Either part may fail on its own; the page still loads and works without it.
  const [settings, canonical] = await Promise.allSettled([
    Promise.all([appearance.read(), operations.banner()]), seo.canonical(pathname),
  ]);
  let html = indexHtml;
  if (settings.status === 'fulfilled') html = embedPageSettings(html, { appearance: settings.value[0], banner: settings.value[1] });
  if (canonical.status === 'fulfilled') html = embedPageSeo(html, canonical.value && origin.origin + canonical.value);
  return html;
}
const staticFiles = express.static(webRoot, { index: false, dotfiles: 'deny', maxAge: 0 });
app.use((request: express.Request, response: express.Response, next: express.NextFunction) => {
  if (['GET', 'HEAD'].includes(request.method) && request.path === '/robots.txt') {
    response.type('text/plain').send(robotsTxt(origin.origin));
    return;
  }
  if (['GET', 'HEAD'].includes(request.method) && request.path === '/sitemap.xml') {
    void seo.sitemap(origin.origin).then(xml => response.type('application/xml').send(xml), next);
    return;
  }
  if (/^\/(api|uploads)(\/|$)/.test(request.path)) return next();
  staticFiles(request, response, (error?: unknown) => {
    if (error) return next(error);
    if (!['GET', 'HEAD'].includes(request.method) || path.extname(request.path)) return next();
    void pageHtml(request.path).then(html => response.type('html').send(html), next);
  });
});
app.enableShutdownHooks();
await app.listen(Number(process.env.TUNNEL_PORT || 5180), listenHost);
console.log(`[Tiny Houses] Bản kiểm thử sẵn sàng tại ${origin.origin}`);
