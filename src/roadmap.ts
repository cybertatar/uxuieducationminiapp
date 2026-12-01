/** Последовательный роадмап продуктового UX/UI-дизайнера: 5 этапов от базы до масштабирования. */
import type { Lesson, TrackId } from '../content/meta';

export interface RoadmapStage {
  /** Номер фрейма на холсте: '01'..'05' */
  code: string;
  id: string;
  title: string;
  subtitle: string;
  tracks: TrackId[];
}

/**
 * Порядок тем по консенсусу roadmap.sh (UX Design), Google UX Design Certificate и NN/g:
 * мышление → исследование и структура → визуал, паттерны и Figma → стандарты и продакшн → проверка и рост продукта.
 */
export const ROADMAP_STAGES: RoadmapStage[] = [
  {
    code: '01',
    id: 'foundations',
    title: 'Мышление и база',
    subtitle: 'Как рождается фича и как люди думают и ошибаются',
    tracks: ['design-process', 'ux-laws', 'heuristics', 'dark-patterns'],
  },
  {
    code: '02',
    id: 'discover',
    title: 'Исследование и структура',
    subtitle: 'Как понять задачу, разложить продукт и нарисовать флоу',
    tracks: ['ux-research', 'info-architecture', 'wireframing-flows'],
  },
  {
    code: '03',
    id: 'craft',
    title: 'Визуал, паттерны и Figma',
    subtitle: 'Собираем живой интерфейс руками: от сетки до прототипа',
    tracks: [
      'visual-design',
      'ux-writing',
      'ui-patterns',
      'figma-auto-layout',
      'figma-components',
      'figma-props',
      'figma-prototyping',
      'motion-ux',
    ],
  },
  {
    code: '04',
    id: 'ship',
    title: 'Стандарты и продакшн',
    subtitle: 'Доступность, гайдлайны iOS/Android и передача в код',
    tracks: ['wcag', 'hig', 'material', 'handoff-responsive'],
  },
  {
    code: '05',
    id: 'scale',
    title: 'Проверка, системы и рост',
    subtitle: 'Тестируем гипотезы, растим дизайн-систему, метрики и карьеру',
    tracks: ['usability-testing', 'figma-variables', 'design-systems', 'product-metrics', 'ai-ux', 'portfolio-critique'],
  },
];

export interface RoadmapNextStep {
  stage: RoadmapStage;
  track: TrackId;
  lesson: Lesson;
}

/** Первый непрочитанный урок по порядку роадмапа (или null, если прочитано всё) */
export function nextRoadmapLesson(lessons: Lesson[], read: Set<string>): RoadmapNextStep | null {
  for (const stage of ROADMAP_STAGES) {
    for (const track of stage.tracks) {
      const lesson = lessons.find((l) => l.track === track && !read.has(l.id));
      if (lesson) return { stage, track, lesson };
    }
  }
  return null;
}
