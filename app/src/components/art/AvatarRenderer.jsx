import React from 'react';

export const AVATAR_DEFAULTS = {
  skin: '#C68A63',
  hair: 'long',
  hairColor: '#1E1A18',
  face: 'oval',
  glasses: 'none',
  outfit: 'saree',
  outfitColor: '#8B1E3F',
  accentColor: '#D4AF37',
  jewellery: 'gold',
  jasmine: true,
  turban: false,
  mark: 'bindi', // none | bindi | tilak | vibhuti
};

export const AVATAR_OPTIONS = {
  skins: ['#F3D2B8', '#E0B08A', '#C68A63', '#A86D48', '#835032', '#5E361E'],
  hairs: [
    { id: 'long', label: 'Long' },
    { id: 'bun', label: 'Bun' },
    { id: 'bob', label: 'Bob' },
    { id: 'short', label: 'Short' },
    { id: 'curly', label: 'Curly' },
    { id: 'wavy', label: 'Wavy' },
    { id: 'bald', label: 'Minimal' },
  ],
  hairColors: ['#1E1A18', '#3B2820', '#5B4030', '#7E7E7E'],
  outfits: [
    { id: 'saree', label: 'Pattu Saree' },
    { id: 'veshti', label: 'Silk Veshti' },
    { id: 'kurta', label: 'Kurta' },
    { id: 'lehenga', label: 'Lehenga' },
    { id: 'suit', label: 'Suit' },
  ],
  outfitColors: ['#8B1E3F', '#1D6B80', '#112A22', '#D4AF37', '#C25B28', '#5E3473', '#FBF8F3', '#2E4057'],
  glasses: [
    { id: 'none', label: 'None' },
    { id: 'round', label: 'Round' },
    { id: 'square', label: 'Square' },
    { id: 'shades', label: 'Shades' },
  ],
  marks: [
    { id: 'none', label: 'None' },
    { id: 'bindi', label: 'Bindi' },
    { id: 'tilak', label: 'Tilak' },
    { id: 'vibhuti', label: 'Vibhuti' },
  ],
};

/**
 * Reusable Digi Me SVG Avatar matching the warm royal illustration palette.
 * Used across RSVP map pins, Wishes stickers, Digi Polaroid & Manjal-Kumkum ritual.
 */
