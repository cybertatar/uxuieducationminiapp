import { aiUxArt, aiUxTrackArt } from './ai-ux';
import { darkPatternsArt, darkPatternsTrackArt } from './dark-patterns';
import { expansionArt } from './expansion';
import { figmaArt, figmaTrackArt } from './figma';
import { heuristicsArt } from './heuristics';
import type { Illustration } from './kit';
import { lawsArt } from './laws';
import { platformsArt, platformTrackArt } from './platforms';
import { prototypingArt, prototypingTrackArt } from './prototyping';
import { researchArt, researchTrackArt } from './research';
import { systemsArt, systemsTrackArt } from './systems';
import { trackArt } from './tracks';
import { uiPatternsArt, uiPatternsTrackArt } from './ui-patterns';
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
  ...expansionArt,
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
};
