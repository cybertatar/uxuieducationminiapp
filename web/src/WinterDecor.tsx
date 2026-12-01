import type { CSSProperties } from 'react';

interface Bulb {
  x: number;
  y: number;
  tone: 'gold' | 'cream' | 'red' | 'pine';
  group: 'a' | 'b';
}

/** Огоньки аккуратной гирлянды вдоль мягкой дуги вверху экрана */
const BULBS: readonly Bulb[] = [
  { x: 24, y: 11, tone: 'gold', group: 'a' },
  { x: 70, y: 18, tone: 'red', group: 'b' },
  { x: 118, y: 14, tone: 'cream', group: 'a' },
  { x: 166, y: 19, tone: 'pine', group: 'b' },
  { x: 210, y: 13, tone: 'gold', group: 'a' },
  { x: 256, y: 19, tone: 'red', group: 'b' },
  { x: 304, y: 14, tone: 'cream', group: 'a' },
  { x: 350, y: 18, tone: 'pine', group: 'b' },
  { x: 396, y: 11, tone: 'gold', group: 'a' },
];

interface Flake {
  left: number;
  size: number;
  duration: number;
  delay: number;
  drift: number;
  opacity: number;
}

/**
 * 16 едва заметных снежинок на чистом CSS (только transform: translate3d).
 * Без requestAnimationFrame и canvas — практически нулевая нагрузка на батарею и WebView.
 */
const FLAKES: readonly Flake[] = [
  { left: 6, size: 3, duration: 15, delay: -3, drift: 14, opacity: 0.34 },
  { left: 13, size: 2, duration: 19, delay: -11, drift: -10, opacity: 0.24 },
  { left: 19, size: 4, duration: 13, delay: -6, drift: 18, opacity: 0.38 },
  { left: 26, size: 2.5, duration: 17, delay: -14, drift: -12, opacity: 0.28 },
  { left: 33, size: 3, duration: 14, delay: -2, drift: 12, opacity: 0.32 },
  { left: 40, size: 2, duration: 20, delay: -9, drift: -15, opacity: 0.22 },
  { left: 47, size: 3.5, duration: 16, delay: -12, drift: 16, opacity: 0.36 },
  { left: 54, size: 2, duration: 18, delay: -4, drift: -10, opacity: 0.24 },
  { left: 61, size: 3, duration: 14, delay: -10, drift: 14, opacity: 0.34 },
  { left: 68, size: 2.5, duration: 17, delay: -7, drift: -16, opacity: 0.28 },
  { left: 74, size: 4, duration: 13, delay: -1, drift: 12, opacity: 0.38 },
  { left: 80, size: 2, duration: 19, delay: -15, drift: -12, opacity: 0.24 },
  { left: 86, size: 3, duration: 15, delay: -5, drift: 15, opacity: 0.32 },
  { left: 92, size: 2.5, duration: 18, delay: -13, drift: -14, opacity: 0.26 },
  { left: 37, size: 3, duration: 16, delay: -8, drift: 10, opacity: 0.3 },
  { left: 64, size: 2, duration: 21, delay: -16, drift: -11, opacity: 0.22 },
];

type FlakeStyle = CSSProperties & {
  '--flake-drift': string;
  '--flake-opacity': number;
};

/**
 * Уютный зимний декор поверх интерфейса: тонкая гирлянда вверху и едва заметный снег.
 * Полностью декоративный слой (pointer-events: none, aria-hidden), отключается при prefers-reduced-motion.
 */
export function WinterDecor() {
  return (
    <>
      <div className="winter-garland" aria-hidden="true">
        <svg className="winter-garland__svg" viewBox="0 0 420 30" preserveAspectRatio="xMidYMin meet">
          <path
            className="winter-garland__wire"
            d="M-6 4 Q52 20 118 11 T210 10 T304 11 T426 4"
            fill="none"
          />
          {BULBS.map((b, i) => (
            <g key={i} className={`winter-garland__bulb winter-garland__bulb--${b.tone} winter-garland__bulb--${b.group}`}>
              <circle className="winter-garland__glow" cx={b.x} cy={b.y + 3} r={7.5} />
              <rect className="winter-garland__cap" x={b.x - 1.5} y={b.y - 1.5} width={3} height={2.5} rx={0.6} />
              <circle className="winter-garland__dot" cx={b.x} cy={b.y + 3} r={2.8} />
            </g>
          ))}
        </svg>
      </div>

      <div className="winter-snow" aria-hidden="true">
        {FLAKES.map((f, i) => {
          const style: FlakeStyle = {
            left: `${f.left}%`,
            width: `${f.size}px`,
            height: `${f.size}px`,
            animationDuration: `${f.duration}s`,
            animationDelay: `${f.delay}s`,
            '--flake-drift': `${f.drift}px`,
            '--flake-opacity': f.opacity,
          };
          return <span key={i} className="winter-snow__flake" style={style} />;
        })}
      </div>
    </>
  );
}

/** Мини-виньетка в пиксель-арте (в стиле Кегля): ёлочка и подарки на снежном холмике над «Поддержать проект» */
const TREE_SPRITE = [
  '...........L...........',
  '..........GGG..........',
  '.........GGGGG.........',
  '.........GGRGG.........',
  '........GGGGGGG........',
  '.......GGLGGGGGG.......',
  '.......GGGGGGGGG.......',
  '......GGGGGRGGGGG......',
  '.....GGGGGGGGGGGGG.....',
  '.....GGGLGGGGGRGGG.....',
  '....GGGGGGGGGGGGGGG....',
  '....LL....CCC....RR....',
  '...RLLR...CCC...LRRL...',
  '...LLLL...CCC...RRRR.R.',
  '...RLLR...CCC...LRRLRFR',
  '.NNFFFFNNNFFFNNNFFFFFN.',
];

const TREE_CLASS: Record<string, string> = {
  G: 'px-winter-pine',
  R: 'px-winter-red',
  L: 'px-winter-gold',
  C: 'px-winter-cocoa',
  F: 'px-winter-fluff',
  N: 'px-winter-snow',
};

const TREE_PIXELS = TREE_SPRITE.flatMap((row, y) =>
  [...row].flatMap((ch, x) => (TREE_CLASS[ch] ? [{ x, y, cls: TREE_CLASS[ch] }] : [])),
);

export function SupportTree() {
  return (
    <svg className="support-tree" width={58} height={40} viewBox="0 0 23 16" shapeRendering="crispEdges" aria-hidden="true">
      {TREE_PIXELS.map((p, i) => (
        <rect key={i} x={p.x} y={p.y} width={1} height={1} className={p.cls} />
      ))}
    </svg>
  );
}
