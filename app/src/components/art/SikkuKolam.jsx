import React, { useMemo, useId } from 'react';
import { motion } from 'framer-motion';
import { generateVerifiedSikkuKolam } from '../../utils/sikkuEngine.js';

/**
 * Reusable Mathematical Mirror-Curve Sikku Kolam Component
 * ---------------------------------------------------------
 * Props:
 *   seed    : string  (deterministic — guest name yields a unique kolam!)
 *   size    : number  (px)
 *   variant : "mandala" | "border" | "corner" | "mini"
 *   animate : boolean (draws the continuous closed loop with stroke-dashoffset!)
 *   stroke  : string  (gold default)
 *   dotColor: string  (ivory/maroon pulli dots)
 */
export function SikkuKolam({
  seed = 'Vanakkam',
  size = 200,
  variant = 'mandala',
  animate = false,
  stroke = '#D4AF37',
  dotColor = '#FAF3E3',
  className = '',
  strokeWidth,
  glow = true,
}) {
  const uid = useId().replace(/:/g, '');
  const filterId = `kolam-glow-${uid}`;

  const kolam = useMemo(() => {
    const dim = variant === 'mini' ? 120 : variant === 'corner' ? 160 : 240;
    return generateVerifiedSikkuKolam(seed, dim);
  }, [seed, variant]);

  const vbSize = kolam.viewBox || 240;
  const sw = strokeWidth ?? (variant === 'mini' ? 6 : variant === 'border' ? 4.2 : 3.8);
  const dotR = variant === 'mini' ? 4.6 : variant === 'border' ? 3.8 : 4.2;

  if (variant === 'border') {
    const tiles = [0, 1, 2, 3, 4];
    return (
      <div className={`flex items-center justify-center overflow-hidden gap-1 ${className}`} aria-hidden="true">
        {tiles.map((i) => (
          <svg
            key={i}
            viewBox={`0 0 ${vbSize} ${vbSize}`}
            width={size}
            height={size}
            fill="none"
            className="shrink-0 opacity-90"
          >
            <path
              d={kolam.d}
              stroke={stroke}
              strokeWidth={sw}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {kolam.dots.map(([x, y], di) => (
              <circle
                key={di}
                cx={kolam.fallback ? x : x}
                cy={kolam.fallback ? y : y}
                r={dotR}
                fill={dotColor}
              />
            ))}
          </svg>
        ))}
      </div>
    );
  }

  return (
    <svg
      viewBox={`0 0 ${vbSize} ${vbSize}`}
      width={size}
      height={size}
      className={className}
      fill="none"
      aria-hidden="true"
    >
      {glow && (
        <defs>
          <filter id={filterId} x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="2.6" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
      )}

      {/* Subtle delicate inner shadow border on mandala variant */}
      {variant === 'mandala' && (
        <circle
          cx={vbSize / 2}
          cy={vbSize / 2}
          r={vbSize * 0.46}
          stroke={stroke}
          strokeWidth="0.9"
          strokeDasharray="3 5"
          opacity="0.45"
        />
      )}

      {/* Authentic Interwoven Sikku Ribbons (subtle rotation per guest seed) */}
      <g
        filter={glow ? `url(#${filterId})` : undefined}
        transform={kolam.rotateDeg ? `rotate(${kolam.rotateDeg} ${vbSize / 2} ${vbSize / 2})` : undefined}
      >
        {(kolam.paths || [kolam.d]).map((pStr, idx) =>
          animate ? (
            <motion.path
              key={idx}
              d={pStr}
              stroke={stroke}
              strokeWidth={sw}
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0, opacity: 0.35 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 1.5, delay: idx * 0.22, ease: [0.4, 0, 0.2, 1] }}
            />
          ) : (
            <path
              key={idx}
              d={pStr}
              stroke={stroke}
              strokeWidth={sw}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )
        )}

        {/* Crisp Pulli Dots cleanly nestled inside every loop */}
        {kolam.dots.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={dotR} fill={dotColor} opacity="0.96" />
        ))}
      </g>
    </svg>
  );
}
