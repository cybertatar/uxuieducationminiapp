import { isTextOnly, WARMUP_SHARE, warmupPool, type Question, type SectionId } from '../content';
import { DIAGNOSTIC_AXES, DIAGNOSTIC_PER_AXIS } from './diagnostic';
import { isDue, type AnswerState } from './review';

export const SESSION_SIZE = 10;
const MAX_REVIEWS_IN_TRACK_SESSION = 3;

type Answers = Map<string, AnswerState>;
type Rng = () => number;

function shuffle<T>(items: T[], rng: Rng): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Сессия по треку: немного вопросов, которые пора повторить, затем новые,
 * затем те, где пользователь ошибался, затем остальные.
 */
export function pickTrackSession(pool: Question[], answers: Answers, today: string, rng: Rng = Math.random): string[] {
  const due = shuffle(pool.filter((q) => isDue(answers.get(q.id), today)), rng).slice(0, MAX_REVIEWS_IN_TRACK_SESSION);
  const taken = new Set(due.map((q) => q.id));
  const rest = pool.filter((q) => !taken.has(q.id));
  const unseen = shuffle(rest.filter((q) => !answers.has(q.id)), rng);
  const wrong = shuffle(rest.filter((q) => answers.has(q.id) && !answers.get(q.id)!.lastCorrect), rng);
  const known = shuffle(rest.filter((q) => answers.get(q.id)?.lastCorrect), rng);
  return [...due, ...unseen, ...wrong, ...known].slice(0, SESSION_SIZE).map((q) => q.id);
}

/**
 * Разминка для новичка: из каждого раздела берём WARMUP_SHARE его вопросов из warmupPool —
 * сначала новые, затем с ошибкой, затем остальные — и чередуем разделы: UX, гайдлайны, Figma, UX…
 * Если человек бросил разминку и начал заново, он увидит в основном другие вопросы.
 */
export function pickWarmupSession(byId: Map<string, Question>, answers: Answers, rng: Rng = Math.random): string[] {
  const perSection = (Object.keys(warmupPool) as SectionId[]).map((section) => {
    const pool = warmupPool[section].map((id) => byId.get(id)!);
    const unseen = shuffle(pool.filter((q) => !answers.has(q.id)), rng);
    const wrong = shuffle(pool.filter((q) => answers.has(q.id) && !answers.get(q.id)!.lastCorrect), rng);
    const known = shuffle(pool.filter((q) => answers.get(q.id)?.lastCorrect), rng);
    return [...unseen, ...wrong, ...known].slice(0, WARMUP_SHARE[section]).map((q) => q.id);
  });
  const longest = Math.max(...perSection.map((ids) => ids.length));
  return Array.from({ length: longest }, (_, i) => perSection.map((ids) => ids[i]).filter((id) => id !== undefined)).flat();
}

/** Сессия повторения: только вопросы, у которых подошёл срок. */
export function pickReviewSession(pool: Question[], answers: Answers, today: string, rng: Rng = Math.random): string[] {
  return shuffle(pool.filter((q) => isDue(answers.get(q.id), today)), rng)
    .slice(0, SESSION_SIZE)
    .map((q) => q.id);
}

/**
 * Диагностика уровня: по DIAGNOSTIC_PER_AXIS (3) вопроса на каждую из 6 осей = 18 вопросов.
 * Стараемся брать вопросы из разных треков внутри оси и сначала неотвеченные; оси чередуем по кругу.
 */
export function pickDiagnosticSession(pool: Question[], answers: Answers, rng: Rng = Math.random): string[] {
  const byTrack = new Map<string, Question[]>();
  for (const q of pool) {
    const list = byTrack.get(q.track) ?? [];
    list.push(q);
    byTrack.set(q.track, list);
  }

  const perAxis = DIAGNOSTIC_AXES.map((axis) => {
    const picked: string[] = [];
    const seen = new Set<string>();
    const trackOrder = shuffle(axis.tracks, rng);
    // Сначала пробуем взять по одному вопросу из разных треков оси, потом добираем из общего пула оси
    for (let pass = 0; pass < DIAGNOSTIC_PER_AXIS && picked.length < DIAGNOSTIC_PER_AXIS; pass++) {
      for (const trackId of trackOrder) {
        if (picked.length >= DIAGNOSTIC_PER_AXIS) break;
        const candidates = (byTrack.get(trackId) ?? []).filter((q) => !seen.has(q.id));
        if (candidates.length === 0) continue;
        const unseen = shuffle(candidates.filter((q) => !answers.has(q.id)), rng);
        const rest = shuffle(candidates.filter((q) => answers.has(q.id)), rng);
        const chosen = (unseen[0] ?? rest[0])!;
        seen.add(chosen.id);
        picked.push(chosen.id);
      }
    }
    return picked;
  });

  return Array.from({ length: DIAGNOSTIC_PER_AXIS }, (_, i) => perAxis.map((ids) => ids[i]).filter((id): id is string => id !== undefined)).flat();
}

/** Вопрос дня для бота. Визуальные вопросы пропускаем: в чате их не показать. */
export function pickDailyQuestion(pool: Question[], answers: Answers, today: string, rng: Rng = Math.random): string {
  const textOnly = pool.filter(isTextOnly);
  const groups = [
    textOnly.filter((q) => isDue(answers.get(q.id), today)),
    textOnly.filter((q) => !answers.has(q.id)),
    textOnly.filter((q) => answers.has(q.id) && !answers.get(q.id)!.lastCorrect),
    textOnly,
  ];
  const group = groups.find((g) => g.length > 0)!;
  return group[Math.floor(rng() * group.length)].id;
}
