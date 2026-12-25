import { useEffect, useRef, type CSSProperties } from 'react';
import { siteConfig } from '../config/site.config';
import { getSeasonPreset, type SeasonTheme } from '../config/seasons';
import { CoinLogo } from './CoinLogo';
import { HollyAccent, Snowfall } from './Decor';

interface HeroLogoProps {
  onSwitchCompact: () => void;
  ready: boolean;
  instant?: boolean;
}

type OrnamentKind =
  | 'flake'
  | 'star'
  | 'candy'
  | 'cookie'
  | 'bow'
  | 'sun'
  | 'wave'
  | 'palm'
  | 'leaf'
  | 'acorn'
  | 'ice'
  | 'flower'
  | 'butterfly';

interface OrnamentItem {
  kind: OrnamentKind;
  top: string;
  left: string;
  size: number;
  color: string;
  opacity: number;
  r: string;
  delay: string;
}

/** Ornamentos flotantes personalizados para cada estación del año */
const SEASON_ORNAMENTS: Record<SeasonTheme, OrnamentItem[]> = {
  navidad: [
    { kind: 'flake', top: '17%', left: '10%', size: 42, color: '#5a2e1a', opacity: 0.34, r: '-12deg', delay: '0s' },
    { kind: 'cookie', top: '62%', left: '8%', size: 54, color: '#a6643c', opacity: 0.9, r: '8deg', delay: '0.5s' },
    { kind: 'candy', top: '20%', left: '85%', size: 52, color: '#e58fa4', opacity: 0.95, r: '14deg', delay: '1s' },
    { kind: 'flake', top: '72%', left: '87%', size: 34, color: '#5a2e1a', opacity: 0.3, r: '0deg', delay: '0.2s' },
    { kind: 'bow', top: '9%', left: '63%', size: 40, color: '#c62f3a', opacity: 0.85, r: '-6deg', delay: '1.35s' },
    { kind: 'star', top: '80%', left: '29%', size: 28, color: '#e2b25a', opacity: 0.95, r: '0deg', delay: '0.75s' },
  ],
  verano: [
    { kind: 'sun', top: '14%', left: '9%', size: 58, color: '#f59e0b', opacity: 0.9, r: '-8deg', delay: '0s' },
    { kind: 'wave', top: '66%', left: '8%', size: 56, color: '#2ea8a0', opacity: 0.82, r: '6deg', delay: '0.5s' },
    { kind: 'palm', top: '18%', left: '84%', size: 56, color: '#2f9e6f', opacity: 0.85, r: '10deg', delay: '0.9s' },
    { kind: 'sun', top: '70%', left: '86%', size: 40, color: '#f97360', opacity: 0.85, r: '0deg', delay: '0.3s' },
    { kind: 'star', top: '12%', left: '65%', size: 30, color: '#f6c453', opacity: 0.95, r: '12deg', delay: '1.2s' },
    { kind: 'wave', top: '79%', left: '28%', size: 44, color: '#4fbdb6', opacity: 0.78, r: '-4deg', delay: '0.7s' },
  ],
  otono: [
    { kind: 'leaf', top: '16%', left: '10%', size: 54, color: '#c2410c', opacity: 0.88, r: '-16deg', delay: '0s' },
    { kind: 'acorn', top: '64%', left: '9%', size: 48, color: '#8a4b22', opacity: 0.88, r: '10deg', delay: '0.5s' },
    { kind: 'leaf', top: '20%', left: '85%', size: 56, color: '#d97736', opacity: 0.9, r: '18deg', delay: '0.9s' },
    { kind: 'leaf', top: '72%', left: '86%', size: 42, color: '#e0a44b', opacity: 0.86, r: '-10deg', delay: '0.2s' },
    { kind: 'acorn', top: '11%', left: '64%', size: 36, color: '#9a3412', opacity: 0.8, r: '-8deg', delay: '1.2s' },
    { kind: 'leaf', top: '80%', left: '28%', size: 38, color: '#b85624', opacity: 0.82, r: '14deg', delay: '0.7s' },
  ],
  invierno: [
    { kind: 'flake', top: '16%', left: '10%', size: 54, color: '#2b5ea7', opacity: 0.72, r: '-12deg', delay: '0s' },
    { kind: 'ice', top: '63%', left: '9%', size: 46, color: '#3b82f6', opacity: 0.78, r: '8deg', delay: '0.5s' },
    { kind: 'flake', top: '20%', left: '85%', size: 58, color: '#60a5fa', opacity: 0.85, r: '15deg', delay: '1s' },
    { kind: 'ice', top: '72%', left: '87%', size: 40, color: '#1d4ed8', opacity: 0.68, r: '-8deg', delay: '0.3s' },
    { kind: 'star', top: '10%', left: '64%', size: 32, color: '#93c5fd', opacity: 0.95, r: '0deg', delay: '1.3s' },
    { kind: 'flake', top: '79%', left: '28%', size: 38, color: '#3b82f6', opacity: 0.75, r: '10deg', delay: '0.75s' },
  ],
  primavera: [
    { kind: 'flower', top: '15%', left: '10%', size: 54, color: '#e86893', opacity: 0.9, r: '-10deg', delay: '0s' },
    { kind: 'butterfly', top: '62%', left: '9%', size: 52, color: '#9f7aea', opacity: 0.88, r: '12deg', delay: '0.5s' },
    { kind: 'flower', top: '19%', left: '85%', size: 56, color: '#f48fb1', opacity: 0.92, r: '14deg', delay: '0.9s' },
    { kind: 'butterfly', top: '71%', left: '86%', size: 44, color: '#48bb78', opacity: 0.85, r: '-12deg', delay: '0.3s' },
    { kind: 'flower', top: '11%', left: '64%', size: 38, color: '#c7b6f2', opacity: 0.9, r: '-6deg', delay: '1.2s' },
    { kind: 'star', top: '80%', left: '29%', size: 30, color: '#f6c453', opacity: 0.92, r: '0deg', delay: '0.7s' },
  ],
};

