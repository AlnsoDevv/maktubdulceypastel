import { useEffect, useRef, useState } from 'react';
import type { Product } from '../data/products';
import { siteConfig } from '../config/site.config';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, variantName: string) => void;
  onWhatsAppDirect: (product: Product, variantName: string) => void;
}

export function ProductModal({
  product,
  onClose,
  onAddToCart,
  onWhatsAppDirect,
}: ProductModalProps) {
  const [renderProduct, setRenderProduct] = useState<Product | null>(product);
  const [selectedVariant, setSelectedVariant] = useState<string>('');
  const [closing, setClosing] = useState(false);
  const closeTimerRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    window.clearTimeout(closeTimerRef.current);

    if (product) {
      setRenderProduct(product);
      setSelectedVariant(product.variants?.[0]?.name || '');
      setClosing(false);
      return;
    }

    setClosing(true);
    closeTimerRef.current = window.setTimeout(() => {
      setRenderProduct(null);
      setClosing(false);
    }, 280);

    return () => window.clearTimeout(closeTimerRef.current);
  }, [product]);

  if (!renderProduct) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-black/75 backdrop-blur-md ${
          closing ? 'animate-backdrop-out' : 'animate-backdrop-in'
        }`}
      />

      <div
        className={`relative z-10 w-full max-w-4xl max-h-[90svh] overflow-y-auto rounded-[2rem] border border-[var(--border-strong)] bg-[var(--bg-elevated)] shadow-[0_40px_120px_rgba(0,0,0,0.65)] ${
          closing ? 'animate-modal-out' : 'animate-modal-in'
        }`}
      >
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-[var(--accent)] to-transparent" />

        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full flex items-center justify-center border border-[var(--border)] bg-[var(--bg)]/80 text-[var(--text-muted)] hover:text-[var(--text)] hover:border-[var(--border-strong)] hover:rotate-90 transition-all duration-300 cursor-pointer"
          aria-label="Cerrar detalle"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 6 6 18M6 6l12 12" strokeLinecap="round" />
          </svg>
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Imagen */}
          <div className="md:col-span-6 p-8 flex flex-col items-center justify-center bg-[var(--bg)]/50 border-b md:border-b-0 md:border-r border-[var(--border)] relative overflow-hidden">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-80"
              style={{
                background: `radial-gradient(circle at 50% 45%, ${renderProduct.accentGlow} 0%, transparent 68%)`,
              }}
            />
            {renderProduct.badge && (
              <span className="absolute top-5 left-5 z-10 px-3 py-1 rounded-full text-[11px] font-semibold bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)]/30">
                {renderProduct.badge}
              </span>
            )}
            <img
              src={renderProduct.image}
              alt={renderProduct.name}
              className="relative z-10 w-full max-w-[340px] aspect-square object-contain drop-shadow-2xl"
            />
          </div>

          {/* Detalles */}
          <div className="md:col-span-6 p-6 sm:p-8 flex flex-col">
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[var(--accent)]">
              {renderProduct.category}
            </p>

            <h2
              id="modal-title"
              className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-[var(--text)]"
            >
              {renderProduct.name}
            </h2>

            <p className="mt-1 text-sm text-[var(--text-muted)]">{renderProduct.subtitle}</p>

            <div className="mt-4 flex items-baseline gap-2.5">
              <span className="font-display text-2xl sm:text-3xl font-bold text-[var(--text)]">
                {siteConfig.commerce.currencySymbol}
                {renderProduct.price.toLocaleString('es-CL')}
              </span>
              {renderProduct.compareAtPrice && (
                <span className="text-sm line-through text-[var(--text-subtle)]">
                  {siteConfig.commerce.currencySymbol}
                  {renderProduct.compareAtPrice.toLocaleString('es-CL')}
                </span>
              )}
              <span className="text-xs uppercase tracking-wider text-[var(--text-subtle)]">
                {siteConfig.commerce.currencyCode}
              </span>
            </div>

            <p className="mt-4 text-sm text-[var(--text-muted)] leading-relaxed">
              {renderProduct.fullDescription}
            </p>

            {renderProduct.variants && renderProduct.variants.length > 0 && (
              <div className="mt-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-subtle)] mb-2.5">
                  Opción:{' '}
                  <span className="text-[var(--text)] normal-case font-medium">
                    {selectedVariant}
                  </span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {renderProduct.variants.map((v) => {
                    const active = selectedVariant === v.name;
                    return (
                      <button
                        key={v.name}
                        type="button"
                        onClick={() => setSelectedVariant(v.name)}
                        className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-medium border transition-all duration-300 hover:-translate-y-0.5 cursor-pointer ${
                          active
                            ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text)] shadow-sm'
                            : 'border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-muted)] hover:border-[var(--border-strong)]'
                        }`}
                      >
                        {v.colorHex && (
                          <span
                            className="w-3 h-3 rounded-full border border-white/20"
                            style={{ backgroundColor: v.colorHex }}
                          />
                        )}
                        <span>{v.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="mt-5 pt-5 border-t border-[var(--border)]">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-subtle)] mb-2.5">
                Especificaciones
              </p>
              <ul className="space-y-1.5 text-xs sm:text-sm text-[var(--text-muted)]">
                {renderProduct.specs.map((spec) => (
                  <li key={spec} className="flex items-start gap-2">
                    <span className="text-[var(--accent)] mt-0.5">•</span>
                    <span>{spec}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-7 pt-5 border-t border-[var(--border)] flex flex-col sm:flex-row gap-3">
              {siteConfig.features.enableCart ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      onAddToCart(renderProduct, selectedVariant);
                      onClose();
                    }}
                    className="flex-1 px-5 py-3 rounded-full text-sm font-semibold bg-[var(--accent)] text-[var(--accent-contrast)] hover:opacity-95 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] transition-all duration-300 cursor-pointer shadow-lg shadow-[var(--accent)]/20"
                  >
                    {siteConfig.commerce.addToCartLabel}
                  </button>
                  <button
                    type="button"
                    onClick={() => onWhatsAppDirect(renderProduct, selectedVariant)}
                    className="px-5 py-3 rounded-full text-sm font-medium border border-[var(--border-strong)] hover:bg-[var(--bg-card-hover)] hover:-translate-y-0.5 active:translate-y-0 text-[var(--text)] transition-all duration-300 cursor-pointer"
                  >
                    WhatsApp directo
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => onWhatsAppDirect(renderProduct, selectedVariant)}
                  className="flex-1 px-5 py-3 rounded-full text-sm font-semibold bg-[var(--accent)] text-[var(--accent-contrast)] hover:opacity-95 transition-opacity cursor-pointer"
                >
                  {siteConfig.commerce.directBuyLabel}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
