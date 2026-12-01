/** Только обложки треков для главного экрана (22 маленькие карточки), без иллюстраций вопросов и уроков. */
import { badge, button, card, circle, field, finger, icon, ill, lines, path, rect, screen, text, title, type Illustration } from './kit';
import { trackArt } from './tracks';

export { toSvg, type Illustration } from './kit';

const diamond = (cx: number, cy: number, r: number) => `M${cx} ${cy - r}l${r} ${r}-${r} ${r}-${r}-${r}z`;
const instanceGlyph = (x: number, y: number) => path(diamond(x + 8, y + 8, 6), 'stroke-accent');
const mainGlyph = (x: number, y: number) =>
  path([diamond(x + 8, y + 3.5, 3), diamond(x + 3.5, y + 8, 3), diamond(x + 12.5, y + 8, 3), diamond(x + 8, y + 12.5, 3)].join(''), 'accent');
const swatch = (x: number, y: number, fill: string, hex: string) =>
  `<rect x="${x}" y="${y}" width="14" height="14" rx="3" fill="${fill}" class="wf-swatch"/>` + text(x + 20, y + 11, hex, { size: 10, cls: 'ink' });
const iosSwitch = (x: number, y: number, on = true) => rect(x, y, 34, 20, on ? 'success' : 'block', 10) + circle(on ? x + 24 : x + 10, y + 10, 8, 'card');
const fab = (x: number, y: number, size = 40) => rect(x, y, size, size, 'tonal', size * 0.3) + icon('plus', x + size / 2 - 8, y + size / 2 - 8, 16, 'stroke-on-tonal');
const searchForm = (x: number, y: number, w: number, label = true) =>
  field(x, y, w - 30, 24, { label: label ? 'Поиск по сайту' : undefined, placeholder: 'Найти…' }) + rect(x + w - 26, y, 26, 24, 'accent', 6) + icon('search', x + w - 20, y + 5, 14, 'stroke-on-accent');

const aiUxTrackArt: Record<string, Illustration> = {
  'track-ai-ux': ill(
    320,
    112,
    '',
    screen(18, 12, 148, 88, 12) +
      icon('sparkle', 30, 24, 16, 'stroke-accent') +
      lines(54, 26, [92, 74], 10, 5) +
      rect(30, 56, 48, 16, 'block', 8) +
      rect(84, 56, 58, 16, 'accent', 8) +
      lines(30, 80, [110], 8, 4) +
      card(184, 16, 118, 80, 12) +
      icon('check', 196, 28, 14, 'stroke-success') +
      lines(216, 32, [70], 8, 5) +
      button(196, 58, 94, 24, 'Подтвердить'),
  ),
};

const darkPatternsTrackArt: Record<string, Illustration> = {
  'track-dark-patterns': ill(
    320,
    112,
    '',
    screen(18, 12, 134, 88, 12) +
      button(30, 28, 110, 26, 'ПРИНЯТЬ') +
      text(85, 74, 'нет, я глупый', { size: 8, cls: 'muted', anchor: 'middle' }) +
      // Противовес: предупреждение и честный выбор
      circle(188, 56, 20, 'danger') +
      text(188, 62, '!', { size: 20, weight: 700, cls: 'on-accent', anchor: 'middle' }) +
      card(224, 18, 78, 76, 10) +
      button(234, 30, 58, 22, 'Да', 'secondary', 6) +
      button(234, 58, 58, 22, 'Нет', 'secondary', 6),
  ),
};

