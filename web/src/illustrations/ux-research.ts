import { button, card, circle, icon, ill, lines, path, rect, screen, text, title, type Illustration } from './kit';

const phone = (x: number, y: number, w: number, h: number, heading: string) =>
  screen(x, y, w, h) + icon('back', x + 10, y + 12, 14) + title(x + 32, y + 24, heading, 12);

/** Вопрос на интервью: о прошлом опыте vs «Спроси маму» про будущее */
const interviewQ = (good: boolean) =>
  screen(12, 8, 216, 146, 12) +
  title(24, 28, 'Вопрос интервьюера', 10.5) +
  card(24, 38, 192, 68, 8) +
  (good
    ? text(34, 56, '«Расскажите, как вы в прошлый', { size: 9, cls: 'ink' }) +
      text(34, 70, 'раз выбирали доставку еды?', { size: 9, cls: 'ink' }) +
      text(34, 84, 'Что оказалось неудобным?»', { size: 9, cls: 'ink' }) +
      text(120, 128, 'Факты из реального прошлого', { size: 8.5, cls: 'success', anchor: 'middle' })
    : text(34, 56, '«Вам понравилась бы наша', { size: 9, cls: 'danger' }) +
      text(34, 70, 'крутая идея доставки с ИИ?', { size: 9, cls: 'danger' }) +
      text(34, 84, 'Вы бы заплатили за неё 500 ₽?»', { size: 9, cls: 'danger' }) +
      text(120, 128, 'Вежливые обещания о будущем', { size: 8.5, cls: 'danger', anchor: 'middle' }));

/** Анкета: чистая шкала vs перекрывающиеся интервалы и двойной вопрос */
const surveyCard = (good: boolean) =>
  screen(12, 8, 216, 152, 12) +
  title(24, 28, 'Вопрос анкеты', 10.5) +
  card(24, 38, 192, 102, 8) +
  (good
    ? text(34, 56, 'Сколько раз за прошлый месяц', { size: 8.5, cls: 'ink' }) +
      text(34, 68, 'вы заказывали доставку?', { size: 8.5, cls: 'ink' }) +
      text(34, 88, '○ 0 раз   ○ 1–2   ○ 3–5   ○ 6+', { size: 8.5, weight: 600, cls: 'accent' }) +
      text(34, 118, 'Чёткие непересекающиеся группы', { size: 8, cls: 'success' })
    : text(34, 56, 'Насколько быстрой и удобной', { size: 8.5, cls: 'danger' }) +
      text(34, 68, 'была доставка и поддержка?', { size: 8.5, cls: 'danger' }) +
      text(34, 88, '○ 1–3   ○ 3–5   ○ 5–10', { size: 8.5, weight: 600, cls: 'danger' }) +
      text(34, 118, 'Два вопроса в одном + стык на 3 и 5', { size: 7.5, cls: 'muted' }));

/** Персона: поведенческая (цели и боли) vs сухая демография */
const personaCard = (good: boolean) =>
  screen(12, 8, 216, 154, 12) +
  circle(44, 36, 14, 'block') +
  title(66, 34, good ? 'Частый покупатель' : 'Елена, 32 года', 10.5) +
  text(66, 46, good ? 'Заказывает в обед с телефона' : 'Замужем, 2 кота, Овен', { size: 8, cls: 'muted' }) +
  card(24, 58, 192, 82, 8) +
  (good
    ? text(34, 76, 'Цель: быстро повторить заказ', { size: 8.5, cls: 'ink' }) +
      text(34, 92, 'Боль: заново вводить адрес', { size: 8.5, cls: 'ink' }) +
      text(34, 108, 'Контекст: 3 минуты на бегу', { size: 8.5, cls: 'success' })
    : text(34, 76, 'Любит латте и путешествия', { size: 8.5, cls: 'danger' }) +
      text(34, 92, 'Читает журналы по выходным', { size: 8.5, cls: 'danger' }) +
      text(34, 108, 'Нет ни целей, ни болей в продукте', { size: 8, cls: 'muted' }));

/** Job Story vs слабая формулировка */
const jtbdCard = (good: boolean) =>
  screen(12, 8, 216, 148, 12) +
  title(24, 28, good ? 'Job Story' : 'Размытая задача', 10.5) +
  card(24, 38, 192, 96, 8) +
  (good
    ? text(34, 56, 'Когда я еду в метро без сети,', { size: 8.5, weight: 600, cls: 'accent' }) +
      text(34, 72, 'я хочу открыть билет офлайн,', { size: 8.5, cls: 'ink' }) +
      text(34, 88, 'чтобы спокойно пройти контроль', { size: 8.5, cls: 'ink' }) +
      text(34, 102, 'и не задерживать очередь.', { size: 8.5, cls: 'ink' }) +
      text(34, 122, 'Контекст + мотивация + результат', { size: 7.5, cls: 'success' })
    : text(34, 62, 'Как пользователь, я хочу', { size: 8.5, cls: 'danger' }) +
      text(34, 78, 'кнопку «Скачать PDF»,', { size: 8.5, cls: 'danger' }) +
      text(34, 94, 'чтобы у меня был PDF.', { size: 8.5, cls: 'danger' }) +
      text(34, 120, 'Описано решение, а не работа', { size: 7.5, cls: 'muted' }));

