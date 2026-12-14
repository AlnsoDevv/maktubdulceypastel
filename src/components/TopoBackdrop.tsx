interface TopoBackdropProps {
  strokeColor?: string;
  opacity?: number;
}

/**
 * Líneas topográficas orgánicas continuas (motivo visual unificador
 * inspirado en landonorris.com).
 */
export function TopoBackdrop({
  strokeColor = 'currentColor',
  opacity = 0.08,
}: TopoBackdropProps) {
  return (
    <svg
      aria-hidden="true"
      className="hidden md:block pointer-events-none absolute inset-0 w-full h-full object-cover"
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      style={{ opacity }}
    >
      <g stroke={strokeColor} strokeWidth="1.2">
        <path d="M-80 140 C160 60, 320 260, 560 190 C810 115, 980 280, 1260 180 C1380 135, 1470 170, 1540 140" />
        <path d="M-80 220 C190 120, 350 340, 610 250 C850 170, 1020 350, 1300 240 C1410 195, 1490 230, 1540 210" />
        <path d="M-100 320 C150 230, 380 430, 660 330 C920 240, 1080 420, 1340 320 C1430 285, 1500 310, 1560 290" />
        <path d="M-80 470 C210 380, 390 560, 690 460 C960 370, 1130 530, 1390 440 C1460 415, 1510 445, 1560 430" />
        <path d="M-90 610 C170 530, 370 690, 680 600 C950 520, 1140 680, 1410 580 C1470 560, 1520 585, 1560 570" />
        <path d="M-80 760 C200 680, 410 830, 720 740 C990 660, 1170 820, 1430 730 C1490 710, 1530 735, 1560 725" />
        <ellipse cx="1160" cy="240" rx="210" ry="95" transform="rotate(-14 1160 240)" />
        <ellipse cx="1160" cy="240" rx="145" ry="62" transform="rotate(-14 1160 240)" />
        <ellipse cx="260" cy="640" rx="230" ry="105" transform="rotate(11 260 640)" />
        <ellipse cx="260" cy="640" rx="155" ry="68" transform="rotate(11 260 640)" />
      </g>
    </svg>
  );
}
