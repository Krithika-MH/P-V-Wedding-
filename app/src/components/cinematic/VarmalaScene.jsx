import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { CONFIG } from '../../config.js';
import { sound } from '../../utils/sound.js';

/**
 * GSAP Timeline-Driven Rigged Tamil Varmala (Maalai Maatral) Character Animation
 * ------------------------------------------------------------------------------
 * True articulated human-style acting:
 *   1. Bride & Groom start with NO garlands on their necks, each holding a garland in hand.
 *   2. Both WALK in from opposite sides with natural arm swing & walking stride bob.
 *   3. Bride raises BOTH arms & arches her garland over Groom's head (Groom bows slightly) -> garland lands on Groom's neck!
 *   4. Groom raises BOTH arms & arches his garland over Bride's head (Bride bows slightly) -> garland lands on Bride's neck!
 *   5. Both stand smiling together wearing garlands, then cross-fade into their lifelike royal portrait!
 */
export function VarmalaScene({ onComplete, onPhaseText }) {
  const rootRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          setTimeout(() => onComplete?.(), 500);
        },
      });

      // Initial states: off-stage, NO worn garlands, garlands held in hands!
      gsap.set('.bride-group', { x: -165, opacity: 1 });
      gsap.set('.groom-group', { x: 165, opacity: 1 });
      gsap.set('.bride-worn-garland', { opacity: 0, scale: 0.7, transformOrigin: 'center top' });
      gsap.set('.groom-worn-garland', { opacity: 0, scale: 0.7, transformOrigin: 'center top' });
      gsap.set('.final-portrait', { opacity: 0, scale: 1.04 });
      gsap.set('.union-glow', { opacity: 0, scale: 0.5 });

      // ACT A: Walking In with natural stride bob & arm sway
      tl.call(() => onPhaseText?.('Here come the Bride & Groom'))
        .to('.bride-group', { x: -48, duration: 1.7, ease: 'power2.out' }, 0)
        .to('.groom-group', { x: 48, duration: 1.7, ease: 'power2.out' }, 0)
        .to('.bride-body', { y: -5, duration: 0.24, repeat: 6, yoyo: true, ease: 'sine.inOut' }, 0)
        .to('.groom-body', { y: -5, duration: 0.26, repeat: 6, yoyo: true, ease: 'sine.inOut' }, 0)
        .to('.bride-leg-l', { rotate: 8, transformOrigin: 'top center', duration: 0.24, repeat: 6, yoyo: true }, 0)
        .to('.bride-leg-r', { rotate: -8, transformOrigin: 'top center', duration: 0.24, repeat: 6, yoyo: true }, 0)
        .to('.groom-leg-l', { rotate: 9, transformOrigin: 'top center', duration: 0.26, repeat: 6, yoyo: true }, 0)
        .to('.groom-leg-r', { rotate: -9, transformOrigin: 'top center', duration: 0.26, repeat: 6, yoyo: true }, 0);

      // ACT B: Bride raises BOTH arms & places her garland on Groom (Groom bows gently!)
      tl.call(() => {
        onPhaseText?.(`${CONFIG.brideName} garlands ${CONFIG.groomName}`);
        sound.playChime(1.08);
      })
        .to('.bride-arms', { y: -38, rotate: -18, transformOrigin: 'center bottom', duration: 0.55, ease: 'power2.out' })
        .to('.bride-held-garland', { x: 74, y: -44, scale: 1.05, duration: 0.65, ease: 'power2.inOut' }, '<')
        .to('.groom-head', { rotate: -14, y: 5, transformOrigin: 'center bottom', duration: 0.45, ease: 'sine.inOut' }, '<0.15')
        .to('.bride-held-garland', { y: -6, x: 86, opacity: 0, duration: 0.4, ease: 'power2.in' })
        .to('.groom-worn-garland', { opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(1.6)' }, '<0.05')
        .to('.bride-arms', { y: 0, rotate: 0, duration: 0.5, ease: 'power2.inOut' }, '<')
        .to('.groom-head', { rotate: 0, y: 0, duration: 0.45, ease: 'power2.out' }, '<0.1');

      // ACT C: Groom raises BOTH arms & places his garland on Bride (Bride bows gently!)
      tl.call(() => {
        onPhaseText?.(`${CONFIG.groomName} garlands ${CONFIG.brideName}`);
        sound.playChime(1.2);
      })
        .to('.groom-arms', { y: -36, rotate: 18, transformOrigin: 'center bottom', duration: 0.55, ease: 'power2.out' })
        .to('.groom-held-garland', { x: -74, y: -30, scale: 1.05, duration: 0.65, ease: 'power2.inOut' }, '<')
        .to('.bride-head', { rotate: 14, y: 5, transformOrigin: 'center bottom', duration: 0.45, ease: 'sine.inOut' }, '<0.15')
        .to('.groom-held-garland', { y: 12, x: -86, opacity: 0, duration: 0.4, ease: 'power2.in' })
        .to('.bride-worn-garland', { opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(1.6)' }, '<0.05')
        .to('.groom-arms', { y: 0, rotate: 0, duration: 0.5, ease: 'power2.inOut' }, '<')
        .to('.bride-head', { rotate: 0, y: 0, duration: 0.45, ease: 'power2.out' }, '<0.1');

      // ACT D: Golden union burst + stand together + smooth reveal into their lifelike royal portrait!
      tl.call(() => {
        onPhaseText?.(`${CONFIG.brideName} & ${CONFIG.groomName} — Together Forever`);
        sound.playBell();
      })
        .to('.union-glow', { opacity: 0.85, scale: 1.7, duration: 0.7, ease: 'power2.out' })
        .to('.bride-group', { x: -34, duration: 0.55, ease: 'power2.out' }, '<')
        .to('.groom-group', { x: 34, duration: 0.55, ease: 'power2.out' }, '<')
        .to('.union-glow', { opacity: 0, duration: 0.6 })
        .to('.stage-rig', { opacity: 0, duration: 0.65, ease: 'power2.inOut' }, '+=0.35')
        .to('.final-portrait', { opacity: 1, scale: 1, duration: 0.85, ease: 'power2.out' }, '<0.15')
        .to({}, { duration: 1.1 });
    }, rootRef);

    return () => ctx.revert();
  }, [onComplete, onPhaseText]);

  const renderGarland = (cls, accent = '#B83359') => (
    <g className={cls}>
      <path d="M-20 0 C-20 34, 20 34, 20 0" stroke="#FFFDF6" strokeWidth="9.5" strokeLinecap="round" fill="none" />
      <path d="M-20 0 C-20 34, 20 34, 20 0" stroke={accent} strokeWidth="3.5" strokeDasharray="4 6" strokeLinecap="round" fill="none" />
      <circle cx="0" cy="27" r="4" fill={accent} />
      <circle cx="-11" cy="20" r="2.8" fill="#E69F1F" />
      <circle cx="11" cy="20" r="2.8" fill="#E69F1F" />
    </g>
  );

  return (
    <div ref={rootRef} className="relative w-full max-w-[340px] aspect-[3/4] rounded-t-[170px] rounded-b-[26px] p-[5px] bg-gradient-to-b from-[#F0CF65] via-[#C89828] to-[#841B38] shadow-royal-lg overflow-hidden mx-auto">
      <div className="relative w-full h-full rounded-t-[165px] rounded-b-[21px] overflow-hidden bg-gradient-to-b from-[#F7E9CC] via-[#FAF3E3] to-[#ECE0C8]">
        {/* Real painted temple backdrop behind stage */}
        <img
          src="/og-cover.png"
          alt=""
          className="absolute inset-0 w-full h-full object-cover object-bottom opacity-45"
        />

        {/* Golden union shimmer */}
        <div className="union-glow pointer-events-none absolute top-[32%] left-1/2 -translate-x-1/2 w-36 h-36 rounded-full bg-[#F2C655] blur-2xl" />

        {/* RIGGED ARTICULATED SVG CHARACTER STAGE */}
        <svg viewBox="0 0 320 400" className="stage-rig relative z-10 w-full h-full">
          {/* Warm marble floor reflection */}
          <ellipse cx="160" cy="366" rx="120" ry="12" fill="#841B38" opacity="0.1" />

          {/* ================= BRIDE (LEFT — Deep Maroon & Gold Kanjeevaram Saree) ================= */}
          <g className="bride-group" transform="translate(160, 0)">
            <g className="bride-body">
              {/* Feet/pleat stride */}
              <g className="bride-leg-l">
                <path d="M-16 330 L-12 362 L-4 362 L-6 330 Z" fill="#C68A63" />
              </g>
              <g className="bride-leg-r">
                <path d="M4 330 L6 362 L14 362 L16 330 Z" fill="#C68A63" />
              </g>

              {/* Maroon & gold Kanjeevaram saree skirt */}
              <path d="M-24 222 L24 222 L32 354 L-32 354 Z" fill="#7A1833" />
              {/* Wide antique gold zari hem border */}
              <rect x="-31.5" y="334" width="63" height="20" fill="#C89828" />
              <line x1="-31" y1="338" x2="31" y2="338" stroke="#5E1128" strokeWidth="1.5" />
              {/* Diagonal gold saree pallu */}
              <path d="M-22 178 L18 182 L-14 282 L-30 278 Z" fill="#932140" />
              <path d="M-22 178 L18 182 L14 190 L-24 186 Z" fill="#E0B84C" />
              {/* Blouse */}
              <path d="M-21 178 L21 178 L20 222 L-20 222 Z" fill="#6D132C" />

              {/* Worn garland (hidden at start -> appears when Groom places it!) */}
              <g transform="translate(0, 178)">
                {renderGarland('bride-worn-garland', '#E69F1F')}
              </g>

              {/* Head + Hair + Jhumkas + Bindi */}
              <g className="bride-head">
                {/* Dark flowing hair */}
                <path d="M-19 138 Q-23 166 -18 188 L18 188 Q23 166 19 138 Z" fill="#1C1513" />
                <ellipse cx="0" cy="144" rx="17" ry="20" fill="#C68A63" />
                <path d="M-17 142 Q-16 122 0 122 Q16 122 17 142 Q10 131 0 132 Q-10 131 -17 142 Z" fill="#1C1513" />
                {/* Gold jhumkas */}
                <circle cx="-17" cy="148" r="2.8" fill="#E0B84C" />
                <circle cx="17" cy="148" r="2.8" fill="#E0B84C" />
                {/* Bindi, Eyes & Smile */}
                <circle cx="0" cy="137" r="1.8" fill="#841B38" />
                <circle cx="-6" cy="143" r="1.6" fill="#1E1815" />
                <circle cx="6" cy="143" r="1.6" fill="#1E1815" />
                <path d="M-6 153 Q0 158 6 153" stroke="#841B38" strokeWidth="2" fill="none" strokeLinecap="round" />
                {/* Gold necklace */}
                <path d="M-10 170 Q0 184 10 170" stroke="#E0B84C" strokeWidth="2.4" fill="none" />
              </g>

              {/* Articulated arms + held garland */}
              <g className="bride-arms">
                <path d="M-21 182 Q-30 212 -10 226" stroke="#C68A63" strokeWidth="8" strokeLinecap="round" fill="none" />
                <path d="M21 182 Q30 212 10 226" stroke="#C68A63" strokeWidth="8" strokeLinecap="round" fill="none" />
                <circle cx="-12" cy="225" r="3" fill="#E0B84C" />
                <circle cx="12" cy="225" r="3" fill="#E0B84C" />
                <g transform="translate(8, 224)">
                  {renderGarland('bride-held-garland', '#B83359')}
                </g>
              </g>
            </g>
          </g>

          {/* ================= GROOM (RIGHT — White Rolled-Sleeve Shirt, Shades & Khaki Chinos) ================= */}
          <g className="groom-group" transform="translate(160, 0)">
            <g className="groom-body">
              {/* Legs */}
              <g className="groom-leg-l">
                <rect x="-19" y="218" width="16" height="136" rx="6" fill="#D5C2A3" />
                <ellipse cx="-11" cy="358" rx="9" ry="5" fill="#C68A63" />
              </g>
              <g className="groom-leg-r">
                <rect x="3" y="218" width="16" height="136" rx="6" fill="#D5C2A3" />
                <ellipse cx="11" cy="358" rx="9" ry="5" fill="#C68A63" />
              </g>
              {/* Belt */}
              <rect x="-22" y="214" width="44" height="7" rx="2" fill="#4E311E" />
              <rect x="-5" y="213" width="10" height="9" rx="1" fill="#C4C4C4" />

              {/* Crisp off-white button-down shirt */}
              <path d="M-26 144 L26 144 L23 215 L-23 215 Z" fill="#FAF8F3" stroke="#E0D8C8" strokeWidth="1" />
              <line x1="0" y1="146" x2="0" y2="215" stroke="#DDD4C4" strokeWidth="1.2" />
              {/* Sunglasses tucked in placket! */}
              <g transform="translate(0, 166)">
                <rect x="-8" y="0" width="6.5" height="9" rx="3" fill="#2A2A2A" />
                <rect x="1.5" y="0" width="6.5" height="9" rx="3" fill="#2A2A2A" />
                <line x1="-1.5" y1="3" x2="1.5" y2="3" stroke="#2A2A2A" strokeWidth="1.6" />
              </g>

              {/* Worn garland (hidden at start -> appears when Bride places it!) */}
              <g transform="translate(0, 146)">
                {renderGarland('groom-worn-garland', '#B83359')}
              </g>

              {/* Head + Wavy Hair + Beard + Smile */}
              <g className="groom-head">
                <path d="M-20 112 Q-24 134 -18 144 L18 144 Q24 134 20 112 Z" fill="#1C1513" />
                <ellipse cx="0" cy="112" rx="18" ry="22" fill="#C68A63" />
                <path d="M-19 108 Q-18 84 0 84 Q18 84 19 108 Q10 96 0 98 Q-10 96 -19 108 Z" fill="#1C1513" />
                {/* Neat beard & mustache */}
                <path d="M-15 117 Q-13 135 0 136 Q13 135 15 117 Q10 129 0 130 Q-10 129 -15 117 Z" fill="#231B18" opacity="0.88" />
                {/* Eyes & warm smile */}
                <circle cx="-6" cy="111" r="1.8" fill="#1E1815" />
                <circle cx="6" cy="111" r="1.8" fill="#1E1815" />
                <path d="M-6 122 Q0 127 6 122" stroke="#FAF8F3" strokeWidth="2.2" fill="none" strokeLinecap="round" />
              </g>

              {/* Articulated arms + held garland */}
              <g className="groom-arms">
                <path d="M-26 148 Q-36 184 -12 204" stroke="#FAF8F3" strokeWidth="11" strokeLinecap="round" fill="none" />
                <path d="M-26 182 Q-22 198 -10 204" stroke="#C68A63" strokeWidth="8" strokeLinecap="round" fill="none" />
                <path d="M26 148 Q36 184 12 204" stroke="#FAF8F3" strokeWidth="11" strokeLinecap="round" fill="none" />
                <path d="M26 182 Q22 198 10 204" stroke="#C68A63" strokeWidth="8" strokeLinecap="round" fill="none" />
                <g transform="translate(-8, 206)">
                  {renderGarland('groom-held-garland', '#E69F1F')}
                </g>
              </g>
            </g>
          </g>
        </svg>

        {/* Cross-fades smoothly into their REAL lifelike royal portrait! */}
        <div className="final-portrait absolute inset-0 z-20">
          <img
            src={CONFIG.coupleImage}
            onError={(e) => { e.currentTarget.src = '/couple/demo-couple.png'; }}
            alt={`${CONFIG.brideName} and ${CONFIG.groomName}`}
            className="w-full h-full object-cover object-top"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-gold-bright/20 via-transparent to-gold-pale/15" />
        </div>
      </div>
    </div>
  );
}
