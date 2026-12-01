import { card, circle, icon, ill, path, rect, screen, text, title, type Illustration } from './kit';

const phone = (x: number, y: number, w: number, h: number, heading: string) =>
  screen(x, y, w, h) + icon('back', x + 10, y + 12, 14) + title(x + 32, y + 24, heading, 12);

/** Воронка чекаута с явным узким местом на шаге «Регистрация» (hotspot) */
const funnelChart = () =>
  phone(20, 10, 280, 224, 'Воронка покупки') +
  [
    ['Корзина', 240, '100%', 'accent'],
    ['Регистрация', 72, '30% (−70%!)', 'danger'],
    ['Доставка', 64, '27%', 'accent'],
    ['Оплата', 58, '24%', 'success'],
  ]
    .map(([lbl, w, pct, cls], i) => {
      const y = 44 + i * 42;
      return (
        text(36, y + 10, lbl as string, { size: 9, weight: 700, cls: 'ink' }) +
        text(284, y + 10, pct as string, { size: 9, weight: 700, cls: cls as 'accent' | 'danger' | 'success', anchor: 'end' }) +
        rect(36, y + 16, 248, 12, 'block', 6) +
        rect(36, y + 16, w as number, 12, cls as 'accent' | 'danger' | 'success', 6)
      );
    })
    .join('');

/** Кривая Retention: выход на плато (здоровый продукт) vs падение в ноль */
const retentionCurve = (healthy: boolean) =>
  screen(12, 8, 216, 148, 12) +
  title(24, 28, healthy ? 'Retention: выход на плато' : 'Retention: падение в 0', 10) +
  path('M36 42V112H208', 'stroke', 'fill="none"') +
  (healthy
    ? path('M36 46 C58 76, 92 84, 204 84', 'stroke-success', 'fill="none" stroke-width="2.5"') +
      text(120, 130, 'Ядро пользователей остаётся надолго', { size: 8, cls: 'success', anchor: 'middle' })
    : path('M36 46 C72 82, 132 104, 204 110', 'stroke-danger', 'fill="none" stroke-width="2.5"') +
      text(120, 130, 'Почти все уходят к 30-му дню', { size: 8, cls: 'danger', anchor: 'middle' }));

/** A/B-тест: остановка на 2-й день (peeking) vs добор полной выборки */
const abPeeking = (good: boolean) =>
  screen(12, 8, 216, 152, 12) +
  title(24, 28, good ? 'A/B: полная выборка' : 'A/B: остановка на 2-й день', 10) +
  path('M34 42V106H208', 'stroke', 'fill="none"') +
  (good
    ? path('M34 86 L74 74 L114 78 L154 68 L204 64', 'stroke-accent', 'fill="none" stroke-width="2"') +
      path('M34 88 L74 86 L114 88 L154 85 L204 86', 'stroke', 'fill="none" stroke-width="1.5"') +
      text(120, 126, '14 дней · N = 20 000 · p < 0.01', { size: 8, weight: 600, cls: 'success', anchor: 'middle' }) +
      text(120, 140, 'Устойчивый результат без шума', { size: 7.5, cls: 'muted', anchor: 'middle' })
    : path('M34 86 L62 56 L84 62', 'stroke-danger', 'fill="none" stroke-width="2"') +
      path('M34 88 L62 84 L84 82', 'stroke', 'fill="none" stroke-width="1.5"') +
      path('M84 42V106', 'dash-accent', 'fill="none"') +
      text(120, 126, 'Стоп на 2-й день! N = 180', { size: 8, weight: 700, cls: 'danger', anchor: 'middle' }) +
      text(120, 140, 'Случайный всплеск (peeking)', { size: 7.5, cls: 'muted', anchor: 'middle' }));

/** Тщеславная метрика (Vanity) vs действенная (Actionable) */
const vanityVsAction = (actionable: boolean) =>
  screen(12, 8, 216, 144, 12) +
  title(24, 28, actionable ? 'Действенные метрики' : 'Метрики тщеславия', 10.5) +
  card(24, 38, 192, 88, 8) +
  (actionable
    ? text(34, 58, 'D7 Retention: 38%', { size: 10, weight: 700, cls: 'success' }) +
      text(34, 76, 'Конверсия в 1-й заказ: 24%', { size: 9.5, cls: 'ink' }) +
      text(34, 94, 'Отток подписок: 4.2%/мес', { size: 9.5, cls: 'ink' }) +
      text(34, 114, 'Помогают принимать решения', { size: 8, cls: 'muted' })
    : text(34, 58, 'Всего скачиваний: 1 200 000!', { size: 9.5, weight: 700, cls: 'danger' }) +
      text(34, 76, 'Зарегистрировано за всё время', { size: 8.5, cls: 'ink' }) +
      text(34, 94, 'Просмотры страниц: 9M', { size: 9, cls: 'ink' }) +
      text(34, 114, 'Всегда растут, но не показывают здоровье', { size: 7.5, cls: 'muted' }));

