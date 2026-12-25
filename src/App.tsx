import { useCallback, useEffect, useRef, useState } from 'react';
import { siteConfig, type ViewMode } from './config/site.config';
import { getSeasonPreset } from './config/seasons';
import { products, type Product } from './data/products';
import { PreloaderCurtain } from './components/PreloaderCurtain';
import { Navbar, type NavTabKey } from './components/Navbar';
import { HeroLogo } from './components/HeroLogo';
import { ShowroomView } from './components/ShowroomView';
import { CompactView } from './components/CompactView';
import { ExtraSections } from './components/ExtraSections';
import { ProductPage } from './components/ProductPage';
import { LegalPage } from './components/LegalPage';
import { FaqSection } from './components/FaqSection';
import { SiteFooter } from './components/SiteFooter';
import {
  CartDrawer,
  DELIVERY_LABELS,
  type CartItem,
  type DeliveryMethod,
} from './components/CartDrawer';
import { WhatsAppFloat } from './components/WhatsAppFloat';
import type { LegalTab } from './components/LegalModal';
import { Snowfall } from './components/Decor';
import { LiveEditorPanel } from './components/LiveEditorPanel'; // TEMPORAL: eliminar tras reunión con cliente
import { navigateTo, parseRoute, productPath, type Route } from './lib/router';

const CART_STORAGE_KEY = `showroom_cart_${siteConfig.brand.name
  .toLowerCase()
  .replace(/\s+/g, '_')}`;

function sanitizeCart(value: unknown): CartItem[] {
  if (!Array.isArray(value)) return [];
  const productLookup = new Map(products.map((p) => [p.id, p]));
  const result: CartItem[] = [];

  for (const raw of value) {
    if (result.length >= 25) break;
    if (!raw || typeof raw !== 'object') continue;
    const rec = raw as Record<string, unknown>;
    const id = typeof rec.id === 'string' ? rec.id.trim() : '';
    const canonical = productLookup.get(id);
    // Descarta cualquier producto inexistente o manipulado en localStorage
    if (!canonical || !canonical.inStock) continue;

    const qty =
      typeof rec.qty === 'number' && Number.isFinite(rec.qty)
        ? Math.min(20, Math.max(1, Math.floor(rec.qty)))
        : 0;
    if (qty <= 0) continue;

    const rawVariant = typeof rec.variant === 'string' ? rec.variant.trim() : '';
    const allowedVariants = canonical.variants?.map((v) => v.name) ?? [];
    const variant =
      allowedVariants.length > 0
        ? allowedVariants.includes(rawVariant)
          ? rawVariant
          : allowedVariants[0]
        : '';

    // Siempre usa nombre, precio e imagen oficiales del catálogo (nunca confía en localStorage)
    result.push({
      id: canonical.id,
      name: canonical.name,
      price: canonical.price,
      image: canonical.image,
      variant,
      qty,
    });
  }

  return result;
}

function loadInitialCart(): CartItem[] {
  try {
    const saved = localStorage.getItem(CART_STORAGE_KEY);
    return saved ? sanitizeCart(JSON.parse(saved)) : [];
  } catch {
    return [];
  }
}

function findProduct(slug: string): Product | undefined {
  return products.find((product) => product.id === slug);
}

