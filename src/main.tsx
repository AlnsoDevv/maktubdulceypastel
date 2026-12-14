import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/global.css';
import App from './App';
import { siteConfig } from './config/site.config';

/**
 * Recorta el logo en un círculo perfecto con esquinas transparentes (PNG)
 * para que el ícono de la pestaña del navegador no muestre bordes blancos.
 */
function applyCircularFavicon(src: string) {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    const size = 128;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();

    // Zoom sutil (1.06) para eliminar cualquier línea blanca residual del borde del JPG
    const scale = 1.06;
    const drawSize = size * scale;
    const offset = (size - drawSize) / 2;
    ctx.drawImage(img, offset, offset, drawSize, drawSize);

    let link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.head.appendChild(link);
    }
    link.type = 'image/png';
    link.href = canvas.toDataURL('image/png');
  };
  img.src = src;
}

if (siteConfig.brand.logoImage) {
  applyCircularFavicon(siteConfig.brand.logoImage);
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
