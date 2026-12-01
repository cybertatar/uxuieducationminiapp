import { aiUxQuestions } from './ai-ux';
import { darkPatternsQuestions } from './dark-patterns';
import { designSystemsQuestions } from './design-systems';
import { figmaAutoLayoutQuestions } from './figma-auto-layout';
import { figmaComponentsQuestions } from './figma-components';
import { figmaPropsQuestions } from './figma-props';
import { figmaPrototypingQuestions } from './figma-prototyping';
import { figmaVariablesQuestions } from './figma-variables';
import { handoffResponsiveQuestions } from './handoff-responsive';
import { heuristics } from './heuristics';
import { higQuestions } from './hig';
import { infoArchitectureQuestions } from './info-architecture';
import { materialQuestions } from './material';
import { motionUxQuestions } from './motion-ux';
import { productMetricsQuestions } from './product-metrics';
import { uiPatternsQuestions } from './ui-patterns';
import { usabilityTestingQuestions } from './usability-testing';
import { uxResearchQuestions } from './ux-research';
import { visualDesignQuestions } from './visual-design';
import { wcagQuestions } from './wcag';
import { uxLaws } from './ux-laws';
import { uxWritingQuestions } from './ux-writing';
import type { ChoiceQuestion, ImageChoiceQuestion, Question, Section, Track, TrackId } from './types';

export { lessonById, lessonForTopic, lessons, nextLesson, readingMinutes } from './lessons';
export { WARMUP_SHARE, warmupPool } from './warmup';
export type { ChoiceQuestion, HotspotQuestion, ImageChoiceQuestion, Lesson, LessonBlock, Link, MultiQuestion, OrderQuestion, Question, Section, SectionId, SpotQuestion, Track, TrackId } from './types';

export const tracks: Track[] = [
  {
    id: 'heuristics',
    title: 'Эвристики Нильсена',
    description: '10 принципов юзабилити Якоба Нильсена — база любого дизайн-ревью.',
    art: 'track-heuristics',
    emoji: '🧭',
  },
  {
    id: 'ux-laws',
    title: 'Законы UX',
    description: 'Психология и гештальт: Фиттс, Хик, Миллер, Якоб и другие.',
    art: 'track-ux-laws',
    emoji: '🧠',
  },
  {
    id: 'ux-writing',
    title: 'UX-райтинг',
    description: 'Тексты интерфейса: кнопки, ошибки, пустые экраны, тон и ясность.',
    art: 'track-ux-writing',
    emoji: '✍️',
  },
  {
    id: 'usability-testing',
    title: 'Юзабилити-тестирование',
    description: 'Задания, модерация, выборка, метрики SUS и SEQ, приоритеты проблем.',
    art: 'track-usability-testing',
    emoji: '🔬',
  },
  {
    id: 'visual-design',
    title: 'Визуальный дизайн',
    description: 'Типографика, иерархия, сетки и отступы, цвет, тёмная тема и кликабельность.',
    art: 'track-visual-design',
    emoji: '🖌️',
  },
  {
    id: 'dark-patterns',
    title: 'Тёмные паттерны',
    description: 'Скрытые расходы, confirmshaming, фейковая срочность, манипуляции и этичный дизайн.',
    art: 'track-dark-patterns',
    emoji: '🎭',
  },
  {
    id: 'ui-patterns',
    title: 'Паттерны интерфейсов',
    description: 'Формы и валидация, фильтры, таблицы, модалки, шторки, онбординг и состояния экрана.',
    art: 'track-ui-patterns',
    emoji: '🧱',
  },
  {
    id: 'ai-ux',
    title: 'AI-интерфейсы',
    description: 'Стартовые промпты, стриминг, источники, доработка ответов и безопасность агентов.',
    art: 'track-ai-ux',
    emoji: '✨',
  },
  {
    id: 'info-architecture',
    title: 'Инфоархитектура',
    description: 'Глубина меню, хлебные крошки, карточная сортировка, tree testing и ярлыки.',
    art: 'track-info-architecture',
    emoji: '🗺️',
  },
  {
    id: 'motion-ux',
    title: 'Моушн и отклик',
    description: 'Тайминги, кривые ускорения, непрерывность, микровзаимодействия и reduced motion.',
    art: 'track-motion-ux',
    emoji: '🎞️',
  },
  {
    id: 'ux-research',
    title: 'Интервью и CJM',
    description: '«Спроси маму», JTBD, карты пути и Service Blueprint, опросы без смещения и синтез.',
    art: 'track-ux-research',
    emoji: '🗣️',
  },
  {
    id: 'product-metrics',
    title: 'Метрики и A/B-тесты',
    description: 'Воронки, активация, Retention и когорты, HEART, North Star, A/B-тесты и UX ROI.',
    art: 'track-product-metrics',
    emoji: '📊',
  },
  {
    id: 'hig',
    title: 'Apple HIG',
    description: 'Гайдлайны Apple для iOS: контролы, навигация, типографика, Liquid Glass.',
    art: 'track-hig',
    emoji: '🍏',
  },
  {
    id: 'material',
    title: 'Material Design 3',
    description: 'Гайдлайны Google для Android: компоненты, цвет, типографика, адаптивность.',
    art: 'track-material',
    emoji: '🤖',
  },
  {
    id: 'wcag',
    title: 'Доступность (WCAG)',
    description: 'WCAG 2.2, уровень AA: контраст, цвет, размеры целей, фокус, формы, анимации.',
    art: 'track-wcag',
    emoji: '♿',
  },
  {
    id: 'handoff-responsive',
    title: 'Адаптив и хэндофф',
    description: 'Брейкпоинты, крайние состояния, Hover/Focus/Loading, rem/dvh и передача в код.',
    art: 'track-handoff-responsive',
    emoji: '📐',
  },
  {
    id: 'figma-components',
    title: 'Компоненты в Figma',
    description: 'Главный компонент и экземпляры, переопределения, вложенность и библиотеки.',
    art: 'track-figma-components',
    emoji: '💠',
  },
  {
    id: 'figma-props',
    title: 'Свойства и варианты',
    description: 'Boolean, text, instance swap и variant: как собрать удобный компонент.',
    art: 'track-figma-props',
    emoji: '🎛️',
  },
  {
    id: 'figma-auto-layout',
    title: 'Автолейаут',
    description: 'Hug, fill и fixed, отступы, перенос, Ignore auto layout и constraints.',
    art: 'track-figma-auto-layout',
    emoji: '📐',
  },
  {
    id: 'figma-variables',
    title: 'Переменные',
    description: 'Типы, коллекции и режимы, алиасы, scoping, стили и переменные в прототипах.',
    art: 'track-figma-variables',
    emoji: '🎨',
  },
  {
    id: 'figma-prototyping',
    title: 'Прототипирование',
    description: 'Триггеры и действия, Smart animate, easing, оверлеи, скролл и потоки.',
    art: 'track-figma-prototyping',
    emoji: '▶️',
  },
  {
    id: 'design-systems',
    title: 'Дизайн-системы',
    description: 'Токены, компоненты, варианты и atomic design: как собрать систему и поддерживать её.',
    art: 'track-design-systems',
    emoji: '🧩',
  },
];

