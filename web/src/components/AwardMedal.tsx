import { useEffect, useState, type PointerEvent } from 'react';
import type { Award, AwardIcon, AwardTone } from '../awards';

const TONE_COLORS: Record<AwardTone, { rim: string; bg1: string; bg2: string; fg: string; glow: string }> = {
  amber: { rim: '#FBBF24', bg1: '#452A06', bg2: '#231504', fg: '#FDE68A', glow: 'rgba(251, 191, 36, 0.35)' },
  flame: { rim: '#FB923C', bg1: '#4A1F08', bg2: '#250E04', fg: '#FED7AA', glow: 'rgba(251, 146, 60, 0.35)' },
  ruby: { rim: '#F87171', bg1: '#4A1219', bg2: '#26080C', fg: '#FECACA', glow: 'rgba(248, 113, 113, 0.35)' },
  gold: { rim: '#FACC15', bg1: '#4A3806', bg2: '#251C03', fg: '#FEF08A', glow: 'rgba(250, 204, 21, 0.42)' },
  teal: { rim: '#2DD4BF', bg1: '#0A3B36', bg2: '#051E1B', fg: '#99F6E4', glow: 'rgba(45, 212, 191, 0.35)' },
  emerald: { rim: '#34D399', bg1: '#093B28', bg2: '#041E14', fg: '#A7F3D0', glow: 'rgba(52, 211, 153, 0.35)' },
  indigo: { rim: '#818CF8', bg1: '#1E1D52', bg2: '#0F0F2B', fg: '#C7D2FE', glow: 'rgba(129, 140, 248, 0.38)' },
  blue: { rim: '#60A5FA', bg1: '#0E2D59', bg2: '#07172E', fg: '#BFDBFE', glow: 'rgba(96, 165, 250, 0.38)' },
  purple: { rim: '#C084FC', bg1: '#351754', bg2: '#1A0B2B', fg: '#E9D5FF', glow: 'rgba(192, 132, 252, 0.38)' },
  cyan: { rim: '#38BDF8', bg1: '#0A334D', bg2: '#051A28', fg: '#BAE6FD', glow: 'rgba(56, 189, 248, 0.35)' },
  bronze: { rim: '#E29E63', bg1: '#3F2310', bg2: '#201107', fg: '#F5CCA8', glow: 'rgba(226, 158, 99, 0.35)' },
  obsidian: { rim: '#FDE047', bg1: '#272736', bg2: '#12121A', fg: '#FEF08A', glow: 'rgba(253, 224, 71, 0.4)' },
};

function MedalGlyph({ icon, color }: { icon: AwardIcon; color: string }) {
  switch (icon) {
    case 'flame':
      return (
        <path
          d="M32 18c-1 5-6 8-6 14a6 6 0 0 0 12 0c0-3-1.5-5.5-3-7.5-.5 2-1.8 3-3 3 1.5-3 1.5-6.5 0-9.5Z"
          fill={color}
        />
      );
    case 'bolt':
      return <path d="M34 18 23 33h7l-2 11 11-15h-7l2-11Z" fill={color} />;
    case 'shield':
      return (
        <path
          d="M32 19 22 23v8c0 6.2 4.3 11.4 10 13 5.7-1.6 10-6.8 10-13v-8l-10-4Zm-1 15-4-4 1.7-1.7L31 30.6l5.3-5.3L38 27l-7 7Z"
          fill={color}
        />
      );
    case 'crown':
      return <path d="M21 37h22l1.5-12-6.5 5-6-9-6 9-6.5-5L21 37Zm1 4h20v-2.5H22V41Z" fill={color} />;
    case 'calendar':
      return (
        <path
          d="M23 22h18a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H23a2 2 0 0 1-2-2V24a2 2 0 0 1 2-2Zm0 6v12h18V28H23Zm4 4h4v4h-4v-4Z"
          fill={color}
        />
      );
    case 'compass':
      return (
        <path
          d="M32 19a13 13 0 1 0 0 26 13 13 0 0 0 0-26Zm5.5 7.5-3 8.5-8.5 3 3-8.5 8.5-3ZM32 30.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Z"
          fill={color}
        />
      );
    case 'target':
      return (
        <g fill="none" stroke={color} strokeWidth="2.4">
          <circle cx="32" cy="32" r="11" />
          <circle cx="32" cy="32" r="6" />
          <circle cx="32" cy="32" r="2.2" fill={color} stroke="none" />
        </g>
      );
    case 'star':
      return (
        <path
          d="m32 19 3.6 7.3 8 1.2-5.8 5.6 1.4 8-7.2-3.8-7.2 3.8 1.4-8-5.8-5.6 8-1.2L32 19Z"
          fill={color}
        />
      );
    case 'layers':
      return (
        <g fill="none" stroke={color} strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round">
          <path d="m32 20 11 6-11 6-11-6 11-6Z" fill={color} fillOpacity="0.28" />
          <path d="m21 32 11 6 11-6" />
          <path d="m21 37 11 6 11-6" />
        </g>
      );
    case 'book':
      return (
        <path
          d="M22 22c3.2 0 6.5 1 10 3 3.5-2 6.8-3 10-3v17c-3.2 0-6.5 1-10 3-3.5-2-6.8-3-10-3V22Z"
          fill={color}
        />
      );
    case 'check':
      return (
        <path
          d="M32 19a13 13 0 1 0 0 26 13 13 0 0 0 0-26Zm-2 18.2-5.2-5.2 2-2 3.2 3.2 7.2-7.2 2 2-9.2 9.2Z"
          fill={color}
        />
      );
    case 'trophy':
      return (
        <path
          d="M24 20h16v6a8 8 0 0 1-16 0v-6Zm-4 2h3v5a4 4 0 0 1-3-3.8V22Zm21 0h3v1.2a4 4 0 0 1-3 3.8v-5Zm-10 12h2v4h5v3H26v-3h5v-4Z"
          fill={color}
        />
      );
  }
}

