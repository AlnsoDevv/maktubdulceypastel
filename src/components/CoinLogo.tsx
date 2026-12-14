import { useEffect, useRef, useState } from 'react';
import { siteConfig } from '../config/site.config';

interface CoinLogoProps {
  size?: 'md' | 'lg';
  fast?: boolean;
}

const RIM_SEGMENTS = 60;

/**
 * - En escritorio (>= 768px): moneda 3D sólida giratoria con canto estriado.
 * - En celular (< 768px): logo circular estático y ligero para máxima fluidez.
 */
export function CoinLogo({ size = 'lg', fast = false }: CoinLogoProps) {
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const isHoveredRef = useRef(false);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 767px)').matches : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const onChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    setIsMobile(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const diameter = size === 'lg' ? (isMobile ? 210 : 260) : isMobile ? 128 : 150;
  const radius = diameter / 2;
  const thickness = size === 'lg' ? 20 : 14;
  const halfT = thickness / 2;
  const segWidth = (2 * Math.PI * radius) / RIM_SEGMENTS + 2.2;

  const coreSlices =
    size === 'lg'
      ? [-8, -6, -4, -2, 0, 2, 4, 6, 8]
      : [-5, -3, -1, 1, 3, 5];

  const logoSrc = siteConfig.brand.logoImage || '/images/maktub-logo.jpg';

  useEffect(() => {
    if (isMobile) return;

    let rafId = 0;
    let angle = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const degPerSec = fast ? 115 : isHoveredRef.current ? 125 : 44;
      angle = (angle + degPerSec * dt) % 360;
      const rad = (angle * Math.PI) / 180;
      const tiltX = Math.cos(rad) * 3.5;
      const bob = Math.sin(now / 750) * 5;

      if (bodyRef.current) {
        bodyRef.current.style.transform = `translateY(${bob.toFixed(2)}px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${angle.toFixed(2)}deg)`;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [fast, isMobile]);

  // Versión móvil: logo circular estático, nítido y sin carga 3D
  if (isMobile) {
    return (
      <div className="relative flex flex-col items-center select-none">
        <div
          className="relative rounded-full overflow-hidden shadow-xl"
          style={{
            width: `${diameter}px`,
            height: `${diameter}px`,
            background: '#5a2e1a',
            boxShadow: '0 14px 32px rgba(42, 20, 11, 0.32)',
          }}
        >
          <img
            src={logoSrc}
            alt={siteConfig.brand.name}
            className="w-full h-full object-cover rounded-full"
            draggable={false}
          />
          <div
            className="absolute inset-0 rounded-full pointer-events-none"
            style={{ boxShadow: 'inset 0 0 0 4px #d8a64e' }}
          />
        </div>
      </div>
    );
  }

  return (
    <div
      className="coin-scene relative flex flex-col items-center select-none cursor-pointer"
      onMouseEnter={() => (isHoveredRef.current = true)}
      onMouseLeave={() => (isHoveredRef.current = false)}
    >
      <div
        ref={bodyRef}
        style={{
          position: 'relative',
          width: `${diameter}px`,
          height: `${diameter}px`,
          transformStyle: 'preserve-3d',
          willChange: 'transform',
        }}
      >
        {/* NÚCLEO INTERNO SÓLIDO */}
        {coreSlices.map((z) => (
          <div
            key={z}
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: '1px',
              borderRadius: '9999px',
              background: '#5a2e1a',
              border: '3px solid #c99a45',
              transform: `translateZ(${z}px)`,
            }}
          />
        ))}

        {/* CANTO CILÍNDRICO SÓLIDO (60 facetas) */}
        {Array.from({ length: RIM_SEGMENTS }).map((_, i) => {
          const a = (i * 360) / RIM_SEGMENTS;
          const shade = i % 2 === 0 ? '#d8a64e' : '#8c5a2b';
          return (
            <div
              key={i}
              aria-hidden="true"
              style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                width: `${segWidth}px`,
                height: `${thickness}px`,
                marginLeft: `${-segWidth / 2}px`,
                marginTop: `${-halfT}px`,
                background: `linear-gradient(180deg, #e7be6e 0%, ${shade} 50%, #4e2816 100%)`,
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
                transform: `rotateZ(${a}deg) translateY(${-(radius - 0.5)}px) rotateX(90deg)`,
              }}
            />
          );
        })}

        {/* CARA FRONTAL */}
        <div
          className="coin-face overflow-hidden"
          style={{
            transform: `translateZ(${halfT}px)`,
            background: '#5a2e1a',
          }}
        >
          <img
            src={logoSrc}
            alt={siteConfig.brand.name}
            className="absolute inset-0 w-full h-full object-cover rounded-full"
            draggable={false}
          />
          <div
            className="absolute inset-0 rounded-full pointer-events-none"
            style={{ boxShadow: 'inset 0 0 0 3px #d8a64e' }}
          />
        </div>

        {/* CARA TRASERA */}
        <div
          className="coin-face overflow-hidden"
          style={{
            transform: `rotateY(180deg) translateZ(${halfT}px)`,
            background: '#5a2e1a',
          }}
        >
          <img
            src={logoSrc}
            alt={siteConfig.brand.name}
            className="absolute inset-0 w-full h-full object-cover rounded-full"
            draggable={false}
          />
          <div
            className="absolute inset-0 rounded-full pointer-events-none"
            style={{ boxShadow: 'inset 0 0 0 3px #d8a64e' }}
          />
        </div>
      </div>
    </div>
  );
}