const figmaTrackArt: Record<string, Illustration> = {
  'track-figma-components': ill(
    320,
    112,
    '',
    card(24, 22, 92, 68, 10) +
      mainGlyph(32, 30) +
      button(38, 56, 64, 22, 'Купить') +
      [0, 1, 2].map((i) => path(`M120 56C150 56 156 ${24 + i * 32} 186 ${24 + i * 32}`, 'dash-accent', 'fill="none"')).join('') +
      [0, 1, 2]
        .map((i) => card(190, 12 + i * 32, 104, 26, 8) + instanceGlyph(196, 17 + i * 32) + button(220, 16 + i * 32, 66, 18, ['Купить', 'Оплатить', 'Купить'][i]))
        .join(''),
  ),
  'track-figma-props': ill(
    320,
    112,
    '',
    card(24, 14, 272, 86, 10) +
      text(40, 36, 'Size', { size: 10 }) +
      rect(112, 22, 96, 20, 'field', 5) +
      text(120, 36, 'Large', { size: 10, cls: 'ink' }) +
      text(40, 64, 'Show icon', { size: 10 }) +
      rect(112, 52, 34, 18, 'accent', 9) +
      circle(137, 61, 6.5, 'card') +
      text(40, 90, 'Label', { size: 10 }) +
      rect(112, 78, 96, 18, 'field', 5) +
      text(120, 91, 'Купить', { size: 10, cls: 'ink' }) +
      button(222, 44, 62, 28, 'Купить'),
  ),
  'track-figma-auto-layout': ill(
    320,
    112,
    '',
    rect(40, 22, 240, 68, 'tonal', 10) +
      [0, 1, 2].map((i) => rect(56 + i * 74, 36, 60, 40, 'card', 8)).join('') +
      [0, 1].map((i) => path(`M${118 + i * 74} 56h10`, 'stroke-accent-bold')).join('') +
      path('M40 56h14', 'stroke-accent') +
      path('M266 56h14', 'stroke-accent') +
      text(160, 106, 'gap · padding · fill', { size: 9, anchor: 'middle' }),
  ),
  'track-figma-variables': ill(
    320,
    112,
    '',
    card(24, 14, 272, 86, 10) +
      text(40, 34, 'Light', { size: 10, weight: 600, cls: 'ink' }) +
      text(176, 34, 'Dark', { size: 10, weight: 600, cls: 'ink' }) +
      path('M24 42H296', 'divider') +
      [0, 1].map((i) => swatch(40, 52 + i * 24, ['#ffffff', '#2b6fd6'][i], ['bg/surface', 'action'][i])).join('') +
      [0, 1].map((i) => swatch(176, 52 + i * 24, ['#1c1c1e', '#4c8dff'][i], ['bg/surface', 'action'][i])).join(''),
  ),
};

const handoffResponsiveTrackArt: Record<string, Illustration> = {
  'track-handoff-responsive': ill(
    320,
    112,
    '',
    // Десктоп
    screen(18, 14, 152, 84, 10) +
      rect(28, 26, 40, 60, 'block', 5) +
      rect(74, 26, 40, 60, 'block', 5) +
      rect(120, 26, 40, 60, 'accent', 5) +
      // Стрелка перехода
      path('M182 56H212M206 50l6 6-6 6', 'stroke-bold', 'fill="none"') +
      // Мобильный
      screen(224, 10, 74, 92, 12) +
      rect(234, 22, 54, 20, 'block', 5) +
      rect(234, 48, 54, 20, 'block', 5) +
      rect(234, 74, 54, 18, 'accent', 5),
  ),
};

const infoArchitectureTrackArt: Record<string, Illustration> = {
  'track-info-architecture': ill(
    320,
    112,
    '',
    rect(120, 14, 80, 22, 'accent', 6) +
      text(160, 28, 'Главная', { size: 9, weight: 700, cls: 'on-accent', anchor: 'middle' }) +
      path('M160 36V52M58 52H262M58 52V66M160 52V66M262 52V66', 'stroke-bold', 'fill="none"') +
      [24, 126, 228].map((x) => rect(x, 66, 68, 28, 'block', 6) + lines(x + 10, 76, [48, 34], 8, 4)).join(''),
  ),
};

