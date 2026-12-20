import React from 'react';
import { CONFIG } from '../../config.js';
import { SikkuKolam } from './SikkuKolam.jsx';

/**
 * Refined, Cohesive, NON-Cartoon Fine-Art Temple Backdrop
 * Uses our custom-painted watercolor artwork (`/og-cover.png` featuring real
 * mango leaves, jasmine strands, brass temple bells & Raja Gopuram dawn silhouette)
 * layered cleanly over warm sandalwood silk ivory — ZERO flat ClipArt SVGs!
 */
export function TamilWeddingStageBackdrop({ dark = false, seed = 'Wedding' }) {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none" aria-hidden="true">
      {/* Real painted silk damask / kolam base */}
      <img
        src={CONFIG.royalSilkBackdrop}
        onError={(e) => { e.currentTarget.style.display = 'none'; }}
        alt=""
        className={`absolute inset-0 w-full h-full object-cover ${dark ? 'opacity-15' : 'opacity-45'}`}
      />

      {/* Real hand-painted watercolor mango-leaf jasmine toranam, temple bells & Raja Gopuram */}
      <img
        src="/og-cover.png"
        alt=""
        className={`absolute inset-0 w-full h-full object-cover object-top ${dark ? 'opacity-25 mix-blend-screen' : 'opacity-65'}`}
      />

      {/* Delicate soft tone veil ensuring crystal-clear text readability */}
      <div
        className="absolute inset-0"
        style={{
          background: dark
            ? 'radial-gradient(circle at 50% 42%, rgba(122,24,51,0.58) 0%, rgba(74,13,30,0.84) 65%, rgba(21,74,84,0.88) 100%)'
            : 'linear-gradient(180deg, rgba(250,243,227,0.42) 0%, rgba(250,243,227,0.68) 48%, rgba(244,232,208,0.62) 100%)',
        }}
      />

      {/* Subtle fine antique-gold double border frame */}
      <div className="absolute inset-2.5 sm:inset-4 rounded-3xl border border-gold-antique/35 pointer-events-none" />
      <div className="hidden sm:block absolute inset-4 rounded-[26px] border border-gold-antique/18 pointer-events-none" />

      {/* Two subtle authentic braided Sikku Kolam medallions on wide screens */}
      <div className="hidden md:block absolute bottom-24 left-8 opacity-30">
        <SikkuKolam seed={`${seed}-left`} size={110} variant="mandala" stroke={dark ? '#F3E3B3' : '#C89828'} dotColor={dark ? '#FAF3E3' : '#841B38'} glow={false} />
      </div>
      <div className="hidden md:block absolute bottom-24 right-8 opacity-30">
        <SikkuKolam seed={`${seed}-right`} size={110} variant="mandala" stroke={dark ? '#F3E3B3' : '#C89828'} dotColor={dark ? '#FAF3E3' : '#841B38'} glow={false} />
      </div>
    </div>
  );
}
