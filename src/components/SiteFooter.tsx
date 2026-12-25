import { siteConfig, type ViewMode } from '../config/site.config';
import type { LegalTab } from './LegalModal';

interface SiteFooterProps {
  onChangeView?: (mode: ViewMode) => void;
  onGoAbout?: () => void;
  onOpenLegal?: (tab: LegalTab) => void;
}

/**
 * Footer clásico, sobrio y organizado en 4 columnas.
 */
export function SiteFooter({ onChangeView, onGoAbout, onOpenLegal }: SiteFooterProps) {
  const cleanPhone = siteConfig.commerce.whatsappPhone.replace(/\D/g, '');
  const waHref = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
    siteConfig.commerce.whatsappGreeting
  )}`;
  const igHref = siteConfig.socials[0]?.href ?? 'https://www.instagram.com/maktubdulceypastel/';

  return (
    <footer
      className="relative border-t border-white/12 text-[#fbf3e4]"
      style={{ backgroundColor: 'var(--olive-deep)' }}
    >
      <div aria-hidden="true" className="h-1 w-full candy-cane-bar opacity-85" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
          {/* Columna 1: Marca */}
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              {siteConfig.brand.logoImage && (
                <span className="h-10 w-10 rounded-full overflow-hidden bg-[#5a2e1a] border border-white/15 shrink-0">
                  <img
                    src={siteConfig.brand.logoImage}
                    alt={siteConfig.brand.name}
                    className="w-full h-full object-cover scale-[1.08]"
                  />
                </span>
              )}
              <div>
                <p className="font-display text-base font-bold uppercase tracking-[0.16em] text-white leading-none">
                  {siteConfig.brand.nameFirst}
                </p>
                <p className="font-editorial italic text-xs text-[var(--accent)] mt-0.5">
                  {siteConfig.brand.nameSecond}
                </p>
              </div>
            </div>
            <p className="text-xs text-[#fbf3e4]/65 leading-relaxed">
              {siteConfig.brand.description}
            </p>
            <p className="text-[11px] text-[#fbf3e4]/50">{siteConfig.brand.location}</p>
          </div>

          {/* Columna 2: Navegación */}
          <div>
            <h3 className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[var(--accent)] mb-3.5">
              Navegación
            </h3>
            <ul className="space-y-2 text-xs text-[#fbf3e4]/75">
              <li>
                <button
                  type="button"
                  onClick={() => onChangeView?.('scroll')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Vitrina de productos
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onChangeView?.('compact')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Catálogo completo
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onGoAbout?.()}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Sobre Maktub
                </button>
              </li>
            </ul>
          </div>

          {/* Columna 3: Legal y Pagos */}
          <div>
            <h3 className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[var(--accent)] mb-3.5">
              Información legal
            </h3>
            <ul className="space-y-2 text-xs text-[#fbf3e4]/75">
              <li>
                <button
                  type="button"
                  onClick={() => onOpenLegal?.('terminos')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Términos y Condiciones
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenLegal?.('privacidad')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Política de Privacidad
                </button>
              </li>
              <li className="pt-1 text-[11px] text-[#fbf3e4]/55">
                Pagos: Transferencia bancaria y Efectivo.
              </li>
            </ul>
          </div>

          {/* Columna 4: Contacto y Entregas */}
          <div>
            <h3 className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[var(--accent)] mb-3.5">
              Contacto y entregas
            </h3>
            <ul className="space-y-2 text-xs text-[#fbf3e4]/75">
              <li>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#6ee7b7] transition-colors"
                >
                  Pedidos por WhatsApp ↗
                </a>
              </li>
              <li>
                <a
                  href={igHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  Instagram @maktubdulceypastel ↗
                </a>
              </li>
              <li className="pt-1 text-[11px] text-[#fbf3e4]/55">
                Entregas en Metro Grecia · Retiro en Peñalolén
              </li>
            </ul>
          </div>
        </div>

        {/* Barra inferior de derechos */}
        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-[#fbf3e4]/55">
          <p>© {siteConfig.brand.year} MAKTUBDULCEYPASTEL · Todos los derechos reservados.</p>
          <p>Precios referenciales en CLP · Peñalolén, Santiago, Chile</p>
        </div>
      </div>
    </footer>
  );
}
