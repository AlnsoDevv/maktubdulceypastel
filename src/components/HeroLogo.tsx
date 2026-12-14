import { useEffect, useRef, type CSSProperties } from 'react';
import { siteConfig } from '../config/site.config';
import { CoinLogo } from './CoinLogo';
import { HollyAccent, Snowfall } from './Decor';

interface HeroLogoProps {
  onSwitchCompact: () => void;
  ready: boolean;
  instant?: boolean;
}

type OrnamentKind = 'flake' | 'star' | 'candy' | 'cookie' | 'bow';

/** Decoraciones de pastelería flotando alrededor de la moneda (SVG, sin emojis). */
const ORNAMENTS: Array<{
  kind: OrnamentKind;
  top: string;
  left: string;
  size: number;
  color: string;
  opacity: number;
  r: string;
  delay: string;
}> = [
  { kind: 'flake', top: '17%', left: '10%', size: 42, color: '#5a2e1a', opacity: 0.32, r: '-12deg', delay: '0s' },
  { kind: 'cookie', top: '62%', left: '8%', size: 54, color: '#a6643c', opacity: 0.9, r: '8deg', delay: '0.5s' },
  { kind: 'candy', top: '20%', left: '85%', size: 52, color: '#e58fa4', opacity: 0.95, r: '14deg', delay: '1s' },
  { kind: 'flake', top: '72%', left: '87%', size: 34, color: '#5a2e1a', opacity: 0.28, r: '0deg', delay: '0.2s' },
  { kind: 'bow', top: '9%', left: '63%', size: 40, color: '#c62f3a', opacity: 0.85, r: '-6deg', delay: '1.35s' },
  { kind: 'star', top: '80%', left: '29%', size: 28, color: '#e2b25a', opacity: 0.95, r: '0deg', delay: '0.75s' },
];

function OrnamentGlyph({ kind }: { kind: OrnamentKind }) {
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
  const contentRef = useRef<HTMLDivElement | null>(null);
  const ringARef = useRef<HTMLDivElement | null>(null);
  const ringBRef = useRef<HTMLDivElement | null>(null);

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
      ringBRef.current?.style.setProperty('transform', `rotate(${(-y * 0.16).toFixed(1)}deg)`);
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
      <div aria-hidden="true" className="absolute inset-0 bg-[#fbf3e4]/55" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[620px] h-[620px] rounded-full blur-[110px] opacity-60"
        style={{
          background:
            'radial-gradient(circle, rgba(244,167,185,0.55) 0%, rgba(191,230,211,0.35) 45%, transparent 72%)',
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

      {/* Ornamentos flotantes */}
      {ORNAMENTS.map((o, i) => (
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
          {/* Aros de dulce */}
          <div
            ref={ringARef}
            aria-hidden="true"
            className="pointer-events-none absolute w-72 h-72 sm:w-[22rem] sm:h-[22rem] rounded-full border-[3px] border-dashed border-[#5a2e1a]/25"
          />
          <div
            ref={ringBRef}
            aria-hidden="true"
            className="pointer-events-none absolute w-80 h-80 sm:w-[26rem] sm:h-[26rem] rounded-full border-2 border-[#f4a7b9]/70"
          />
          <div className="pointer-events-none absolute w-64 h-64 sm:w-80 sm:h-80 rounded-full border border-[#5a2e1a]/10" />
          <div className="hero-coin-scaler">
            <div className={instant ? undefined : ready ? 'animate-pop-in' : 'opacity-0'}>
              <CoinLogo size="lg" />
            </div>
          </div>
        </div>

        <div
          className={`inline-flex items-center gap-2 ${
            instant ? '' : ready ? 'animate-fade-up delay-150' : 'opacity-0'
          }`}
        >
          <HollyAccent className="w-10 h-6" />
          <p className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-[#c62f3a] text-white text-[11px] font-bold tracking-[0.24em] uppercase shadow-lg shadow-[#c62f3a]/25 border border-[#ffd76a]/45">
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
          <a
            href="#product-0"
            className="group inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-xs sm:text-sm font-bold uppercase tracking-wider bg-[#5a2e1a] text-[#fbf3e4] hover:bg-[#3d1d10] hover:-translate-y-1 hover:shadow-xl hover:shadow-[#5a2e1a]/35 active:translate-y-0 active:scale-[0.97] transition-all duration-300 shadow-lg shadow-[#5a2e1a]/30"
          >
            <span>{siteConfig.hero.ctaLabel}</span>
            <svg
              className="w-4 h-4 transition-transform duration-300 group-hover:translate-y-1"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
            >
              <path d="M12 5v14m0 0-5-5m5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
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
          <div className="px-3 py-1 bg-[#c62f3a] text-white text-[10px] font-extrabold tracking-[0.2em] uppercase flex items-center gap-1.5">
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
          className="hidden sm:inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#f4a7b9] text-[#3d1d10] text-[10px] font-extrabold tracking-[0.18em] uppercase shadow-md hover:brightness-105 hover:-translate-y-0.5 active:translate-y-0 active:scale-95 transition-all duration-300 cursor-pointer"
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
