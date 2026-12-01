/** Проверка уровня: 6 осей радара + срез по 5 этапам роадмапа для точной рекомендации старта. */
import type { TrackId } from '../content/meta';
import { ROADMAP_STAGES, type RoadmapStage } from './roadmap';

export type DiagnosticAxisId = 'ux' | 'ui' | 'research' | 'guidelines' | 'a11y' | 'figma';

export interface DiagnosticAxisDef {
  id: DiagnosticAxisId;
  /** Полное название оси */
  label: string;
  /** Короткая подпись для радара */
  shortLabel: string;
  tracks: TrackId[];
}

/** 6 осей радара: все 25 треков распределены ровно по одной оси */
export const DIAGNOSTIC_AXES: DiagnosticAxisDef[] = [
  { id: 'ux', label: 'База UX', shortLabel: 'База UX', tracks: ['design-process', 'heuristics', 'ux-laws', 'info-architecture', 'wireframing-flows', 'dark-patterns'] },
  { id: 'ui', label: 'UI и визуал', shortLabel: 'UI', tracks: ['visual-design', 'ui-patterns', 'motion-ux', 'ux-writing'] },
  { id: 'research', label: 'Исследования', shortLabel: 'Ресёрч', tracks: ['usability-testing', 'ux-research', 'product-metrics', 'ai-ux', 'portfolio-critique'] },
  { id: 'guidelines', label: 'Гайдлайны', shortLabel: 'Гайдлайны', tracks: ['hig', 'material', 'handoff-responsive'] },
  { id: 'a11y', label: 'Доступность', shortLabel: 'WCAG', tracks: ['wcag'] },
  { id: 'figma', label: 'Figma и ДС', shortLabel: 'Figma', tracks: ['figma-components', 'figma-props', 'figma-auto-layout', 'figma-variables', 'figma-prototyping', 'design-systems'] },
];

/** По сколько вопросов берём на каждую ось (6 × 3 = 18 вопросов) */
export const DIAGNOSTIC_PER_AXIS = 3;

/**
 * Сбалансированные группы для подбора 18 вопросов: одновременно закрывают
 * по 3 вопроса на каждую из 6 осей радара И минимум по 2–5 вопросов на каждый из 5 этапов роадмапа.
 */
export const DIAGNOSTIC_BUCKETS: { tracks: TrackId[]; count: number }[] = [
  { tracks: ['design-process', 'ux-laws', 'heuristics', 'dark-patterns'], count: 2 }, // ux · этап 01
  { tracks: ['info-architecture', 'wireframing-flows'], count: 1 }, // ux · этап 02
  { tracks: ['ux-research'], count: 1 }, // research · этап 02
  { tracks: ['usability-testing', 'product-metrics', 'ai-ux', 'portfolio-critique'], count: 2 }, // research · этап 05
  { tracks: ['visual-design', 'ux-writing', 'ui-patterns', 'motion-ux'], count: 3 }, // ui · этап 03
  { tracks: ['hig', 'material', 'handoff-responsive'], count: 3 }, // guidelines · этап 04
  { tracks: ['wcag'], count: 3 }, // a11y · этап 04
  { tracks: ['figma-auto-layout', 'figma-components', 'figma-props', 'figma-prototyping'], count: 2 }, // figma · этап 03
  { tracks: ['figma-variables', 'design-systems'], count: 1 }, // figma · этап 05
];

const axisByTrack = new Map<TrackId, DiagnosticAxisId>(
  DIAGNOSTIC_AXES.flatMap((a) => a.tracks.map((t) => [t, a.id] as const)),
);

const stageByTrack = new Map<TrackId, RoadmapStage>(
  ROADMAP_STAGES.flatMap((s) => s.tracks.map((t) => [t, s] as const)),
);

export interface DiagnosticAxisScore {
  id: DiagnosticAxisId;
  label: string;
  shortLabel: string;
  correct: number;
  total: number;
  pct: number;
}

export interface DiagnosticStageScore {
  stage: RoadmapStage;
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
  stages: DiagnosticStageScore[];
  strongest: DiagnosticAxisScore;
  weakest: DiagnosticAxisScore;
  /** Первый этап роадмапа с точностью < 67%; null — все 5 этапов пройдены уверенно */
  recommendedStage: RoadmapStage | null;
  /** Человеческое пояснение, почему рекомендован именно этот этап */
  stageReason: string;
  /** Трек из самой слабой оси для точечной практики */
  recommendedTrack: TrackId;
}