const SEASON_HERO_GLOW: Record<SeasonTheme, string> = {
  navidad: 'radial-gradient(circle, rgba(244,167,185,0.55) 0%, rgba(191,230,211,0.35) 45%, transparent 72%)',
  verano: 'radial-gradient(circle, rgba(246,196,83,0.55) 0%, rgba(249,115,96,0.32) 45%, transparent 72%)',
  otono: 'radial-gradient(circle, rgba(227,154,84,0.52) 0%, rgba(184,86,36,0.28) 45%, transparent 72%)',
  invierno: 'radial-gradient(circle, rgba(147,197,253,0.52) 0%, rgba(191,219,254,0.35) 45%, transparent 72%)',
  primavera: 'radial-gradient(circle, rgba(244,143,177,0.52) 0%, rgba(134,212,168,0.35) 45%, transparent 72%)',
};

function OrnamentGlyph({ kind }: { kind: OrnamentKind }) {
  if (kind === 'sun') {
    return (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
        <circle cx="24" cy="24" r="9" fill="currentColor" fillOpacity="0.22" />
        <path d="M24 5v6M24 37v6M5 24h6M37 24h6M10.5 10.5l4.2 4.2M33.3 33.3l4.2 4.2M37.5 10.5l-4.2 4.2M14.7 33.3l-4.2 4.2" />
      </svg>
    );
  }

  if (kind === 'wave') {
    return (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round">
        <path d="M4 20c5-6 11-6 16 0s11 6 16 0 8-4 8-4" />
        <path d="M4 31c5-6 11-6 16 0s11 6 16 0 8-4 8-4" opacity="0.65" />
      </svg>
    );
  }

  if (kind === 'palm') {
    return (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M24 42c0-10 2-17 4-22" />
        <path d="M28 20c-8-6-16-4-20 2 7-1 13 0 20-2Z" fill="currentColor" fillOpacity="0.25" />
        <path d="M28 20c6-8 14-7 17-1-6-1-11 1-17 1Z" fill="currentColor" fillOpacity="0.25" />
        <path d="M28 20c-3-9 2-15 8-16-3 5-5 10-8 16Z" fill="currentColor" fillOpacity="0.25" />
      </svg>
    );
  }

  if (kind === 'leaf') {
    return (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round">
        <path
          d="M24 6 L29 17 L41 15 L33 25 L39 34 L27 33 L24 42 L21 33 L9 34 L15 25 L7 15 L19 17 Z"
          fill="currentColor"
          fillOpacity="0.24"
        />
        <path d="M24 14v28" strokeLinecap="round" />
      </svg>
    );
  }

  if (kind === 'acorn') {
    return (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round">
        <path d="M24 7v5" />
        <path d="M12 19c0-5 5.4-8 12-8s12 3 12 8H12Z" fill="currentColor" fillOpacity="0.35" />
        <path d="M15 19v8c0 6.5 4 11 9 14 5-3 9-7.5 9-14v-8" fill="currentColor" fillOpacity="0.16" />
      </svg>
    );
  }

  if (kind === 'ice') {
    return (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round">
        <polygon points="24,5 36,24 24,43 12,24" fill="currentColor" fillOpacity="0.2" />
        <path d="M24 5v38M12 24h24" opacity="0.6" />
      </svg>
    );
  }

  if (kind === 'flower') {
    return (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="24" cy="14" r="6" fill="currentColor" fillOpacity="0.26" />
        <circle cx="34" cy="24" r="6" fill="currentColor" fillOpacity="0.26" />
        <circle cx="24" cy="34" r="6" fill="currentColor" fillOpacity="0.26" />
        <circle cx="14" cy="24" r="6" fill="currentColor" fillOpacity="0.26" />
        <circle cx="24" cy="24" r="5" fill="#f6c453" stroke="currentColor" />
      </svg>
    );
  }

  if (kind === 'butterfly') {
    return (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
        <path d="M24 14v22" />
        <path d="M24 22c-6-9-16-9-16-1 0 6 7 8 16 4" fill="currentColor" fillOpacity="0.24" />
        <path d="M24 22c6-9 16-9 16-1 0 6-7 8-16 4" fill="currentColor" fillOpacity="0.24" />
        <path d="M24 26c-5 2-11 7-9 12 2 4 8 1 9-6" fill="currentColor" fillOpacity="0.18" />
        <path d="M24 26c5 2 11 7 9 12-2 4-8 1-9-6" fill="currentColor" fillOpacity="0.18" />
      </svg>
    );
  }

  if (kind === 'flake') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round">
        <path d="M12 2v20M3.3 7l17.4 10M20.7 7 3.3 17" />
        <path d="m9 4 3 2 3-2M9 20l3-2 3 2M4.4 10.2l.6 3.5-2.6 2.3M19.6 10.2l-.6 3.5 2.6 2.3M4.4 13.8l.6-3.5-2.6-2.3M19.6 13.8l-.6-3.5 2.6-2.3" />
      </svg>
    );
  }

  if (kind === 'star') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2.2 14 9.9l7.8 2.1-7.8 2.1L12 21.8 10 14.1 2.2 12 10 9.9 12 2.2Z" />
      </svg>
    );
  }

  if (kind === 'candy') {
    return (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M13 34 7 40l3-9M35 14l6-6-3 9" />
        <rect x="13" y="13" width="22" height="22" rx="11" transform="rotate(45 24 24)" />
        <path d="M19 19c2 3 2 7 0 10M25 17c2 4 2 10 0 14M31 20c1 2 1 5 0 7" />
      </svg>
    );
  }

  if (kind === 'cookie') {
    return (
      <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
        <circle cx="24" cy="24" r="17" />
        <circle cx="18" cy="18" r="1.8" fill="currentColor" stroke="none" />
        <circle cx="29" cy="15" r="1.6" fill="currentColor" stroke="none" />
        <circle cx="32" cy="25" r="1.9" fill="currentColor" stroke="none" />
        <circle cx="24" cy="32" r="1.7" fill="currentColor" stroke="none" />
        <circle cx="15" cy="28" r="1.5" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M24 23c-5-7-10-8-13-5-3 4-1 9 5 10 4 1 6-1 8-5 2 4 4 6 8 5 6-1 8-6 5-10-3-3-8-2-13 5Z" />
      <path d="M24 23v14M18 37l6-5 6 5" />
    </svg>
  );
}