/** CJM (карта пути клиента) */
const cjmMap = () =>
  screen(12, 8, 296, 162, 12) +
  title(24, 28, 'Customer Journey Map (CJM)', 11) +
  ['Выбор', 'Заказ', 'Ожидание', 'Получение']
    .map((stage, i) => {
      const x = 22 + i * 70;
      return rect(x, 38, 64, 18, 'block', 4) + text(x + 32, 50, stage, { size: 8, weight: 700, cls: 'ink', anchor: 'middle' });
    })
    .join('') +
  // Кривая эмоций с провалом на «Ожидании»
  path('M54 78 L124 72 L194 114 L264 76', 'stroke-accent', 'fill="none" stroke-width="2.5"') +
  circle(54, 78, 4, 'success') +
  circle(124, 72, 4, 'success') +
  circle(194, 114, 5, 'danger') +
  circle(264, 76, 4, 'success') +
  text(194, 132, 'Боль: нет трекинга курьера', { size: 8, weight: 700, cls: 'danger', anchor: 'middle' }) +
  text(160, 152, 'Этапы · Действия · Эмоции · Точки контакта · Боли', { size: 7.5, cls: 'muted', anchor: 'middle' });

/** Анкета с 3 ошибками исследования (spot) */
const surveySpot = () =>
  phone(20, 10, 280, 294, 'Опрос клиентов') +
  // Зона 1: наводящий вопрос
  card(36, 40, 248, 52, 8) +
  text(46, 58, '1. Насколько вам нравится наш', { size: 9, weight: 700, cls: 'danger' }) +
  text(46, 72, 'великолепный новый дизайн?', { size: 9, cls: 'danger' }) +
  // Зона 2: двойной вопрос (double-barreled)
  card(36, 120, 248, 52, 8) +
  text(46, 138, '2. Удобны ли поиск и цены?', { size: 9, weight: 700, cls: 'danger' }) +
  text(46, 154, '○ Да   ○ Нет', { size: 8.5, cls: 'ink' }) +
  // Зона 3: пересекающиеся интервалы возраста
  card(36, 206, 248, 60, 8) +
  text(46, 224, '3. Ваш возраст:', { size: 9, weight: 700, cls: 'ink' }) +
  text(46, 242, '○ 18–25   ○ 25–35   ○ 35–45', { size: 8.5, cls: 'danger' });

/** Скрипт интервью с 3 ошибками (spot) */
const scriptSpot = () =>
  phone(20, 10, 280, 294, 'Скрипт интервью') +
  // Зона 1: вопрос о будущем «Купили бы?»
  card(36, 40, 248, 50, 8) +
  text(46, 58, '• «Вы бы купили подписку за 299 ₽?»', { size: 8.5, cls: 'danger' }) +
  text(46, 74, 'Гипотетическое будущее', { size: 7.5, cls: 'muted' }) +
  // Зона 2: закрытый вопрос «Да/Нет» вместо открытого
  card(36, 118, 248, 50, 8) +
  text(46, 136, '• «Вам же удобно в нашем приложении?»', { size: 8.5, cls: 'danger' }) +
  text(46, 152, 'Закрытый + наводящий', { size: 7.5, cls: 'muted' }) +
  // Зона 3: защита продукта вместо слушания
  card(36, 202, 248, 56, 8) +
  text(46, 220, '• Если критикует — объяснить, почему', { size: 8.5, cls: 'danger' }) +
  text(46, 234, 'мы так сделали и почему это удобно.', { size: 8.5, cls: 'danger' });

export const uxResearchArt: Record<string, Illustration> = {
  'ur-interview-good': ill(240, 162, 'Вопрос интервьюера о конкретном прошлом опыте', interviewQ(true)),
  'ur-interview-bad': ill(240, 162, 'Наводящий вопрос о гипотетической покупке в будущем', interviewQ(false), {
    future: [24, 38, 192, 68],
  }),
  'ur-survey-good': ill(240, 168, 'Чёткий вопрос анкеты с непересекающимися интервалами', surveyCard(true)),
  'ur-survey-bad': ill(240, 168, 'Двойной вопрос анкеты с пересекающимися интервалами 1–3 и 3–5', surveyCard(false)),
  'ur-persona-good': ill(240, 170, 'Поведенческая персона с целями, болями и контекстом использования', personaCard(true)),
  'ur-persona-bad': ill(240, 170, 'Демографическая персона без целей и болей в продукте', personaCard(false)),
  'ur-jtbd-good': ill(240, 164, 'Корректная Job Story с контекстом, мотивацией и результатом', jtbdCard(true)),
  'ur-jtbd-bad': ill(240, 164, 'Слабая формулировка, описывающая фичу вместо работы пользователя', jtbdCard(false)),
  'ur-cjm': ill(320, 178, 'Карта пути клиента CJM с этапами и провалом эмоций на ожидании курьера', cjmMap(), {
    pain: [164, 96, 60, 44],
  }),
  'ur-survey-spot': ill(
    320,
    314,
    'Анкета с тремя ошибками: наводящий вопрос, двойной вопрос и пересекающиеся интервалы возраста',
    surveySpot(),
    {
      leading: [32, 36, 256, 58],
      double: [32, 118, 256, 58],
      overlap: [32, 202, 256, 66],
    },
  ),
  'ur-script-spot': ill(
    320,
    314,
    'Скрипт интервью с тремя ошибками: вопрос о будущем, закрытый наводящий вопрос и защита продукта',
    scriptSpot(),
    {
      future: [32, 36, 256, 56],
      closed: [32, 116, 256, 56],
      defend: [32, 198, 256, 62],
    },
  ),
};

export const uxResearchTrackArt: Record<string, Illustration> = {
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
