import express, { type Request } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const isProd = process.env.NODE_ENV === 'production';

function resolveRequestOrigin(req: Request): string {
  const fwdHost = req.headers['x-forwarded-host'];
  const host = (Array.isArray(fwdHost) ? fwdHost[0] : fwdHost) || req.headers.host || '';
  if (!host) return '';
  const fwdProto = req.headers['x-forwarded-proto'];
  const proto =
    (Array.isArray(fwdProto) ? fwdProto[0] : fwdProto) ||
    (host.startsWith('localhost') || host.startsWith('127.0.0.1') ? 'http' : 'https');
  return `${proto}://${host}`.replace(/\/+$/, '');
}

function injectSocialOriginHtml(html: string, req: Request): string {
  const origin = resolveRequestOrigin(req);
  if (!origin) return html;
  const pageUrl = `${origin}${req.originalUrl.split('?')[0] || '/'}`;
  let out = html
    .replace(/content="[^"]*"\s+id="og-url"/g, `content="${pageUrl}" id="og-url"`)
    .replace(/content="\/og-preview\.jpg"/g, `content="${origin}/og-preview.jpg"`)
    .replace(/content="https?:\/\/[^"]*\/og-preview\.jpg"/g, `content="${origin}/og-preview.jpg"`);
  if (!out.includes('rel="canonical"')) {
    out = out.replace('</head>', `  <link rel="canonical" href="${pageUrl}" />\n</head>`);
  }
  return out;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', true);

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });

    app.use(vite.middlewares);

    app.get('*', async (req, res, next) => {
      try {
        const rawHtml = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf-8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, rawHtml);
        const html = injectSocialOriginHtml(transformed, req);
        res.status(200).set({ 'Content-Type': 'text/html; charset=utf-8' }).end(html);
      } catch (err) {
        next(err);
      }
    });
  } else {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir, { index: false }));

    app.get('*', (req, res) => {
      const rawHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf-8');
      const html = injectSocialOriginHtml(rawHtml, req);
      res.status(200).set({ 'Content-Type': 'text/html; charset=utf-8' }).end(html);
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`Apex Highway server listening on http://${HOST}:${PORT}`);
  });
}

startServer().catch(err => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