/** Разделы экрана «Темы». Каждый трек — ровно в одном разделе, порядок совпадает с tracks. */
export const sections: Section[] = [
  { id: 'ux', title: 'UX/UI', tracks: ['heuristics', 'ux-laws', 'ux-writing', 'usability-testing', 'visual-design', 'dark-patterns', 'ui-patterns', 'ai-ux', 'info-architecture', 'motion-ux', 'ux-research', 'product-metrics'] },
  { id: 'guidelines', title: 'Гайдлайны', tracks: ['hig', 'material', 'wcag', 'handoff-responsive'] },
  { id: 'figma', title: 'Figma', tracks: ['figma-components', 'figma-props', 'figma-auto-layout', 'figma-variables', 'figma-prototyping', 'design-systems'] },
];

export const questions: Question[] = [
  ...heuristics,
  ...uxLaws,
  ...higQuestions,
  ...materialQuestions,
  ...wcagQuestions,
  ...handoffResponsiveQuestions,
  ...designSystemsQuestions,
  ...uxWritingQuestions,
  ...usabilityTestingQuestions,
  ...visualDesignQuestions,
  ...darkPatternsQuestions,
  ...uiPatternsQuestions,
  ...aiUxQuestions,
  ...infoArchitectureQuestions,
  ...motionUxQuestions,
  ...uxResearchQuestions,
  ...productMetricsQuestions,
  ...figmaComponentsQuestions,
  ...figmaPropsQuestions,
  ...figmaAutoLayoutQuestions,
  ...figmaVariablesQuestions,
  ...figmaPrototypingQuestions,
];

export const questionById = new Map(questions.map((q) => [q.id, q]));

export const questionsByTrack = (track: TrackId) => questions.filter((q) => q.track === track);

export const trackById = new Map(tracks.map((t) => [t.id, t]));

/** Вопрос с одним выбором из вариантов: ответ — индекс варианта. */
const isSingleChoice = (q: Question): q is ChoiceQuestion | ImageChoiceQuestion => q.kind === undefined || q.kind === 'choice' || q.kind === 'image-choice';

/**
 * Ответ кодируется индексом. В остальных механиках («тапни», «по порядку», «выбери все», «найди все»)
 * верность считает приложение: 0 — верно, 1 — нет.
 */
export const optionCount = (q: Question) => (isSingleChoice(q) ? q.options.length : 2);
export const correctOption = (q: Question) => (isSingleChoice(q) ? q.correct : 0);

/** Вопрос, который можно задать в чате с ботом: без картинок и особых механик, только текст. */
export const isTextOnly = (q: Question): q is ChoiceQuestion => (q.kind ?? 'choice') === 'choice' && !(q as ChoiceQuestion).image;
