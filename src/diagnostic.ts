/** Диагностика уровня: 6 осей компетенций, расчёт профиля по ответам и грейда. */
import type { TrackId } from '../content/meta';

export type DiagnosticAxisId = 'ux' | 'ui' | 'research' | 'guidelines' | 'a11y' | 'figma';

export interface DiagnosticAxisDef {
  id: DiagnosticAxisId;
  /** Полное название оси */
  label: string;
  /** Короткая подпись для радара */
  shortLabel: string;
  tracks: TrackId[];
}

/** 6 осей радара: все 22 трека распределены ровно по одной оси */
export const DIAGNOSTIC_AXES: DiagnosticAxisDef[] = [
  { id: 'ux', label: 'База UX', shortLabel: 'База UX', tracks: ['heuristics', 'ux-laws', 'info-architecture', 'dark-patterns'] },
  { id: 'ui', label: 'UI и визуал', shortLabel: 'UI', tracks: ['visual-design', 'ui-patterns', 'motion-ux', 'ux-writing'] },
  { id: 'research', label: 'Исследования', shortLabel: 'Ресёрч', tracks: ['usability-testing', 'ux-research', 'product-metrics', 'ai-ux'] },
  { id: 'guidelines', label: 'Гайдлайны', shortLabel: 'Гайдлайны', tracks: ['hig', 'material', 'handoff-responsive'] },
  { id: 'a11y', label: 'Доступность', shortLabel: 'WCAG', tracks: ['wcag'] },
  { id: 'figma', label: 'Figma и ДС', shortLabel: 'Figma', tracks: ['figma-components', 'figma-props', 'figma-auto-layout', 'figma-variables', 'figma-prototyping', 'design-systems'] },
];

/** По сколько вопросов берём на каждую ось (6 × 3 = 18 вопросов) */
export const DIAGNOSTIC_PER_AXIS = 3;

const axisByTrack = new Map<TrackId, DiagnosticAxisId>(
  DIAGNOSTIC_AXES.flatMap((a) => a.tracks.map((t) => [t, a.id] as const)),
);

export interface DiagnosticAxisScore {
  id: DiagnosticAxisId;
  label: string;
  shortLabel: string;
  correct: number;
  total: number;
  pct: number;
}

export interface DiagnosticLevel {
  title: 'Junior' | 'Junior+' | 'Middle' | 'Senior';
  summary: string;
}

export interface DiagnosticSummary {
  correct: number;
  total: number;
  pct: number;
  level: DiagnosticLevel;
  axes: DiagnosticAxisScore[];
  strongest: DiagnosticAxisScore;
  weakest: DiagnosticAxisScore;
  /** Трек из самой слабой оси, с которого лучше начать прокачку */
  recommendedTrack: TrackId;
}

export function diagnosticLevel(pct: number): DiagnosticLevel {
  if (pct >= 85) return { title: 'Senior', summary: 'Сильный и ровный профиль по всем направлениям.' };
  if (pct >= 65) return { title: 'Middle', summary: 'Крепкая база — точечная практика быстро закроет пробелы.' };
  if (pct >= 40) return { title: 'Junior+', summary: 'Хороший фундамент — пара тем заметно усилят профиль.' };
  return { title: 'Junior', summary: 'Отличная точка старта: теперь видно, с каких тем лучше начать.' };
}

/** Считает результат диагностики по списку треков вопросов и булевым ответам */
export function scoreDiagnostic(tracks: TrackId[], answers: boolean[]): DiagnosticSummary {
  const counts = new Map<DiagnosticAxisId, { correct: number; total: number }>(
    DIAGNOSTIC_AXES.map((a) => [a.id, { correct: 0, total: 0 }]),
  );
  const trackErrors = new Map<TrackId, number>();

  for (let i = 0; i < tracks.length; i++) {
    const track = tracks[i];
    const ok = !!answers[i];
    const axisId = axisByTrack.get(track);
    if (axisId) {
      const c = counts.get(axisId)!;
      c.total += 1;
      if (ok) c.correct += 1;
    }
    if (!ok) trackErrors.set(track, (trackErrors.get(track) ?? 0) + 1);
  }

  const axes: DiagnosticAxisScore[] = DIAGNOSTIC_AXES.map((a) => {
    const c = counts.get(a.id)!;
    const pct = c.total > 0 ? Math.round((c.correct / c.total) * 100) : 0;
    return { id: a.id, label: a.label, shortLabel: a.shortLabel, correct: c.correct, total: c.total, pct };
  });

  const total = tracks.length;
  const correct = answers.filter(Boolean).length;
  const pct = total > 0 ? Math.round((correct / total) * 100) : 0;

  const sorted = [...axes].sort((a, b) => b.pct - a.pct);
  const strongest = sorted[0];
  const weakest = sorted[sorted.length - 1];

  const weakDef = DIAGNOSTIC_AXES.find((a) => a.id === weakest.id)!;
  const recommendedTrack = [...weakDef.tracks].sort((a, b) => (trackErrors.get(b) ?? 0) - (trackErrors.get(a) ?? 0))[0];

  return {
    correct,
    total,
    pct,
    level: diagnosticLevel(pct),
    axes,
    strongest,
    weakest,
    recommendedTrack,
  };
}
