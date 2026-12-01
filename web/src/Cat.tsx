/**
 * Кегль — кот-маскот в пиксель-арте. Спрайт задан строками: один символ — один пиксель.
 * Цвета берутся из темы, настроение меняет мордочку и анимацию.
 *
 *   K — контур   W — шерсть   O — акцент (уши, ошейник, нос)
 *   E — глаза    B — слеза    M — рот     S — усы    T — хвост
 */
export type CatMood = 'idle' | 'happy' | 'sad' | 'sleep' | 'celebrate';
export type CatLook = 'santa' | 'scarf' | 'cocoa' | 'garland';

export const WINTER_LOOKS: readonly CatLook[] = ['santa', 'scarf', 'cocoa', 'garland'];

const LOOK_STORAGE_KEY = 'kegl-winter-look';

/** Случайный зимний образ на заход, без повтора предыдущего — чтобы не надоедало */
function pickSessionLook(): CatLook {
  try {
    const prev = localStorage.getItem(LOOK_STORAGE_KEY) as CatLook | null;
    const pool = prev && WINTER_LOOKS.includes(prev) ? WINTER_LOOKS.filter((l) => l !== prev) : WINTER_LOOKS;
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    localStorage.setItem(LOOK_STORAGE_KEY, chosen);
    return chosen;
  } catch {
    return WINTER_LOOKS[Math.floor(Math.random() * WINTER_LOOKS.length)];
  }
}

export const SESSION_LOOK: CatLook = pickSessionLook();

export const CAT_NAME = 'Кегль';

const BASE = [
  '....K..............K........',
  '....KK............KK........',
  '....KOK..........KOK........',
  '....KOOK........KOOK........',
  '...KKOOOKKKKKKKKOOOKK.......',
  '..KWWWWWWWWWWWWWWWWWWK......',
  '..KWWWWWWWWWWWWWWWWWWK......',
  '..KWWWWWWWWWWWWWWWWWWK......',
  'SSKWWWWWWWWWWWWWWWWWWKSS....',
  'SSKWWWWWWWWWWWWWWWWWWKSS....',
  '..KWWWWWWWWWWWWWWWWWWK......',
  '...KWWWWWWWWWWWWWWWWK.......',
  '....KKWWWWWWWWWWWWKK........',
  '......KOOOOOOOOOOK..........',
  '.....KWWWWWOOWWWWWK.........',
  '....KWWWWWWWWWWWWWWK...TT...',
  '....KWWWWWWWWWWWWWWK....TT..',
  '....KWWWWWWWWWWWWWWK....TT..',
  '....KWWWWWWWWWWWWWWK...TT...',
  '....KWWWWWWWWWWWWWWKTTTT....',
  '....KWWKWWWWWWWWKWWK........',
  '.....KK.KKKKKKKK.KK.........',
];

type Patch = [row: number, col: number, pixels: string][];

const NOSE: Patch = [[8, 11, 'OO']];

/** Мордочки: что дорисовать поверх базового спрайта */
const FACES: Record<CatMood, Patch> = {
  idle: [[6, 7, 'EE'], [7, 7, 'EE'], [6, 15, 'EE'], [7, 15, 'EE'], ...NOSE, [9, 10, 'M..M'], [10, 11, 'MM']],
  happy: [[6, 8, 'E'], [7, 7, 'E.E'], [6, 15, 'E'], [7, 14, 'E.E'], ...NOSE, [9, 10, 'MOOM'], [10, 11, 'MM']],
  celebrate: [[6, 8, 'E'], [7, 7, 'E.E'], [6, 15, 'E'], [7, 14, 'E.E'], ...NOSE, [9, 9, 'MOOOOM'], [10, 10, 'MOOM'], [11, 11, 'MM']],
  sad: [[7, 7, 'EE'], [8, 7, 'EE'], [7, 15, 'EE'], [8, 15, 'EE'], [9, 7, 'B'], [10, 7, 'B'], ...NOSE, [9, 11, 'MM'], [10, 10, 'M..M']],
  sleep: [[7, 7, 'EEE'], [7, 14, 'EEE'], ...NOSE, [9, 11, 'MM']],
};

