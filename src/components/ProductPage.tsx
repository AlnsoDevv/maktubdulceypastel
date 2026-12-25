import { useEffect, useState } from 'react';
import { products, type Product } from '../data/products';
import { siteConfig } from '../config/site.config';
import { navigateTo, productPath } from '../lib/router';
import { TopoBackdrop } from './TopoBackdrop';

interface ProductPageProps {
  product: Product;
  onBack: () => void;
  onAddToCart: (product: Product, variantName?: string, qty?: number) => void;
  onWhatsAppDirect: (product: Product, variantName?: string) => void;
  onOpenProduct: (product: Product) => void;
  onOpenCart: () => void;
}

const priceFormatter = new Intl.NumberFormat('es-CL');

export function ProductPage({
  product,
  onBack,
  onAddToCart,
  onWhatsAppDirect,
  onOpenProduct,
  onOpenCart,
}: ProductPageProps) {
  const [selectedVariant, setSelectedVariant] = useState(product.variants?.[0]?.name ?? '');
  const [qty, setQty] = useState(1);
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);

  const photos =
    product.gallery && product.gallery.length > 0 ? product.gallery : [product.image];

  useEffect(() => {
    setActivePhotoIdx(0);
    setSelectedVariant(product.variants?.[0]?.name ?? '');
    setQty(1);
  }, [product.id]);

  const related = products.filter((item) => item.id !== product.id).slice(0, 3);

  return (
    <div className="relative min-h-screen bg-[var(--olive-deep)] text-[#fbf3e4] pb-20 transition-colors duration-300">
      <TopoBackdrop strokeColor="#f6efe6" opacity={0.05} />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-20 sm:pt-24">
        {/* Migas de pan */}
        <nav aria-label="Ruta de navegación" className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-white/45">
          <a
            href="/"
            onClick={(event) => {
              event.preventDefault();
              onBack();
            }}
            className="hover:text-[var(--accent)] transition-colors"
          >
            Inicio
          </a>
          <span aria-hidden="true">/</span>
          <button type="button" onClick={onBack} className="uppercase tracking-[0.16em] hover:text-[var(--accent)] transition-colors cursor-pointer">
            {product.category}
          </button>
          <span aria-hidden="true">/</span>
          <span aria-current="page" className="text-white/80">
            {product.name}
          </span>
        </nav>

        <button
          type="button"
          onClick={onBack}
          className="mt-4 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-white/60 hover:text-[var(--accent)] transition-colors cursor-pointer"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
            <path d="M19 12H5m6-6-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Volver al menú
        </button>

        {/* Producto */}
        <div className="mt-4 sm:mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start animate-fade-up">
          <div className="relative lg:col-span-5 max-w-[360px] lg:max-w-none mx-auto w-full">
            <div className="relative aspect-[4/3] rounded-lg border border-[#f6efe6]/15 bg-[var(--bg-elevated)] overflow-hidden p-5 sm:p-7 shadow-xl">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background: `radial-gradient(circle at 50% 45%, ${product.accentGlow} 0%, transparent 68%)`,
                }}
              />
              <span className="absolute top-4 left-4 font-display text-xs font-bold tracking-[0.22em] text-white/45">
                {product.indexLabel} / {String(products.length).padStart(2, '0')}
              </span>
              {product.badge && (
                <span className="absolute top-4 right-4 px-2.5 py-0.5 rounded text-[10px] font-extrabold tracking-[0.18em] uppercase bg-[var(--accent)] text-[#1c1410]">
                  {product.badge}
                </span>
              )}
              <img
                key={photos[activePhotoIdx]}
                src={photos[activePhotoIdx]}
                alt={`${product.name} — foto ${activePhotoIdx + 1}`}
                className="relative z-10 w-full h-full object-contain animate-fade-in"
              />

              {/* Controles de galería (solo flechas + contador) */}
              {photos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setActivePhotoIdx((i) => (i - 1 + photos.length) % photos.length)
                    }
                    aria-label="Foto anterior"
                    className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-md bg-[#2a140b]/85 border border-[#f6efe6]/20 text-white hover:border-[var(--accent)] hover:text-[var(--accent)] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                      <path d="m15 18-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActivePhotoIdx((i) => (i + 1) % photos.length)}
                    aria-label="Foto siguiente"
                    className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-md bg-[#2a140b]/85 border border-[#f6efe6]/20 text-white hover:border-[var(--accent)] hover:text-[var(--accent)] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                      <path d="m9 18 6-6-6-6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                  <span className="absolute bottom-3.5 right-3.5 z-20 px-2.5 py-0.5 rounded bg-[#2a140b]/85 border border-white/15 text-[11px] font-bold tracking-wider text-white/80">
                    {activePhotoIdx + 1} / {photos.length}
                  </span>
                </>
              )}
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2 text-center">
              {[
                { title: 'Hecho a pedido', detail: 'Horneado fresco' },
                { title: 'Metro Grecia', detail: 'O retiro Peñalolén' },
                { title: 'Pago directo', detail: 'Transferencia / Efectivo' },
              ].map((item) => (
                <div key={item.title} className="rounded border border-white/10 bg-white/[0.03] px-2 py-2">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--accent)]">{item.title}</p>
                  <p className="mt-0.5 text-[10px] text-white/55">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center gap-3">
              <span className="px-2.5 py-0.5 rounded bg-[var(--accent)] text-[#1c1410] text-[10px] font-extrabold tracking-[0.2em] uppercase">
                {product.category}
              </span>
              <span className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider ${product.inStock ? 'text-emerald-300' : 'text-white/45'}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${product.inStock ? 'bg-emerald-300' : 'bg-white/40'}`} />
                {product.inStock ? 'Disponible' : 'Agotado'}
              </span>
            </div>

            <h1 className="mt-2.5 font-display text-3xl sm:text-5xl font-bold uppercase leading-[0.96] text-white">
              {product.name}
            </h1>

            <div className="mt-3 flex items-baseline gap-3">
              <span className="font-display text-3xl sm:text-4xl font-bold text-[var(--accent)]">
                {siteConfig.commerce.currencySymbol}
                {priceFormatter.format(product.price * qty)}
              </span>
              {product.compareAtPrice && (
                <span className="text-sm line-through text-white/40">
                  {siteConfig.commerce.currencySymbol}
                  {priceFormatter.format(product.compareAtPrice * qty)}
                </span>
              )}
              <span className="text-[11px] font-bold uppercase tracking-wider text-white/45">
                {siteConfig.commerce.currencyCode}
              </span>
            </div>

            <p className="mt-3 text-sm text-white/75 leading-relaxed">
              {product.fullDescription}
            </p>

            {/* Checks en una sola línea compacta */}
            <ul className="mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-1.5">
              {product.specs.map((spec) => (
                <li key={spec} className="inline-flex items-center gap-1.5 text-xs text-white/80">
                  <svg className="w-3.5 h-3.5 text-[var(--accent)] shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true">
                    <path d="m5 12 4 4L19 6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <span>{spec}</span>
                </li>
              ))}
            </ul>

            {product.variants && product.variants.length > 0 && (
              <div className="mt-5">
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/50">
                  Opción: <span className="text-white">{selectedVariant}</span>
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {product.variants.map((variant) => {
                    const isSelected = selectedVariant === variant.name;
                    return (
                      <button
                        key={variant.name}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setSelectedVariant(variant.name)}
                        className={`inline-flex items-center gap-2 px-3.5 py-2 rounded text-xs font-bold border transition-all duration-300 cursor-pointer ${
                          isSelected
                            ? 'border-[var(--accent)] bg-[var(--accent)] text-[#1c1410]'
                            : 'border-white/15 bg-white/[0.03] text-white/75 hover:border-white/35 hover:text-white'
                        }`}
                      >
                        {variant.colorHex && (
                          <span
                            aria-hidden="true"
                            className="w-3 h-3 rounded-full border border-black/25"
                            style={{ backgroundColor: variant.colorHex }}
                          />
                        )}
                        {variant.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <div className="flex items-center rounded border border-white/15 bg-white/[0.03]">
                <button
                  type="button"
                  onClick={() => setQty((value) => Math.max(1, value - 1))}
                  disabled={qty <= 1}
                  className="w-10 h-11 flex items-center justify-center text-white/70 hover:text-white disabled:opacity-30 transition-colors cursor-pointer disabled:cursor-not-allowed"
                  aria-label="Quitar una unidad"
                >
                  −
                </button>
                <span className="w-8 text-center text-sm font-bold" aria-live="polite">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((value) => Math.min(20, value + 1))}
                  disabled={qty >= 20}
                  className="w-10 h-11 flex items-center justify-center text-white/70 hover:text-white disabled:opacity-30 transition-colors cursor-pointer disabled:cursor-not-allowed"
                  aria-label="Agregar una unidad"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                onClick={() => onAddToCart(product, selectedVariant, qty)}
                disabled={!product.inStock}
                className="btn-add-order flex-1 min-w-[180px] px-6 py-3.5 rounded inline-flex items-center justify-center gap-2 text-xs sm:text-sm font-extrabold uppercase tracking-wider bg-[var(--accent)] text-[#1c1410] disabled:opacity-40 disabled:cursor-not-allowed shadow-lg cursor-pointer"
              >
                <span className="btn-add-order__icon" aria-hidden="true">
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8">
                    <path d="M12 5v14M5 12h14" strokeLinecap="round" />
                  </svg>
                </span>
                <span>{siteConfig.commerce.addToCartLabel}</span>
              </button>

              <button
                type="button"
                onClick={onOpenCart}
                className="px-5 py-3.5 rounded text-xs sm:text-sm font-bold uppercase tracking-wider border border-white/20 hover:border-white text-white transition-all cursor-pointer"
              >
                Ver carrito
              </button>
            </div>

            <button
              type="button"
              onClick={() => onWhatsAppDirect(product, selectedVariant)}
              className="mt-3 w-full px-6 py-3 rounded text-xs sm:text-sm font-bold uppercase tracking-wider border border-[var(--accent)]/45 text-[var(--accent)] hover:bg-[var(--accent)]/10 transition-colors cursor-pointer inline-flex items-center justify-center gap-2"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
                <path d="M21 12a8.5 8.5 0 0 1-12.6 7.5L3 21l1.5-5.4A8.5 8.5 0 1 1 21 12Z" strokeLinejoin="round" />
              </svg>
              {siteConfig.commerce.directBuyLabel}
            </button>
          </div>
        </div>

        {/* Relacionados */}
        {related.length > 0 && (
          <section className="mt-14">
            <div className="flex items-end justify-between gap-4 border-t border-white/10 pt-8">
              <h2 className="font-display text-2xl sm:text-3xl font-bold uppercase text-white">
                También te puede gustar
              </h2>
              <button
                type="button"
                onClick={onBack}
                className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/50 hover:text-[var(--accent)] transition-colors cursor-pointer"
              >
                Ver todo el menú
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-5">
              {related.map((item) => (
                <a
                  key={item.id}
                  href={productPath(item.id)}
                  onClick={(event) => {
                    event.preventDefault();
                    onOpenProduct(item);
                  }}
                  className="group rounded-lg border border-white/10 bg-[#3d1d10] overflow-hidden hover:border-[var(--accent)]/70 transition-all"
                >
                  <div className="relative aspect-[4/3] bg-[#2a140b] p-6 flex items-center justify-center overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.name}
                      loading="lazy"
                      className="relative z-10 w-full h-full object-contain transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-4">
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[var(--accent)]">
                      {item.category}
                    </p>
                    <p className="mt-1 font-display text-lg font-bold uppercase text-white group-hover:text-[var(--accent)] transition-colors">
                      {item.name}
                    </p>
                    <p className="mt-1 text-sm font-bold text-white/80">
                      {siteConfig.commerce.currencySymbol}
                      {priceFormatter.format(item.price)}
                    </p>
                  </div>
                </a>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Enlace de regreso */}
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 mt-12">
        <a
          href="/"
          onClick={(event) => {
            event.preventDefault();
            navigateTo('/');
          }}
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-white/50 hover:text-[var(--accent)] transition-colors"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
            <path d="M19 12H5m6-6-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Volver al inicio
        </a>
      </div>
    </div>
  );
}