export function diagnosticLevel(pct: number): DiagnosticLevel {
  if (pct >= 85) return { title: 'Senior', summary: 'Сильный и ровный профиль по всем направлениям.' };
  if (pct >= 65) return { title: 'Middle', summary: 'Крепкая база — точечная практика быстро закроет пробелы.' };
  if (pct >= 40) return { title: 'Junior+', summary: 'Хороший фундамент — пара тем заметно усилят профиль.' };
  return { title: 'Junior', summary: 'Отличная точка старта: теперь видно, с каких тем лучше начать.' };
}

/** Считает результат проверки уровня: 6 осей радара + срез по 5 этапам роадмапа */
export function scoreDiagnostic(tracks: TrackId[], answers: boolean[]): DiagnosticSummary {
  const axisCounts = new Map<DiagnosticAxisId, { correct: number; total: number }>(
    DIAGNOSTIC_AXES.map((a) => [a.id, { correct: 0, total: 0 }]),
  );
  const stageCounts = new Map<string, { correct: number; total: number }>(
    ROADMAP_STAGES.map((s) => [s.id, { correct: 0, total: 0 }]),
  );
  const trackErrors = new Map<TrackId, number>();

  for (let i = 0; i < tracks.length; i++) {
    const track = tracks[i];
    const ok = !!answers[i];
    const axisId = axisByTrack.get(track);
    if (axisId) {
      const c = axisCounts.get(axisId)!;
      c.total += 1;
      if (ok) c.correct += 1;
    }
    const stage = stageByTrack.get(track);
    if (stage) {
      const s = stageCounts.get(stage.id)!;
      s.total += 1;
      if (ok) s.correct += 1;
    }
    if (!ok) trackErrors.set(track, (trackErrors.get(track) ?? 0) + 1);
  }

  const axes: DiagnosticAxisScore[] = DIAGNOSTIC_AXES.map((a) => {
    const c = axisCounts.get(a.id)!;
    const pct = c.total > 0 ? Math.round((c.correct / c.total) * 100) : 0;
    return { id: a.id, label: a.label, shortLabel: a.shortLabel, correct: c.correct, total: c.total, pct };
  });

  const stages: DiagnosticStageScore[] = ROADMAP_STAGES.map((stage) => {
    const c = stageCounts.get(stage.id)!;
    const pct = c.total > 0 ? Math.round((c.correct / c.total) * 100) : 0;
    return { stage, correct: c.correct, total: c.total, pct };
  });

  const total = tracks.length;
  const correct = answers.filter(Boolean).length;
  const pct = total > 0 ? Math.round((correct / total) * 100) : 0;

  const sorted = [...axes].sort((a, b) => b.pct - a.pct);
  const strongest = sorted[0];
  const weakest = sorted[sorted.length - 1];

  // Первый этап по порядку, где есть реальные пробелы (< 67%)
  const firstGap = stages.find((s) => s.total > 0 && s.pct < 67);
  const recommendedStage = firstGap ? firstGap.stage : null;
  const stageIdx = recommendedStage ? ROADMAP_STAGES.findIndex((s) => s.id === recommendedStage.id) : -1;

  let stageReason: string;
  if (!recommendedStage) {
    stageReason = `Уверенные результаты на всех 5 этапах! Можешь свободно выбирать любые темы — или точечно подтянуть «${weakest.label}».`;
  } else if (stageIdx === 0) {
    stageReason = `Лучше начать с самого начала (этап 01) — закроешь базу и быстро пойдёшь дальше.`;
  } else {
    const cleared = stageIdx === 1 ? 'Этап 01 уже' : `Этапы 01–${ROADMAP_STAGES[stageIdx - 1].code} уже`;
    stageReason = `${cleared} уверенно закрыты — можно сразу стартовать с этапа ${recommendedStage.code}, не тратя время на азы.`;
  }

  const weakDef = DIAGNOSTIC_AXES.find((a) => a.id === weakest.id)!;
  const recommendedTrack = [...weakDef.tracks].sort((a, b) => (trackErrors.get(b) ?? 0) - (trackErrors.get(a) ?? 0))[0];

  return {
    correct,
    total,
    pct,
    level: diagnosticLevel(pct),
    axes,
    stages,
    strongest,
    weakest,
    recommendedStage,
    stageReason,
    recommendedTrack,
  };
}
