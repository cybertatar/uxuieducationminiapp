/** Поиск по урокам «Учебника»: индексирует заголовки, темы, термины, текст и выводы. */
import type { Lesson, LessonBlock, Track, TrackId } from '../content';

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

function makeSnippet(chunks: string[], tokens: string[], maxLen = 100): string | null {
  for (const raw of chunks) {
    const norm = normalizeSearch(raw);
    const hit = tokens.find((t) => norm.includes(t));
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
 * Ищет уроки по всем словам запроса (AND-логика).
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

  let index = indexCache.get(lessons);
  if (!index) {
    index = buildIndex(lessons, trackById);
    indexCache.set(lessons, index);
  }

  const scored: { item: IndexedLesson; score: number }[] = [];
  for (const item of index) {
    if (!tokens.every((t) => item.allNorm.includes(t))) continue;
    let score = 0;
    if (item.title.includes(normQuery)) score += 16;
    if (item.title.startsWith(normQuery)) score += 8;
    for (const t of tokens) {
      if (item.title.includes(t)) score += 10;
      if (item.topics.includes(t)) score += 6;
      if (item.description.includes(t)) score += 5;
      if (item.headingsNorm.includes(t)) score += 4;
      if (item.trackTitle.includes(t)) score += 3;
      if (item.bodyNorm.includes(t)) score += 1;
    }
    scored.push({ item, score });
  }

  scored.sort((a, b) => b.score - a.score);

  return scored.slice(0, limit).map(({ item }) => {
    const inHeader = tokens.every((t) => item.title.includes(t) || item.description.includes(t));
    const snippet = inHeader ? null : makeSnippet([...item.headings, ...item.body], tokens);
    return { lesson: item.lesson, snippet };
  });
}
