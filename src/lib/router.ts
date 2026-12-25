export type Route =
  | { name: 'home' }
  | { name: 'product'; slug: string }
  | { name: 'about' }
  | { name: 'terminos' }
  | { name: 'privacidad' };

const PRODUCT_PATH = /^\/producto\/([a-z0-9-]+)\/?$/i;

export function parseRoute(pathname: string): Route {
  const clean = pathname.toLowerCase().replace(/\/+$/, '') || '/';
  if (clean === '/sobre-maktub') return { name: 'about' };
  if (clean === '/terminos') return { name: 'terminos' };
  if (clean === '/privacidad') return { name: 'privacidad' };
  const match = pathname.match(PRODUCT_PATH);
  if (match) return { name: 'product', slug: match[1].toLowerCase() };
  return { name: 'home' };
}

export function productPath(slug: string): string {
  return `/producto/${encodeURIComponent(slug)}`;
}

/**
 * Navegación SPA mínima sobre History API. El evento `popstate` lo escucha App
 * para volver a resolver la ruta (también cubre el botón Atrás del navegador).
 */
export function navigateTo(path: string): void {
  const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (current === path) {
    window.scrollTo({ top: 0, behavior: 'auto' });
    return;
  }
  window.history.pushState({}, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
}
