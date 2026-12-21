import { useEffect, useState } from 'react';
import { siteConfig } from '../config/site.config';

export type DeliveryMethod = 'metro-grecia' | 'retiro-maktub';

export const DELIVERY_LABELS: Record<DeliveryMethod, string> = {
  'metro-grecia': 'Entrega en Metro Grecia',
  'retiro-maktub': 'Retiro en Maktub (Peñalolén)',
};

export interface CartItem {
  id: string;
  name: string;
  price: number;
  image: string;
  variant: string;
  qty: number;
}

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  deliveryMethod: DeliveryMethod;
  onChangeDelivery: (method: DeliveryMethod) => void;
  onClose: () => void;
  onUpdateQty: (index: number, delta: number) => void;
  onCheckoutWhatsApp: () => void;
}

export function CartDrawer({
  isOpen,
  items,
  deliveryMethod,
  onChangeDelivery,
  onClose,
  onUpdateQty,
  onCheckoutWhatsApp,
}: CartDrawerProps) {
  const [mounted, setMounted] = useState(isOpen);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setMounted(true);
      setClosing(false);
      return;
    }

    if (!mounted) return;

    setClosing(true);
    const timer = window.setTimeout(() => {
      setMounted(false);
      setClosing(false);
    }, 300);

    return () => window.clearTimeout(timer);
  }, [isOpen, mounted]);

  if (!siteConfig.features.enableCart || !mounted) return null;

  const totalPrice = items.reduce((acc, item) => acc + item.price * item.qty, 0);

  const whatsappPreviewText =
    items.length > 0
      ? `${siteConfig.commerce.whatsappGreeting}\n\n${items
          .map((item) => {
            const v = item.variant ? ` (${item.variant})` : '';
            return `• ${item.qty}x ${item.name}${v} (${siteConfig.commerce.currencySymbol}${item.price.toLocaleString('es-CL')} c/u) — ${siteConfig.commerce.currencySymbol}${(
              item.price * item.qty
            ).toLocaleString('es-CL')}`;
          })
          .join('\n')}\n\nModalidad: ${DELIVERY_LABELS[deliveryMethod]}\nTotal estimado: ${siteConfig.commerce.currencySymbol}${totalPrice.toLocaleString(
          'es-CL'
        )} ${siteConfig.commerce.currencyCode}\n(Sujeto a confirmación con catálogo web oficial)`
      : '';

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Resumen de pedido">
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-black/70 touch-none ${
          closing ? 'animate-backdrop-out' : 'animate-backdrop-in'
        }`}
      />

      <aside
        className={`absolute right-0 top-0 bottom-0 w-full max-w-md bg-[var(--bg-elevated)] border-l border-[var(--border-strong)] shadow-[-30px_0_90px_rgba(0,0,0,0.55)] flex flex-col ${
          closing ? 'animate-drawer-out' : 'animate-drawer-in'
        }`}
      >
        <div className="h-1 shrink-0 bg-gradient-to-r from-transparent via-[var(--accent)] to-transparent" />

        <div className="px-6 py-5 border-b border-[var(--border)] flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-[var(--text)]">Tu pedido</h2>
            <p className="text-xs text-[var(--text-subtle)]">
              Se enviará el resumen listo por WhatsApp
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full flex items-center justify-center border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)] hover:rotate-90 hover:border-[var(--border-strong)] transition-all duration-300 cursor-pointer"
            aria-label="Cerrar pedido"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6 6 18M6 6l12 12" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain p-6 space-y-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-16">
              <span className="w-14 h-14 rounded-2xl bg-[var(--bg)] border border-[var(--border)] flex items-center justify-center text-[var(--text-subtle)] mb-4">
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M6 8h12l-1 12H7L6 8Z" strokeLinejoin="round" />
                  <path d="M9 8V6a3 3 0 0 1 6 0v2" strokeLinecap="round" />
                </svg>
              </span>
              <p className="text-sm font-medium text-[var(--text)]">Tu pedido está vacío</p>
              <p className="mt-1 text-xs text-[var(--text-muted)] max-w-[240px]">
                Agrega productos y te armamos el mensaje listo para WhatsApp.
              </p>
            </div>
          ) : (
            items.map((item, idx) => (
              <div
                key={`${item.id}-${item.variant}`}
                className="flex items-center gap-3.5 p-3 rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] transition-colors duration-300 hover:border-[var(--border-strong)]"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-16 h-16 rounded-xl object-contain bg-[var(--bg)] p-1.5 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-[var(--text)] truncate">
                    {item.name}
                  </p>
                  {item.variant && (
                    <p className="text-xs text-[var(--text-subtle)]">{item.variant}</p>
                  )}
                  <p className="mt-1 text-sm font-bold text-[var(--accent)]">
                    {siteConfig.commerce.currencySymbol}
                    {(item.price * item.qty).toLocaleString('es-CL')}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onUpdateQty(idx, -1)}
                    className="w-7 h-7 rounded-full border border-[var(--border)] text-xs text-[var(--text)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer"
                    aria-label="Quitar uno"
                  >
                    -
                  </button>
                  <span className="w-5 text-center text-xs font-semibold text-[var(--text)]">
                    {item.qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => onUpdateQty(idx, 1)}
                    className="w-7 h-7 rounded-full border border-[var(--border)] text-xs text-[var(--text)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer"
                    aria-label="Agregar uno"
                  >
                    +
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="p-6 border-t border-[var(--border)] bg-[var(--bg)]/50 space-y-4">
          {items.length > 0 && (
            <>
              {/* Selector de entrega: Metro Grecia o Retiro en Maktub */}
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--text-subtle)] mb-2">
                  ¿Cómo recibes tu pedido?
                </p>
                <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Modalidad de entrega">
                  {(
                    [
                      { id: 'metro-grecia', icon: '🚇', title: 'Metro Grecia', sub: 'Entrega en estación' },
                      { id: 'retiro-maktub', icon: '🏠', title: 'Retiro en Maktub', sub: 'Domicilio Peñalolén' },
                    ] as const
                  ).map((opt) => {
                    const active = deliveryMethod === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => onChangeDelivery(opt.id)}
                        className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                          active
                            ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text)]'
                            : 'border-[var(--border)] bg-[var(--bg-card)] text-[var(--text-muted)] hover:border-[var(--border-strong)]'
                        }`}
                      >
                        <p className="text-xs font-bold flex items-center gap-1.5">
                          <span>{opt.icon}</span>
                          <span>{opt.title}</span>
                        </p>
                        <p className="text-[10px] opacity-75 mt-0.5">{opt.sub}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-2xl border border-[#25D366]/30 bg-[#0b2a1c]/80 p-3.5 text-left">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#6ee7b7]">
                    Vista previa WhatsApp
                  </span>
                  <span className="text-[10px] text-[#6ee7b7]/75">✓✓</span>
                </div>
                <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-[#ecfdf5]/90 max-h-32 overflow-y-auto">
                  {whatsappPreviewText}
                </pre>
              </div>
            </>
          )}

          <div className="flex items-center justify-between text-base">
            <span className="text-[var(--text-muted)]">Total estimado</span>
            <span className="font-display text-xl font-bold text-[var(--text)]">
              {siteConfig.commerce.currencySymbol}
              {totalPrice.toLocaleString('es-CL')}
            </span>
          </div>

          <p className="text-[11px] text-[var(--text-muted)] flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg-card)]">
            <span className="font-semibold text-[var(--text)]">Métodos de pago</span>
            <span>Transferencia bancaria y Efectivo</span>
          </p>

          <button
            type="button"
            disabled={items.length === 0}
            onClick={onCheckoutWhatsApp}
            className="w-full py-3.5 px-5 rounded-full text-sm font-semibold bg-[var(--accent)] text-[var(--accent-contrast)] hover:opacity-95 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.99] disabled:opacity-40 disabled:hover:translate-y-0 disabled:cursor-not-allowed transition-all duration-300 cursor-pointer flex items-center justify-center gap-2 shadow-lg shadow-[var(--accent)]/15"
          >
            <span>Enviar pedido por WhatsApp</span>
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M5 12h14m-6-6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </aside>
    </div>
  );
}
