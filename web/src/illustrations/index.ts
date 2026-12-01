import { aiUxArt } from './ai-ux';
import { trackCovers } from './covers';
import { darkPatternsArt } from './dark-patterns';
import { expansionArt } from './expansion';
import { expansion2Art } from './expansion2';
import { figmaArt } from './figma';
import { handoffResponsiveArt } from './handoff-responsive';
import { heuristicsArt } from './heuristics';
import { infoArchitectureArt } from './info-architecture';
import type { Illustration } from './kit';
import { lawsArt } from './laws';
import { motionUxArt } from './motion-ux';
import { platformsArt } from './platforms';
import { productMetricsArt } from './product-metrics';
import { prototypingArt } from './prototyping';
import { researchArt } from './research';
import { systemsArt } from './systems';
import { uiPatternsArt } from './ui-patterns';
import { uxResearchArt } from './ux-research';
import { visualArt } from './visual';
import { wcagArt } from './wcag';
import { writingArt } from './writing';

export { toSvg, type Illustration } from './kit';

export const illustrations: Record<string, Illustration> = {
  ...heuristicsArt,
  ...lawsArt,
  ...platformsArt,
  ...wcagArt,
  ...systemsArt,
  ...writingArt,
  ...researchArt,
  ...figmaArt,
  ...visualArt,
  ...prototypingArt,
  ...darkPatternsArt,
  ...uiPatternsArt,
  ...aiUxArt,
  ...infoArchitectureArt,
  ...motionUxArt,
  ...uxResearchArt,
  ...productMetricsArt,
  ...handoffResponsiveArt,
  ...expansionArt,
  ...expansion2Art,
  ...trackCovers,
};
