import { useEffect, useState } from 'react';
import { siteConfig } from '../config/site.config';
import { Snowfall } from './Decor';
import { CoinLogo } from './CoinLogo';

interface PreloaderCurtainProps {
  onComplete: () => void;
}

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
    }, 1250);

    const doneTimer = window.setTimeout(() => {
      setPhase('done');
      onComplete();
    }, 2100);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onComplete]);

  if (phase === 'done') return null;

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden pastel-stripes ${
        phase === 'exiting' ? 'animate-curtain-exit pointer-events-none' : ''
      }`}
      style={{ color: '#3d1d10' }}
    >
      <Snowfall count={22} />

      <div className="relative z-10 flex flex-col items-center animate-preloader-pop">
        <CoinLogo size="md" fast />

        <div className="mt-5 w-44 h-[5px] rounded-full bg-[#5a2e1a]/20 overflow-hidden">
          <div className="h-full w-full bg-[#5a2e1a] animate-preloader-bar" />
        </div>
        <p className="mt-3 font-editorial italic text-lg text-[#5a2e1a]">Horneando algo dulce...</p>
      </div>

      <p className="absolute bottom-8 left-1/2 -translate-x-1/2 text-[11px] font-bold tracking-[0.28em] uppercase text-[#5a2e1a]/80">
        {siteConfig.brand.name}
      </p>
    </div>
  );
}
