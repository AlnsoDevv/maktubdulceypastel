import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { siteConfig } from '../config/site.config';
import { getSeasonPreset, type SeasonTheme } from '../config/seasons';

interface SnowfallProps {
  count?: number;
  className?: string;
  color?: string;
}

const SEASON_PARTICLE_PALETTE: Record<SeasonTheme, string[]> = {
  navidad: ['#ffffff', '#fff7e6', '#ffd76a'],
  verano: ['#f6c453', '#f97360', '#4fbdb6', '#ffe082'],
  otono: ['#d97736', '#c2410c', '#e0a44b', '#9a3412'],
  invierno: ['#ffffff', '#dbeafe', '#93c5fd', '#e0f2fe'],
  primavera: ['#f48fb1', '#fbcfe8', '#86d4a8', '#c7b6f2'],
};

const SEASON_PARTICLE_SHAPES: Record<SeasonTheme, string[]> = {
  navidad: ['❄', '•', '✦'],
  verano: ['☀', '✦', '•'],
  otono: ['🍂', '🍁', '•'],
  invierno: ['❄', '❅', '•'],
  primavera: ['✿', '❀', '•'],
};

/** Partículas estacionales suaves (en celular se desactivan para mantener 60fps). */
export function Snowfall({ count = 32, className = '' }: SnowfallProps) {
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

  const season = getSeasonPreset(siteConfig.theme.season);
  const effectiveCount = isMobile ? Math.min(count, 10) : count;

  const flakes = useMemo(() => {
    const palette = SEASON_PARTICLE_PALETTE[season.id];
    const shapes = SEASON_PARTICLE_SHAPES[season.id];
    return Array.from({ length: effectiveCount }).map((_, i) => ({
      id: i,
      left: (i * 37.3) % 100,
      size: 10 + ((i * 7) % 12),
      duration: 11 + ((i * 3) % 10),
      delay: -((i * 2.7) % 18),
      drift: (((i * 19) % 100) - 50) * 1.4,
      opacity: 0.45 + ((i * 11) % 45) / 100,
      char: shapes[i % shapes.length],
      color: palette[i % palette.length],
    }));
  }, [effectiveCount, season.id]);

  // En celular se desactiva completamente para máxima fluidez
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
              color: f.color,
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

/**
 * Guirnalda superior colgante adaptada a cada estación del año (solo escritorio):
 * - Navidad: luces navideñas cálidas
 * - Verano: banderines festivos de sol, coral y turquesa
 * - Otoño: rama colgante con hojas de otoño en tonos ámbar y terracota
 * - Invierno: guirnalda de cristales de escarcha y estrellas celestes
 * - Primavera: enredadera floral con margaritas y hojas verdes
 */
export function ChristmasLights({ className = '' }: { className?: string }) {
  const season = getSeasonPreset(siteConfig.theme.season);

  // VERANO: Banderines veraniegos
  if (season.id === 'verano') {
    const flags = Array.from({ length: 18 }).map((_, i) => {
      const colors = ['#f97360', '#f6c453', '#4fbdb6', '#ffb47b'];
      return { x: i * 82 + 12, color: colors[i % colors.length] };
    });
    return (
      <div aria-hidden="true" className={`hidden md:block pointer-events-none w-full overflow-hidden select-none ${className}`}>
        <svg viewBox="0 0 1440 48" preserveAspectRatio="none" className="w-full h-9 sm:h-11">
          <path d="M0 6 Q360 20 720 8 T1440 8" fill="none" stroke="#b4693a" strokeWidth="2" opacity="0.7" />
          {flags.map((f, idx) => (
            <polygon
              key={idx}
              points={`${f.x},10 ${f.x + 56},10 ${f.x + 28},39`}
              fill={f.color}
              opacity="0.92"
            />
          ))}
        </svg>
      </div>
    );
  }

  // OTOÑO: Guirnalda de hojas otoñales
  if (season.id === 'otono') {
    const leaves = Array.from({ length: 16 }).map((_, i) => {
      const colors = ['#d97736', '#b85624', '#e0a44b', '#9a3412'];
      return { x: i * 90 + 40, y: 18 + (i % 3) * 6, color: colors[i % colors.length], rot: (i % 2 === 0 ? -18 : 20) };
    });
    return (
      <div aria-hidden="true" className={`hidden md:block pointer-events-none w-full overflow-hidden select-none ${className}`}>
        <svg viewBox="0 0 1440 52" preserveAspectRatio="none" className="w-full h-10 sm:h-11">
          <path
            d="M0 10 Q180 28 360 14 T720 16 T1080 14 T1440 12"
            fill="none"
            stroke="#5a2e1a"
            strokeWidth="2.4"
            opacity="0.85"
          />
          {leaves.map((l, idx) => (
            <g key={idx} transform={`translate(${l.x}, ${l.y}) rotate(${l.rot})`}>
              <path
                d="M0 -2 C9 2, 11 13, 0 21 C-11 13, -9 2, 0 -2 Z"
                fill={l.color}
                opacity="0.92"
              />
              <path d="M0 0 L0 18" stroke="#4a1d0b" strokeWidth="1.2" opacity="0.6" />
            </g>
          ))}
        </svg>
      </div>
    );
  }

  // INVIERNO: Guirnalda de escarcha y cristales de hielo
  if (season.id === 'invierno') {
    const crystals = Array.from({ length: 16 }).map((_, i) => ({
      x: i * 90 + 45,
      y: 22 + (i % 2) * 10,
      color: i % 2 === 0 ? '#dbeafe' : '#93c5fd',
      delay: `${(i % 5) * 0.3}s`,
    }));
    return (
      <div aria-hidden="true" className={`hidden md:block pointer-events-none w-full overflow-hidden select-none ${className}`}>
        <svg viewBox="0 0 1440 54" preserveAspectRatio="none" className="w-full h-10 sm:h-11">
          <path
            d="M0 8 Q180 26 360 12 T720 14 T1080 12 T1440 10"
            fill="none"
            stroke="#60a5fa"
            strokeWidth="1.8"
            opacity="0.65"
          />
          {crystals.map((c, idx) => (
            <g key={idx}>
              <line x1={c.x} y1="12" x2={c.x} y2={c.y} stroke="#93c5fd" strokeWidth="1.2" opacity="0.6" />
              <polygon
                points={`${c.x},${c.y - 7} ${c.x + 6},${c.y} ${c.x},${c.y + 9} ${c.x - 6},${c.y}`}
                fill={c.color}
                className="bulb-core"
                style={{ animationDelay: c.delay }}
              />
            </g>
          ))}
        </svg>
      </div>
    );
  }

  // PRIMAVERA: Enredadera floral con flores pastel y hojitas
  if (season.id === 'primavera') {
    const flowers = Array.from({ length: 16 }).map((_, i) => {
      const colors = ['#f48fb1', '#fbcfe8', '#c7b6f2', '#fde68a'];
      return { x: i * 90 + 45, y: 20 + (i % 3) * 5, color: colors[i % colors.length] };
    });
    return (
      <div aria-hidden="true" className={`hidden md:block pointer-events-none w-full overflow-hidden select-none ${className}`}>
        <svg viewBox="0 0 1440 52" preserveAspectRatio="none" className="w-full h-10 sm:h-11">
          <path
            d="M0 10 Q180 30 360 14 T720 18 T1080 14 T1440 12"
            fill="none"
            stroke="#4d9b6f"
            strokeWidth="2.2"
            opacity="0.8"
          />
          {flowers.map((f, idx) => (
            <g key={idx} transform={`translate(${f.x}, ${f.y})`}>
              <ellipse cx="-10" cy="-2" rx="7" ry="3.5" fill="#68bd8c" transform="rotate(-25)" />
              <ellipse cx="10" cy="-2" rx="7" ry="3.5" fill="#68bd8c" transform="rotate(25)" />
              <circle cx="0" cy="-6" r="4.5" fill={f.color} />
              <circle cx="6" cy="0" r="4.5" fill={f.color} />
              <circle cx="0" cy="6" r="4.5" fill={f.color} />
              <circle cx="-6" cy="0" r="4.5" fill={f.color} />
              <circle cx="0" cy="0" r="3" fill="#f6c453" />
            </g>
          ))}
        </svg>
      </div>
    );
  }

  // NAVIDAD: Luces navideñas cálidas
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
        <path
          d="M0 10 Q140 40 295 16 T550 18 T805 20 T1060 16 T1315 20 T1440 12"
          fill="none"
          stroke="#274b33"
          strokeWidth="2.4"
          opacity="0.85"
        />
        {bulbs.map((b, idx) => (
          <g key={idx}>
            <rect x={b.x - 3} y={b.y - 4} width="6" height="5" rx="1.5" fill="#2f5a3d" />
            <circle
              cx={b.x}
              cy={b.y + 7}
              r="14"
              fill={b.color}
              className="bulb-glow"
              style={{ animationDelay: b.delay }}
            />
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

/** Adorno lateral del badge principal, adaptado a cada estación del año */
export function HollyAccent({ className = 'w-12 h-8' }: { className?: string }) {
  const season = getSeasonPreset(siteConfig.theme.season);

  if (season.id === 'verano') {
    return (
      <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
        <circle cx="24" cy="24" r="10" fill="#f6c453" stroke="#e25b45" strokeWidth="2" />
        <path
          d="M24 5v6M24 37v6M5 24h6M37 24h6M10.5 10.5l4.2 4.2M33.3 33.3l4.2 4.2M37.5 10.5l-4.2 4.2M14.7 33.3l-4.2 4.2"
          stroke="#e25b45"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (season.id === 'otono') {
    return (
      <svg viewBox="0 0 60 48" fill="none" className={className} aria-hidden="true">
        <path
          d="M30 6 L35 18 L48 16 L39 26 L46 36 L33 34 L30 43 L27 34 L14 36 L21 26 L12 16 L25 18 Z"
          fill="#d97736"
          stroke="#8a3512"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path d="M30 14 L30 42" stroke="#8a3512" strokeWidth="1.5" />
      </svg>
    );
  }

  if (season.id === 'invierno') {
    return (
      <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
        <path
          d="M24 6v36M8.4 15l31.2 18M39.6 15 8.4 33"
          stroke="#2b5ea7"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <circle cx="24" cy="24" r="4" fill="#93c5fd" stroke="#2b5ea7" strokeWidth="1.6" />
      </svg>
    );
  }

  if (season.id === 'primavera') {
    return (
      <svg viewBox="0 0 56 48" fill="none" className={className} aria-hidden="true">
        <ellipse cx="14" cy="30" rx="9" ry="4.5" fill="#68bd8c" transform="rotate(-20 14 30)" />
        <ellipse cx="42" cy="30" rx="9" ry="4.5" fill="#68bd8c" transform="rotate(20 42 30)" />
        <circle cx="28" cy="14" r="6" fill="#f48fb1" />
        <circle cx="36" cy="22" r="6" fill="#f48fb1" />
        <circle cx="28" cy="30" r="6" fill="#f48fb1" />
        <circle cx="20" cy="22" r="6" fill="#f48fb1" />
        <circle cx="28" cy="22" r="4.5" fill="#f6c453" />
      </svg>
    );
  }

  // Navidad: acebo tradicional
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

/** Separador orgánico estilo chocolate derretido entre portada y vitrina */
export function DripDivider({
  color = '#2a140b',
  background = '#fbf3e4',
}: {
  color?: string;
  background?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className="drip-divider w-full overflow-hidden leading-none select-none"
      style={{ backgroundColor: background }}
    >
      <svg
        viewBox="0 0 1440 84"
        preserveAspectRatio="none"
        className="block w-full h-12 sm:h-16"
      >
        <path
          d="M0 44 C80 44 100 12 160 12 C220 12 240 62 300 62 C360 62 380 22 450 22 C520 22 540 72 610 72 C680 72 700 18 770 18 C840 18 860 58 930 58 C1000 58 1030 14 1110 14 C1190 14 1210 66 1280 66 C1350 66 1380 28 1440 28 L1440 84 L0 84 Z"
          fill={color}
        />
      </svg>
    </div>
  );
}

