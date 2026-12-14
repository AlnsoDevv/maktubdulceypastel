import { useState } from 'react';

interface StarRatingProps {
  value: number;
  onChange?: (value: number) => void;
  size?: number;
  label?: string;
}

function StarIcon({ filled, size }: { filled: boolean; size: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill={filled ? '#e2b25a' : 'none'}
      stroke={filled ? '#e2b25a' : 'rgba(250, 244, 236, 0.35)'}
      strokeWidth="1.7"
      strokeLinejoin="round"
    >
      <path d="m12 3.2 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.6l6.1-.9L12 3.2Z" />
    </svg>
  );
}

export function StarRating({ value, onChange, size = 20, label = 'Calificación' }: StarRatingProps) {
  const [hovered, setHovered] = useState(0);
  const interactive = Boolean(onChange);
  const active = hovered || value;

  if (!interactive) {
    return (
      <span
        className="inline-flex items-center gap-0.5"
        role="img"
        aria-label={`${label}: ${value.toFixed(1)} de 5`}
      >
        {[1, 2, 3, 4, 5].map((star) => (
          <StarIcon key={star} filled={star <= Math.round(value)} size={size} />
        ))}
      </span>
    );
  }

  return (
    <div
      className="inline-flex items-center gap-0.5"
      role="radiogroup"
      aria-label={label}
      onMouseLeave={() => setHovered(0)}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          role="radio"
          aria-checked={value === star}
          aria-label={`${star} de 5 estrellas`}
          onMouseEnter={() => setHovered(star)}
          onFocus={() => setHovered(star)}
          onBlur={() => setHovered(0)}
          onClick={() => onChange?.(star)}
          className="rounded p-0.5 cursor-pointer transition-transform duration-200 hover:scale-110 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        >
          <StarIcon filled={star <= active} size={size} />
        </button>
      ))}
    </div>
  );
}