/** Спрайт с мордочкой настроения; его же рисует карточка «Поделиться» на canvas */
export function sprite(mood: CatMood): string[] {
  const rows = BASE.map((r) => r.split(''));
  for (const [row, col, pixels] of FACES[mood]) {
    [...pixels].forEach((p, i) => {
      if (p !== '.') rows[row][col + i] = p;
    });
  }
  return rows.map((r) => r.join(''));
}

const CLASS: Record<string, string> = {
  K: 'px-ink',
  W: 'px-fill',
  O: 'px-accent',
  E: 'px-ink px-eye',
  B: 'px-tear',
  M: 'px-ink',
  S: 'px-whisker',
  T: 'px-ink px-tail',
  R: 'px-winter-red',
  F: 'px-winter-fluff',
  G: 'px-winter-pine',
  L: 'px-winter-gold',
  C: 'px-winter-cocoa',
  N: 'px-winter-snow',
};

interface Run {
  x: number;
  y: number;
  w: number;
  cls: string;
}

/** Склеиваем соседние одинаковые пиксели в строке в один rect */
export function toRuns(rows: string[]): Run[] {
  const runs: Run[] = [];
  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      let w = 1;
      while (row[x + w] === ch) w++;
      if (CLASS[ch]) runs.push({ x, y, w, cls: CLASS[ch] });
      x += w;
    }
  });
  return runs;
}

/** Превращает пиксельный патч с произвольными (в т.ч. отрицательными) координатами в rect-прогоны */
function patchToRuns(patch: Patch): Run[] {
  const runs: Run[] = [];
  for (const [y, col, pixels] of patch) {
    let i = 0;
    while (i < pixels.length) {
      const ch = pixels[i];
      let w = 1;
      while (pixels[i + w] === ch) w++;
      if (CLASS[ch]) runs.push({ x: col + i, y, w, cls: CLASS[ch] });
      i += w;
    }
  }
  return runs;
}

/**
 * Четыре уютных зимних образа поверх базового спрайта:
 *   santa   — новогодний колпачок с помпоном между ушек
 *   scarf   — вязаная еловая шапочка и полосатый шарф
 *   cocoa   — красный шарфик и дымящаяся кружка какао рядом
 *   garland — маленькая гирлянда на лбу, праздничный ошейник и снежинки вокруг
 */
const LOOK_PATCHES: Record<CatLook, Patch> = {
  santa: [
    [-3, 9, 'KKKKK'],
    [-2, 8, 'KRRRRKK'],
    [-1, 7, 'KRRRRRKFFK'],
    [0, 7, 'KRRRRRKFFK'],
    [1, 7, 'KRRRRRRKK'],
    [2, 7, 'KFFFFFFFK'],
    [3, 8, 'FFFFFFF'],
    [13, 6, 'KRRRRRRRRRRK'],
    [14, 11, 'FF'],
  ],
  scarf: [
    [-3, 10, 'KKKK'],
    [-2, 10, 'KFFK'],
    [-1, 8, 'KKKFFKKK'],
    [0, 7, 'KGGGGGGGGK'],
    [1, 7, 'KGLGGLGGLK'],
    [2, 7, 'KGGGGGGGGK'],
    [3, 8, 'RRRRRRRR'],
    [13, 5, 'KKRGRGRGRGRKK'],
    [14, 5, 'KGRGRGRGRGRGK'],
    [15, 5, 'KKKRRRRKKKKKK'],
    [16, 7, 'KGGGGK'],
    [17, 7, 'KRRRRK'],
    [18, 7, 'KGLGLK'],
    [19, 8, 'KKKK'],
  ],
  cocoa: [
    [13, 6, 'KRRRRRRRRRRK'],
    [14, 6, 'KRFRFRFRFRK'],
    [15, 6, 'KKKKKKKKKK'],
    // Кружка какао слева от лапки
    [15, -2, 'KKKKKK'],
    [16, -3, 'KKCCCCK'],
    [17, -3, 'KFRRRRK'],
    [18, -3, 'K.RFFRK'],
    [19, -3, 'KKRRRRK'],
    [20, -2, 'KRRRRK'],
    [21, -1, 'KKKK'],
  ],
  garland: [
    [2, 7, 'K........K'],
    [3, 8, 'KKKKKKKK'],
    [13, 6, 'KGRGRGRGRGK'],
    [14, 11, 'LL'],
  ],
};

