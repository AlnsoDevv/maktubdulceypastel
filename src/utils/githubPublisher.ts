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

/**
 * Optimiza, valida y re-codifica una imagen en el navegador (máx 1200px, JPEG 0.85 / PNG),
 * eliminando metadatos EXIF y cualquier payload incrustado.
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

/**
 * Envía únicamente datos JSON estructurados (nunca código ejecutable) junto con el token
 * criptográfico de sesión al servidor local de Vite (/__local-editor-save).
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
  const token = typeof window !== 'undefined' ? window.__LOCAL_EDITOR_TOKEN__ || '' : '';

  const res = await fetch('/__local-editor-save', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Local-Editor-Token': token,
    },
    body: JSON.stringify({
      configData: cleanConfig,
      productsData: cleanProducts,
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
