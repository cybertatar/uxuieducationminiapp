/** Поиск по урокам «Учебника»: индексирует заголовки, темы, термины, текст и выводы, понимает RU↔EN синонимы и сбитую раскладку. */
import type { Lesson, LessonBlock, Track, TrackId } from '../content/meta';

export interface LessonSearchHit {
  lesson: Lesson;
  /** Короткий фрагмент из тела урока, если совпадение нашлось не в заголовке/описании */
  snippet: string | null;
}

interface IndexedLesson {
  lesson: Lesson;
  title: string;
  description: string;
  topics: string;
  trackTitle: string;
  /** Термины и подзаголовки: важнее обычного текста */
  headings: string[];
  headingsNorm: string;
  /** Остальные фрагменты текста (абзацы, списки, выводы, подписи к картинкам) */
  body: string[];
  bodyNorm: string;
  allNorm: string;
}

/** Приводим к нижнему регистру и уравниваем ё/е, чтобы «темная» находила «тёмную» */
export const normalizeSearch = (s: string) => s.toLowerCase().replace(/ё/g, 'е');

const stripBold = (s: string) => s.replace(/\*\*(.+?)\*\*/g, '$1');

/** Группы RU↔EN синонимов и частых транслитераций в UX/UI: совпадение по любому корню расширяет запрос на всю группу */
const SYNONYM_GROUPS: string[][] = [
  ['figma', 'фигм'],
  ['auto layout', 'autolayout', 'автолейаут', 'автолайаут'],
  ['component', 'компонент'],
  ['variable', 'переменн', 'вариабл'],
  ['token', 'токен'],
  ['prototyp', 'прототип'],
  ['responsive', 'адаптив', 'респонсив'],
  ['handoff', 'хэндофф', 'хендофф'],
  ['wireframe', 'вайрфрейм', 'варфрейм'],
  ['flow', 'флоу', 'юзерфлоу'],
  ['motion', 'моушн', 'анимац'],
  ['wcag', 'a11y', 'доступност', 'вцаг', 'всаг'],
  ['hig', 'apple', 'ios', 'айос', 'эппл', 'хиг'],
  ['material', 'android', 'материал', 'андроид'],
  ['contrast', 'контраст'],
  ['typography', 'типографик', 'шрифт'],
  ['heuristic', 'nielsen', 'эвристик', 'нильсен'],
  ['fitts', 'фиттс'],
  ['hick', 'хик'],
  ['jakob', 'якоб'],
  ['miller', 'миллер'],
  ['gestalt', 'гештальт'],
  ['retention', 'ретеншн', 'удержан'],
  ['conversion', 'конверс'],
  ['funnel', 'воронка', 'воронк'],
  ['onboarding', 'онбординг'],
  ['skeleton', 'скелетон'],
  ['modal', 'модал'],
  ['sheet', 'шторк', 'боттомшит'],
  ['research', 'ресёрч', 'ресерч', 'исследован'],
  ['usability', 'юзабилити'],
  ['persona', 'персон'],
  ['jtbd', 'джтбд'],
  ['cjm', 'сиджейэм', 'сжм'],
  ['whiteboard', 'вайтборд'],
  ['portfolio', 'портфолио', 'кейс'],
  ['critique', 'review', 'критик', 'ревью'],
  ['dark', 'темн', 'дарк'],
  ['ai', 'ии', 'нейросет'],
  ['prompt', 'промпт'],
  ['brief', 'бриф'],
  ['story', 'stories', 'стори'],
  ['diamond', 'даймонд', 'ромб'],
  ['design system', 'дизайн-систем', 'дизайн систем'],
  ['architecture', 'инфоархитектур', 'архитектур'],
  ['writing', 'райтинг', 'копирайт'],
];

const EN_LAYOUT = "qwertyuiop[]asdfghjkl;'zxcvbnm,.";
const RU_LAYOUT = 'йцукенгшщзхъфывапролджэячсмитьбю';