const motionUxTrackArt: Record<string, Illustration> = {
  'track-motion-ux': ill(
    320,
    112,
    '',
    // График ease-out слева
    path('M28 88V24M28 88H136', 'stroke', 'fill="none"') +
      path('M28 88 C34 30, 72 28, 132 28', 'stroke-accent', 'fill="none" stroke-width="2.5"') +
      circle(132, 28, 4.5, 'accent') +
      // Раскадровка движения справа
      rect(176, 36, 36, 44, 'block', 8) +
      rect(218, 28, 40, 52, 'card', 8) +
      rect(264, 20, 40, 60, 'accent', 8),
  ),
};

const platformTrackArt: Record<string, Illustration> = {
  'track-hig': ill(
    320,
    112,
    '',
    screen(118, 6, 84, 104, 16) +
      rect(146, 12, 28, 8, 'ink-shape', 4) +
      lines(128, 30, [50, 64, 40], 10, 5) +
      rect(128, 78, 64, 22, 'glass', 11) +
      [0, 1, 2].map((i) => circle(141 + i * 19, 89, 3.5, i === 0 ? 'accent' : 'ink-shape')).join('') +
      iosSwitch(36, 46) +
      text(54, 86, 'SF', { size: 20, weight: 800, cls: 'ink', anchor: 'middle' }) +
      rect(236, 38, 60, 36, 'card', 10) +
      text(266, 61, 'Cancel', { size: 9, cls: 'accent', anchor: 'middle' }),
  ),
  'track-material': ill(
    320,
    112,
    '',
    fab(40, 36, 44) +
      rect(116, 30, 90, 56, 'tonal', 28) +
      circle(161, 58, 14, 'accent') +
      rect(230, 24, 30, 30, 'accent', 4) +
      rect(268, 24, 30, 30, 'accent-soft', 15) +
      rect(230, 62, 30, 30, 'tonal', 10) +
      path('M268 92l15-30 15 30z', 'warning-shape') +
      text(161, 104, 'Material 3', { size: 9, anchor: 'middle' }),
  ),
};

const productMetricsTrackArt: Record<string, Illustration> = {
  'track-product-metrics': ill(
    320,
    112,
    '',
    // Воронка слева
    rect(22, 18, 112, 16, 'accent', 4) +
      rect(34, 40, 88, 16, 'accent', 4) +
      rect(48, 62, 60, 16, 'success', 4) +
      rect(60, 84, 36, 14, 'success', 4) +
      // A/B карточки справа
      card(164, 16, 62, 80, 8) +
      text(195, 44, 'A', { size: 16, weight: 700, cls: 'ink', anchor: 'middle' }) +
      text(195, 72, '12%', { size: 10, cls: 'muted', anchor: 'middle' }) +
      card(236, 16, 62, 80, 8) +
      text(267, 44, 'B', { size: 16, weight: 700, cls: 'accent', anchor: 'middle' }) +
      text(267, 72, '16% ↑', { size: 10, weight: 700, cls: 'success', anchor: 'middle' }),
  ),
};

const prototypingTrackArt: Record<string, Illustration> = {
  'track-figma-prototyping': ill(
    320,
    112,
    '',
    screen(28, 12, 64, 92, 10) +
      rect(38, 74, 44, 14, 'accent', 4) +
      screen(226, 12, 64, 92, 10) +
      lines(236, 28, [44, 36, 40], 10, 5) +
      path('M82 81C150 81 150 40 222 40', 'stroke-accent-bold', 'fill="none"') +
      circle(82, 81, 4, 'accent') +
      path('M216 35l7 5-7 5', 'stroke-accent-bold', 'fill="none"') +
      rect(124, 52, 72, 20, 'tonal', 10) +
      text(160, 66, 'On tap', { size: 9, weight: 600, cls: 'ink', anchor: 'middle' }),
  ),
};

