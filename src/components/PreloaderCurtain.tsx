import { useEffect, useState } from 'react';
import { siteConfig } from '../config/site.config';
import { Snowfall } from './Decor';

interface PreloaderCurtainProps {
  onComplete: () => void;
}

/**
 * Pantalla de carga cinematográfica (solo escritorio; en celular se omite para máxima fluidez):
 * El logo circular entra rodando/deslizándose desde la izquierda al centro con destello dorado,
 * onda de choque expansiva y revelación de marca antes de levantar el telón.
 */
export function PreloaderCurtain({ onComplete }: PreloaderCurtainProps) {
  const [phase, setPhase] = useState<'loading' | 'exiting' | 'done'>(
    siteConfig.features.enablePreloader ? 'loading' : 'done'
  );

  useEffect(() => {
    if (!siteConfig.features.enablePreloader) {
      onComplete();
      return;
    }

    const exitTimer = window.setTimeout(() => {
      setPhase('exiting');
    }, 1650);

    const doneTimer = window.setTimeout(() => {
      setPhase('done');
      onComplete();
    }, 2400);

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
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden pastel-stripes ${
        phase === 'exiting' ? 'animate-curtain-exit pointer-events-none' : ''
      }`}
      style={{ color: 'var(--paper-ink, #3d1d10)' }}
    >
      {/* Velo suave de fondo */}
      <div
        className="absolute inset-0 opacity-60"
        style={{ backgroundColor: 'var(--paper, #fbf3e4)' }}
      />

      <Snowfall count={24} />

      {/* Estela de luz horizontal de izquierda a derecha */}
      <div
        className="pointer-events-none absolute top-1/2 -translate-y-1/2 left-0 w-full h-32 animate-preloader-streak"
        style={{
          background:
            'linear-gradient(90deg, transparent 0%, rgba(226,178,90,0.45) 45%, rgba(244,167,185,0.55) 70%, transparent 100%)',
          filter: 'blur(26px)',
        }}
      />

      <div className="relative z-10 flex flex-col items-center">
        {/* Contenedor de impacto central: onda dorada + logo entrando desde la izquierda */}
        <div className="relative flex items-center justify-center w-44 h-44 sm:w-52 sm:h-52">
          {/* Onda expansiva al aterrizar en el centro */}
          <span
            className="pointer-events-none absolute inset-0 rounded-full border-2 animate-preloader-shockwave"
            style={{ borderColor: 'var(--season-badge, #c62f3a)' }}
          />
          <span
            className="pointer-events-none absolute inset-3 rounded-full border-2 border-[#e2b25a] animate-preloader-shockwave-delayed"
          />

          {/* Logo circular rodando y frenando con rebote desde la izquierda */}
          <div className="relative w-36 h-36 sm:w-44 sm:h-44 rounded-full overflow-hidden shadow-[0_24px_60px_rgba(42,20,11,0.38)] border-4 border-[#e2b25a] bg-[#5a2e1a] animate-preloader-roll-in">
            <img
              src={logoSrc}
              alt={siteConfig.brand.name}
              className="w-full h-full object-cover scale-[1.08]"
            />
            {/* Destello especular cruzando el logo al detenerse */}
            <span className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/45 to-transparent animate-preloader-glint" />
          </div>
        </div>

        {/* Revelación de marca */}
        <div className="mt-6 text-center animate-preloader-title">
          <p className="font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-[0.26em] text-[#3d1d10]">
            {siteConfig.brand.name}
          </p>
          <p className="mt-1 font-editorial italic text-base sm:text-lg text-[#5a2e1a]/85">
            Horneando algo dulce para ti...
          </p>
        </div>

        {/* Barra de progreso elegante */}
        <div className="mt-4 w-52 h-[5px] rounded-full bg-[#5a2e1a]/18 overflow-hidden">
          <div
            className="h-full w-full animate-preloader-bar"
            style={{ backgroundColor: 'var(--season-badge, #c62f3a)' }}
          />
        </div>
      </div>

      <p className="absolute bottom-8 left-1/2 -translate-x-1/2 text-[11px] font-bold tracking-[0.28em] uppercase text-[#5a2e1a]/70">
        {siteConfig.brand.sinceLabel}
      </p>
    </div>
  );
}