function flipLayout(token: string): string | null {
  const isLat = /^[a-z[\];',.]+$/.test(token);
  const isCyr = /^[а-я]+$/.test(token);
  if (!isLat && !isCyr) return null;
  const from = isLat ? EN_LAYOUT : RU_LAYOUT;
  const to = isLat ? RU_LAYOUT : EN_LAYOUT;
  let out = '';
  for (const ch of token) {
    const idx = from.indexOf(ch);
    out += idx === -1 ? ch : to[idx];
  }
  return out === token ? null : out;
}

/** Расширяет слово запроса на синонимы RU↔EN и альтернативную раскладку клавиатуры */
export function expandSearchToken(token: string): string[] {
  const variants = new Set<string>([token]);
  const flipped = flipLayout(token);
  if (flipped) variants.add(flipped);

  const seeds = [...variants];
  for (const seed of seeds) {
    if (seed.length < 2) continue;
    for (const group of SYNONYM_GROUPS) {
      const matched = group.some((g) => (g.length <= 2 ? seed === g : seed.startsWith(g) || g.startsWith(seed)));
      if (matched) {
        for (const g of group) variants.add(g);
      }
    }
  }
  return [...variants];
}

function extractParts(lesson: Lesson): { headings: string[]; body: string[] } {
  const headings: string[] = [];
  const body: string[] = [];

  for (const b of lesson.blocks as LessonBlock[]) {
    switch (b.type) {
      case 'h':
        headings.push(stripBold(b.text));
        break;
      case 'term':
        headings.push(stripBold(b.term));
        body.push(`${stripBold(b.term)} — ${stripBold(b.text)}`);
        break;
      case 'list':
        for (const item of b.items) body.push(stripBold(item));
        break;
      case 'image':
      case 'compare':
        body.push(stripBold(b.caption));
        break;
      default:
        body.push(stripBold(b.text));
    }
  }
  for (const t of lesson.takeaways) body.push(stripBold(t));
  return { headings, body };
}

function buildIndex(lessons: Lesson[], trackById: Map<TrackId, Track>): IndexedLesson[] {
  return lessons.map((lesson) => {
    const title = normalizeSearch(lesson.title);
    const description = normalizeSearch(lesson.description);
    const topics = normalizeSearch(lesson.topics.join(' '));
    const trackTitle = normalizeSearch(trackById.get(lesson.track)?.title ?? '');
    const { headings, body } = extractParts(lesson);
    const headingsNorm = normalizeSearch(headings.join(' '));
    const bodyNorm = normalizeSearch(body.join(' '));
    return {
      lesson,
      title,
      description,
      topics,
      trackTitle,
      headings,
      headingsNorm,
      body,
      bodyNorm,
      allNorm: `${title} ${description} ${topics} ${trackTitle} ${headingsNorm} ${bodyNorm}`,
    };
  });
}

const hasAny = (haystack: string, needles: string[]) => needles.some((n) => haystack.includes(n));

function makeSnippet(chunks: string[], tokenGroups: string[][], maxLen = 100): string | null {
  const flat = tokenGroups.flat();
  for (const raw of chunks) {
    const norm = normalizeSearch(raw);
    const hit = flat.find((t) => norm.includes(t));
    if (!hit) continue;
    if (raw.length <= maxLen) return raw;
    const idx = norm.indexOf(hit);
    const start = Math.max(0, idx - 28);
    const end = Math.min(raw.length, start + maxLen);
    const prefix = start > 0 ? '…' : '';
    const suffix = end < raw.length ? '…' : '';
    return `${prefix}${raw.slice(start, end).trim()}${suffix}`;
  }
  return null;
}

const indexCache = new WeakMap<Lesson[], IndexedLesson[]>();

/**
 * Ищет уроки по всем словам запроса (AND-логика), понимая RU↔EN синонимы и сбитую раскладку.
 * Сортирует по релевантности: заголовок > темы > описание > термины/подзаголовки > название трека > текст.
 */
export function searchLessons(
  query: string,
  lessons: Lesson[],
  trackById: Map<TrackId, Track>,
  limit = 40,
): LessonSearchHit[] {
  const normQuery = normalizeSearch(query.trim());
  const tokens = normQuery.split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return [];

  const tokenGroups = tokens.map(expandSearchToken);

  let index = indexCache.get(lessons);
  if (!index) {
    index = buildIndex(lessons, trackById);
    indexCache.set(lessons, index);
  }

  const scored: { item: IndexedLesson; score: number }[] = [];
  for (const item of index) {
    if (!tokenGroups.every((group) => hasAny(item.allNorm, group))) continue;
    let score = 0;
    if (item.title.includes(normQuery)) score += 16;
    if (item.title.startsWith(normQuery)) score += 8;
    for (const group of tokenGroups) {
      if (hasAny(item.title, group)) score += 10;
      if (hasAny(item.topics, group)) score += 6;
      if (hasAny(item.description, group)) score += 5;
      if (hasAny(item.headingsNorm, group)) score += 4;
      if (hasAny(item.trackTitle, group)) score += 3;
      if (hasAny(item.bodyNorm, group)) score += 1;
    }
    scored.push({ item, score });
  }

  scored.sort((a, b) => b.score - a.score);

  return scored.slice(0, limit).map(({ item }) => {
    const inHeader = tokenGroups.every((group) => hasAny(item.title, group) || hasAny(item.description, group));
    const snippet = inHeader ? null : makeSnippet([...item.headings, ...item.body], tokenGroups);
    return { lesson: item.lesson, snippet };
  });
}
