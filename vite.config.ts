import crypto from 'node:crypto';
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
  "img-src 'self' data: https:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join('; ');

/**
 * Inyecta la CSP solo en el HTML de producción.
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
 */
function hasValidImageMagicBytes(buf: Buffer, ext: string): boolean {
  if (buf.length < 12) return false;
  const lower = ext.toLowerCase();
  if (lower === '.jpg' || lower === '.jpeg') {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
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

function atomicWriteFile(targetPath: string, data: string | Buffer) {
  const tmpPath = `${targetPath}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, data);
  fs.renameSync(tmpPath, targetPath);
}

/**
 * Serializa datos JSON validados dentro de plantillas estáticas en el servidor.
 * Nunca acepta código TypeScript arbitrario enviado desde el navegador (evita Code Injection / RCE local).
 */
function renderSiteConfigTs(configData: Record<string, unknown>): string {
  return `import type { SeasonTheme } from './seasons';

export type ThemeMode = 'dark' | 'light';
export type ViewMode = 'scroll' | 'compact';
export type { SeasonTheme };

export interface BenefitItem {
  icon: 'shipping' | 'shield' | 'sparkles' | 'support';
  title: string;
  description: string;
}

export interface SocialLink {
  label: string;
  href: string;
  icon: 'instagram' | 'whatsapp' | 'tiktok' | 'web' | 'email';
}

export interface ProcessPhoto {
  step: string;
  title: string;
  caption: string;
  image: string;
}

export interface SiteConfig {
  brand: {
    nameFirst: string;
    nameSecond: string;
    name: string;
    shortMark: string;
    logoImage?: string;
    tagline: string;
    description: string;
    location: string;
    year: string;
    sinceLabel: string;
  };
  theme: {
    mode: ThemeMode;
    season?: SeasonTheme;
    accent: string;
    accentSoft: string;
  };
  features: {
    defaultView: ViewMode;
    enablePreloader: boolean;
    enableCart: boolean;
    enableSnow: boolean;
    showAbout: boolean;
    showBenefits: boolean;
    showWhatsAppFloat: boolean;
  };
  commerce: {
    currencySymbol: string;
    currencyCode: string;
    whatsappPhone: string;
    whatsappGreeting: string;
    directBuyLabel: string;
    addToCartLabel: string;
  };
  hero: {
    eyebrow: string;
    headlineSerif: string;
    headlineBold: string;
    subheadline: string;
    scrollHint: string;
    ctaLabel: string;
    statusTitle: string;
    statusValue: string;
  };
  manifesto: {
    marqueeText: string;
    line1: string;
    highlight1: string;
    line2: string;
    highlight2: string;
    subtext: string;
  };
  about: {
    eyebrow: string;
    title: string;
    body: string;
    stats: Array<{ value: string; label: string }>;
    processPhotos: ProcessPhoto[];
  };
  benefits: BenefitItem[];
  socials: SocialLink[];
  seo: {
    title: string;
    description: string;
  };
}

export const siteConfig: SiteConfig = ${JSON.stringify(configData, null, 2)};
`;
}

function renderProductsTs(productsData: unknown[]): string {
  return `export interface ProductVariant {
  name: string;
  colorHex?: string;
}

export interface Product {
  id: string;
  indexLabel: string;
  name: string;
  subtitle: string;
  category: string;
  price: number;
  compareAtPrice?: number;
  badge?: string;
  accentGlow: string;
  image: string;
  gallery?: string[];
  shortDescription: string;
  fullDescription: string;
  specs: string[];
  variants?: ProductVariant[];
  inStock: boolean;
}

export const products: Product[] = ${JSON.stringify(productsData, null, 2)};

export const categories = ['Todos', ...Array.from(new Set(products.map((p) => p.category)))];
`;
}

/**
 * Endpoint EXCLUSIVO de desarrollo local (apply: 'serve').
 * Protegido con token criptográfico efímero por sesión, validación de Host (anti-DNS rebinding),
 * Origin obligatorio (anti-CSRF), magic bytes y serialización JSON del lado servidor.
 */
function localEditorSavePlugin(): Plugin {
  const sessionToken = crypto.randomBytes(32).toString('hex');
  let isWriting = false;

  return {
    name: 'maktub-local-editor-save',
    apply: 'serve',
    transformIndexHtml(html) {
      return html.replace(
        '</head>',
        `  <script>window.__LOCAL_EDITOR_TOKEN__ = ${JSON.stringify(sessionToken)};</script>\n  </head>`
      );
    },
    configureServer(server) {
      server.middlewares.use('/__local-editor-save', (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.end(JSON.stringify({ error: 'Method not allowed' }));
          return;
        }

        // 1. Anti-DNS Rebinding: verificar cabecera Host estrictamente local
        const host = String(req.headers.host || '');
        if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(host)) {
          res.statusCode = 403;
          res.end(JSON.stringify({ error: 'Forbidden host' }));
          return;
        }

        // 2. Anti-CSRF estricto: Origin OBLIGATORIO y estrictamente local
        const origin = String(req.headers.origin || '');
        if (!/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)) {
          res.statusCode = 403;
          res.end(JSON.stringify({ error: 'Forbidden origin' }));
          return;
        }

        // 3. Token criptográfico de sesión en tiempo constante
        const clientToken = String(req.headers['x-local-editor-token'] || '');
        const expectedBuf = Buffer.from(sessionToken, 'utf-8');
        const receivedBuf = Buffer.from(clientToken, 'utf-8');
        if (
          expectedBuf.length !== receivedBuf.length ||
          !crypto.timingSafeEqual(expectedBuf, receivedBuf)
        ) {
          res.statusCode = 403;
          res.end(JSON.stringify({ error: 'Invalid editor session token' }));
          return;
        }

        if (isWriting) {
          res.statusCode = 409;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: 'Ya hay un guardado en curso, espera un momento.' }));
          return;
        }

        const chunks: Uint8Array[] = [];
        let totalBytes = 0;
        const MAX_BODY_BYTES = 15 * 1024 * 1024;
        const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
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
              configData?: unknown;
              productsData?: unknown;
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

            if (
              payload.configData &&
              typeof payload.configData === 'object' &&
              !Array.isArray(payload.configData)
            ) {
              const cfg = payload.configData as Record<string, unknown>;
              if (!cfg.brand || !cfg.commerce || !cfg.theme) {
                throw new Error('Estructura de configuración inválida.');
              }
              atomicWriteFile(
                path.join(rootDir, 'src', 'config', 'site.config.ts'),
                Buffer.from(renderSiteConfigTs(cfg), 'utf-8')
              );
            }

            if (Array.isArray(payload.productsData)) {
              atomicWriteFile(
                path.join(rootDir, 'src', 'data', 'products.ts'),
                Buffer.from(renderProductsTs(payload.productsData), 'utf-8')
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
