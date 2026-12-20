import React from 'react';
import { generateKolamPaths } from '../../utils/kolam.js';

/** Srirangam Raja Gopuram royal silhouette */
export function RajaGopuramSVG({ className = 'w-64 h-48', stroke = '#D4AF37', fill = '#112A22', opacity = 1 }) {
  const tiers = [
    { y: 150, w: 184, h: 24 },
    { y: 128, w: 162, h: 22 },
    { y: 108, w: 142, h: 20 },
    { y: 89, w: 124, h: 19 },
    { y: 71, w: 106, h: 18 },
    { y: 54, w: 90, h: 17 },
    { y: 39, w: 74, h: 15 },
    { y: 26, w: 58, h: 13 },
  ];
  return (
    <svg viewBox="0 0 240 190" className={className} fill="none" opacity={opacity} aria-hidden="true">
      {/* Base gateway */}
      <rect x="18" y="172" width="204" height="12" rx="2" fill={fill} stroke={stroke} strokeWidth="1.2" />
      <rect x="104" y="154" width="32" height="30" rx="2" fill={stroke} fillOpacity="0.16" stroke={stroke} strokeWidth="1" />
      {/* Tiers */}
      {tiers.map((t, i) => {
        const x = 120 - t.w / 2;
        const count = Math.max(3, 9 - i);
        const step = t.w / (count + 1);
        return (
          <g key={i}>
            <rect x={x} y={t.y} width={t.w} height={t.h} rx="1.5" fill={fill} stroke={stroke} strokeWidth="1" />
            <line x1={x - 3} y1={t.y} x2={x + t.w + 3} y2={t.y} stroke={stroke} strokeWidth="1.4" />
            {Array.from({ length: count }).map((_, k) => (
              <rect
                key={k}
                x={x + step * (k + 1) - 3.5}
                y={t.y + 4}
                width="7"
                height={t.h - 7}
                rx="3"
                fill={stroke}
                fillOpacity={0.25 + (k % 2) * 0.14}
              />
            ))}
          </g>
        );
      })}
      {/* Crown barrel vault & kalasams */}
      <path d="M90 26 Q94 12 120 12 Q146 12 150 26 Z" fill={fill} stroke={stroke} strokeWidth="1.3" />
      {[99, 109.5, 120, 130.5, 141].map((kx, idx) => (
        <g key={idx}>
          <line x1={kx} y1="12" x2={kx} y2="6" stroke={stroke} strokeWidth="1.3" />
          <circle cx={kx} cy="5" r="2.2" fill={stroke} />
        </g>
      ))}
    </svg>
  );
}

/** Traditional Brass Kuthuvilakku Lamp with controllable flame */
export function KuthuvilakkuSVG({ lit = false, className = 'w-44 h-56' }) {
  return (
    <svg viewBox="0 0 180 230" className={className} fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="brassGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#8C6D1F" />
          <stop offset="30%" stopColor="#F6E8B1" />
          <stop offset="55%" stopColor="#D4AF37" />
          <stop offset="85%" stopColor="#8C6D1F" />
          <stop offset="100%" stopColor="#E6C65C" />
        </linearGradient>
        <radialGradient id="flameGlow" cx="50%" cy="55%" r="55%">
          <stop offset="0%" stopColor="#FFF7C8" stopOpacity="0.95" />
          <stop offset="35%" stopColor="#F2B632" stopOpacity="0.65" />
          <stop offset="70%" stopColor="#D97706" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#D97706" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Halo when lit */}
      {lit && <circle cx="90" cy="48" r="62" fill="url(#flameGlow)" />}

      {/* Flame */}
      {lit ? (
        <g className="animate-flame" style={{ transformOrigin: '90px 66px' }}>
          <path d="M90 16 C104 38 106 52 90 68 C74 52 76 38 90 16 Z" fill="#F2B632" />
          <path d="M90 30 C98 44 99 54 90 65 C81 54 82 44 90 30 Z" fill="#FFF8D2" />
        </g>
      ) : (
        <path d="M90 52 C92 58 92 64 90 68" stroke="#6B5329" strokeWidth="3" strokeLinecap="round" />
      )}

      {/* Top spire finial */}
      <ellipse cx="90" cy="70" rx="8" ry="3.5" fill="url(#brassGrad)" />
      {/* Oil basin (5-wick star rim) */}
      <path d="M40 78 Q90 66 140 78 Q128 96 90 98 Q52 96 40 78 Z" fill="url(#brassGrad)" stroke="#6F5518" strokeWidth="0.8" />
      <path d="M46 78 Q90 88 134 78" stroke="#FFF1BD" strokeWidth="1" opacity="0.6" />
      {/* Decorative small wicks */}
      {[56, 72, 108, 124].map((wx, i) => (
        <circle key={i} cx={wx} cy="75" r={lit ? 3.5 : 2} fill={lit ? '#F6D365' : '#6B5329'} />
      ))}

      {/* Central carved stem */}
      <path d="M84 96 L96 96 L98 188 L82 188 Z" fill="url(#brassGrad)" />
      <ellipse cx="90" cy="116" rx="14" ry="5" fill="url(#brassGrad)" stroke="#6F5518" strokeWidth="0.7" />
      <ellipse cx="90" cy="142" rx="11" ry="4" fill="url(#brassGrad)" stroke="#6F5518" strokeWidth="0.7" />
      <ellipse cx="90" cy="166" rx="15" ry="5" fill="url(#brassGrad)" stroke="#6F5518" strokeWidth="0.7" />

      {/* Bell base */}
      <path d="M54 208 Q64 188 90 186 Q116 188 126 208 Z" fill="url(#brassGrad)" stroke="#6F5518" strokeWidth="0.8" />
      <rect x="44" y="206" width="92" height="9" rx="4.5" fill="url(#brassGrad)" />
      <rect x="36" y="214" width="108" height="7" rx="3.5" fill="#9E7B23" />
    </svg>
  );
}

