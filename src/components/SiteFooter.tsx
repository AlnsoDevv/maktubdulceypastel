import { useState } from 'react';
import { siteConfig } from '../config/site.config';
import { TopoBackdrop } from './TopoBackdrop';
import { ChristmasLights, HollyAccent } from './Decor';
import { LegalModal, type LegalTab } from './LegalModal';

export function SiteFooter() {
  const [legalTab, setLegalTab] = useState<LegalTab | null>(null);
  return (
    <footer
      className="relative pt-14 pb-8 px-4 sm:px-6 overflow-hidden"
      style={{
        background: 'linear-gradient(180deg, #c62f3a 0%, #9b1f29 100%)',
      }}
    >
      {/* Cinta caramelo superior */}
      <div aria-hidden="true" className="absolute top-0 inset-x-0 h-2 candy-cane-bar" />

      <div className="max-w-7xl mx-auto">
        <div
          className="footer-notched relative rounded-3xl px-6 sm:px-12 pt-20 pb-12 overflow-hidden shadow-2xl border border-[#ffd76a]/25"
          style={{ backgroundColor: 'var(--olive-deep)', color: '#faf4ec' }}
        >
          <TopoBackdrop strokeColor="#ffd76a" opacity={0.09} />
          <ChristmasLights className="absolute top-5 inset-x-0 opacity-90" />

          {/* Resplandor cálido navideño */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[340px] rounded-full blur-[110px] opacity-35"
            style={{
              background: 'radial-gradient(circle, #ffd76a 0%, #c62f3a 50%, transparent 75%)',
            }}
          />

          <div className="relative z-10 flex flex-col items-center text-center">
            <div className="inline-flex items-center gap-2 mb-4">
              <HollyAccent className="w-10 h-6" />
              <p className="text-[11px] font-bold tracking-[0.26em] uppercase text-[#ffd76a]">
                {siteConfig.brand.sinceLabel}
              </p>
              <HollyAccent className="w-10 h-6 -scale-x-100" />
            </div>

            <h2 className="leading-[0.94] max-w-3xl">
              <span className="font-display text-4xl sm:text-6xl md:text-7xl font-bold uppercase text-[#fbf3e4] block">
                FELIZ NAVIDAD
              </span>
              <span className="font-editorial italic text-4xl sm:text-6xl md:text-7xl text-[#f4a7b9] block mt-1">
                endulza tu mesa con Maktub
              </span>
            </h2>

            <p className="mt-4 max-w-md text-sm text-[#fbf3e4]/70">
              Reserva tu torta, tronco navideño o caja de galletas decoradas antes de que se cierren los cupos de diciembre.
            </p>

            <a
              href={`https://wa.me/${siteConfig.commerce.whatsappPhone}?text=${encodeURIComponent(
                siteConfig.commerce.whatsappGreeting
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full text-xs sm:text-sm font-extrabold uppercase tracking-wider bg-[#c62f3a] text-[#fbf3e4] border border-[#ffd76a]/50 hover:bg-[#d93844] hover:-translate-y-0.5 active:scale-95 transition-all shadow-xl shadow-[#c62f3a]/30"
            >
              <span>🎄 ENCARGAR PARA NAVIDAD</span>
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
                <path d="M5 12h14m-6-6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>

            <div className="mt-14 pt-8 border-t border-[#fbf3e4]/15 w-full flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="text-center md:text-left">
                <p className="font-display text-lg font-bold tracking-[0.2em] uppercase text-[#fbf3e4]">
                  MAKTUBDULCEYPASTEL
                </p>
                <p className="mt-1 text-xs text-[#fbf3e4]/65">
                  © {siteConfig.brand.year} MAKTUBDULCEYPASTEL · Todos los derechos reservados.
                </p>
                <p className="mt-1 text-[11px] text-[#fbf3e4]/45">
                  {siteConfig.brand.location} · Precios referenciales en CLP.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2.5">
                {siteConfig.socials.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target={social.href.startsWith('http') ? '_blank' : undefined}
                    rel={social.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                    className="px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider border border-[#fbf3e4]/15 bg-[#fbf3e4]/[0.05] hover:border-[#ffd76a] hover:text-[#ffd76a] text-[#fbf3e4]/80 transition-colors"
                  >
                    {social.label}
                  </a>
                ))}
                <button
                  type="button"
                  onClick={() => setLegalTab('terminos')}
                  className="px-3.5 py-2 rounded-full text-[11px] font-semibold border border-[#fbf3e4]/15 text-[#fbf3e4]/70 hover:text-white hover:border-[#fbf3e4]/40 transition-colors cursor-pointer"
                >
                  Términos y Condiciones
                </button>
                <button
                  type="button"
                  onClick={() => setLegalTab('privacidad')}
                  className="px-3.5 py-2 rounded-full text-[11px] font-semibold border border-[#fbf3e4]/15 text-[#fbf3e4]/70 hover:text-white hover:border-[#fbf3e4]/40 transition-colors cursor-pointer"
                >
                  Privacidad
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <LegalModal
        tab={legalTab}
        onChangeTab={setLegalTab}
        onClose={() => setLegalTab(null)}
      />
    </footer>
  );
}
