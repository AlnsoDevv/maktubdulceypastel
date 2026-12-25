import { useEffect, useRef, useState } from 'react';
import { siteConfig, type ViewMode } from '../config/site.config';
import { ChristmasLights } from './Decor';
import type { LegalTab } from './LegalModal';

type NavTabKey = 'scroll' | 'compact' | 'about' | 'terminos' | 'privacidad';

interface NavbarProps {
  viewMode: ViewMode;
  onChangeView: (mode: ViewMode) => void;
  overLightHero: boolean;
  onHome: () => void;
  onGoAbout: () => void;
  onOpenLegal: (tab: LegalTab) => void;
}

export function Navbar({
  viewMode,
  onChangeView,
  overLightHero,
  onHome,
  onGoAbout,
  onOpenLegal,
}: NavbarProps) {
  const isLightBar = viewMode === 'scroll' && overLightHero;
  const [scrolled, setScrolled] = useState(false);
  const [hoveredTab, setHoveredTab] = useState<NavTabKey | null>(null);
  const [pillStyle, setPillStyle] = useState<{ left: number; width: number }>({ left: 4, width: 0 });
  const progressRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Partial<Record<NavTabKey, HTMLButtonElement | null>>>({});
  const indicatorTab: NavTabKey = hoveredTab ?? viewMode;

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
      {/* Cinta fina de bastón de caramelo navideño */}
      <div aria-hidden="true" className="h-1.5 w-full candy-cane-bar" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Top-left: Mini moneda circular + Wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onHome();
          }}
          aria-label={`Ir al inicio de ${siteConfig.brand.name}`}
          className="flex items-center gap-2.5 group focus:outline-none"
        >
          {siteConfig.brand.logoImage ? (
            <>
              <span className="h-10 w-10 rounded-full overflow-hidden bg-[#5a2e1a] shadow-md shrink-0 inline-flex items-center justify-center transition-transform duration-500 group-hover:rotate-[360deg]">
                <img
                  src={siteConfig.brand.logoImage}
                  alt={siteConfig.brand.name}
                  className="w-full h-full object-cover scale-[1.08]"
                />
              </span>
              <div className="hidden sm:flex flex-col leading-none">
                <span className="font-display text-base font-bold uppercase tracking-[0.18em] leading-none">
                  {siteConfig.brand.nameFirst}
                </span>
                <span className="font-editorial italic text-sm leading-none mt-0.5 text-[#f4a7b9]">
                  Dulce y Pastel
                </span>
              </div>
            </>
          ) : (
            <>
              <span
                className={`w-9 h-9 rounded-full flex items-center justify-center font-display text-sm font-bold tracking-tight border-2 transition-transform group-hover:rotate-12 ${
                  isLightBar
                    ? 'bg-[#5a2e1a] text-[#f4a7b9] border-[#e2b25a]'
                    : 'bg-[#f4a7b9] text-[#3d1d10] border-[#e2b25a]'
                }`}
              >
                {siteConfig.brand.shortMark}
              </span>
              <div className="hidden sm:flex flex-col leading-none">
                <span className="font-editorial italic text-base leading-none">
                  {siteConfig.brand.nameFirst}
                </span>
                <span className="font-display text-xs font-bold uppercase tracking-[0.18em] leading-none mt-0.5">
                  {siteConfig.brand.nameSecond}
                </span>
              </div>
            </>
          )}
        </a>

        {/* Top-center: Navegación principal con píldora magnética al pasar el mouse */}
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
          {/* Píldora deslizante que sigue al cursor sobre cualquier pestaña */}
          {pillStyle.width > 0 && (
            <span
              aria-hidden="true"
              style={{
                transform: `translate3d(${pillStyle.left}px, 0, 0)`,
                width: `${pillStyle.width}px`,
              }}
              className={`pointer-events-none absolute top-1 bottom-1 left-0 rounded-lg bg-[var(--accent)] shadow-sm transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                hoveredTab && hoveredTab !== viewMode ? 'opacity-90' : 'opacity-100'
              }`}
            />
          )}

          <button
            ref={(el) => {
              tabRefs.current.scroll = el;
            }}
            type="button"
            role="tab"
            aria-selected={viewMode === 'scroll'}
            onMouseEnter={() => setHoveredTab('scroll')}
            onFocus={() => setHoveredTab('scroll')}
            onBlur={() => setHoveredTab(null)}
            onClick={() => {
              setHoveredTab(null);
              onChangeView('scroll');
            }}
            className={`relative z-10 flex items-center justify-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold tracking-wide uppercase transition-colors duration-200 cursor-pointer shrink-0 ${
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
            aria-selected={viewMode === 'compact'}
            onMouseEnter={() => setHoveredTab('compact')}
            onFocus={() => setHoveredTab('compact')}
            onBlur={() => setHoveredTab(null)}
            onClick={() => {
              setHoveredTab(null);
              onChangeView('compact');
            }}
            className={`relative z-10 flex items-center justify-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold tracking-wide uppercase transition-colors duration-200 cursor-pointer shrink-0 ${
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
            aria-selected={false}
            onMouseEnter={() => setHoveredTab('about')}
            onFocus={() => setHoveredTab('about')}
            onBlur={() => setHoveredTab(null)}
            onClick={() => {
              setHoveredTab(null);
              onGoAbout();
            }}
            className={`relative z-10 flex items-center justify-center px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold tracking-wide uppercase transition-colors duration-200 cursor-pointer shrink-0 whitespace-nowrap ${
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
            aria-selected={false}
            onMouseEnter={() => setHoveredTab('terminos')}
            onFocus={() => setHoveredTab('terminos')}
            onBlur={() => setHoveredTab(null)}
            onClick={() => {
              setHoveredTab(null);
              onOpenLegal('terminos');
            }}
            className={`relative z-10 flex items-center justify-center px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold tracking-wide uppercase transition-colors duration-200 cursor-pointer shrink-0 whitespace-nowrap ${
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
            aria-selected={false}
            onMouseEnter={() => setHoveredTab('privacidad')}
            onFocus={() => setHoveredTab('privacidad')}
            onBlur={() => setHoveredTab(null)}
            onClick={() => {
              setHoveredTab(null);
              onOpenLegal('privacidad');
            }}
            className={`relative z-10 flex items-center justify-center px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold tracking-wide uppercase transition-colors duration-200 cursor-pointer shrink-0 whitespace-nowrap ${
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

        {/* Derecha: Instagram (solo escritorio amplio) */}
        <div className="hidden lg:flex items-center justify-end min-w-[100px]">
          <a
            href={siteConfig.socials[0]?.href ?? 'https://www.instagram.com/maktubdulceypastel/'}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[11px] font-bold uppercase tracking-[0.16em] opacity-70 hover:opacity-100 hover:text-[var(--accent)] transition-all whitespace-nowrap"
          >
            Instagram ↗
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
      {/* Guirnalda de luces cálidas navideñas colgando bajo la barra */}
      <ChristmasLights className="absolute left-0 right-0 -bottom-9 sm:-bottom-11 opacity-90" />
    </header>
  );
}