/** A/B-отчёт с 3 ошибками аналитики (spot) */
const abReportSpot = () =>
  phone(20, 10, 280, 294, 'Итоги A/B-теста') +
  // Зона 1: остановили на 1-й день при 90 пользователях
  card(36, 40, 248, 50, 8) +
  text(46, 58, 'Длительность: 18 часов · N = 90', { size: 9, weight: 700, cls: 'danger' }) +
  text(46, 74, 'Остановили, как только B вышел вперёд', { size: 8, cls: 'muted' }) +
  // Зона 2: поменяли сразу 5 вещей на экране
  card(36, 118, 248, 52, 8) +
  text(46, 136, 'Изменения в B: цена + текст + цвет +', { size: 8.5, weight: 700, cls: 'danger' }) +
  text(46, 152, 'новая навигация + скидка 20%', { size: 8.5, cls: 'danger' }) +
  // Зона 3: нет guardrail-метрик (клики выросли, но возвраты взлетели)
  card(36, 200, 248, 64, 8) +
  text(46, 218, 'Клики по кнопке: +18% ✓ Выкатываем!', { size: 9, weight: 700, cls: 'ink' }) +
  text(46, 236, 'Возвраты и жалобы: +45% (не смотрели)', { size: 8.5, weight: 700, cls: 'danger' });

/** Guardrail-метрика в A/B-тесте (hotspot) */
const guardrailCard = () =>
  phone(20, 10, 280, 214, 'Эксперимент «Попап»') +
  card(36, 44, 248, 44, 8) +
  text(46, 62, 'Целевая метрика: подписки на рассылку', { size: 8.5, cls: 'muted' }) +
  text(46, 78, '+14% (p = 0.01) ✓', { size: 10, weight: 700, cls: 'success' }) +
  card(36, 100, 248, 56, 8) +
  text(46, 118, 'Защитная метрика (Guardrail):', { size: 8.5, cls: 'muted' }) +
  text(46, 134, 'Отказы с первого экрана: +22%!', { size: 10, weight: 700, cls: 'danger' }) +
  text(46, 148, 'Отписки за неделю: +31%!', { size: 8.5, cls: 'danger' }) +
  text(160, 182, 'Целевая выросла ценой разрушения UX', { size: 8.5, cls: 'muted', anchor: 'middle' });

export const productMetricsArt: Record<string, Illustration> = {
  'pm-funnel': ill(320, 244, 'Воронка покупки с резким падением с 100% до 30% на шаге «Регистрация»', funnelChart(), {
    drop: [32, 82, 256, 36],
  }),
  'pm-retention-good': ill(240, 164, 'График Retention, выходящий на устойчивое горизонтальное плато', retentionCurve(true)),
  'pm-retention-bad': ill(240, 164, 'График Retention, плавно падающий до нуля к 30-му дню', retentionCurve(false)),
  'pm-ab-good': ill(240, 168, 'A/B-тест, доведённый до конца 14 дней и полной выборки 20 000', abPeeking(true)),
  'pm-ab-bad': ill(240, 168, 'A/B-тест, преждевременно остановленный на 2-й день при 180 пользователях', abPeeking(false)),
  'pm-actionable': ill(240, 160, 'Действенные метрики: D7 Retention, конверсия в первый заказ, отток', vanityVsAction(true)),
  'pm-vanity': ill(240, 160, 'Тщеславные метрики: всего скачиваний и просмотры за всё время', vanityVsAction(false)),
  'pm-ab-spot': ill(
    320,
    314,
    'Отчёт A/B-теста с тремя ошибками: остановка через 18 часов, 5 смешанных изменений и игнор роста возвратов',
    abReportSpot(),
    {
      peeking: [32, 36, 256, 56],
      mixed: [32, 114, 256, 58],
      guardrail: [32, 196, 256, 70],
    },
  ),
  'pm-guardrail': ill(320, 234, 'Эксперимент с ростом подписок на 14%, но провалом защитной метрики отказов на +22%', guardrailCard(), {
    guard: [32, 96, 256, 64],
  }),
};

export const productMetricsTrackArt: Record<string, Illustration> = {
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