/** Deterministic Sikku Kolam SVG with optional stroke-draw animation */
export function SikkuKolamSVG({
  seed = 'Srirangam',
  size = 280,
  color = '#D4AF37',
  className = '',
  strokeWidth = 1.8,
  draw = false,
  opacity = 0.85,
}) {
  const { paths, dots } = React.useMemo(() => generateKolamPaths(seed, size), [seed, size]);
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className={className} fill="none" opacity={opacity} aria-hidden="true">
      {paths.map((d, i) => (
        <path
          key={i}
          d={d}
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeOpacity={i === 2 ? 0.55 : 0.95}
          pathLength={draw ? 1 : undefined}
          className={draw ? 'kolam-draw-path' : ''}
        />
      ))}
      {dots.map((dot, i) => (
        <circle key={i} cx={dot.x} cy={dot.y} r={Math.max(1.6, dot.r)} fill={color} opacity="0.9" />
      ))}
    </svg>
  );
}

/** Mango-Leaf Toranam & Jasmine garland topper */
export function ToranamBannerSVG({ className = 'w-full h-12' }) {
  const leaves = Array.from({ length: 13 });
  return (
    <svg viewBox="0 0 600 62" className={className} preserveAspectRatio="xMidYMin slice" aria-hidden="true">
      <path d="M0 10 Q150 22 300 10 Q450 22 600 10" stroke="#D4AF37" strokeWidth="2.2" fill="none" />
      {leaves.map((_, i) => {
        const x = 24 + i * 46;
        const yOff = Math.sin((i / 6) * Math.PI) * 7;
        return (
          <g key={i} transform={`translate(${x}, ${12 + yOff})`}>
            {/* Mango leaf */}
            <path d="M0 0 Q-10 18 0 38 Q10 18 0 0 Z" fill={i % 2 === 0 ? '#2D6A4F' : '#1E523C'} stroke="#D4AF37" strokeWidth="0.6" />
            <line x1="0" y1="2" x2="0" y2="33" stroke="#90C7A9" strokeWidth="0.7" opacity="0.6" />
            {/* Jasmine bud dot */}
            <circle cx="0" cy="-2" r="4.2" fill="#FBF8F3" />
            <circle cx="-6" cy="1" r="3" fill="#FBF8F3" opacity="0.9" />
            <circle cx="6" cy="1" r="3" fill="#FBF8F3" opacity="0.9" />
            {i % 3 === 1 && <circle cx="0" cy="41" r="3" fill="#F2B632" />}
          </g>
        );
      })}
    </svg>
  );
}

/** Kaveri flowing gold river wave divider */
export function KaveriDividerSVG({ className = 'w-full h-10', color = '#D4AF37' }) {
  return (
    <svg viewBox="0 0 600 44" className={className} fill="none" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 24 Q75 8 150 24 T300 24 T450 24 T600 24" stroke={color} strokeWidth="1.4" opacity="0.65" />
      <path d="M0 30 Q75 16 150 30 T300 30 T450 30 T600 30" stroke={color} strokeWidth="0.9" opacity="0.38" />
      <circle cx="300" cy="22" r="3.5" fill={color} />
    </svg>
  );
}

/** Golden ornate corner ornament */
export function TempleCornerSVG({ className = 'w-10 h-10', flipX = false, flipY = false }) {
  const sx = flipX ? -1 : 1;
  const sy = flipY ? -1 : 1;
  return (
    <svg viewBox="0 0 48 48" className={className} style={{ transform: `scale(${sx}, ${sy})` }} fill="none" aria-hidden="true">
      <path d="M4 44 L4 12 Q4 4 12 4 L44 4" stroke="#D4AF37" strokeWidth="2" />
      <path d="M10 34 L10 14 Q10 10 14 10 L34 10" stroke="#D4AF37" strokeWidth="1" opacity="0.65" />
      <circle cx="14" cy="14" r="3" fill="#D4AF37" />
      <path d="M4 4 L12 12" stroke="#F0CF65" strokeWidth="1.4" />
    </svg>
  );
}

/** Delicate Jasmine string hanging accent */
export function JasmineStrandSVG({ className = 'w-6 h-24' }) {
  return (
    <svg viewBox="0 0 28 110" className={className} fill="none" aria-hidden="true">
      <line x1="14" y1="0" x2="14" y2="100" stroke="#A7C957" strokeWidth="1.2" opacity="0.7" />
      {[12, 26, 40, 54, 68, 82].map((y, i) => (
        <g key={i}>
          <circle cx={i % 2 === 0 ? 11 : 17} cy={y} r="5.5" fill="#FBF8F3" />
          <circle cx={i % 2 === 0 ? 17 : 11} cy={y + 3} r="4.5" fill="#F3ECE0" />
        </g>
      ))}
      <circle cx="14" cy="96" r="5" fill="#E87A90" />
      <circle cx="14" cy="103" r="3.5" fill="#F2B632" />
    </svg>
  );
}
