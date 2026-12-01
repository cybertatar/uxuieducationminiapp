import { aiUxQuestions } from './ai-ux';
import { darkPatternsQuestions } from './dark-patterns';
import { designProcessQuestions } from './design-process';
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
import { portfolioCritiqueQuestions } from './portfolio-critique';
import { productMetricsQuestions } from './product-metrics';
import { uiPatternsQuestions } from './ui-patterns';
import { usabilityTestingQuestions } from './usability-testing';
import { uxResearchQuestions } from './ux-research';
import { visualDesignQuestions } from './visual-design';
import { wcagQuestions } from './wcag';
import { wireframingFlowsQuestions } from './wireframing-flows';
import { uxLaws } from './ux-laws';
import { uxWritingQuestions } from './ux-writing';
import type { Question, TrackId } from './types';

export { lessonById, lessonForTopic, lessons, nextLesson, readingMinutes } from './lessons';
export { correctOption, isTextOnly, optionCount, sections, trackById, tracks } from './meta';
export { WARMUP_SHARE, warmupPool } from './warmup';
export type { ChoiceQuestion, HotspotQuestion, ImageChoiceQuestion, Lesson, LessonBlock, Link, MatchQuestion, MultiQuestion, OrderQuestion, Question, Section, SectionId, SliderQuestion, SpotQuestion, Track, TrackId } from './types';

export const questions: Question[] = [
  ...designProcessQuestions,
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
  ...wireframingFlowsQuestions,
  ...motionUxQuestions,
  ...uxResearchQuestions,
  ...productMetricsQuestions,
  ...portfolioCritiqueQuestions,
  ...figmaComponentsQuestions,
  ...figmaPropsQuestions,
  ...figmaAutoLayoutQuestions,
  ...figmaVariablesQuestions,
  ...figmaPrototypingQuestions,
];

export const questionById = new Map(questions.map((q) => [q.id, q]));

export const questionsByTrack = (track: TrackId) => questions.filter((q) => q.track === track);
