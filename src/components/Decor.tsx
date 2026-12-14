import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { siteConfig } from '../config/site.config';

interface SnowfallProps {
  count?: number;
  className?: string;
  color?: string;
}

/** Copos de nieve cayendo suavemente (en celular reduce la cantidad para mantener 60fps). */
export function Snowfall({ count = 32, className = '', color = '#fff' }: SnowfallProps) {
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

  const effectiveCount = isMobile ? Math.min(count, 10) : count;

  const flakes = useMemo(
    () =>
      Array.from({ length: effectiveCount }).map((_, i) => ({
        id: i,
        left: (i * 37.3) % 100,
        size: 8 + ((i * 7) % 12),
        duration: 11 + ((i * 3) % 10),
        delay: -((i * 2.7) % 18),
        drift: (((i * 19) % 100) - 50) * 1.4,
        opacity: 0.35 + ((i * 11) % 45) / 100,
        char: i % 3 === 0 ? '❄' : '•',
      })),
    [effectiveCount]
  );

  // En celular se desactiva completamente la nieve para máxima fluidez
  if (!siteConfig.features.enableSnow || isMobile) return null;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none inset-0 overflow-hidden ${className || 'absolute'}`}
    >
      {flakes.map((f) => (
        <span
          key={f.id}
          className="snowflake"
          style={
            {
              left: `${f.left}%`,
              fontSize: `${f.size}px`,
              color,
              opacity: f.opacity,
              animationDuration: `${f.duration}s`,
              animationDelay: `${f.delay}s`,
              '--drift': `${f.drift}px`,
            } as CSSProperties
          }
        >
          {f.char}
        </span>
      ))}
    </div>
  );
}

/** Guirnalda de luces navideñas cálidas colgando suavemente */
export function ChristmasLights({ className = '' }: { className?: string }) {
  const bulbs = [
    { x: 45, y: 20, color: '#ffd76a', delay: '0s' },
    { x: 125, y: 31, color: '#e64852', delay: '0.4s' },
    { x: 210, y: 26, color: '#ffd76a', delay: '0.9s' },
    { x: 295, y: 17, color: '#7be3a8', delay: '0.2s' },
    { x: 380, y: 29, color: '#ffd76a', delay: '0.7s' },
    { x: 465, y: 31, color: '#f4a7b9', delay: '1.1s' },
    { x: 550, y: 20, color: '#ffd76a', delay: '0.3s' },
    { x: 635, y: 28, color: '#e64852', delay: '0.8s' },
    { x: 720, y: 32, color: '#ffd76a', delay: '0.1s' },
    { x: 805, y: 21, color: '#7be3a8', delay: '0.6s' },
    { x: 890, y: 29, color: '#ffd76a', delay: '1.0s' },
    { x: 975, y: 30, color: '#f4a7b9', delay: '0.5s' },
    { x: 1060, y: 18, color: '#ffd76a', delay: '0.2s' },
    { x: 1145, y: 29, color: '#e64852', delay: '0.9s' },
    { x: 1230, y: 31, color: '#ffd76a', delay: '0.4s' },
    { x: 1315, y: 22, color: '#7be3a8', delay: '0.7s' },
    { x: 1395, y: 28, color: '#ffd76a', delay: '0.1s' },
  ];

  return (
    <div aria-hidden="true" className={`hidden md:block pointer-events-none w-full overflow-hidden select-none ${className}`}>
      <svg viewBox="0 0 1440 54" preserveAspectRatio="none" className="w-full h-10 sm:h-12">
        {/* Cable oscuro de pino */}
        <path
          d="M0 10 Q140 40 295 16 T550 18 T805 20 T1060 16 T1315 20 T1440 12"
          fill="none"
          stroke="#274b33"
          strokeWidth="2.4"
          opacity="0.85"
        />
        {bulbs.map((b, idx) => (
          <g key={idx}>
            {/* Casquillo */}
            <rect x={b.x - 3} y={b.y - 4} width="6" height="5" rx="1.5" fill="#2f5a3d" />
            {/* Halo luminoso */}
            <circle
              cx={b.x}
              cy={b.y + 7}
              r="14"
              fill={b.color}
              className="bulb-glow"
              style={{ animationDelay: b.delay }}
            />
            {/* Bombilla */}
            <ellipse
              cx={b.x}
              cy={b.y + 7}
              rx="4.2"
              ry="6.5"
              fill={b.color}
              className="bulb-core"
              style={{ animationDelay: b.delay }}
            />
          </g>
        ))}
      </svg>
    </div>
  );
}

/** Ramita de acebo con bayas rojas (como en el logo de Maktub) */
export function HollyAccent({ className = 'w-12 h-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 80 50" fill="none" className={className} aria-hidden="true">
      <path d="M38 28 Q22 10 6 18 Q16 26 12 36 Q26 32 38 28 Z" fill="#2f7a4a" stroke="#1e5130" strokeWidth="1.5" />
      <path d="M42 28 Q58 10 74 18 Q64 26 68 36 Q54 32 42 28 Z" fill="#3a8f58" stroke="#1e5130" strokeWidth="1.5" />
      <circle cx="35" cy="27" r="5.5" fill="#c62f3a" />
      <circle cx="45" cy="27" r="5.5" fill="#d93844" />
      <circle cx="40" cy="20" r="5.5" fill="#e64852" />
      <circle cx="38.5" cy="18.5" r="1.4" fill="#fff" opacity="0.7" />
      <circle cx="33.5" cy="25.5" r="1.2" fill="#fff" opacity="0.7" />
      <circle cx="43.5" cy="25.5" r="1.2" fill="#fff" opacity="0.7" />
    </svg>
  );
}

/** Cuenta regresiva en vivo hacia Navidad (25 de diciembre) */
export function ChristmasCountdown() {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, mins: 0, isChristmas: false });

  useEffect(() => {
    const compute = () => {
      const now = new Date();
      let target = new Date(now.getFullYear(), 11, 25, 0, 0, 0);
      if (now.getMonth() === 11 && now.getDate() === 25) {
        setTimeLeft({ days: 0, hours: 0, mins: 0, isChristmas: true });
        return;
      }
      if (now > target) {
        target = new Date(now.getFullYear() + 1, 11, 25, 0, 0, 0);
      }
      const diff = target.getTime() - now.getTime();
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((diff / (1000 * 60)) % 60);
      setTimeLeft({ days, hours, mins, isChristmas: false });
    };

    compute();
    const id = window.setInterval(compute, 30000);
    return () => window.clearInterval(id);
  }, []);

  if (timeLeft.isChristmas) {
    return (
      <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#c62f3a] text-[#fbf3e4] text-xs font-extrabold tracking-[0.2em] uppercase shadow-md">
        <span>🎄</span>
        <span>¡Feliz Navidad!</span>
      </div>
    );
  }

  return (
    <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-2xl border border-[#c62f3a]/25 bg-[#fffaf3]/90 backdrop-blur-sm shadow-sm text-[#3d1d10]">
      <span className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#c62f3a]">
        🎄 Faltan
      </span>
      <div className="flex items-center gap-1.5 font-display text-sm sm:text-base font-bold">
        <span className="px-2 py-0.5 rounded-md bg-[#3d1d10] text-[#ffd76a]">
          {timeLeft.days}d
        </span>
        <span className="px-2 py-0.5 rounded-md bg-[#3d1d10] text-[#fbf3e4]">
          {String(timeLeft.hours).padStart(2, '0')}h
        </span>
        <span className="px-2 py-0.5 rounded-md bg-[#3d1d10] text-[#f4a7b9]">
          {String(timeLeft.mins).padStart(2, '0')}m
        </span>
      </div>
      <span className="hidden sm:inline text-[11px] font-semibold uppercase tracking-wider text-[#3d1d10]/70">
        para Navidad
      </span>
    </div>
  );
}

interface DripDividerProps {
  color?: string;
  background?: string;
}

/** Divisor de chocolate derritiéndose entre secciones (como la "M" del logo). */
export function DripDivider({ color = '#5a2e1a', background = 'transparent' }: DripDividerProps) {
  const drips = [
    { x: 60, h: 40 }, { x: 150, h: 85 }, { x: 240, h: 30 }, { x: 330, h: 110 },
    { x: 430, h: 50 }, { x: 520, h: 95 }, { x: 610, h: 35 }, { x: 700, h: 120 },
    { x: 800, h: 45 }, { x: 890, h: 80 }, { x: 980, h: 30 }, { x: 1070, h: 100 },
    { x: 1160, h: 55 }, { x: 1250, h: 90 }, { x: 1340, h: 40 },
  ];
  return (
    <div aria-hidden="true" className="relative w-full leading-none" style={{ background }}>
      <svg viewBox="0 0 1440 150" preserveAspectRatio="none" className="drip-divider block w-full h-16 sm:h-24">
        <rect x="0" y="0" width="1440" height="26" fill={color} />
        {drips.map((d, i) => (
          <path
            key={i}
            d={`M${d.x - 22} 20 Q${d.x - 18} ${d.h * 0.6} ${d.x - 10} ${d.h} A12 12 0 0 0 ${d.x + 10} ${d.h} Q${d.x + 18} ${d.h * 0.6} ${d.x + 22} 20 Z`}
            fill={color}
            style={{ animationDelay: `${(i % 5) * 0.12}s` }}
          />
        ))}
      </svg>
    </div>
  );
}
