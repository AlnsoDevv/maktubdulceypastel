import { siteConfig } from '../config/site.config';
import { type Product } from '../data/products';
import { TopoBackdrop } from './TopoBackdrop';

interface ExtraSectionsProps {
  onOpenProduct: (product: Product) => void;
}

export function ExtraSections({ onOpenProduct: _onOpenProduct }: ExtraSectionsProps) {

  return (
    <>
      {/* Sección: Abanico de tarjetas + Sobre la marca (en lienzo papel claro) */}
      {siteConfig.features.showAbout && (
        <section
          id="sobre-nosotros"
          className="relative py-24 sm:py-28 px-6 overflow-hidden border-t border-white/10"
          style={{ backgroundColor: 'var(--paper)', color: 'var(--paper-ink)' }}
        >
          <TopoBackdrop strokeColor="#2b1e17" opacity={0.07} />

          <div className="relative z-10 max-w-6xl mx-auto">
            {/* Encabezado editorial */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end mb-16">
              <div className="lg:col-span-7 reveal-left">
                <p className="text-[11px] font-bold tracking-[0.24em] uppercase text-[#2b1e17]/60 mb-2">
                  {siteConfig.about.eyebrow}
                </p>
                <h2 className="leading-[0.96]">
                  <span className="block font-display text-4xl sm:text-5xl font-bold uppercase text-[#2b1e17]">
                    HECHO A MANO
                  </span>
                  <span className="mt-1 block font-editorial italic text-3xl sm:text-4xl text-[#2b1e17]">
                    con chocolate de verdad
                  </span>
                </h2>
                <p className="mt-4 text-sm sm:text-base text-[#2b1e17]/75 max-w-xl leading-relaxed">
                  {siteConfig.about.body}
                </p>
              </div>

              <div className="lg:col-span-5 grid grid-cols-3 gap-3 reveal-right">
                {siteConfig.about.stats.map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-2xl p-4 text-center bg-[#2b1e17] text-[#faf4ec]"
                  >
                    <p className="font-display text-2xl sm:text-3xl font-bold text-[var(--accent)]">
                      {stat.value}
                    </p>
                    <p className="mt-1 text-[11px] text-white/70">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Carrusel horizontal del proceso artesanal en cocina (solo scroll lateral) */}
            <div className="reveal-item pt-2 pb-4 overflow-x-auto overflow-y-hidden touch-pan-x snap-x snap-mandatory">
              <div className="flex items-stretch gap-3.5 sm:gap-4 w-max px-1 py-2">
                {siteConfig.about.processPhotos.map((item) => (
                  <figure
                    key={item.step}
                    className="group relative w-44 sm:w-52 aspect-[3/4] rounded-lg border border-[#2b1e17]/25 bg-[#2a140b] overflow-hidden flex flex-col justify-between shadow-lg shrink-0 snap-start"
                  >
                    <img
                      src={item.image}
                      alt={item.title}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-x-0 bottom-0 p-3.5 bg-gradient-to-t from-[#1c0d07] via-[#1c0d07]/85 to-transparent text-left">
                      <span className="text-[10px] font-bold tracking-[0.2em] text-[var(--accent)]">
                        PASO {item.step}
                      </span>
                      <figcaption className="font-display text-sm sm:text-base font-bold uppercase text-white leading-tight mt-0.5">
                        {item.title}
                      </figcaption>
                      <p className="text-[11px] text-[#fbf3e4]/75 mt-0.5">{item.caption}</p>
                    </div>
                  </figure>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Beneficios / Envíos */}
      {siteConfig.features.showBenefits && (
        <section
          className="relative py-20 px-6 border-t border-[#171913]/10"
          style={{ backgroundColor: 'var(--sage)', color: 'var(--paper-ink)' }}
        >
          <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {siteConfig.benefits.map((item, idx) => (
              <div
                key={item.title}
                className={`rounded-2xl p-6 bg-[#f6efe6]/90 border border-[#2b1e17]/12 transition-all duration-500 hover:-translate-y-1.5 hover:shadow-lg ${
                  idx % 2 === 0 ? 'reveal-left' : 'reveal-right'
                }`}
              >
                <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-[var(--olive-deep)] text-[var(--accent)] mb-4">
                  {item.icon === 'shipping' && (
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                      <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z" strokeLinejoin="round" />
                      <circle cx="7.5" cy="17.5" r="1.5" />
                      <circle cx="17.5" cy="17.5" r="1.5" />
                    </svg>
                  )}
                  {item.icon === 'shield' && (
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                      <path d="M12 3 5 6v6c0 5 3.5 8 7 9 3.5-1 7-4 7-9V6l-7-3Z" strokeLinejoin="round" />
                      <path d="m9 12 2 2 4-4" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                  {item.icon === 'sparkles' && (
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                      <path d="M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2L12 3Z" strokeLinejoin="round" />
                    </svg>
                  )}
                  {item.icon === 'support' && (
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                      <path d="M21 12a8.5 8.5 0 0 1-12.6 7.5L3 21l1.5-5.4A8.5 8.5 0 1 1 21 12Z" strokeLinejoin="round" />
                    </svg>
                  )}
                </div>
                <h3 className="font-display text-lg font-bold uppercase text-[#2b1e17]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm text-[#2b1e17]/75 leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
