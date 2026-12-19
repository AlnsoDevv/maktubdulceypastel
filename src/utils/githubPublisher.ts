import type { SiteConfig } from '../config/site.config';
import type { Product } from '../data/products';

export interface PendingUpload {
  /** Ruta dentro del repo, ej: public/images/uploads/torta-123.jpg */
  repoPath: string;
  /** Ruta pública que usará la web, ej: /images/uploads/torta-123.jpg */
  publicPath: string;
  /** Contenido base64 sin prefijo data:... */
  base64: string;
}

export interface GitHubPublishParams {
  owner: string;
  repo: string;
  branch: string;
  token: string;
  commitMessage: string;
  config: SiteConfig;
  products: Product[];
  pendingUploads: Record<string, PendingUpload>;
  onProgress?: (step: string) => void;
}

/**
 * Optimiza y redimensiona una imagen en el navegador (máx 1200px, JPEG 0.85)
 * para subir fotos livianas y rápidas a GitHub sin depender de servidores.
 */
export function compressImageFile(file: File, maxDimension = 1200): Promise<{
  dataUrl: string;
  base64: string;
  extension: string;
}> {
  return new Promise((resolve, reject) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      reject(new Error('Solo se permiten imágenes JPG, PNG o WebP.'));
      return;
    }
    if (file.size === 0 || file.size > 10 * 1024 * 1024) {
      reject(new Error('La imagen debe pesar menos de 10 MB.'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer la imagen.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('El archivo no es una imagen válida.'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          if (width >= height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas no disponible.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const isPng = file.type === 'image/png';
        const dataUrl = isPng ? canvas.toDataURL('image/png') : canvas.toDataURL('image/jpeg', 0.85);
        const base64 = dataUrl.split(',')[1] || '';
        resolve({ dataUrl, base64, extension: isPng ? 'png' : 'jpg' });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function replaceDataUrls<T>(data: T, uploads: Record<string, PendingUpload>): T {
  const json = JSON.stringify(data);
  let replaced = json;
  for (const [dataUrl, upload] of Object.entries(uploads)) {
    replaced = replaced.split(JSON.stringify(dataUrl)).join(JSON.stringify(upload.publicPath));
  }
  return JSON.parse(replaced) as T;
}

export function serializeSiteConfig(config: SiteConfig): string {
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

export const siteConfig: SiteConfig = ${JSON.stringify(config, null, 2)};
`;
}

export function serializeProducts(products: Product[]): string {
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

export const products: Product[] = ${JSON.stringify(products, null, 2)};

export const categories = ['Todos', ...Array.from(new Set(products.map((p) => p.category)))];
`;
}

async function ghFetch<T>(url: string, token: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(url, {
    ...options,
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token.trim()}`,
      'Content-Type': 'application/json',
      'X-GitHub-Api-Version': '2022-11-28',
      ...(options.headers || {}),
    },
  });

  if (!res.ok) {
    let detail = '';
    try {
      const errJson = (await res.json()) as { message?: string };
      detail = errJson.message || '';
    } catch {
      detail = res.statusText;
    }
    throw new Error(`GitHub (${res.status}): ${detail}`);
  }
  return (await res.json()) as T;
}

/**
 * Publica site.config.ts, products.ts y todas las imágenes subidas en UN SOLO commit atómico.
 */
export async function publishToGitHub(params: GitHubPublishParams): Promise<{
  commitSha: string;
  commitUrl: string;
  uploadedImages: number;
}> {
  const { owner, repo, branch, token, commitMessage, config, products, pendingUploads, onProgress } =
    params;

  const cleanOwner = owner.trim();
  const cleanRepo = repo.trim();
  const cleanBranch = branch.trim() || 'main';
  const baseUrl = `https://api.github.com/repos/${encodeURIComponent(cleanOwner)}/${encodeURIComponent(cleanRepo)}`;

  onProgress?.('Conectando con la rama de GitHub...');
  const refData = await ghFetch<{ object: { sha: string } }>(
    `${baseUrl}/git/ref/heads/${encodeURIComponent(cleanBranch)}`,
    token
  );
  const latestCommitSha = refData.object.sha;

  const commitData = await ghFetch<{ tree: { sha: string } }>(
    `${baseUrl}/git/commits/${latestCommitSha}`,
    token
  );
  const baseTreeSha = commitData.tree.sha;

  // Filtrar solo las imágenes nuevas que realmente quedaron referenciadas
  const serializedRaw = JSON.stringify({ config, products });
  const usedUploads = Object.entries(pendingUploads).filter(([dataUrl]) =>
    serializedRaw.includes(JSON.stringify(dataUrl))
  );

  const treeItems: Array<{ path: string; mode: '100644'; type: 'blob'; sha: string }> = [];

  for (let i = 0; i < usedUploads.length; i++) {
    const [, upload] = usedUploads[i];
    onProgress?.(`Subiendo imagen ${i + 1} de ${usedUploads.length}...`);
    const blob = await ghFetch<{ sha: string }>(`${baseUrl}/git/blobs`, token, {
      method: 'POST',
      body: JSON.stringify({
        content: upload.base64,
        encoding: 'base64',
      }),
    });
    treeItems.push({
      path: upload.repoPath,
      mode: '100644',
      type: 'blob',
      sha: blob.sha,
    });
  }

  const cleanConfig = replaceDataUrls(config, pendingUploads);
  const cleanProducts = replaceDataUrls(products, pendingUploads);

  onProgress?.('Generando site.config.ts y products.ts...');
  const configBlob = await ghFetch<{ sha: string }>(`${baseUrl}/git/blobs`, token, {
    method: 'POST',
    body: JSON.stringify({
      content: serializeSiteConfig(cleanConfig),
      encoding: 'utf-8',
    }),
  });
  treeItems.push({
    path: 'src/config/site.config.ts',
    mode: '100644',
    type: 'blob',
    sha: configBlob.sha,
  });

  const productsBlob = await ghFetch<{ sha: string }>(`${baseUrl}/git/blobs`, token, {
    method: 'POST',
    body: JSON.stringify({
      content: serializeProducts(cleanProducts),
      encoding: 'utf-8',
    }),
  });
  treeItems.push({
    path: 'src/data/products.ts',
    mode: '100644',
    type: 'blob',
    sha: productsBlob.sha,
  });

  onProgress?.('Creando commit en GitHub...');
  const newTree = await ghFetch<{ sha: string }>(`${baseUrl}/git/trees`, token, {
    method: 'POST',
    body: JSON.stringify({
      base_tree: baseTreeSha,
      tree: treeItems,
    }),
  });

  const newCommit = await ghFetch<{ sha: string; html_url: string }>(
    `${baseUrl}/git/commits`,
    token,
    {
      method: 'POST',
      body: JSON.stringify({
        message: commitMessage.trim() || 'Actualización de catálogo y datos desde editor en vivo',
        tree: newTree.sha,
        parents: [latestCommitSha],
      }),
    }
  );

  onProgress?.('Actualizando rama principal...');
  await ghFetch(`${baseUrl}/git/refs/heads/${encodeURIComponent(cleanBranch)}`, token, {
    method: 'PATCH',
    body: JSON.stringify({ sha: newCommit.sha }),
  });

  return {
    commitSha: newCommit.sha,
    commitUrl:
      newCommit.html_url ||
      `https://github.com/${cleanOwner}/${cleanRepo}/commit/${newCommit.sha}`,
    uploadedImages: usedUploads.length,
  };
}

/**
 * Guarda site.config.ts, products.ts y las fotos subidas directo en el disco local
 * mediante el middleware exclusivo de Vite dev (/__local-editor-save).
 */
export async function saveToLocalDisk(params: {
  config: SiteConfig;
  products: Product[];
  pendingUploads: Record<string, PendingUpload>;
}): Promise<{ savedImages: number }> {
  const { config, products, pendingUploads } = params;

  const serializedRaw = JSON.stringify({ config, products });
  const usedUploads = Object.entries(pendingUploads).filter(([dataUrl]) =>
    serializedRaw.includes(JSON.stringify(dataUrl))
  );

  const cleanConfig = replaceDataUrls(config, pendingUploads);
  const cleanProducts = replaceDataUrls(products, pendingUploads);

  const res = await fetch('/__local-editor-save', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      configSource: serializeSiteConfig(cleanConfig),
      productsSource: serializeProducts(cleanProducts),
      images: usedUploads.map(([, u]) => ({
        filename: u.repoPath.split('/').pop() || 'imagen.jpg',
        base64: u.base64,
      })),
    }),
  });

  const data = (await res.json()) as { ok?: boolean; savedImages?: number; error?: string };
  if (!res.ok || !data.ok) {
    throw new Error(data.error || 'No se pudo guardar en tu PC (asegúrate de usar npm run dev).');
  }

  return { savedImages: data.savedImages ?? 0 };
}
