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
 * Valida magic bytes reales de la imagen y que coincidan con la extensión declarada.
 * Rechaza archivos renombrados (ej. .html/.exe/.php disfrazados de .jpg).
 */
function hasValidImageMagicBytes(buf: Buffer, ext: string): boolean {
  if (buf.length < 12) return false;
  const lower = ext.toLowerCase();
  // JPEG: FF D8 FF
  if (lower === '.jpg' || lower === '.jpeg') {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (lower === '.png') {
    return (
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47 &&
      buf[4] === 0x0d &&
      buf[5] === 0x0a &&
      buf[6] === 0x1a &&
      buf[7] === 0x0a
    );
  }
  // WebP: RIFF....WEBP
  if (lower === '.webp') {
    return (
      buf[0] === 0x52 &&
      buf[1] === 0x49 &&
      buf[2] === 0x46 &&
      buf[3] === 0x46 &&
      buf[8] === 0x57 &&
      buf[9] === 0x45 &&
      buf[10] === 0x42 &&
      buf[11] === 0x50
    );
  }
  return false;
}

/** Escritura atómica (.tmp -> rename) para evitar archivos corruptos ante cortes o concurrencia */
function atomicWriteFile(targetPath: string, data: string | Buffer) {
  const tmpPath = `${targetPath}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, data);
  fs.renameSync(tmpPath, targetPath);
}

/**
 * Endpoint EXCLUSIVO de desarrollo local (apply: 'serve').
 * Permite guardar site.config.ts, products.ts y fotos desde #editar directo en tu PC.
 * Nunca se incluye en npm run build ni en Vercel.
 */
function localEditorSavePlugin(): Plugin {
  let isWriting = false;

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

        // Protección anti Race Condition: evita dos guardados simultáneos en disco
        if (isWriting) {
          res.statusCode = 409;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: 'Ya hay un guardado en curso, espera un momento.' }));
          return;
        }

        const chunks: Uint8Array[] = [];
        let totalBytes = 0;
        const MAX_BODY_BYTES = 15 * 1024 * 1024; // 15 MB máx
        const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB máx por imagen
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

          isWriting = true;
          try {
            const payload = JSON.parse(Buffer.concat(chunks).toString('utf-8')) as {
              configSource: string;
              productsSource: string;
              images?: Array<{ filename: string; base64: string }>;
            };

            const rootDir = server.config.root;
            const uploadsDir = path.join(rootDir, 'public', 'images', 'uploads');
            const images = Array.isArray(payload.images) ? payload.images : [];
            let savedCount = 0;

            if (images.length > 0) {
              fs.mkdirSync(uploadsDir, { recursive: true });
              for (const img of images) {
                const safeName = path.basename(String(img.filename || '')).replace(/[^a-zA-Z0-9._-]/g, '');
                const ext = path.extname(safeName).toLowerCase();
                if (!safeName || !['.jpg', '.jpeg', '.png', '.webp'].includes(ext)) {
                  throw new Error(`Extensión de archivo no permitida: ${safeName || 'desconocido'}`);
                }
                if (typeof img.base64 !== 'string' || !/^[A-Za-z0-9+/=]+$/.test(img.base64)) {
                  throw new Error(`Contenido base64 inválido en ${safeName}`);
                }
                const imgBuffer = Buffer.from(img.base64, 'base64');
                if (imgBuffer.length === 0 || imgBuffer.length > MAX_IMAGE_BYTES) {
                  throw new Error(`Tamaño inválido en imagen ${safeName} (máx 5 MB).`);
                }
                if (!hasValidImageMagicBytes(imgBuffer, ext)) {
                  throw new Error(`Magic bytes inválidos: ${safeName} no corresponde a una imagen ${ext} real.`);
                }
                atomicWriteFile(path.join(uploadsDir, safeName), imgBuffer);
                savedCount++;
              }
            }

            if (typeof payload.configSource === 'string' && payload.configSource.length > 0) {
              atomicWriteFile(
                path.join(rootDir, 'src', 'config', 'site.config.ts'),
                Buffer.from(payload.configSource, 'utf-8')
              );
            }

            if (typeof payload.productsSource === 'string' && payload.productsSource.length > 0) {
              atomicWriteFile(
                path.join(rootDir, 'src', 'data', 'products.ts'),
                Buffer.from(payload.productsSource, 'utf-8')
              );
            }

            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ ok: true, savedImages: savedCount }));
          } catch (err) {
            res.statusCode = 400;
            res.setHeader('Content-Type', 'application/json');
            res.end(
              JSON.stringify({
                error: err instanceof Error ? err.message : 'Error guardando archivos locales.',
              })
            );
          } finally {
            isWriting = false;
          }
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), contentSecurityPolicyPlugin(), localEditorSavePlugin()],
  build: {
    sourcemap: false,
  },
});