export function HeroLogo({ onSwitchCompact, ready, instant = false }: HeroLogoProps) {
  const season = getSeasonPreset(siteConfig.theme.season);
  const ornaments = SEASON_ORNAMENTS[season.id];
  const contentRef = useRef<HTMLDivElement | null>(null);
  const ringARef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    // En celular evitamos mover el Hero en cada frame de scroll para mantener 60fps
    if (window.matchMedia('(max-width: 767px)').matches) return;

    let rafId = 0;

    const apply = () => {
      rafId = 0;
      const y = Math.min(window.scrollY, 720);
      const progress = Math.min(y / 520, 1);

      if (contentRef.current) {
        contentRef.current.style.transform = `translate3d(0, ${(-progress * 68).toFixed(
          1
        )}px, 0) scale(${(1 - progress * 0.15).toFixed(3)})`;
        contentRef.current.style.opacity = (1 - progress * 0.9).toFixed(3);
      }

      ringARef.current?.style.setProperty('transform', `rotate(${(y * 0.12).toFixed(1)}deg)`);
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(apply);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    apply();

    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <section
      id="hero-section"
      className="relative min-h-[96svh] flex flex-col justify-between px-6 pt-24 pb-8 overflow-hidden pastel-stripes"
      style={{ color: 'var(--paper-ink)' }}
    >
      {/* Velo crema para suavizar las rayas */}
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-55"
        style={{ backgroundColor: 'var(--paper)' }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[620px] h-[620px] rounded-full blur-[110px] opacity-65"
        style={{
          background: SEASON_HERO_GLOW[season.id],
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 90% 60% at 50% 108%, rgba(90,46,26,0.16), transparent 62%)',
        }}
      />

      {/* Nieve suave */}
      <Snowfall count={30} color="rgba(255,255,255,0.95)" />

      {/* Ornamentos flotantes de la estación */}
      {ornaments.map((o, i) => (
        <span
          key={i}
          aria-hidden="true"
          className={`hidden sm:block absolute select-none ${instant ? '' : ready ? 'animate-pop-in' : 'opacity-0'}`}
          style={{
            top: o.top,
            left: o.left,
            width: o.size,
            height: o.size,
            color: o.color,
            opacity: o.opacity,
            animationDelay: `calc(${o.delay} + 0.35s)`,
          }}
        >
          <span
            className="float-bob block h-full w-full drop-shadow-md"
            style={{ '--r': o.r, animationDelay: o.delay } as CSSProperties}
          >
            <OrnamentGlyph kind={o.kind} />
          </span>
        </span>
      ))}

      {/* Bloque central */}
      <div
        ref={contentRef}
        className="relative z-10 max-w-5xl mx-auto w-full flex-1 flex flex-col items-center justify-center text-center"
        style={{ willChange: 'transform, opacity' }}
      >
        <div className="relative flex items-center justify-center mb-6">
          {/* Aros decorativos ajustados para no tocar el texto inferior */}
          <div
            ref={ringARef}
            aria-hidden="true"
            className="pointer-events-none absolute w-64 h-64 sm:w-[20rem] sm:h-[20rem] rounded-full border-[2.5px] border-dashed opacity-35"
            style={{ borderColor: 'var(--olive)' }}
          />
          <div
            className="pointer-events-none absolute w-60 h-60 sm:w-[18.5rem] sm:h-[18.5rem] rounded-full border opacity-20"
            style={{ borderColor: 'var(--olive)' }}
          />
          <div className="hero-coin-scaler" data-hero-coin="true">
            <CoinLogo size="lg" />
          </div>
        </div>

        <div
          className={`inline-flex items-center gap-2 ${
            instant ? '' : ready ? 'animate-fade-up delay-150' : 'opacity-0'
          }`}
        >
          <HollyAccent className="w-10 h-6" />
          <p
            className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full text-white text-[11px] font-bold tracking-[0.24em] uppercase shadow-lg border border-white/30"
            style={{ backgroundColor: 'var(--season-badge, #c62f3a)' }}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#ffd76a]" />
            {siteConfig.hero.eyebrow}
            <span className="w-1.5 h-1.5 rounded-full bg-[#ffd76a]" />
          </p>
          <HollyAccent className="w-10 h-6 -scale-x-100" />
        </div>

        <p
          className={`mt-5 max-w-lg text-base sm:text-xl font-medium text-[#3d1d10]/80 ${
            instant ? '' : ready ? 'animate-fade-up delay-300' : 'opacity-0'
          }`}
        >
          {siteConfig.brand.tagline}
        </p>

        <div
          className={`mt-7 flex flex-wrap items-center justify-center gap-3 ${
            instant ? '' : ready ? 'animate-fade-up delay-600' : 'opacity-0'
          }`}
        >
          {/* Filtro SVG gooey para el efecto líquido del botón "Ver delicias" (solo escritorio) */}
          <svg
            aria-hidden="true"
            className="hidden md:block absolute w-0 h-0 pointer-events-none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <filter id="maktub-goo">
                <feGaussianBlur in="SourceGraphic" result="blur" stdDeviation="10" />
                <feColorMatrix
                  in="blur"
                  mode="matrix"
                  values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 21 -7"
                  result="goo"
                />
                <feBlend in2="goo" in="SourceGraphic" result="mix" />
              </filter>
            </defs>
          </svg>

          <a
            href="#product-0"
            onClick={(e) => {
              e.preventDefault();
              const target = document.getElementById('product-0');
              if (!target) return;
              const isMobile = window.matchMedia('(max-width: 767px)').matches;
              target.scrollIntoView({ behavior: isMobile ? 'auto' : 'smooth', block: 'start' });
            }}
            className="blob-btn group inline-flex items-center gap-3 px-8 py-3.5 text-xs sm:text-sm font-extrabold uppercase tracking-wider hover:-translate-y-0.5 hover:shadow-xl active:translate-y-0 active:scale-[0.97] shadow-lg"
          >
            <span className="blob-btn__inner" aria-hidden="true">
              <span className="blob-btn__blobs">
                <span className="blob-btn__blob" />
                <span className="blob-btn__blob" />
                <span className="blob-btn__blob" />
                <span className="blob-btn__blob" />
              </span>
            </span>

            {/* Ícono animado de mouse haciendo scroll hacia abajo */}
            <span
              aria-hidden="true"
              className="relative z-10 inline-flex justify-center w-4 h-6 rounded-full border-[1.8px] border-current shrink-0"
            >
              <span className="w-1 h-1.5 rounded-full bg-[var(--accent)] mt-1 animate-mouse-scroll" />
            </span>
            <span className="relative z-10">{siteConfig.hero.ctaLabel}</span>
            <span aria-hidden="true" className="relative z-10 flex flex-col -space-y-1.5">
              <svg className="w-3.5 h-3.5 animate-chevron-scroll" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6">
                <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <svg className="w-3.5 h-3.5 animate-chevron-scroll-delayed" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6">
                <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </a>
          <button
            type="button"
            onClick={onSwitchCompact}
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-xs sm:text-sm font-bold uppercase tracking-wider border-2 border-[#5a2e1a]/25 bg-white/80 hover:bg-white hover:-translate-y-1 hover:shadow-lg text-[#5a2e1a] active:translate-y-0 active:scale-[0.97] transition-all duration-300 cursor-pointer"
          >
            Ver menú completo
          </button>
        </div>
      </div>

      {/* Barra inferior */}
      <div className="relative z-10 max-w-7xl mx-auto w-full flex items-end justify-between gap-4 pt-4">
        <div className="hidden sm:block rounded-2xl overflow-hidden border border-[#5a2e1a]/15 bg-white/90 shadow-md transition-transform duration-500 hover:-translate-y-0.5">
          <div
            className="px-3 py-1 text-white text-[10px] font-extrabold tracking-[0.2em] uppercase flex items-center gap-1.5"
            style={{ backgroundColor: 'var(--season-badge, #c62f3a)' }}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
            {siteConfig.hero.statusTitle}
          </div>
          <div className="px-3 py-2">
            <p className="font-display text-sm font-bold uppercase text-[#3d1d10]">
              {siteConfig.hero.statusValue}
            </p>
            <p className="text-[10px] font-semibold tracking-[0.14em] uppercase text-[#3d1d10]/55 mt-0.5">
              {siteConfig.brand.sinceLabel}
            </p>
          </div>
        </div>

        <a
          href="#product-0"
          className="mx-auto sm:mx-0 flex flex-col items-center gap-2 text-[10px] font-bold tracking-[0.26em] uppercase text-[#5a2e1a]/70 hover:text-[#5a2e1a] transition-colors duration-300"
        >
          <span>{siteConfig.hero.scrollHint}</span>
          <span className="w-[2px] h-9 bg-[#5a2e1a]/20 overflow-hidden relative rounded-full">
            <span className="absolute inset-x-0 top-0 h-1/2 bg-[#5a2e1a] animate-scroll-line" />
          </span>
        </a>

        <button
          type="button"
          onClick={onSwitchCompact}
          style={{ backgroundColor: 'var(--accent)', color: 'var(--paper-ink)' }}
          className="hidden sm:inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-[10px] font-extrabold tracking-[0.18em] uppercase shadow-md hover:brightness-105 hover:-translate-y-0.5 active:translate-y-0 active:scale-95 transition-all duration-300 cursor-pointer"
        >
          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
            <rect x="3" y="3" width="7" height="7" rx="1.6" />
            <rect x="14" y="3" width="7" height="7" rx="1.6" />
            <rect x="3" y="14" width="7" height="7" rx="1.6" />
            <rect x="14" y="14" width="7" height="7" rx="1.6" />
          </svg>
          MENÚ RÁPIDO
        </button>
      </div>
    </section>
  );
}