const researchTrackArt: Record<string, Illustration> = {
  'track-usability-testing': ill(
    320,
    112,
    '',
    screen(24, 10, 64, 96, 10) +
      lines(34, 26, [44, 30]) +
      rect(34, 70, 44, 14, 'accent', 4) +
      finger(60, 78, 1.1) +
      card(104, 22, 76, 30, 12) +
      `<path d="M116 52l-6 10 14-10" class="wf-card"/>` +
      text(142, 41, 'Хм, где…', { size: 10, cls: 'ink', anchor: 'middle' }) +
      card(204, 14, 96, 86, 8) +
      [0, 1, 2].map((i) => icon(i < 2 ? 'check' : 'close', 212, 24 + i * 22, 14, i < 2 ? 'stroke-success' : 'stroke-danger') + rect(232, 29 + i * 22, [52, 40, 46][i], 5, 'block', 2.5)).join('') +
      text(252, 94, '5 из 5', { size: 9, anchor: 'middle' }),
  ),
};

const systemsTrackArt: Record<string, Illustration> = {
  'track-design-systems': ill(
    320,
    112,
    '',
    circle(40, 56, 14, 'accent') +
      path('M64 56h16M76 52l4 4-4 4', 'stroke-bold', 'fill="none"') +
      searchForm(92, 44, 86, false) +
      path('M188 56h16M200 52l4 4-4 4', 'stroke-bold', 'fill="none"') +
      card(214, 18, 92, 76, 10) +
      circle(228, 32, 6, 'accent') +
      [240, 262].map((x) => rect(x, 30, 16, 5, 'block', 2.5)).join('') +
      lines(224, 48, [70, 52], 9) +
      button(224, 68, 72, 18, ''),
  ),
};

const uiPatternsTrackArt: Record<string, Illustration> = {
  'track-ui-patterns': ill(
    320,
    112,
    '',
    screen(18, 12, 132, 88, 12) +
      field(30, 28, 108, 20, { value: 'Поиск…' }) +
      rect(30, 56, 46, 16, 'accent', 8) +
      rect(82, 56, 56, 16, 'block', 8) +
      lines(30, 80, [96], 8, 5) +
      card(168, 14, 134, 84, 12) +
      lines(182, 28, [88, 106], 11, 5) +
      button(182, 62, 106, 24, 'Отправить'),
  ),
};

const uxResearchTrackArt: Record<string, Illustration> = {
  'track-ux-research': ill(
    320,
    112,
    '',
    // Диалоговые пузыри интервью слева
    rect(18, 16, 112, 32, 'accent', 10) +
      lines(30, 27, [76, 54], 8, 4) +
      rect(34, 58, 112, 32, 'block', 10) +
      lines(46, 69, [82, 58], 8, 4) +
      // Кривая CJM справа
      card(164, 14, 138, 84, 10) +
      path('M180 62 L212 42 L248 74 L286 38', 'stroke-accent', 'fill="none" stroke-width="2.5"') +
      circle(180, 62, 4, 'accent') +
      circle(212, 42, 4, 'success') +
      circle(248, 74, 4.5, 'danger') +
      circle(286, 38, 4, 'success'),
  ),
};

const visualTrackArt: Record<string, Illustration> = {
  'track-visual-design': ill(
    320,
    112,
    '',
    card(24, 14, 84, 84, 12) +
      text(66, 72, 'Aa', { size: 36, weight: 700, cls: 'ink', anchor: 'middle' }) +
      card(120, 14, 84, 84, 12) +
      ['accent', 'success', 'warning-shape', 'danger'].map((c, i) => circle(144 + (i % 2) * 36, 38 + Math.floor(i / 2) * 36, 12, c)).join('') +
      card(216, 14, 84, 84, 12) +
      [0, 1, 2].map((i) => rect(228 + i * 22, 26, 16, 60, 'accent-soft', 3)).join(''),
  ),
};

