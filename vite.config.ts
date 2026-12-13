import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

function resolveBuildOrigin(): string {
  const raw =
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : '') ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '') ||
    process.env.APP_URL ||
    '';
  return raw.replace(/\/+$/, '');
}

function injectSocialOriginPlugin(): Plugin {
  return {
    name: 'inject-social-origin',
    transformIndexHtml(html) {
      const origin = resolveBuildOrigin();
      if (!origin) return html;
      return html
        .replace(/content="\/"\s+id="og-url"/g, `content="${origin}/" id="og-url"`)
        .replace(/content="\/og-preview\.jpg"/g, `content="${origin}/og-preview.jpg"`)
        .replace('</head>', `  <link rel="canonical" href="${origin}/" />\n</head>`);
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), injectSocialOriginPlugin()],
  server: {
    host: '0.0.0.0',
    port: 3000,
    allowedHosts: true,
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});