export default function App() {
  const isMobileViewport = () =>
    typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches;

  const [preloaderDone, setPreloaderDone] = useState(
    () => !siteConfig.features.enablePreloader || isMobileViewport()
  );
  const [viewMode, setViewMode] = useState<ViewMode>(siteConfig.features.defaultView);
  const [viewAnimClass, setViewAnimClass] = useState<string>('');
  const [skipViewIntro, setSkipViewIntro] = useState(false);
  const [overLightHero, setOverLightHero] = useState(true);
  const [activeSectionId, setActiveSectionId] = useState('hero-section');
  const [route, setRoute] = useState<Route>(() => parseRoute(window.location.pathname));
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cart, setCart] = useState<CartItem[]>(loadInitialCart);
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('metro-grecia');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [editVersion, setEditVersion] = useState(0); // TEMPORAL: refresca vista en vivo desde LiveEditorPanel
  const toastTimerRef = useRef<number | undefined>(undefined);
  const viewTransitionTimerRef = useRef<number | undefined>(undefined);

  const activeProduct = route.name === 'product' ? findProduct(route.slug) : undefined;
  const isProductPage = route.name === 'product';
  const isHomePage = route.name === 'home';
  const activeNavTab: NavTabKey =
    route.name === 'about'
      ? 'about'
      : route.name === 'terminos'
        ? 'terminos'
        : route.name === 'privacidad'
          ? 'privacidad'
          : viewMode;

  const handlePreloaderComplete = useCallback(() => {
    setPreloaderDone(true);
  }, []);

  // Aplicar tema, estación del año y acento desde siteConfig (también en vivo desde el editor)
  useEffect(() => {
    const root = document.documentElement;
    const season = getSeasonPreset(siteConfig.theme.season);
    root.setAttribute('data-theme', siteConfig.theme.mode);
    root.setAttribute('data-season', season.id);
    root.style.setProperty('--accent', siteConfig.theme.accent || season.accent);
    root.style.setProperty('--accent-soft', siteConfig.theme.accentSoft || season.accentSoft);
    root.style.setProperty('--season-badge', season.badgeBg);
  }, [editVersion]);

  // Enrutado SPA: escucha popstate (botones atrás/adelante y navigateTo)
  useEffect(() => {
    const onPopState = () => setRoute(parseRoute(window.location.pathname));
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Título/descripción por ruta y scroll al inicio
  useEffect(() => {
    const description = document.querySelector('meta[name="description"]');
    const product = route.name === 'product' ? findProduct(route.slug) : undefined;

    if (route.name === 'product') {
      document.title = product
        ? `${product.name} · ${siteConfig.brand.name}`
        : `Producto no encontrado · ${siteConfig.brand.name}`;
      description?.setAttribute(
        'content',
        product
          ? `${product.shortDescription} Pídelo por WhatsApp en ${siteConfig.brand.name}.`
          : `Producto no encontrado en ${siteConfig.brand.name}.`
      );
    } else if (route.name === 'about') {
      document.title = `Sobre Maktub · ${siteConfig.brand.name}`;
    } else if (route.name === 'terminos') {
      document.title = `Términos y Condiciones · ${siteConfig.brand.name}`;
    } else if (route.name === 'privacidad') {
      document.title = `Política de Privacidad · ${siteConfig.brand.name}`;
    } else {
      document.title = siteConfig.seo.title;
      description?.setAttribute(
        'content',
        'Maktub · Dulce y Pastel — Tortas, galletas y dulces artesanales hechos a mano. Pedidos por WhatsApp.'
      );
    }

    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [route]);

  // Persistir carrito en localStorage
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage errors
    }
  }, [cart]);

  // Bloquear scroll del documento completo (html + body) cuando el carrito está abierto
  useEffect(() => {
    const locked = isCartOpen || !preloaderDone;
    document.documentElement.style.overflow = locked ? 'hidden' : '';
    document.body.style.overflow = locked ? 'hidden' : '';
    return () => {
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    };
  }, [isCartOpen, preloaderDone]);

  useEffect(() => {
    return () => {
      window.clearTimeout(viewTransitionTimerRef.current);
    };
  }, []);

  // Cerrar carrito con Escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsCartOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Observadores de scroll (contraste de navbar, scroll-reveal y dots laterales)
  useEffect(() => {
    if (!isHomePage) {
      setOverLightHero(false);
    }

    const revealEls = document.querySelectorAll('.reveal-item, .reveal-visual, .reveal-left, .reveal-right');
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
          }
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -30px 0px' }
    );
    revealEls.forEach((el) => revealObserver.observe(el));

    let heroObserver: IntersectionObserver | undefined;
    let dotObserver: IntersectionObserver | undefined;

    if (isHomePage && viewMode === 'scroll') {
      const heroEl = document.getElementById('hero-section');
      if (heroEl) {
        heroObserver = new IntersectionObserver(
          (entries) => {
            setOverLightHero(entries[0].isIntersecting);
          },
          { threshold: 0.12 }
        );
        heroObserver.observe(heroEl);
      }

      const trackedSections = document.querySelectorAll<HTMLElement>(
        '#hero-section, [data-showroom-section]'
      );
      if (trackedSections.length > 0) {
        dotObserver = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                setActiveSectionId(entry.target.id);
              }
            });
          },
          { threshold: 0.45 }
        );
        trackedSections.forEach((sec) => dotObserver?.observe(sec));
      }
    } else {
      setOverLightHero(false);
    }

    return () => {
      revealObserver.disconnect();
      heroObserver?.disconnect();
      dotObserver?.disconnect();
    };
  }, [viewMode, isProductPage, route, editVersion]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2400);
  };

  const handleChangeView = (nextMode: ViewMode) => {
    const comingFromOtherPage = !isHomePage;
    if (comingFromOtherPage) {
      navigateTo('/');
    }
    if (nextMode === viewMode && !comingFromOtherPage) return;

    window.clearTimeout(viewTransitionTimerRef.current);
    setSkipViewIntro(true);
    setViewMode(nextMode);
    window.scrollTo({ top: 0, behavior: 'auto' });

    // En celular cambia al instante; en escritorio desliza la propia vista en GPU (sin duplicar el DOM)
    if (isMobileViewport()) {
      setViewAnimClass('');
      return;
    }

    setViewAnimClass(nextMode === 'compact' ? 'animate-page-from-right' : 'animate-page-from-left');
    viewTransitionTimerRef.current = window.setTimeout(() => {
      setViewAnimClass('');
    }, 520);
  };

  const handleHome = () => {
    navigateTo('/');
  };

  const handleGoAbout = () => {
    navigateTo('/sobre-maktub');
  };

  const handleOpenLegal = (tab: LegalTab) => {
    navigateTo(tab === 'terminos' ? '/terminos' : '/privacidad');
  };

  const handleOpenProduct = (product: Product) => {
    navigateTo(productPath(product.id));
  };

  const handleAddToCart = (product: Product, variantName?: string, quantity = 1) => {
    if (!siteConfig.features.enableCart) return;
    const chosenVariant = variantName || product.variants?.[0]?.name || '';
    const qty = Math.min(20, Math.max(1, Math.floor(quantity)));

    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.id === product.id && item.variant === chosenVariant
      );
      if (existingIndex >= 0) {
        return prev.map((item, idx) =>
          idx === existingIndex
            ? { ...item, qty: Math.min(20, item.qty + qty) }
            : item
        );
      }
      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
          variant: chosenVariant,
          qty,
        },
      ];
    });

    showToast(`Agregado: ${product.name}`);
  };

  const handleUpdateQty = (index: number, delta: number) => {
    setCart((prev) =>
      prev
        .map((item, idx) =>
          idx === index ? { ...item, qty: Math.min(20, item.qty + delta) } : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const handleWhatsAppDirect = (product: Product, variantName?: string) => {
    const cleanPhone = siteConfig.commerce.whatsappPhone.replace(/\D/g, '');
    if (!cleanPhone) return;
    const chosen = variantName || product.variants?.[0]?.name;
    const variantPart = chosen ? ` (${chosen})` : '';
    const text = `${siteConfig.commerce.whatsappGreeting}\n\n• [${product.indexLabel}] ${product.name}${variantPart} — ${siteConfig.commerce.currencySymbol}${product.price.toLocaleString('es-CL')} ${siteConfig.commerce.currencyCode}\n\n(Valores sujetos a confirmación según catálogo web oficial)`;
    window.open(
      `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  const handleCheckoutWhatsApp = () => {
    if (cart.length === 0) return;
    const cleanPhone = siteConfig.commerce.whatsappPhone.replace(/\D/g, '');
    if (!cleanPhone) return;
    const lines = cart.map((item) => {
      const v = item.variant ? ` (${item.variant})` : '';
      return `• ${item.qty}x ${item.name}${v} (${siteConfig.commerce.currencySymbol}${item.price.toLocaleString('es-CL')} c/u) — ${siteConfig.commerce.currencySymbol}${(item.price * item.qty).toLocaleString('es-CL')}`;
    });
    const total = cart.reduce((acc, item) => acc + item.price * item.qty, 0);
    const msg = `${siteConfig.commerce.whatsappGreeting}\n\n${lines.join('\n')}\n\nModalidad: ${DELIVERY_LABELS[deliveryMethod]}\nTotal estimado: ${siteConfig.commerce.currencySymbol}${total.toLocaleString('es-CL')} ${siteConfig.commerce.currencyCode}\n(Sujeto a confirmación con catálogo web oficial)`;
    window.open(
      `https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  const totalCartItems = cart.reduce((acc, item) => acc + item.qty, 0);

  return (
    <>
      {/* Nieve suave global cayendo por toda la experiencia navideña */}
      <Snowfall count={26} className="fixed z-20" />

      <div id="top" />

      <Navbar
        activeTab={activeNavTab}
        onChangeView={handleChangeView}
        overLightHero={isHomePage ? overLightHero : false}
        onHome={handleHome}
        onGoAbout={handleGoAbout}
        onOpenLegal={handleOpenLegal}
      />

      {isProductPage ? (
        <main>
          {activeProduct ? (
            <ProductPage
              key={activeProduct.id}
              product={activeProduct}
              onBack={handleHome}
              onAddToCart={handleAddToCart}
              onWhatsAppDirect={handleWhatsAppDirect}
              onOpenProduct={handleOpenProduct}
              onOpenCart={() => setIsCartOpen(true)}
            />
          ) : (
            <section className="relative min-h-screen flex items-center justify-center px-6 bg-[var(--olive-deep)] text-[#fbf3e4]">
              <div className="text-center max-w-md">
                <p className="text-[11px] font-bold tracking-[0.24em] uppercase text-[var(--accent)]">
                  Error 404
                </p>
                <h1 className="mt-3 font-display text-4xl sm:text-5xl font-bold uppercase text-white">
                  No encontramos ese producto
                </h1>
                <p className="mt-4 text-sm text-white/65">
                  Puede que el enlace esté incompleto o que la delicia ya no esté en el menú.
                </p>
                <button
                  type="button"
                  onClick={handleHome}
                  className="mt-8 inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-xs font-extrabold uppercase tracking-wider bg-[var(--accent)] text-[#1c1410] hover:brightness-95 active:scale-95 transition-all cursor-pointer"
                >
                  Volver al inicio
                </button>
              </div>
            </section>
          )}

          <SiteFooter
            onChangeView={handleChangeView}
            onGoAbout={handleGoAbout}
            onOpenLegal={handleOpenLegal}
          />
        </main>
      ) : route.name === 'about' ? (
        <main key="about-page" className="pt-16">
          <ExtraSections onOpenProduct={handleOpenProduct} />
          <SiteFooter
            onChangeView={handleChangeView}
            onGoAbout={handleGoAbout}
            onOpenLegal={handleOpenLegal}
          />
        </main>
      ) : route.name === 'terminos' || route.name === 'privacidad' ? (
        <main key={route.name}>
          <LegalPage
            tab={route.name}
            onBack={handleHome}
            onSwitchTab={handleOpenLegal}
          />
          <SiteFooter
            onChangeView={handleChangeView}
            onGoAbout={handleGoAbout}
            onOpenLegal={handleOpenLegal}
          />
        </main>
      ) : (
        <main key={viewMode} className={viewAnimClass}>
          {viewMode === 'scroll' ? (
            <>
              <HeroLogo
                ready={preloaderDone}
                instant={skipViewIntro}
                onSwitchCompact={() => handleChangeView('compact')}
              />
              <ShowroomView
                activeSectionId={activeSectionId}
                onOpenProduct={handleOpenProduct}
                onQuickAdd={handleAddToCart}
                onWhatsAppDirect={handleWhatsAppDirect}
              />
            </>
          ) : (
            <CompactView
              instant={skipViewIntro}
              onOpenProduct={handleOpenProduct}
              onQuickAdd={handleAddToCart}
              onWhatsAppDirect={handleWhatsAppDirect}
            />
          )}

          <FaqSection />
          <SiteFooter
            onChangeView={handleChangeView}
            onGoAbout={handleGoAbout}
            onOpenLegal={handleOpenLegal}
          />
        </main>
      )}

      <CartDrawer
        isOpen={isCartOpen}
        items={cart}
        deliveryMethod={deliveryMethod}
        onChangeDelivery={setDeliveryMethod}
        onClose={() => setIsCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onCheckoutWhatsApp={handleCheckoutWhatsApp}
      />

      <WhatsAppFloat
        cartCount={totalCartItems}
        onOpenCart={() => setIsCartOpen(true)}
      />

      {/* Preloader montado al final para medir la posición exacta de [data-hero-coin] ya renderizado */}
      {!preloaderDone && <PreloaderCurtain onComplete={handlePreloaderComplete} />}

      {/* Editor en vivo SOLO en desarrollo local (npm run dev); nunca existe en producción */}
      {import.meta.env.DEV && (
        <LiveEditorPanel onLiveChange={() => setEditVersion((v) => v + 1)} />
      )}

      {/* Toast sutil de confirmación */}
      <div
        role="status"
        aria-live="polite"
        className={`fixed bottom-24 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2.5 px-5 py-3 rounded-2xl border border-[#f6efe6]/15 bg-[#271c16]/95 backdrop-blur-md text-sm font-semibold text-[#faf4ec] shadow-2xl transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          toastMessage
            ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto'
            : 'opacity-0 translate-y-4 scale-95 pointer-events-none'
        }`}
      >
        <span className="w-5 h-5 rounded-full bg-[var(--accent)] text-[#1c1410] flex items-center justify-center shrink-0">
          <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
            <path d="m5 12 4 4L19 6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <span>{toastMessage}</span>
      </div>
    </>
  );
}