const wcagTrackArt: Record<string, Illustration> = {
  'track-wcag': ill(
    320,
    112,
    '',
    `<rect x="24" y="22" width="72" height="72" rx="14" fill="#17171c"/><text x="60" y="68" font-size="30" font-weight="800" text-anchor="middle" fill="#ffffff">Aa</text>` +
      text(60, 108, '17.9 : 1', { size: 9, anchor: 'middle' }) +
      rect(122, 40, 84, 36, 'focus-ring', 14) +
      button(127, 45, 74, 26, 'Tab ⇥', 'primary', 10) +
      circle(260, 58, 30, 'card') +
      path('M236 58c8-12 40-12 48 0-8 12-40 12-48 0z', 'stroke-bold', 'fill="none"') +
      circle(260, 58, 6, 'ink-shape'),
  ),
};

const writingTrackArt: Record<string, Illustration> = {
  'track-ux-writing': ill(
    320,
    112,
    '',
    card(20, 18, 132, 58, 12) +
      `<path d="M44 76l-8 14 20-14" class="wf-card"/>` +
      text(34, 42, 'Не удалось оплатить', { size: 10, weight: 700, cls: 'ink' }) +
      lines(34, 52, [104, 80], 9) +
      field(170, 22, 130, 26, { value: 'Анна' }) +
      rect(204, 28, 1.6, 14, 'accent', 0) +
      button(170, 60, 130, 30, 'Оплатить 2 490 ₽'),
  ),
};

const roadmapTracksArt: Record<string, Illustration> = {
  'track-design-process': ill(
    320,
    112,
    '',
    // Два ромба Double Diamond
    path('M44 56L100 22L156 56L100 90Z', 'stroke-accent') +
      path('M164 56L220 22L276 56L220 90Z', 'stroke-accent') +
      circle(44, 56, 4, 'accent') +
      circle(160, 56, 5, 'accent') +
      circle(276, 56, 4, 'success') +
      text(100, 60, 'Проблема', { size: 10, weight: 700, cls: 'ink', anchor: 'middle' }) +
      text(220, 60, 'Решение', { size: 10, weight: 700, cls: 'ink', anchor: 'middle' }),
  ),
  'track-wireframing-flows': ill(
    320,
    112,
    '',
    card(22, 26, 66, 60, 10) +
      lines(32, 42, [44, 34], 9) +
      path('M88 56H122', 'stroke-accent') +
      path('M148 32L174 56L148 80L122 56Z', 'tonal') +
      text(148, 60, '?', { size: 13, weight: 700, cls: 'accent', anchor: 'middle' }) +
      path('M174 56H204V36H226M174 56H204V76H226', 'stroke-accent') +
      card(226, 18, 72, 34, 8) +
      lines(236, 32, [48], 8) +
      card(226, 60, 72, 34, 8) +
      lines(236, 74, [42], 8),
  ),
  'track-portfolio-critique': ill(
    320,
    112,
    '',
    card(20, 16, 170, 80, 12) +
      rect(32, 28, 56, 36, 'tonal', 6) +
      text(98, 40, 'UX-кейс', { size: 11, weight: 700, cls: 'ink' }) +
      lines(98, 50, [76, 60], 9) +
      rect(32, 72, 66, 16, 'success', 8) +
      text(65, 83, 'Итог +18%', { size: 9, weight: 700, cls: 'on-accent', anchor: 'middle' }) +
      card(204, 24, 96, 64, 12) +
      text(216, 44, 'Ревью', { size: 10, weight: 700, cls: 'accent' }) +
      lines(216, 54, [68, 52], 9),
  ),
};

export const trackCovers: Record<string, Illustration> = {
  ...trackArt,
  ...aiUxTrackArt,
  ...darkPatternsTrackArt,
  ...figmaTrackArt,
  ...handoffResponsiveTrackArt,
  ...infoArchitectureTrackArt,
  ...motionUxTrackArt,
  ...platformTrackArt,
  ...productMetricsTrackArt,
  ...prototypingTrackArt,
  ...researchTrackArt,
  ...roadmapTracksArt,
  ...systemsTrackArt,
  ...uiPatternsTrackArt,
  ...uxResearchTrackArt,
  ...visualTrackArt,
  ...wcagTrackArt,
  ...writingTrackArt,
};
