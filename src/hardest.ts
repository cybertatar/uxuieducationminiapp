import type { Question, Track, TrackId } from '../content';

/** Сводка по вопросу из базы для команды автора /hardest */
export interface HardestRow {
  question_id: string;
  attempts: number;
  correct: number;
  /** Сколько открытых жалоб (status = 'new') на этот вопрос */
  reports: number;
}

export const HARDEST_DEFAULT_MIN = 10;
export const HARDEST_LIMIT = 15;
export const HARDEST_THRESHOLDS = [5, 10, 30] as const;

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const shorten = (s: string, max = 85) => (s.length > max ? `${s.slice(0, max - 1).trimEnd()}…` : s);

export interface HardestQuery {
  minAttempts: number;
  track: TrackId | null;
  unknownTrack: string | null;
}

/** Разбирает аргументы команды: /hardest [число] [id темы] в любом порядке */
export function parseHardestArgs(raw: string | undefined, trackById: Map<TrackId, Track>): HardestQuery {
  let minAttempts = HARDEST_DEFAULT_MIN;
  let track: TrackId | null = null;
  let unknownTrack: string | null = null;

  for (const token of (raw ?? '').trim().split(/\s+/).filter(Boolean)) {
    if (/^\d+$/.test(token)) {
      minAttempts = Math.min(1000, Math.max(1, Number(token)));
    } else {
      const id = token.toLowerCase() as TrackId;
      if (trackById.has(id)) track = id;
      else unknownTrack = token;
    }
  }
  return { minAttempts, track, unknownTrack };
}

/** Форматирует HTML-сообщение со списком самых сложных вопросов для автора */
export function hardestText(
  rows: HardestRow[],
  opts: {
    minAttempts: number;
    track: TrackId | null;
    limit?: number;
    questionById: Map<string, Question>;
    trackById: Map<TrackId, Track>;
  },
): string {
  const { minAttempts, track, limit = HARDEST_LIMIT, questionById, trackById } = opts;
  const trackObj = track ? trackById.get(track) : undefined;
  const header = trackObj
    ? `<b>Самые сложные · ${trackObj.emoji} ${escape(trackObj.title)}</b> (от ${minAttempts} ответов)`
    : `<b>Самые сложные вопросы</b> (от ${minAttempts} ответов)`;

  const active = rows
    .map((row) => ({ row, q: questionById.get(row.question_id) }))
    .filter((item): item is { row: HardestRow; q: Question } => item.q !== undefined && (!track || item.q.track === track))
    .slice(0, limit);

  if (active.length === 0) {
    return `${header}\n\nПока нет вопросов с ${minAttempts}+ ответами.`;
  }

  const lines = active.map(({ row, q }, i) => {
    const pct = row.attempts > 0 ? Math.round((row.correct / row.attempts) * 100) : 0;
    const t = trackById.get(q.track);
    const meta = [
      `<b>${pct}%</b> (${row.correct}/${row.attempts})`,
      `<code>${escape(row.question_id)}</code>`,
      !track && t ? `${t.emoji} ${escape(t.title)}` : null,
      row.reports > 0 ? `🚩 ${row.reports}` : null,
    ]
      .filter(Boolean)
      .join(' · ');
    return `${i + 1}. ${meta}\n«${escape(shorten(q.text))}»`;
  });

  return `${header}\n\n${lines.join('\n\n')}\n\nФильтр: <code>/hardest 5</code> или <code>/hardest heuristics</code>`;
}
