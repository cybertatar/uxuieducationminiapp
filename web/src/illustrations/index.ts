import { aiUxArt, aiUxTrackArt } from './ai-ux';
import { darkPatternsArt, darkPatternsTrackArt } from './dark-patterns';
import { expansionArt } from './expansion';
import { expansion2Art } from './expansion2';
import { figmaArt, figmaTrackArt } from './figma';
import { handoffResponsiveArt, handoffResponsiveTrackArt } from './handoff-responsive';
import { heuristicsArt } from './heuristics';
import { infoArchitectureArt, infoArchitectureTrackArt } from './info-architecture';
import type { Illustration } from './kit';
import { lawsArt } from './laws';
import { motionUxArt, motionUxTrackArt } from './motion-ux';
import { platformsArt, platformTrackArt } from './platforms';
import { productMetricsArt, productMetricsTrackArt } from './product-metrics';
import { prototypingArt, prototypingTrackArt } from './prototyping';
import { researchArt, researchTrackArt } from './research';
import { systemsArt, systemsTrackArt } from './systems';
import { trackArt } from './tracks';
import { uiPatternsArt, uiPatternsTrackArt } from './ui-patterns';
import { uxResearchArt, uxResearchTrackArt } from './ux-research';
import { visualArt, visualTrackArt } from './visual';
import { wcagArt, wcagTrackArt } from './wcag';
import { writingArt, writingTrackArt } from './writing';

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
  ...trackArt,
  ...platformTrackArt,
  ...wcagTrackArt,
  ...systemsTrackArt,
  ...writingTrackArt,
  ...researchTrackArt,
  ...figmaTrackArt,
  ...visualTrackArt,
  ...prototypingTrackArt,
  ...darkPatternsTrackArt,
  ...uiPatternsTrackArt,
  ...aiUxTrackArt,
  ...infoArchitectureTrackArt,
  ...motionUxTrackArt,
  ...uxResearchTrackArt,
  ...productMetricsTrackArt,
  ...handoffResponsiveTrackArt,
};
