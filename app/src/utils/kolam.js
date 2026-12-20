/**
 * Deterministic Name-Seeded Sikku Kolam Generator
 * Produces unique, continuous, royal symmetric Tamil kolam geometry on SVG or Canvas.
 */

export function hashString(str = 'Vanakkam') {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h >>> 0);
}

function seededRand(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Generates radial sikku kolam loop paths & pulli dots seeded by a guest's name.
 */
export function generateKolamPaths(name = 'Guest', size = 300) {
  const seed = hashString((name || 'Guest').toLowerCase().trim());
  const rand = seededRand(seed);
  const cx = size / 2;
  const cy = size / 2;
  const maxR = size * 0.44;
  const symmetry = [6, 8, 10, 12][Math.floor(rand() * 4)];
  const rings = 2 + Math.floor(rand() * 2); // 2 or 3 nested sikku rings
  const paths = [];
  const dots = [];

  // Pulli grid dots in radial rings
  dots.push({ x: cx, y: cy, r: size * 0.015 });
  for (let rIdx = 1; rIdx <= rings; rIdx++) {
    const r = (maxR * rIdx) / (rings + 0.35);
    for (let i = 0; i < symmetry; i++) {
      const a = (i / symmetry) * Math.PI * 2;
      dots.push({
        x: cx + Math.cos(a) * r,
        y: cy + Math.sin(a) * r,
        r: size * (0.012 - rIdx * 0.0015),
      });
    }
  }

  // Continuous interlaced lotus-sikku ribbons
  for (let layer = 0; layer < 2; layer++) {
    const innerR = maxR * (0.18 + layer * 0.25);
    const outerR = maxR * (0.52 + layer * 0.42);
    const lobeAmp = 0.72 + rand() * 0.32;
    const steps = symmetry * 24;
    let d = '';
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * Math.PI * 2;
      const wave = Math.sin(t * symmetry + (layer === 1 ? Math.PI / symmetry : 0));
      const radius = innerR + (outerR - innerR) * (0.5 + 0.5 * wave * lobeAmp);
      const x = cx + Math.cos(t) * radius;
      const y = cy + Math.sin(t) * radius;
      d += i === 0 ? `M ${x.toFixed(1)} ${y.toFixed(1)}` : ` L ${x.toFixed(1)} ${y.toFixed(1)}`;
    }
    paths.push(d + ' Z');
  }

  // Interwoven figure-eight petals at every symmetry axis
  const petalR = maxR * (0.36 + rand() * 0.14);
  const petalW = (size * 0.065) * (0.85 + rand() * 0.35);
  let petalPath = '';
  for (let i = 0; i < symmetry; i++) {
    const a = (i / symmetry) * Math.PI * 2;
    const perp = a + Math.PI / 2;
    const tipX = cx + Math.cos(a) * (maxR * 0.92);
    const tipY = cy + Math.sin(a) * (maxR * 0.92);
    const c1x = cx + Math.cos(a) * petalR + Math.cos(perp) * petalW;
    const c1y = cy + Math.sin(a) * petalR + Math.sin(perp) * petalW;
    const c2x = cx + Math.cos(a) * petalR - Math.cos(perp) * petalW;
    const c2y = cy + Math.sin(a) * petalR - Math.sin(perp) * petalW;
    petalPath += `M ${cx.toFixed(1)} ${cy.toFixed(1)} Q ${c1x.toFixed(1)} ${c1y.toFixed(1)} ${tipX.toFixed(1)} ${tipY.toFixed(1)} Q ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${cx.toFixed(1)} ${cy.toFixed(1)} `;
  }
  paths.push(petalPath);

  return { paths, dots, symmetry, seed };
}

import { generateVerifiedSikkuKolam } from './sikkuEngine.js';

/**
 * Draws a mathematically verified single-closed-loop mirror-curve Sikku Kolam onto Canvas!
 */
export function drawKolamOnCanvas(ctx, name, cx, cy, size, strokeColor = '#D4AF37', lineWidth = 2.8, alpha = 0.92) {
  const k = generateVerifiedSikkuKolam(name || 'Guest', size);
  const vb = k.fallback ? 200 : k.size;
  const sc = size / vb;
  ctx.save();
  ctx.translate(cx - size / 2, cy - size / 2);
  ctx.scale(sc, sc);
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = lineWidth / sc;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  ctx.stroke(new Path2D(k.d));

  ctx.fillStyle = strokeColor === '#D4AF37' || strokeColor === '#C89828' ? '#841B38' : '#FAF3E3';
  const dotR = Math.max(2.6, 3.8 / sc);
  k.dots.forEach(([x, y]) => {
    ctx.beginPath();
    ctx.arc(x, y, dotR, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}