const LOOK_RUNS: Record<CatLook, Run[]> = {
  santa: patchToRuns(LOOK_PATCHES.santa),
  scarf: patchToRuns(LOOK_PATCHES.scarf),
  cocoa: patchToRuns(LOOK_PATCHES.cocoa),
  garland: patchToRuns(LOOK_PATCHES.garland),
};

/** Пар над кружкой какао */
const COCOA_STEAM_RUNS = patchToRuns([
  [12, 0, 'N.N'],
  [13, -1, 'N.N'],
  [14, 0, 'N'],
]);

/** Огоньки гирлянды на Кегле (две группы для мягкого перемигивания) */
const GARLAND_LIGHTS_A = patchToRuns([
  [4, 9, 'L'],
  [4, 13, 'G'],
]);
const GARLAND_LIGHTS_B = patchToRuns([
  [4, 11, 'R'],
  [4, 15, 'L'],
]);

/** Лёгкие пиксельные снежинки вокруг Кегля в образе с гирляндой */
const SNOWFLAKE_RUNS = patchToRuns([
  [1, -2, 'N'],
  [0, 24, 'N'],
  [12, -2, 'N'],
  [11, 25, 'N'],
]);

const cache = new Map<CatMood, Run[]>();
const runsFor = (mood: CatMood) => {
  if (!cache.has(mood)) cache.set(mood, toRuns(sprite(mood)));
  return cache.get(mood)!;
};

export const Pixels = ({ runs }: { runs: Run[] }) => (
  <>
    {runs.map((r, i) => (
      <rect key={i} x={r.x} y={r.y} width={r.w} height={1} className={r.cls} />
    ))}
  </>
);

/** Пиксельные «zZ» над спящим котом */
const ZZZ = '..ZZZZ\n....Z.\n...Z..\n..ZZZZ\nZZZ...\n.Z....\nZZZ...';
const zzzRuns: Run[] = ZZZ.split('\n').flatMap((row, y) =>
  [...row].flatMap((ch, x) => (ch === 'Z' ? [{ x: x + 21, y: y - 3, w: 1, cls: 'px-hint' }] : [])),
);

/** Пиксельные искорки-плюсики вокруг празднующего кота */
export const SPARKS = [
  [-3, 2],
  [23, 6],
  [-2, 13],
  [22, -2],
] as const;

interface Props {
  mood?: CatMood;
  look?: CatLook;
  size?: number;
  className?: string;
}

export function Cat({ mood = 'idle', look = SESSION_LOOK, size = 64, className = '' }: Props) {
  const runs = runsFor(mood);
  return (
    <svg
      className={`cat cat--${mood} cat--look-${look} ${className}`}
      width={size}
      height={size}
      viewBox="-4 -4 32 28"
      shapeRendering="crispEdges"
      role="img"
      aria-label={`${CAT_NAME}, кот-маскот`}
    >
      <g className="cat__body">
        <g className="cat__tail">
          <Pixels runs={runs.filter((r) => r.cls.includes('px-tail'))} />
        </g>
        <Pixels runs={runs.filter((r) => !r.cls.includes('px-eye') && !r.cls.includes('px-tail'))} />
        <g className="cat__eyes">
          <Pixels runs={runs.filter((r) => r.cls.includes('px-eye'))} />
        </g>
        <g className="cat__winter">
          <Pixels runs={LOOK_RUNS[look]} />
          {look === 'garland' && (
            <>
              <g className="cat__lights cat__lights--a">
                <Pixels runs={GARLAND_LIGHTS_A} />
              </g>
              <g className="cat__lights cat__lights--b">
                <Pixels runs={GARLAND_LIGHTS_B} />
              </g>
            </>
          )}
        </g>
      </g>
      {look === 'cocoa' && (
        <g className="cat__steam">
          <Pixels runs={COCOA_STEAM_RUNS} />
        </g>
      )}
      {look === 'garland' && (
        <g className="cat__snowflakes">
          <Pixels runs={SNOWFLAKE_RUNS} />
        </g>
      )}
      {mood === 'sleep' && (
        <g className="cat__zzz">
          <Pixels runs={zzzRuns} />
        </g>
      )}
      {mood === 'celebrate' && (
        <g className="cat__sparkles">
          {SPARKS.map(([x, y], i) => (
            <path key={i} d={`M${x + 1} ${y}h1v1h1v1h-1v1h-1v-1h-1v-1h1z`} className="px-accent" />
          ))}
        </g>
      )}
    </svg>
  );
}
