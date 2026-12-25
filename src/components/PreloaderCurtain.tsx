import { useEffect, useLayoutEffect, useState } from 'react';
import { siteConfig } from '../config/site.config';
import { Snowfall } from './Decor';

interface PreloaderCurtainProps {
  onComplete: () => void;
}

interface TargetRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

/**
 * Pantalla de carga cinematográfica (solo escritorio):
 * Mide la posición exacta de la moneda giratoria del Hero ([data-hero-coin])
 * y hace que el logo ruede desde la izquierda hasta aterrizar exactamente en ese lugar,
 * cediendo el paso sin saltos a la moneda 3D giratoria.
 */
export function PreloaderCurtain({ onComplete }: PreloaderCurtainProps) {
  const [phase, setPhase] = useState<'loading' | 'exiting' | 'done'>(
    siteConfig.features.enablePreloader ? 'loading' : 'done'
  );
  const [targetRect, setTargetRect] = useState<TargetRect | null>(null);

  useLayoutEffect(() => {
    const measure = () => {
      const heroCoin = document.querySelector<HTMLElement>('[data-hero-coin="true"]');
      if (!heroCoin) return;
      const rect = heroCoin.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setTargetRect({
          left: rect.left,
          top: rect.top,
          width: rect.width,
          height: rect.height,
        });
      }
    };
    measure();
    const raf = requestAnimationFrame(measure);
    window.addEventListener('resize', measure);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', measure);
    };
  }, []);

  useEffect(() => {
    if (!siteConfig.features.enablePreloader) {
      onComplete();
      return;
    }

    const exitTimer = window.setTimeout(() => {
      setPhase('exiting');
    }, 1750);

    const doneTimer = window.setTimeout(() => {
      setPhase('done');
      onComplete();
    }, 2350);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onComplete]);

  if (phase === 'done') return null;

  const logoSrc = siteConfig.brand.logoImage || '/images/maktub-logo.jpg';

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[100] overflow-hidden pastel-stripes transition-opacity duration-500 ease-out ${
        phase === 'exiting' ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      style={{ color: 'var(--paper-ink, #3d1d10)' }}
    >
      {/* Velo suave de fondo idéntico al Hero */}
      <div
        className="absolute inset-0 opacity-55"
        style={{ backgroundColor: 'var(--paper, #fbf3e4)' }}
      />

      <Snowfall count={22} />

      {/* Estela luminosa horizontal alineada con la moneda */}
      <div
        className="pointer-events-none absolute left-0 w-full h-32 animate-preloader-streak"
        style={{
          top: targetRect ? `${targetRect.top + targetRect.height / 2}px` : '40%',
          background:
            'linear-gradient(90deg, transparent 0%, rgba(226,178,90,0.45) 45%, rgba(244,167,185,0.55) 70%, transparent 100%)',
          filter: 'blur(26px)',
        }}
      />

      {/* Logo posicionado EXACTAMENTE encima de la moneda giratoria del Hero */}
      <div
        className="fixed z-10 flex items-center justify-center"
        style={
          targetRect
            ? {
                left: `${targetRect.left}px`,
                top: `${targetRect.top}px`,
                width: `${targetRect.width}px`,
                height: `${targetRect.height}px`,
              }
            : {
                left: '50%',
                top: '38%',
                width: '260px',
                height: '260px',
                transform: 'translate(-50%, -50%)',
              }
        }
      >
        <span
          className="pointer-events-none absolute -inset-3 rounded-full border-2 animate-preloader-shockwave"
          style={{ borderColor: 'var(--season-badge, #c62f3a)' }}
        />
        <span className="pointer-events-none absolute inset-0 rounded-full border-2 border-[#e2b25a] animate-preloader-shockwave-delayed" />

        <div className="relative w-full h-full rounded-full overflow-hidden shadow-[0_24px_60px_rgba(42,20,11,0.34)] border-4 border-[#e2b25a] bg-[#5a2e1a] animate-preloader-roll-in">
          <img
            src={logoSrc}
            alt={siteConfig.brand.name}
            className="w-full h-full object-cover scale-[1.08]"
          />
          <span className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/45 to-transparent animate-preloader-glint" />
        </div>
      </div>

      {/* Mensaje y barra debajo de la posición exacta de la moneda */}
      <div
        className="fixed left-1/2 -translate-x-1/2 z-10 flex flex-col items-center text-center animate-preloader-title"
        style={{
          top: targetRect ? `${targetRect.top + targetRect.height + 28}px` : '62%',
        }}
      >
        <p className="font-display text-xl sm:text-2xl font-extrabold uppercase tracking-[0.26em] text-[#3d1d10]">
          {siteConfig.brand.name}
        </p>
        <p className="mt-1 font-editorial italic text-sm sm:text-base text-[#5a2e1a]/85">
          Horneando algo dulce para ti...
        </p>
        <div className="mt-3 w-48 h-[4px] rounded-full bg-[#5a2e1a]/18 overflow-hidden">
          <div
            className="h-full w-full animate-preloader-bar"
            style={{ backgroundColor: 'var(--season-badge, #c62f3a)' }}
          />
        </div>
      </div>
    </div>
  );
}
