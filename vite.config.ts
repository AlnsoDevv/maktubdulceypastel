import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

/**
 * Inyecta la CSP solo en el HTML de producción: el servidor de desarrollo
 * usa scripts inline de Vite y necesita una política más laxa.
 * Los despliegues estáticos pueden reforzarla con cabeceras HTTP equivalentes.
 */
function contentSecurityPolicyPlugin(): Plugin {
  return {
    name: 'maktub-content-security-policy',
    apply: 'build',
    transformIndexHtml(html) {
      return html.replace(
        '</head>',
        `  <meta http-equiv="Content-Security-Policy" content="${CONTENT_SECURITY_POLICY}" />\n  </head>`
      );
    },
  };
}

/**
 * Endpoint EXCLUSIVO de desarrollo local (apply: 'serve').
 * Permite guardar site.config.ts, products.ts y fotos desde #editar directo en tu PC.
 * Nunca se incluye en npm run build ni en Vercel.
 */
function localEditorSavePlugin(): Plugin {
  return {
    name: 'maktub-local-editor-save',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__local-editor-save', (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.end(JSON.stringify({ error: 'Method not allowed' }));
          return;
        }

        // Protección anti-CSRF en local: solo acepta peticiones desde el mismo localhost
        const origin = String(req.headers.origin || '');
        const isLocalOrigin =
          !origin || /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin);
        if (!isLocalOrigin) {
          res.statusCode = 403;
          res.end(JSON.stringify({ error: 'Forbidden origin' }));
          return;
        }

        const chunks: Uint8Array[] = [];
        let totalBytes = 0;
        const MAX_BODY_BYTES = 15 * 1024 * 1024; // 15 MB máx
        req.on('data', (chunk: Uint8Array) => {
          totalBytes += chunk.length;
          if (totalBytes <= MAX_BODY_BYTES) chunks.push(chunk);
        });
        req.on('end', () => {
          if (totalBytes > MAX_BODY_BYTES) {
            res.statusCode = 413;
            res.end(JSON.stringify({ error: 'Payload too large' }));
            return;
          }
          try {
            const payload = JSON.parse(Buffer.concat(chunks).toString('utf-8')) as {
              configSource: string;
              productsSource: string;
              images?: Array<{ filename: string; base64: string }>;
            };

            const rootDir = server.config.root;
            const uploadsDir = path.join(rootDir, 'public', 'images', 'uploads');
            const images = Array.isArray(payload.images) ? payload.images : [];

            if (images.length > 0) {
              fs.mkdirSync(uploadsDir, { recursive: true });
              for (const img of images) {
                const safeName = path.basename(String(img.filename || '')).replace(/[^a-zA-Z0-9._-]/g, '');
                if (!safeName || !/\.(jpe?g|png|webp)$/i.test(safeName)) continue;
                fs.writeFileSync(path.join(uploadsDir, safeName), Buffer.from(img.base64, 'base64'));
              }
            }

            if (typeof payload.configSource === 'string' && payload.configSource.length > 0) {
              fs.writeFileSync(
                path.join(rootDir, 'src', 'config', 'site.config.ts'),
                payload.configSource,
                'utf-8'
              );
            }

            if (typeof payload.productsSource === 'string' && payload.productsSource.length > 0) {
              fs.writeFileSync(
                path.join(rootDir, 'src', 'data', 'products.ts'),
                payload.productsSource,
                'utf-8'
              );
            }

            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ ok: true, savedImages: images.length }));
          } catch (err) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(
              JSON.stringify({
                error: err instanceof Error ? err.message : 'Error guardando archivos locales.',
              })
            );
          }
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), contentSecurityPolicyPlugin(), localEditorSavePlugin()],
});
