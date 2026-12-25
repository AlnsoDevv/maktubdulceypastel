import { useEffect, useRef, useState } from 'react';
import { siteConfig, type ViewMode } from '../config/site.config';
import { ChristmasLights } from './Decor';
import type { LegalTab } from './LegalModal';

export type NavTabKey = 'scroll' | 'compact' | 'about' | 'terminos' | 'privacidad';

interface NavbarProps {
  activeTab: NavTabKey;
  onChangeView: (mode: ViewMode) => void;
  overLightHero: boolean;
  onHome: () => void;
  onGoAbout: () => void;
  onOpenLegal: (tab: LegalTab) => void;
}

export function Navbar({
  activeTab,
  onChangeView,
  overLightHero,
  onHome,
  onGoAbout,
  onOpenLegal,
}: NavbarProps) {
  const isLightBar = activeTab === 'scroll' && overLightHero;
  const [scrolled, setScrolled] = useState(false);
  const [hoveredTab, setHoveredTab] = useState<NavTabKey | null>(null);
  const [pillStyle, setPillStyle] = useState<{ left: number; width: number }>({ left: 4, width: 0 });
  const progressRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Partial<Record<NavTabKey, HTMLButtonElement | null>>>({});
  const indicatorTab: NavTabKey = hoveredTab ?? activeTab;

  useEffect(() => {
    const updatePill = () => {
      const btn = tabRefs.current[indicatorTab];
      if (!btn) return;
      setPillStyle({ left: btn.offsetLeft, width: btn.offsetWidth });
    };
    updatePill();
    window.addEventListener('resize', updatePill);
    return () => window.removeEventListener('resize', updatePill);
  }, [indicatorTab]);

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${progress.toFixed(4)})`;
      }
      setScrolled(window.scrollY > 10);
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

  return (
    <header
      style={{
        backgroundColor: isLightBar ? 'var(--paper)' : 'var(--olive-deep)',
        color: isLightBar ? 'var(--paper-ink)' : '#faf4ec',
      }}
      className={`fixed top-0 inset-x-0 z-40 transition-colors duration-300 md:backdrop-blur-md border-b ${
        isLightBar ? 'border-[#5a2e1a]/12' : 'border-white/12'
      } ${scrolled ? 'shadow-md md:shadow-[0_14px_40px_rgba(0,0,0,0.16)]' : 'shadow-none'}`}
    >
      <div aria-hidden="true" className="h-1.5 w-full candy-cane-bar" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-[72px] sm:h-20 flex items-center justify-between gap-3">
        {/* Izquierda: Logo circular más grande + Marca */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onHome();
          }}
          aria-label={`Ir al inicio de ${siteConfig.brand.name}`}
          className="flex items-center gap-3 group focus:outline-none shrink-0"
        >
          {siteConfig.brand.logoImage ? (
            <>
              <span className="h-12 w-12 sm:h-14 sm:w-14 rounded-full overflow-hidden bg-[#5a2e1a] shadow-md shrink-0 inline-flex items-center justify-center transition-transform duration-500 group-hover:rotate-[360deg]">
                <img
                  src={siteConfig.brand.logoImage}
                  alt={siteConfig.brand.name}
                  className="w-full h-full object-cover scale-[1.08]"
                />
              </span>
              <div className="hidden sm:flex flex-col leading-none">
                <span className="font-display text-lg sm:text-xl font-bold uppercase tracking-[0.18em] leading-none">
                  {siteConfig.brand.nameFirst}
                </span>
                <span className="font-editorial italic text-sm sm:text-base leading-none mt-1 text-[var(--accent)]">
                  Dulce y Pastel
                </span>
              </div>
            </>
          ) : (
            <span className="font-display text-sm font-bold uppercase tracking-[0.18em]">
              {siteConfig.brand.name}
            </span>
          )}
        </a>

        {/* Centro: Navegación completa con píldora magnética deslizante */}
        <div
          onMouseLeave={() => setHoveredTab(null)}
          className={`relative flex items-center gap-0.5 p-1 rounded-xl border transition-colors max-w-[calc(100vw-5.5rem)] overflow-x-auto ${
            isLightBar
              ? 'border-[#2b1e17]/15 bg-[#fffaf3]/85'
              : 'border-[#f6efe6]/15 bg-[#271c16]/90'
          }`}
          role="tablist"
          aria-label="Navegación principal"
        >
          {pillStyle.width > 0 && (
            <span
              aria-hidden="true"
              style={{
                transform: `translate3d(${pillStyle.left}px, 0, 0)`,
                width: `${pillStyle.width}px`,
              }}
              className={`pointer-events-none absolute top-1 bottom-1 left-0 rounded-lg bg-[var(--accent)] shadow-sm transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                hoveredTab && hoveredTab !== activeTab ? 'opacity-90' : 'opacity-100'
              }`}
            />
          )}

          <button
            ref={(el) => {
              tabRefs.current.scroll = el;
            }}
            type="button"
            role="tab"
            aria-selected={activeTab === 'scroll'}
            onMouseEnter={() => setHoveredTab('scroll')}
            onFocus={() => setHoveredTab('scroll')}
            onBlur={() => setHoveredTab(null)}
            onClick={() => {
              setHoveredTab(null);
              onChangeView('scroll');
            }}
            className={`relative z-10 flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-[13px] font-semibold tracking-wide uppercase transition-colors duration-200 cursor-pointer shrink-0 ${
              indicatorTab === 'scroll'
                ? 'text-[#1c1410]'
                : isLightBar
                  ? 'text-[#2b1e17]/70 hover:text-[#2b1e17]'
                  : 'text-[#faf4ec]/70 hover:text-[#faf4ec]'
            }`}
          >
            <svg className="hidden sm:block w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <rect x="4" y="4" width="16" height="16" rx="3" />
              <path d="M12 8v8m0 0-3-3m3 3 3-3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>Vitrina</span>
          </button>

          <button
            ref={(el) => {
              tabRefs.current.compact = el;
            }}
            type="button"
            role="tab"
            aria-selected={activeTab === 'compact'}
            onMouseEnter={() => setHoveredTab('compact')}
            onFocus={() => setHoveredTab('compact')}
            onBlur={() => setHoveredTab(null)}
            onClick={() => {
              setHoveredTab(null);
              onChangeView('compact');
            }}
            className={`relative z-10 flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-[13px] font-semibold tracking-wide uppercase transition-colors duration-200 cursor-pointer shrink-0 ${
              indicatorTab === 'compact'
                ? 'text-[#1c1410]'
                : isLightBar
                  ? 'text-[#2b1e17]/70 hover:text-[#2b1e17]'
                  : 'text-[#faf4ec]/70 hover:text-[#faf4ec]'
            }`}
          >
            <svg className="hidden sm:block w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <rect x="3" y="3" width="7" height="7" rx="1.5" />
              <rect x="14" y="3" width="7" height="7" rx="1.5" />
              <rect x="3" y="14" width="7" height="7" rx="1.5" />
              <rect x="14" y="14" width="7" height="7" rx="1.5" />
            </svg>
            <span>Catálogo</span>
          </button>

          <span
            aria-hidden="true"
            className={`mx-1 h-4 w-[1px] shrink-0 ${isLightBar ? 'bg-[#2b1e17]/15' : 'bg-[#faf4ec]/15'}`}
          />

          <button
            ref={(el) => {
              tabRefs.current.about = el;
            }}
            type="button"
            role="tab"
            aria-selected={activeTab === 'about'}
            onMouseEnter={() => setHoveredTab('about')}
            onFocus={() => setHoveredTab('about')}
            onBlur={() => setHoveredTab(null)}
            onClick={() => {
              setHoveredTab(null);
              onGoAbout();
            }}
            className={`relative z-10 flex items-center justify-center px-3 sm:px-3.5 py-2 rounded-lg text-xs sm:text-[13px] font-semibold tracking-wide uppercase transition-colors duration-200 cursor-pointer shrink-0 whitespace-nowrap ${
              indicatorTab === 'about'
                ? 'text-[#1c1410]'
                : isLightBar
                  ? 'text-[#2b1e17]/70 hover:text-[#2b1e17]'
                  : 'text-[#faf4ec]/70 hover:text-[#faf4ec]'
            }`}
          >
            Sobre Maktub
          </button>

          <button
            ref={(el) => {
              tabRefs.current.terminos = el;
            }}
            type="button"
            role="tab"
            aria-selected={activeTab === 'terminos'}
            onMouseEnter={() => setHoveredTab('terminos')}
            onFocus={() => setHoveredTab('terminos')}
            onBlur={() => setHoveredTab(null)}
            onClick={() => {
              setHoveredTab(null);
              onOpenLegal('terminos');
            }}
            className={`relative z-10 flex items-center justify-center px-3 sm:px-3.5 py-2 rounded-lg text-xs sm:text-[13px] font-semibold tracking-wide uppercase transition-colors duration-200 cursor-pointer shrink-0 whitespace-nowrap ${
              indicatorTab === 'terminos'
                ? 'text-[#1c1410]'
                : isLightBar
                  ? 'text-[#2b1e17]/70 hover:text-[#2b1e17]'
                  : 'text-[#faf4ec]/70 hover:text-[#faf4ec]'
            }`}
          >
            Términos
          </button>

          <button
            ref={(el) => {
              tabRefs.current.privacidad = el;
            }}
            type="button"
            role="tab"
            aria-selected={activeTab === 'privacidad'}
            onMouseEnter={() => setHoveredTab('privacidad')}
            onFocus={() => setHoveredTab('privacidad')}
            onBlur={() => setHoveredTab(null)}
            onClick={() => {
              setHoveredTab(null);
              onOpenLegal('privacidad');
            }}
            className={`relative z-10 flex items-center justify-center px-3 sm:px-3.5 py-2 rounded-lg text-xs sm:text-[13px] font-semibold tracking-wide uppercase transition-colors duration-200 cursor-pointer shrink-0 whitespace-nowrap ${
              indicatorTab === 'privacidad'
                ? 'text-[#1c1410]'
                : isLightBar
                  ? 'text-[#2b1e17]/70 hover:text-[#2b1e17]'
                  : 'text-[#faf4ec]/70 hover:text-[#faf4ec]'
            }`}
          >
            Privacidad
          </button>
        </div>

        {/* Derecha: Botón Instagram con barrido de color estilo escáner */}
        <div className="hidden lg:flex items-center justify-end min-w-[115px]">
          <a
            href={siteConfig.socials[0]?.href ?? 'https://www.instagram.com/maktubdulceypastel/'}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Visitar Instagram de Maktub"
            className="group/ig inline-flex items-center gap-2.5 py-1.5 px-2 focus:outline-none"
          >
            <span className="relative block w-7 h-7 shrink-0">
              {/* Barra superior que baja barriendo el ícono al pasar el mouse */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-1.5 left-0 right-0 h-[2.5px] rounded-full bg-gradient-to-r from-[#f58529] via-[#e1306c] to-[#c13584] transition-all duration-350 ease-out group-hover/ig:top-[calc(100%+3px)]"
              />

              {/* Capa base apagada */}
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-7 h-7 opacity-40"
                aria-hidden="true"
              >
                <rect x="2.5" y="2.5" width="19" height="19" rx="5.2" />
                <circle cx="12" cy="12" r="4.3" />
                <circle cx="17.6" cy="6.4" r="1.15" fill="currentColor" stroke="none" />
              </svg>

              {/* Capa degradado oficial de Instagram que se revela de arriba hacia abajo */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-0 right-0 h-0 overflow-hidden transition-[height] duration-350 ease-out group-hover/ig:h-full"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="url(#nav-ig-gradient)"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="w-7 h-7"
                >
                  <defs>
                    <linearGradient id="nav-ig-gradient" x1="2" y1="22" x2="22" y2="2" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#feda75" />
                      <stop offset="28%" stopColor="#fa7e1e" />
                      <stop offset="58%" stopColor="#d62976" />
                      <stop offset="82%" stopColor="#962fbf" />
                      <stop offset="100%" stopColor="#4f5bd5" />
                    </linearGradient>
                  </defs>
                  <rect x="2.5" y="2.5" width="19" height="19" rx="5.2" />
                  <circle cx="12" cy="12" r="4.3" />
                  <circle cx="17.6" cy="6.4" r="1.15" fill="url(#nav-ig-gradient)" stroke="none" />
                </svg>
              </span>
            </span>

            <span className="text-[11px] font-bold uppercase tracking-[0.14em] opacity-75 group-hover/ig:opacity-100 group-hover/ig:text-[#e1306c] transition-colors whitespace-nowrap">
              Instagram
            </span>
          </a>
        </div>
      </div>

      {/* Progreso de lectura */}
      <div aria-hidden="true" className="absolute bottom-0 inset-x-0 h-[2px] overflow-hidden bg-white/5">
        <div
          ref={progressRef}
          className="h-full w-full origin-left bg-gradient-to-r from-[var(--accent)] via-[#e2b25a] to-[var(--accent)]"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>
      <ChristmasLights className="absolute left-0 right-0 -bottom-9 sm:-bottom-11 opacity-90" />
    </header>
  );
}
