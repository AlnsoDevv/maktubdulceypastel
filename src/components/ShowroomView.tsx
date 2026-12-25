import { useEffect, useRef, useState } from 'react';
import { products, type Product } from '../data/products';
import { siteConfig } from '../config/site.config';
import { TopoBackdrop } from './TopoBackdrop';
import { DripDivider, Snowfall } from './Decor';

interface ShowroomViewProps {
  activeSectionId: string;
  onOpenProduct: (product: Product) => void;
  onQuickAdd: (product: Product, variantName?: string, qty?: number) => void;
  onWhatsAppDirect: (product: Product, variantName?: string) => void;
}

const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

export function ShowroomView({
  activeSectionId,
  onOpenProduct,
  onQuickAdd,
  onWhatsAppDirect,
}: ShowroomViewProps) {
  const sectionRefs = useRef<Array<HTMLElement | null>>([]);
  const showroomRef = useRef<HTMLDivElement | null>(null);
  const [visibleMap, setVisibleMap] = useState<boolean[]>(() =>
    products.map(() => false)
  );
  const [photoIdxMap, setPhotoIdxMap] = useState<Record<string, number>>({});
  const [variantMap, setVariantMap] = useState<Record<string, string>>({});
  const [qtyMap, setQtyMap] = useState<Record<string, number>>({});
  const [centerInShowroom, setCenterInShowroom] = useState(true);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 767px)').matches : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const onChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    setIsMobile(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const setProductPhoto = (productId: string, nextIdx: number) => {
    setPhotoIdxMap((prev) => ({ ...prev, [productId]: nextIdx }));
  };

  const setProductVariant = (productId: string, variantName: string) => {
    setVariantMap((prev) => ({ ...prev, [productId]: variantName }));
  };

  const changeProductQty = (productId: string, delta: number) => {
    setQtyMap((prev) => {
      const current = prev[productId] ?? 1;
      const next = Math.min(20, Math.max(1, current + delta));
      return { ...prev, [productId]: next };
    });
  };

  useEffect(() => {
    // En celular no se muestran los dots ni la píldora flotante: evitamos listener de scroll
    if (window.matchMedia('(max-width: 1023px)').matches) return;

    let rafId = 0;

    const update = () => {
      rafId = 0;
      const el = showroomRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      setCenterInShowroom(rect.bottom > vh * 0.45);
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(rafId);
    };
  }, []);

  // Dispara la animación completa en cuanto cada producto entra en la zona visible
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const idxAttr = entry.target.getAttribute('data-product-index');
          if (idxAttr === null) return;
          const idx = Number(idxAttr);

          if (entry.isIntersecting) {
            setVisibleMap((prev) => {
              if (prev[idx]) return prev;
              const next = [...prev];
              next[idx] = true;
              return next;
            });
          }
        });
      },
      {
        threshold: 0.14,
        rootMargin: '0px 0px -6% 0px',
      }
    );

    sectionRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const activeIndex = products.findIndex((_, i) => activeSectionId === `product-${i}`);
  const activeProduct = activeIndex >= 0 ? products[activeIndex] : null;
  const totalProgressPct =
    activeIndex >= 0 ? ((activeIndex + 1) / products.length) * 100 : 0;

  return (
    <div
      ref={showroomRef}
      id="view-scroll"
      className="relative bg-[var(--olive-deep)] text-[#fbf3e4] transition-colors duration-300"
    >
      <DripDivider color="var(--olive-deep)" background="var(--paper)" />
      <div className="relative text-center px-6 pt-10 pb-4">
        <Snowfall count={18} />
        <p className="text-[11px] font-bold tracking-[0.3em] uppercase text-[var(--accent)]">
          {siteConfig.hero.eyebrow}
        </p>
        <h2 className="mt-2 leading-none">
          <span className="font-editorial italic text-4xl sm:text-6xl text-[#fbf3e4]">Nuestras </span>
          <span className="font-display text-4xl sm:text-6xl font-bold uppercase text-[var(--accent)]">delicias</span>
        </h2>
      </div>
      {/* Píldora flotante inferior con progreso */}
      {activeProduct && centerInShowroom && (
        <div className="fixed bottom-5 left-5 z-30 hidden lg:flex items-center gap-3 px-4 py-2.5 rounded-xl border border-[#f6efe6]/15 bg-[var(--bg-elevated)]/95 backdrop-blur-md shadow-xl animate-fade-in">
          <span className="font-display text-xs font-bold tracking-[0.18em] text-[var(--accent)]">
            {activeProduct.indexLabel} / {String(products.length).padStart(2, '0')}
          </span>
          <span className="text-xs font-semibold uppercase tracking-wider text-white">
            {activeProduct.name}
          </span>
          <div className="w-16 h-1 rounded-full bg-white/15 overflow-hidden">
            <div
              className="h-full bg-[var(--accent)] transition-all duration-300"
              style={{ width: `${totalProgressPct}%` }}
            />
          </div>
        </div>
      )}

      {/* Productos: al entrar en pantalla se dispara la animación coreografiada */}
      {products.map((product, index) => {
        const isReversed = index % 2 === 1;
        const shown = isMobile ? true : visibleMap[index];
        const photos =
          product.gallery && product.gallery.length > 0 ? product.gallery : [product.image];
        const activePhotoIdx = photoIdxMap[product.id] ?? 0;
        const selectedVariant = variantMap[product.id] ?? product.variants?.[0]?.name ?? '';
        const selectedQty = qtyMap[product.id] ?? 1;

        // Dirección alternada: +1 desde derecha, -1 desde izquierda
        const visualDir = isReversed ? -1 : 1;
        const textDir = -visualDir;

        return (
          <section
            key={product.id}
            id={`product-${index}`}
            data-product-index={index}
            ref={(el) => {
              sectionRefs.current[index] = el;
            }}
            data-showroom-section={`product-${index}`}
            className="relative lg:min-h-[90svh] flex items-center py-9 sm:py-14 lg:py-20 px-4 sm:px-6 overflow-hidden scroll-mt-20"
          >
            {/* Línea divisoria superior que se dibuja al activarse */}
            <div
              aria-hidden="true"
              className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-[#f6efe6]/30 to-transparent"
              style={{
                transform: shown ? 'scaleX(1)' : 'scaleX(0)',
                transformOrigin: isReversed ? 'right' : 'left',
                transition: `transform 0.9s ${EASE}`,
              }}
            />

            <TopoBackdrop strokeColor="#f6efe6" opacity={0.05} />

            {/* Marca de agua gigante del nombre */}
            <div
              aria-hidden="true"
              className="pointer-events-none select-none absolute inset-x-0 top-1/2 -translate-y-1/2 text-center overflow-hidden"
            >
              <span
                className="inline-block font-display text-[19vw] sm:text-[13vw] font-bold uppercase whitespace-nowrap text-[#f6efe6]/[0.04] leading-none"
                style={{
                  transform: shown
                    ? 'translate3d(0, 0, 0)'
                    : `translate3d(${160 * visualDir}px, 0, 0)`,
                  opacity: shown ? 1 : 0,
                  transition: `transform 1.15s ${EASE}, opacity 1s ease-out`,
                }}
              >
                {product.name}
              </span>
            </div>

            {/* Resplandor ambiental */}
            <div
              className="pointer-events-none absolute inset-0"
              aria-hidden="true"
              style={{
                opacity: shown ? 0.8 : 0,
                transition: 'opacity 1s ease-out',
                background: `radial-gradient(circle at ${isReversed ? '28% 50%' : '72% 50%'}, ${product.accentGlow} 0%, transparent 56%)`,
              }}
            />

            <div className="relative z-10 max-w-6xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-6 lg:gap-14 items-center">
              {/* Columna Visual: se auto-construye por piezas al scrollear (título -> escuadras -> marco 3D) */}
              <div className={`lg:col-span-6 ${isReversed ? 'lg:order-1' : 'lg:order-2'}`}>
                <div className="max-w-[360px] sm:max-w-[460px] lg:max-w-[500px] mx-auto">
                  {/* Pieza 1: Nombre del producto desciende y se encaja arriba */}
                  <h2
                    className="mb-2 sm:mb-3 font-display text-3xl sm:text-5xl lg:text-6xl font-bold uppercase text-white leading-[0.95] tracking-tight"
                    style={
                      isMobile
                        ? undefined
                        : {
                            transform: shown
                              ? 'translate3d(0, 0, 0)'
                              : `translate3d(${48 * visualDir}px, -36px, 0)`,
                            opacity: shown ? 1 : 0,
                            transition: `transform 0.85s ${EASE} 40ms, opacity 0.7s ease-out 40ms`,
                            willChange: 'transform, opacity',
                          }
                    }
                  >
                    {product.name}
                  </h2>

                  {/* Pieza 2: Marco con escuadras arquitectónicas que se ensamblan en 3D */}
                  <div
                    className="relative group"
                    style={
                      isMobile
                        ? undefined
                        : {
                            transform: shown
                              ? 'perspective(1200px) translate3d(0, 0, 0) rotateY(0deg) scale(1)'
                              : `perspective(1200px) translate3d(${140 * visualDir}px, 32px, 0) rotateY(${-12 * visualDir}deg) scale(0.9)`,
                            opacity: shown ? 1 : 0,
                            transition: `transform 1.05s ${EASE} 140ms, opacity 0.85s ease-out 140ms`,
                            willChange: 'transform, opacity',
                          }
                    }
                  >
                    {/* Escuadras decorativas que encuadran el producto al construirse (solo escritorio) */}
                    {!isMobile && (
                      <>
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute -top-2 -left-2 w-6 h-6 border-t-2 border-l-2 border-[var(--accent)] z-20"
                          style={{
                            transform: shown ? 'translate3d(0,0,0)' : 'translate3d(-18px,-18px,0)',
                            opacity: shown ? 1 : 0,
                            transition: `transform 0.8s ${EASE} 300ms, opacity 0.6s ease-out 300ms`,
                          }}
                        />
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute -top-2 -right-2 w-6 h-6 border-t-2 border-r-2 border-[var(--accent)] z-20"
                          style={{
                            transform: shown ? 'translate3d(0,0,0)' : 'translate3d(18px,-18px,0)',
                            opacity: shown ? 1 : 0,
                            transition: `transform 0.8s ${EASE} 340ms, opacity 0.6s ease-out 340ms`,
                          }}
                        />
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute -bottom-2 -left-2 w-6 h-6 border-b-2 border-l-2 border-[var(--accent)] z-20"
                          style={{
                            transform: shown ? 'translate3d(0,0,0)' : 'translate3d(-18px,18px,0)',
                            opacity: shown ? 1 : 0,
                            transition: `transform 0.8s ${EASE} 380ms, opacity 0.6s ease-out 380ms`,
                          }}
                        />
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => onOpenProduct(product)}
                      className="chamfer-card shine-hover relative w-full aspect-[5/4] sm:aspect-square block rounded-lg border border-[#f6efe6]/20 bg-[var(--bg-elevated)] overflow-hidden p-4 sm:p-10 transition-all duration-500 hover:border-[var(--accent)]/70 hover:-translate-y-1 hover:shadow-[0_30px_70px_rgba(0,0,0,0.45)] cursor-pointer focus:outline-none shadow-xl"
                      aria-label={`Ver detalles de ${product.name}`}
                    >
                      <span className="absolute top-5 left-5 font-display text-xs font-bold tracking-[0.22em] text-white/45">
                        {product.indexLabel} / {String(products.length).padStart(2, '0')}
                      </span>

                      {product.badge && (
                        <span className="absolute top-5 right-5 px-3 py-1 rounded text-[10px] font-extrabold tracking-[0.18em] uppercase bg-[var(--accent)] text-[#1c1410]">
                          {product.badge}
                        </span>
                      )}

                      <img
                        key={photos[activePhotoIdx]}
                        src={photos[activePhotoIdx]}
                        alt={`${product.name} — foto ${activePhotoIdx + 1}`}
                        loading={index === 0 ? 'eager' : 'lazy'}
                        className="w-full h-full object-contain transition-transform duration-700 ease-out group-hover:scale-[1.05] animate-fade-in"
                      />

                      <div className="absolute bottom-5 left-5 text-left">
                        <p className="text-[11px] font-bold tracking-[0.16em] uppercase text-[var(--accent)]">
                          Foto {activePhotoIdx + 1} / {photos.length}
                        </p>
                      </div>
                    </button>

                    {/* Solo flechas para cambiar de foto */}
                    {photos.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setProductPhoto(
                              product.id,
                              (activePhotoIdx - 1 + photos.length) % photos.length
                            );
                          }}
                          aria-label={`Foto anterior de ${product.name}`}
                          className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-md bg-[var(--olive-deep)]/85 border border-[#f6efe6]/25 text-white hover:border-[var(--accent)] hover:text-[var(--accent)] flex items-center justify-center shadow-lg transition-colors cursor-pointer"
                        >
                          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                            <path d="m15 18-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </button>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setProductPhoto(product.id, (activePhotoIdx + 1) % photos.length);
                          }}
                          aria-label={`Foto siguiente de ${product.name}`}
                          className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-md bg-[var(--olive-deep)]/85 border border-[#f6efe6]/25 text-white hover:border-[var(--accent)] hover:text-[var(--accent)] flex items-center justify-center shadow-lg transition-colors cursor-pointer"
                        >
                          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                            <path d="m9 18 6-6-6-6" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </button>
                      </>
                    )}

                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-1 right-1 w-9 h-9 rounded bg-[var(--accent)] text-[#1c1410] flex items-center justify-center shadow-lg transition-transform duration-300 group-hover:scale-110"
                    >
                      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <path d="M7 17 17 7M9 7h8v8" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                  </div>
                </div>
              </div>

              {/* Columna de Información: Mini resumen + Opciones + Precio en grande */}
              <div className={`lg:col-span-6 max-w-[360px] sm:max-w-[460px] lg:max-w-none mx-auto w-full ${isReversed ? 'lg:order-2' : 'lg:order-1'}`}>

                {/* Mini resumen breve (más corto que la ficha completa) */}
                <div
                  className="mb-3 sm:mb-4"
                  style={
                    isMobile
                      ? undefined
                      : {
                          transform: shown
                            ? 'translate3d(0, 0, 0)'
                            : `translate3d(${60 * textDir}px, 14px, 0)`,
                          opacity: shown ? 1 : 0,
                          transition: `transform 0.8s ${EASE} 180ms, opacity 0.7s ease-out 180ms`,
                        }
                  }
                >
                  <p className="text-sm sm:text-base text-[#fbf3e4]/80 leading-snug line-clamp-2">
                    {product.subtitle}
                  </p>
                  <button
                    type="button"
                    onClick={() => onOpenProduct(product)}
                    className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--accent)] hover:underline cursor-pointer"
                  >
                    <span>Ver ficha completa</span>
                    <span aria-hidden="true">→</span>
                  </button>
                </div>

                {/* Selector interactivo de opciones/variantes sin abrir la ficha */}
                {product.variants && product.variants.length > 0 && (
                  <div
                    className="mt-0 lg:mt-2"
                    style={
                      isMobile
                        ? undefined
                        : {
                            transform: shown
                              ? 'translate3d(0, 0, 0)'
                              : `translate3d(${90 * textDir}px, 0, 0)`,
                            opacity: shown ? 1 : 0,
                            transition: `transform 0.9s ${EASE} 440ms, opacity 0.8s ease-out 440ms`,
                          }
                    }
                  >
                    <p className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.18em] text-white/55 mb-1.5">
                      Elige tu opción:
                    </p>
                    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                      {product.variants.map((variant, vIdx) => {
                        const active = selectedVariant === variant.name;
                        return (
                          <button
                            key={variant.name}
                            type="button"
                            onClick={() => setProductVariant(product.id, variant.name)}
                            style={
                              isMobile
                                ? undefined
                                : {
                                    transform: shown
                                      ? 'translate3d(0, 0, 0) scale(1)'
                                      : `translate3d(${36 * textDir}px, 14px, 0) scale(0.88)`,
                                    opacity: shown ? 1 : 0,
                                    transition: `transform 0.7s ${EASE} ${260 + vIdx * 75}ms, opacity 0.6s ease-out ${260 + vIdx * 75}ms`,
                                  }
                            }
                            className={`inline-flex items-center gap-1.5 px-3 py-1 sm:px-3.5 sm:py-1.5 rounded text-xs font-semibold border cursor-pointer ${
                              active
                                ? 'border-[var(--accent)] bg-[var(--accent)] text-[#1c1410]'
                                : 'border-white/20 bg-white/[0.04] text-white/80 hover:border-white/45'
                            }`}
                          >
                            {variant.colorHex && (
                              <span
                                className="w-2.5 h-2.5 rounded-full border border-black/25 shrink-0"
                                style={{ backgroundColor: variant.colorHex }}
                              />
                            )}
                            <span>{variant.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Pieza 4: Línea divisoria que se dibuja + Precio + Controles encajando desde abajo */}
                <div className="relative mt-3.5 sm:mt-6 pt-3 sm:pt-5 flex flex-wrap items-center justify-between gap-3">
                  <span
                    aria-hidden="true"
                    className="absolute top-0 inset-x-0 h-[1px] bg-white/20"
                    style={
                      isMobile
                        ? undefined
                        : {
                            transform: shown ? 'scaleX(1)' : 'scaleX(0)',
                            transformOrigin: textDir < 0 ? 'left' : 'right',
                            transition: `transform 0.85s ${EASE} 360ms`,
                          }
                    }
                  />
                  <div
                    className="flex items-baseline gap-2"
                    style={
                      isMobile
                        ? undefined
                        : {
                            transform: shown ? 'translate3d(0, 0, 0) scale(1)' : 'translate3d(0, 28px, 0) scale(0.9)',
                            opacity: shown ? 1 : 0,
                            transition: `transform 0.85s ${EASE} 420ms, opacity 0.75s ease-out 420ms`,
                          }
                    }
                  >
                    <span className="font-display text-4xl sm:text-6xl font-bold text-[var(--accent)]">
                      {siteConfig.commerce.currencySymbol}
                      {(product.price * selectedQty).toLocaleString('es-CL')}
                    </span>
                    {product.compareAtPrice && (
                      <span className="text-sm line-through text-white/40">
                        {siteConfig.commerce.currencySymbol}
                        {(product.compareAtPrice * selectedQty).toLocaleString('es-CL')}
                      </span>
                    )}
                    <span className="text-[11px] font-bold uppercase tracking-wider text-white/45">
                      {siteConfig.commerce.currencyCode}
                    </span>
                  </div>

                  <div
                    className="flex flex-wrap items-center gap-2.5"
                    style={
                      isMobile
                        ? undefined
                        : {
                            transform: shown ? 'translate3d(0, 0, 0)' : 'translate3d(110px, 0, 0)',
                            opacity: shown ? 1 : 0,
                            transition: `transform 0.95s ${EASE} 480ms, opacity 0.85s ease-out 480ms`,
                          }
                    }
                  >
                    {siteConfig.features.enableCart && (
                      <div className="inline-flex items-center rounded-xl border border-white/20 bg-white/[0.05] p-1">
                        <button
                          type="button"
                          onClick={() => changeProductQty(product.id, -1)}
                          aria-label={`Disminuir cantidad de ${product.name}`}
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-white hover:bg-white/10 transition-colors cursor-pointer font-bold"
                        >
                          -
                        </button>
                        <span className="w-7 text-center text-sm font-bold text-white">
                          {selectedQty}
                        </span>
                        <button
                          type="button"
                          onClick={() => changeProductQty(product.id, 1)}
                          aria-label={`Aumentar cantidad de ${product.name}`}
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-white hover:bg-white/10 transition-colors cursor-pointer font-bold"
                        >
                          +
                        </button>
                      </div>
                    )}

                    {siteConfig.features.enableCart ? (
                      <button
                        type="button"
                        onClick={() => {
                          onQuickAdd(product, selectedVariant, selectedQty);
                          setQtyMap((prev) => ({ ...prev, [product.id]: 1 }));
                        }}
                        className="btn-add-order px-5 py-3 rounded-xl inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-extrabold uppercase tracking-wider bg-[var(--accent)] text-[#1c1410] cursor-pointer shadow-lg"
                      >
                        <span className="btn-add-order__icon" aria-hidden="true">
                          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8">
                            <path d="M12 5v14M5 12h14" strokeLinecap="round" />
                          </svg>
                        </span>
                        <span>{siteConfig.commerce.addToCartLabel}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onWhatsAppDirect(product, selectedVariant)}
                        className="px-5 py-3 rounded-xl text-xs sm:text-sm font-extrabold uppercase tracking-wider bg-[var(--accent)] text-[#1c1410] hover:brightness-95 active:scale-[0.98] transition-all cursor-pointer shadow-lg"
                      >
                        {siteConfig.commerce.directBuyLabel}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onOpenProduct(product)}
                      className="px-4 py-3 rounded-xl text-xs font-bold uppercase tracking-wider border border-white/25 hover:border-white text-white/85 transition-colors cursor-pointer"
                    >
                      Ver ficha
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
}