export function AvatarRenderer({ config = AVATAR_DEFAULTS, size = 120, className = '', showKumkumGlow = false }) {
  const c = { ...AVATAR_DEFAULTS, ...(config || {}) };
  const faceRx = c.face === 'round' ? 28 : c.face === 'square' ? 25 : 24;
  const faceRy = c.face === 'round' ? 27 : 30;

  return (
    <svg viewBox="0 0 120 140" width={size} height={(size * 140) / 120} className={className} aria-label="Digi Me avatar">
      {/* Subtle aura */}
      <circle cx="60" cy="68" r="54" fill={c.accentColor} opacity="0.12" />

      {/* Back hair */}
      {(c.hair === 'long' || c.hair === 'wavy') && (
        <path
          d="M32 48 Q26 92 34 114 L86 114 Q94 92 88 48 Z"
          fill={c.hairColor}
        />
      )}
      {c.hair === 'curly' && (
        <g fill={c.hairColor}>
          <circle cx="34" cy="48" r="14" />
          <circle cx="86" cy="48" r="14" />
          <circle cx="38" cy="34" r="12" />
          <circle cx="82" cy="34" r="12" />
          <circle cx="60" cy="24" r="14" />
        </g>
      )}
      {c.hair === 'bun' && (
        <>
          <circle cx="60" cy="22" r="13" fill={c.hairColor} />
          {c.jasmine && (
            <g fill="#FBF8F3">
              <circle cx="48" cy="24" r="4.5" />
              <circle cx="54" cy="18" r="4.5" />
              <circle cx="60" cy="16" r="4.5" />
              <circle cx="66" cy="18" r="4.5" />
              <circle cx="72" cy="24" r="4.5" />
            </g>
          )}
        </>
      )}

      {/* Shoulders & Traditional Outfit */}
      <path d="M16 140 Q18 96 42 92 L78 92 Q102 96 104 140 Z" fill={c.outfit === 'veshti' ? '#FBF8F3' : c.outfitColor} />
      {/* Gold zari / saree pallu / angavastram */}
      {c.outfit === 'saree' && (
        <>
          <path d="M24 140 Q42 102 74 92 L88 96 Q56 114 48 140 Z" fill={c.accentColor} opacity="0.88" />
          <path d="M22 140 Q40 106 72 95" stroke="#FFF2BE" strokeWidth="1.6" fill="none" opacity="0.8" />
        </>
      )}
      {c.outfit === 'veshti' && (
        <>
          <path d="M34 94 L46 140 L58 140 L44 92 Z" fill={c.outfitColor} />
          <path d="M34 94 L46 140" stroke={c.accentColor} strokeWidth="3" />
          <path d="M76 92 L72 140" stroke={c.accentColor} strokeWidth="2.5" />
        </>
      )}
      {c.outfit === 'kurta' && (
        <path d="M60 92 L60 128" stroke={c.accentColor} strokeWidth="3" />
      )}
      {c.outfit === 'lehenga' && (
        <path d="M26 114 Q60 102 94 114" stroke={c.accentColor} strokeWidth="5" fill="none" />
      )}
      {c.outfit === 'suit' && (
        <>
          <path d="M50 92 L60 126 L70 92 Z" fill="#FBF8F3" />
          <path d="M57 96 L60 122 L63 96 Z" fill={c.accentColor} />
        </>
      )}

      {/* Neck */}
      <rect x="52" y="78" width="16" height="18" rx="6" fill={c.skin} />

      {/* Jewellery necklace */}
      {c.jewellery !== 'none' && (
        <>
          <path d="M44 94 Q60 112 76 94" stroke={c.accentColor} strokeWidth="3" fill="none" />
          <circle cx="60" cy="105" r="4" fill={c.accentColor} />
          <circle cx="34" cy="60" r="3" fill={c.accentColor} />
          <circle cx="86" cy="60" r="3" fill={c.accentColor} />
        </>
      )}

      {/* Ears */}
      <ellipse cx="35" cy="56" rx="5" ry="7" fill={c.skin} />
      <ellipse cx="85" cy="56" rx="5" ry="7" fill={c.skin} />

      {/* Head */}
      <ellipse cx="60" cy="55" rx={faceRx} ry={faceRy} fill={c.skin} />

      {/* Front hair */}
      {c.hair !== 'bald' && !c.turban && (
        <path
          d={
            c.hair === 'bob'
              ? 'M33 56 Q34 24 60 24 Q86 24 87 56 Q82 38 60 36 Q38 38 33 56 Z'
              : c.hair === 'short'
                ? 'M35 46 Q38 22 60 22 Q82 22 85 46 Q72 34 60 34 Q48 34 35 46 Z'
                : 'M34 52 Q36 23 60 23 Q84 23 86 52 Q74 34 60 38 Q46 34 34 52 Z'
          }
          fill={c.hairColor}
        />
      )}

      {/* Optional Jasmine strip for long/wavy */}
      {c.jasmine && c.hair !== 'bun' && c.hair !== 'bald' && !c.turban && (
        <g fill="#FBF8F3">
          <circle cx="40" cy="36" r="3.5" />
          <circle cx="46" cy="31" r="3.5" />
          <circle cx="74" cy="31" r="3.5" />
          <circle cx="80" cy="36" r="3.5" />
        </g>
      )}

      {/* Optional Turban */}
      {c.turban && (
        <g>
          <path d="M29 44 Q28 14 60 14 Q92 14 91 44 Q60 34 29 44 Z" fill={c.outfitColor} stroke={c.accentColor} strokeWidth="2" />
          <path d="M32 34 Q60 20 88 34" stroke={c.accentColor} strokeWidth="2" fill="none" />
          <circle cx="60" cy="24" r="4" fill={c.accentColor} />
        </g>
      )}

      {/* Brows & Eyes */}
      <path d="M44 47 Q49 44 54 47" stroke="#2B1F1A" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <path d="M66 47 Q71 44 76 47" stroke="#2B1F1A" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <ellipse cx="49" cy="54" rx="3" ry="3.4" fill="#1F1815" />
      <ellipse cx="71" cy="54" rx="3" ry="3.4" fill="#1F1815" />
      <circle cx="50" cy="53" r="1" fill="#FFFFFF" />
      <circle cx="72" cy="53" r="1" fill="#FFFFFF" />

      {/* Glasses */}
      {c.glasses === 'round' && (
        <g stroke="#D4AF37" strokeWidth="1.8" fill="none">
          <circle cx="49" cy="54" r="8" />
          <circle cx="71" cy="54" r="8" />
          <line x1="57" y1="54" x2="63" y2="54" />
        </g>
      )}
      {c.glasses === 'square' && (
        <g stroke="#2B1F1A" strokeWidth="1.8" fill="none">
          <rect x="40" y="47" width="17" height="13" rx="2" />
          <rect x="63" y="47" width="17" height="13" rx="2" />
          <line x1="57" y1="53" x2="63" y2="53" />
        </g>
      )}
      {c.glasses === 'shades' && (
        <g stroke="#1E1A18" strokeWidth="1.5" fill="#1E1A18" fillOpacity="0.86">
          <rect x="40" y="48" width="18" height="11" rx="4" />
          <rect x="62" y="48" width="18" height="11" rx="4" />
          <line x1="58" y1="52" x2="62" y2="52" strokeWidth="2" />
        </g>
      )}

      {/* Bindi / Tilak / Vibhuti */}
      {c.mark === 'bindi' && (
        <circle cx="60" cy="43" r="2.7" fill="#8B1E3F" stroke={showKumkumGlow ? '#F2B632' : 'none'} strokeWidth="1.4" />
      )}
      {c.mark === 'tilak' && (
        <path d="M60 36 L60 46" stroke="#8B1E3F" strokeWidth="3" strokeLinecap="round" />
      )}
      {c.mark === 'vibhuti' && (
        <g stroke="#FBF8F3" strokeWidth="1.6" strokeLinecap="round">
          <line x1="50" y1="40" x2="70" y2="40" />
          <line x1="51" y1="43" x2="69" y2="43" />
          <circle cx="60" cy="46" r="2" fill="#8B1E3F" stroke="none" />
        </g>
      )}
      {showKumkumGlow && (
        <circle cx="60" cy="43" r="9" fill="#F2B632" opacity="0.32" />
      )}

      {/* Nose & warm smile */}
      <path d="M60 55 L58.5 62 L62 62.5" stroke="#8B5A3C" strokeWidth="1.3" fill="none" strokeLinecap="round" opacity="0.65" />
      <path d="M51 69 Q60 76 69 69" stroke="#7A2A3B" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <circle cx="43" cy="63" r="4" fill="#D97B8A" opacity="0.24" />
      <circle cx="77" cy="63" r="4" fill="#D97B8A" opacity="0.24" />
    </svg>
  );
}
