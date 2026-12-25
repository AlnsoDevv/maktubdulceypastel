import { siteConfig } from '../config/site.config';

interface WhatsAppFloatProps {
  cartCount: number;
  onOpenCart: () => void;
}

/**
 * Botones flotantes (Carrito + WhatsApp):
 * - En reposo (y en celular): solo círculo con el ícono para no tapar contenido.
 * - En escritorio al pasar el mouse: se expande suavemente revelando "Carrito" o "Consulta aquí".
 */
export function WhatsAppFloat({ cartCount, onOpenCart }: WhatsAppFloatProps) {
  const showCart = siteConfig.features.enableCart;
  const showWa = siteConfig.features.showWhatsAppFloat;

  if (!showCart && !showWa) return null;

  const cleanPhone = siteConfig.commerce.whatsappPhone.replace(/\D/g, '');
  const consultMsg = `¡Hola ${siteConfig.brand.nameFirst}! Tengo una consulta sobre sus productos:`;
  const waUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(consultMsg)}`;

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-30 flex flex-col items-end gap-3">
      {/* Botón flotante del Carrito: solo ícono en reposo, se expande al hacer hover */}
      {showCart && (
        <button
          type="button"
          onClick={onOpenCart}
          aria-label="Abrir carrito"
          className="group relative inline-flex items-center justify-end h-14 sm:h-16 min-w-14 sm:min-w-16 px-4 sm:px-[18px] rounded-full bg-[var(--accent)] text-[#1c1410] border-2 border-[#1c1410]/15 shadow-[0_14px_34px_rgba(0,0,0,0.32)] hover:brightness-95 active:scale-95 transition-all duration-300 ease-out cursor-pointer"
        >
          <span className="hidden sm:inline-block overflow-hidden whitespace-nowrap max-w-0 opacity-0 group-hover:max-w-[110px] group-hover:opacity-100 group-hover:mr-2.5 transition-all duration-300 ease-out text-sm font-extrabold uppercase tracking-wider">
            Carrito
          </span>
          <svg
            className="w-6 h-6 sm:w-7 sm:h-7 shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.3"
          >
            <path d="M6 8h12l-1 12H7L6 8Z" strokeLinejoin="round" />
            <path d="M9 8V6a3 3 0 0 1 6 0v2" strokeLinecap="round" />
          </svg>
          <span
            key={cartCount}
            className="absolute -top-1 -right-1 min-w-[24px] h-[24px] px-1.5 rounded-full text-[11px] font-extrabold flex items-center justify-center bg-[#1c1410] text-[var(--accent)] border-2 border-[var(--accent)] animate-badge-pop"
          >
            {cartCount}
          </span>
        </button>
      )}

      {/* Botón flotante de WhatsApp: full verde, solo logo en reposo, se expande a "Consulta aquí" */}
      {showWa && (
        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Consultar por WhatsApp"
          className="group inline-flex items-center justify-end h-14 sm:h-16 min-w-14 sm:min-w-16 px-3.5 sm:px-[18px] rounded-full bg-[#25D366] hover:bg-[#1ebe5d] text-white shadow-[0_14px_34px_rgba(37,211,102,0.42)] active:scale-95 transition-all duration-300 ease-out"
        >
          <span className="hidden sm:inline-block overflow-hidden whitespace-nowrap max-w-0 opacity-0 group-hover:max-w-[150px] group-hover:opacity-100 group-hover:mr-2.5 transition-all duration-300 ease-out text-xs font-extrabold uppercase tracking-wider">
            Consulta aquí
          </span>
          <svg className="w-7 h-7 sm:w-7 sm:h-7 shrink-0" viewBox="0 0 24 24" fill="currentColor">
            <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.5 0 .16 5.33.16 11.9c0 2.1.55 4.14 1.6 5.95L0 24l6.33-1.66a11.86 11.86 0 0 0 5.73 1.46h.01c6.55 0 11.9-5.34 11.9-11.9 0-3.18-1.24-6.17-3.45-8.42ZM12.07 21.8h-.01a9.87 9.87 0 0 1-5.04-1.38l-.36-.21-3.76.98 1-3.66-.24-.38a9.84 9.84 0 0 1-1.52-5.25c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.13 1.03 7 2.9a9.82 9.82 0 0 1 2.89 7c0 5.45-4.44 9.89-9.86 9.89Zm5.43-7.42c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.25-.46-2.39-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.08-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.69.62.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35Z" />
          </svg>
        </a>
      )}
    </div>
  );
}
