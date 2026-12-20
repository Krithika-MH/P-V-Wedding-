import React, { useState } from 'react';
import { Play, ExternalLink } from 'lucide-react';
import { CONFIG, ENV } from '../config.js';
import { useI18n } from '../i18n/index.jsx';
import { sound } from '../utils/sound.js';
import { haptic } from '../utils/haptics.js';

/** Dedicated Portrait (9:16) Invite Video screen inside a tall royal antique-gold arch */
export function InviteVideoPage({ onToast }) {
  const { t } = useI18n();
  const [playing, setPlaying] = useState(false);

  const driveEmbedUrl = ENV.inviteVideoDriveId
    ? `https://drive.google.com/file/d/${encodeURIComponent(ENV.inviteVideoDriveId)}/preview`
    : '';
  const driveOpenUrl = ENV.inviteVideoDriveId
    ? `https://drive.google.com/file/d/${encodeURIComponent(ENV.inviteVideoDriveId)}/view`
    : '';

  return (
    <div className="max-w-xl mx-auto px-4 pt-20 pb-24 text-center">
      <p className="text-[11px] uppercase tracking-[0.26em] text-gold-muted font-semibold">
        {t('invite.eyebrow')}
      </p>
      <h1 className="font-display text-4xl sm:text-5xl font-bold text-kumkum mt-1">
        {t('invite.title')}
      </h1>
      <p className="text-sm text-sandal-soft mt-1 mb-6">{t('invite.subtitle')}</p>

      {/* Tall Portrait 9:16 Gold Temple Arch Frame */}
      <div className="relative mx-auto w-full max-w-[330px] rounded-t-[165px] rounded-b-[28px] p-1.5 bg-gradient-to-b from-gold-bright via-gold-antique to-gold-muted shadow-royal-lg">
        <div className="relative aspect-[9/16] w-full rounded-t-[159px] rounded-b-[22px] overflow-hidden bg-kumkum-deep">
          {driveEmbedUrl && playing ? (
            <iframe
              src={driveEmbedUrl}
              title="Wedding Invitation Video"
              className="w-full h-full border-0"
              allow="autoplay; fullscreen"
              allowFullScreen
            />
          ) : (
            <div className="relative w-full h-full flex flex-col items-center justify-center p-6 text-center">
              <img
                src={CONFIG.coupleImage}
                onError={(e) => { e.currentTarget.src = '/couple/demo-couple.png'; }}
                alt=""
                className="absolute inset-0 w-full h-full object-cover object-top opacity-45"
              />
              <div className="relative z-10 flex flex-col items-center">
                <button
                  type="button"
                  onClick={() => {
                    haptic(14);
                    sound.playChime(1.0);
                    if (driveEmbedUrl) setPlaying(true);
                    else onToast?.(t('invite.placeholderDesc'));
                  }}
                  aria-label={t('invite.playBtn')}
                  className="tap-target btn-royal w-16 h-16 rounded-full bg-ivory text-kumkum border-2 border-gold-bright shadow-gold-lg flex items-center justify-center mb-4"
                >
                  <Play className="w-7 h-7 fill-kumkum ml-1" />
                </button>
                <p className="font-display text-2xl font-bold text-ivory drop-shadow">
                  {driveEmbedUrl ? t('invite.playBtn') : t('invite.placeholderTitle')}
                </p>
                <p className="text-xs text-ivory/85 mt-1 max-w-[220px]">
                  {CONFIG.brideName} &amp; {CONFIG.groomName} • {CONFIG.weddingDateDisplay}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {driveOpenUrl && (
        <a
          href={driveOpenUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 mt-5 px-5 py-2.5 rounded-full card-royal text-xs font-semibold text-kumkum hover:border-kumkum"
        >
          <span>{t('invite.openInDrive')}</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      )}
    </div>
  );
}