export function AwardMedal({ award, size = 62 }: { award: Award; size?: number }) {
  const palette = TONE_COLORS[award.tone];
  const gradId = `medal-${award.id}-${size}`;
  const locked = !award.unlocked;

  const rimColor = locked ? palette.rim : palette.rim;
  const rimOpacity = locked ? 0.38 : 0.95;
  const glyphColor = locked ? palette.rim : palette.fg;
  const glyphOpacity = locked ? 0.55 : 1;

  const renderShape = (inset: number, fill: string, stroke?: string, strokeWidth?: number, strokeOpacity?: number) => {
    if (award.shape === 'circle') {
      return (
        <circle
          cx="32"
          cy="32"
          r={28 - inset}
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeOpacity={strokeOpacity}
        />
      );
    }
    if (award.shape === 'shield') {
      const s = 1 - inset / 32;
      return (
        <path
          d="M32 4 L56 12 V31 C56 46 45.5 55.8 32 60 C18.5 55.8 8 46 8 31 V12 Z"
          transform={`translate(${32 * (1 - s)}, ${32 * (1 - s)}) scale(${s})`}
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeOpacity={strokeOpacity}
          strokeLinejoin="round"
        />
      );
    }
    // hexagon
    const s = 1 - inset / 32;
    return (
      <polygon
        points="32,4 56,18 56,46 32,60 8,46 8,18"
        transform={`translate(${32 * (1 - s)}, ${32 * (1 - s)}) scale(${s})`}
        fill={fill}
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeOpacity={strokeOpacity}
        strokeLinejoin="round"
      />
    );
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={`award-medal ${locked ? 'is-locked' : 'is-unlocked'}`}
      style={!locked ? { filter: `drop-shadow(0 6px 14px ${palette.glow})` } : undefined}
      aria-hidden
    >
      <defs>
        <linearGradient id={gradId} x1="10" y1="6" x2="54" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={locked ? '#262936' : palette.bg1} />
          <stop offset="100%" stopColor={locked ? '#181A24' : palette.bg2} />
        </linearGradient>
      </defs>
      {renderShape(0, `url(#${gradId})`, rimColor, 1.75, rimOpacity)}
      {renderShape(4.5, 'none', rimColor, 1.1, locked ? 0.25 : 0.6)}
      <g opacity={glyphOpacity}>
        <MedalGlyph icon={award.icon} color={glyphColor} />
      </g>
    </svg>
  );
}

interface DetailProps {
  award: Award;
  tr: (ru: string, en: string) => string;
  onClose: () => void;
}

/** Интерактивный просмотр медали с 3D-наклоном по касанию/движению пальца. */
export function AwardDetailModal({ award, tr, onClose }: DetailProps) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const pct = Math.min(100, Math.round((award.current / Math.max(1, award.target)) * 100));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setTilt({ x: -ny * 18, y: nx * 18 });
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={award.title} onClick={onClose}>
      <div className="award-modal card" onClick={(e) => e.stopPropagation()}>
        <div
          className="award-modal__stage"
          onPointerMove={onMove}
          onPointerLeave={() => setTilt({ x: 0, y: 0 })}
          style={{
            transform: `perspective(600px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
          }}
        >
          <AwardMedal award={award} size={128} />
        </div>
        <span className={`award-modal__badge ${award.unlocked ? 'is-earned' : ''}`}>
          {award.unlocked ? tr('Получена', 'Unlocked') : `${award.current} / ${award.target}`}
        </span>
        <h3 className="award-modal__title">{award.title}</h3>
        <p className="hint award-modal__desc">{award.description}</p>
        {!award.unlocked && (
          <div className="award-modal__progress" aria-label={`${pct}%`}>
            <span style={{ width: `${pct}%` }} />
          </div>
        )}
        <button className="button button--secondary award-modal__close" onClick={onClose}>
          {tr('Закрыть', 'Close')}
        </button>
      </div>
    </div>
  );
}
