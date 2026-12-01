import { button, card, circle, field, icon, ill, lines, path, rect, screen, scrim, text, title, type Illustration } from './kit';

const phone = (x: number, y: number, w: number, h: number, heading: string) =>
  screen(x, y, w, h) + icon('back', x + 10, y + 12, 14) + title(x + 32, y + 24, heading, 12);

// ============================================================
// UX/UI (Heuristics, UX Laws, UX Writing, Testing, Visual)
// ============================================================

/** Эвристики: экран оплаты с 3 нарушениями (H1, H2, H3) */
const hPaySpot = () =>
  screen(20, 10, 280, 294) +
  // Зона 1: нет индикатора шага (H1) и нет кнопки Назад (H3)
  title(36, 36, 'Шаг ? · Нет кнопки «Назад»', 11) +
  path('M20 48H300', 'divider') +
  // Зона 2: внутренний банковский жаргон (H2)
  card(36, 104, 248, 56, 8) +
  text(46, 124, 'Авторизация эквайринга 3DS-v2', { size: 9.5, weight: 700, cls: 'danger' }) +
  text(46, 142, 'Холдирование транзакции по МСС 5411', { size: 8, cls: 'muted' }) +
  // Зона 3: нет кнопки «Отмена», только списание
  button(36, 224, 248, 34, 'Списать 4 990 ₽ (без отмены)', 'danger');

/** Эвристика H8: чистый посадочный талон vs 10 лишних бейджей */
const hMinimal = (clean: boolean) =>
  screen(12, 8, 216, 148, 12) +
  card(22, 20, 196, 122, 10) +
  title(34, 42, 'MOW → LED', 13) +
  text(34, 58, '14 мая · 08:20 · Выход B12', { size: 9, cls: 'ink' }) +
  (clean
    ? text(34, 86, 'Место 14A', { size: 12, weight: 700, cls: 'accent' }) +
      text(34, 104, 'Посадка в 07:45', { size: 9, cls: 'muted' })
    : rect(34, 68, 52, 14, 'danger', 4) +
      rect(92, 68, 52, 14, 'warning', 4) +
      rect(150, 68, 52, 14, 'accent', 4) +
      text(34, 98, 'Тариф X-92 · Класс Y · Бонус +12', { size: 7.5, cls: 'muted' }) +
      text(34, 112, 'Скидка на отель · Такси · Страховка', { size: 7.5, cls: 'danger' }) +
      text(34, 126, 'Место 14A (потерялось в шуме)', { size: 8, cls: 'ink' }));

/** Закон Фиттса: крупная кнопка внизу vs мелкая в дальнем углу */
const lawFitts = (good: boolean) =>
  screen(12, 8, 216, 152, 12) +
  title(24, 30, 'Заказ готов', 11.5) +
  lines(24, 46, [156, 130, 110], 11, 5) +
  (good
    ? button(24, 112, 192, 34, 'Оплатить 1 990 ₽')
    : button(146, 18, 66, 20, 'Оплатить', 'primary', 5) +
      text(120, 126, 'Мелкая кнопка в дальнем верхнем углу', { size: 8, cls: 'danger', anchor: 'middle' }));

/** Закон Хика: 3 тарифа vs 9 тарифов */
const lawHick = (good: boolean) =>
  screen(12, 8, 216, 148, 12) +
  title(24, 28, 'Выберите тариф', 11) +
  (good
    ? [0, 1, 2]
        .map((i) => card(22 + i * 66, 44, 60, 88, 6) + text(52 + i * 66, 68, ['Старт', 'Про', 'Тим'][i], { size: 8.5, weight: 700, cls: i === 1 ? 'accent' : 'ink', anchor: 'middle' }))
        .join('')
    : [0, 1, 2]
        .flatMap((r) => [0, 1, 2].map((c) => rect(22 + c * 66, 40 + r * 32, 60, 26, 'block', 4) + text(52 + c * 66, 56 + r * 32, `План ${r * 3 + c + 1}`, { size: 7.5, cls: 'ink', anchor: 'middle' })))
        .join(''));

/** Эффект фон Ресторф: 1 выделенный вариант vs все 3 одинаковые */
const lawRestorff = (good: boolean) =>
  screen(12, 8, 216, 148, 12) +
  title(24, 28, 'Подписка', 11) +
  [0, 1, 2]
    .map((i) => {
      const x = 22 + i * 66;
      const hi = good && i === 1;
      return (
        rect(x, 42, 60, 92, hi ? 'accent' : 'card', 8) +
        text(x + 30, 64, ['1 мес', '1 год', '6 мес'][i], { size: 8.5, weight: 700, cls: hi ? 'on-accent' : 'ink', anchor: 'middle' }) +
        text(x + 30, 84, ['499 ₽', '299 ₽', '399 ₽'][i], { size: 9, weight: 700, cls: hi ? 'on-accent' : 'ink', anchor: 'middle' }) +
        (hi ? text(x + 30, 118, 'Выгодно', { size: 7.5, weight: 700, cls: 'on-accent', anchor: 'middle' }) : '')
      );
    })
    .join('');

/** UX-райтинг: конкретный глагол на кнопке vs «Да / Нет» */
const uwVerb = (good: boolean) =>
  screen(12, 8, 216, 144, 12) +
  card(24, 24, 192, 108, 10) +
  title(36, 48, 'Удалить фотографию?', 11) +
  text(36, 66, 'Она исчезнет из альбома', { size: 8.5, cls: 'muted' }) +
  text(36, 78, 'без возможности возврата.', { size: 8.5, cls: 'muted' }) +
  button(36, 94, 78, 26, good ? 'Оставить' : 'Нет', 'secondary') +
  button(122, 94, 82, 26, good ? 'Удалить' : 'Да', 'danger');

/** UX-райтинг: обвиняющая ошибка vs спокойная помощь */
const uwBlame = (good: boolean) =>
  screen(12, 8, 216, 142, 12) +
  title(24, 30, 'Вход', 11.5) +
  field(24, 52, 192, 26, {
    label: 'Почта',
    value: 'ivan@mail',
    state: 'error',
    hint: good ? 'Добавьте домен, например .ru или .com' : 'Вы ввели неправильный адрес!',
  }) +
  button(24, 104, 192, 26, 'Продолжить');

/** Юзабилити-тестирование: план теста с 3 ошибками (spot) */
const utPlanSpot = () =>
  phone(20, 10, 280, 294, 'План теста') +
  // Зона 1: выборка 40 человек на качественный тест
  card(36, 40, 248, 48, 8) +
  text(46, 58, 'Участники: 40 человек (коллеги из офиса)', { size: 8.5, weight: 700, cls: 'danger' }) +
  text(46, 74, 'Перебор выборки + нецелевая аудитория', { size: 7.5, cls: 'muted' }) +
  // Зона 2: подсказки модератора при первой паузе
  card(36, 118, 248, 48, 8) +
  text(46, 136, 'Модерация: если задумался на 3 сек —', { size: 8.5, weight: 700, cls: 'danger' }) +
  text(46, 152, 'сразу показать, куда нажать', { size: 8.5, cls: 'danger' }) +
  // Зона 3: оценка «понравилось ли?» вместо реальных задач
  card(36, 198, 248, 56, 8) +
  text(46, 216, 'Итог: спросить «Вам понравился дизайн?»', { size: 8.5, weight: 700, cls: 'danger' }) +
  text(46, 232, 'Заданий на прохождение нет', { size: 8, cls: 'muted' });

/** Визуальный дизайн: текст поверх пёстрого фото (hotspot + fix) */
const vdPhotoOverlay = (good: boolean) =>
  screen(12, 8, 216, 146, 12) +
  rect(22, 20, 196, 118, 'block', 10) +
  // Имитация пёстрых деталей фото
  circle(64, 58, 24, 'card') +
  circle(142, 74, 30, 'card') +
  (good ? rect(22, 78, 196, 60, 'toast', 10) : '') +
  text(34, 106, 'Горы Алтая летом', { size: 12, weight: 700, cls: good ? 'inverse' : 'muted' }) +
  text(34, 122, 'Маршрут на 5 дней', { size: 9, cls: good ? 'inverse' : 'muted' });

/** Визуальный дизайн: тёмная тема — чистый #000 без разделения vs elevation */
const vdDarkElev = (good: boolean) =>
  rect(12, 8, 216, 146, 'toast', 12) +
  text(24, 30, 'Тёмная тема', { size: 11, weight: 700, cls: 'inverse' }) +
  (good
    ? rect(24, 42, 192, 42, 'ink', 8) +
      text(34, 60, 'Карточка чуть светлее фона', { size: 9, weight: 600, cls: 'inverse' }) +
      text(34, 74, 'Иерархия видна без резких рамок', { size: 8, cls: 'muted' }) +
      rect(24, 92, 192, 42, 'ink', 8) +
      text(34, 114, 'Мягкий контраст без гало-эффекта', { size: 8.5, cls: 'inverse' })
    : rect(24, 42, 192, 42, 'toast', 8) +
      text(34, 60, 'Всё слилось в один чёрный #000', { size: 9, weight: 600, cls: 'danger' }) +
      text(34, 74, 'Границы карточек не читаются', { size: 8, cls: 'muted' }));

// ============================================================
// GUIDELINES (HIG, Material 3, WCAG)
// ============================================================

/** HIG: системный запрос пушей с объяснением пользы vs в лоб на 1-й секунде */
const higPermission = (good: boolean) =>
  screen(12, 8, 216, 154, 12) +
  (good
    ? icon('bell', 106, 26, 24, 'stroke-accent') +
      text(120, 68, 'Сообщим, когда курьер', { size: 10, weight: 700, cls: 'ink', anchor: 'middle' }) +
      text(120, 82, 'будет у подъезда', { size: 10, weight: 700, cls: 'ink', anchor: 'middle' }) +
      button(36, 98, 168, 26, 'Включить уведомления') +
      text(120, 140, 'Не сейчас', { size: 8.5, cls: 'muted', anchor: 'middle' })
    : scrim(12, 8, 216, 154, 12) +
      card(32, 36, 176, 92, 12) +
      text(120, 58, '«App» запрашивает пуши', { size: 9.5, weight: 700, cls: 'ink', anchor: 'middle' }) +
      text(120, 74, 'Сразу на 1-й секунде запуска', { size: 8, cls: 'danger', anchor: 'middle' }) +
      button(42, 92, 74, 24, 'Запретить', 'secondary') +
      button(124, 92, 74, 24, 'Разрешить'));

/** Material 3: Navigation Bar с пилюлей-индикатором vs без индикатора */
const m3NavBar = (good: boolean) =>
  screen(12, 8, 216, 142, 12) +
  title(24, 30, 'Задачи', 11.5) +
  lines(24, 46, [156, 120], 11, 5) +
  path('M12 96H228', 'divider') +
  ['Задачи', 'Поиск', 'Профиль']
    .map((lbl, i) => {
      const cx = 48 + i * 72;
      return (
        (good && i === 0 ? rect(cx - 22, 102, 44, 18, 'accent', 9) : '') +
        icon(['home', 'search', 'user'][i], cx - 6, 105, 12, good && i === 0 ? 'stroke-on-accent' : 'stroke') +
        text(cx, 134, lbl, { size: 8, weight: i === 0 ? 700 : 400, cls: i === 0 ? 'ink' : 'muted', anchor: 'middle' })
      );
    })
    .join('');

/** WCAG: масштаб 200% (Reflow) — перестройка в 1 колонку vs обрезка по горизонтали */
const wcagReflow = (good: boolean) =>
  screen(12, 8, 216, 148, 12) +
  text(24, 26, 'Масштаб 200% (Reflow)', { size: 8.5, weight: 700, cls: 'accent' }) +
  (good
    ? text(24, 52, 'Оформление', { size: 13, weight: 700, cls: 'ink' }) +
      text(24, 70, 'доставки заказа', { size: 13, weight: 700, cls: 'ink' }) +
      button(24, 88, 192, 32, 'Продолжить') +
      text(120, 136, 'Без горизонтального скролла ✓', { size: 8, cls: 'success', anchor: 'middle' })
    : text(24, 56, 'Оформление доставки зак…', { size: 13, weight: 700, cls: 'danger' }) +
      rect(24, 78, 204, 32, 'accent', 8) +
      text(126, 98, 'Продолжить оформл… →', { size: 10, weight: 600, cls: 'on-accent', anchor: 'middle' }) +
      text(120, 136, 'Обрезано + горизонтальный скролл', { size: 7.5, cls: 'danger', anchor: 'middle' }));

/** WCAG: контраст текста на кнопке 7:1 vs 2.1:1 */
const wcagContrast = (good: boolean) =>
  screen(12, 8, 216, 136, 12) +
  title(24, 30, 'Проверка контраста', 11) +
  (good
    ? button(24, 52, 192, 36, 'Оплатить заказ') +
      text(120, 114, 'Контраст 7.2 : 1 (WCAG AA ✓)', { size: 8.5, weight: 700, cls: 'success', anchor: 'middle' })
    : rect(24, 52, 192, 36, 'block', 8) +
      text(120, 74, 'Оплатить заказ', { size: 11, cls: 'muted', anchor: 'middle' }) +
      text(120, 114, 'Контраст 2.1 : 1 (не проходит AA)', { size: 8.5, weight: 700, cls: 'danger', anchor: 'middle' }));

// ============================================================
// FIGMA & DESIGN SYSTEMS
// ============================================================

/** Figma Auto Layout: Wrap тегов vs вылет за край */
const fgWrap = (good: boolean) =>
  screen(12, 8, 216, 140, 12) +
  title(24, 28, 'Теги карточки', 10.5) +
  card(24, 38, 192, 82, 8) +
  (good
    ? rect(34, 48, 52, 20, 'accent', 10) +
      text(60, 61, 'Дизайн', { size: 8, cls: 'on-accent', anchor: 'middle' }) +
      rect(92, 48, 52, 20, 'block', 10) +
      text(118, 61, 'Figma', { size: 8, cls: 'ink', anchor: 'middle' }) +
      rect(150, 48, 52, 20, 'block', 10) +
      text(176, 61, 'UI/UX', { size: 8, cls: 'ink', anchor: 'middle' }) +
      rect(34, 76, 68, 20, 'block', 10) +
      text(68, 89, 'Прототип', { size: 8, cls: 'ink', anchor: 'middle' }) +
      text(34, 112, 'Wrap: ON — перенос на 2-ю строку', { size: 7.5, cls: 'success' })
    : rect(34, 54, 56, 20, 'accent', 10) +
      rect(96, 54, 56, 20, 'block', 10) +
      rect(158, 54, 64, 20, 'danger', 10) +
      text(190, 67, 'Вылез!', { size: 8, weight: 700, cls: 'on-accent', anchor: 'middle' }) +
      text(34, 112, 'Wrap: OFF — чип ушёл за край', { size: 7.5, cls: 'danger' }));

/** Figma Auto Layout: Fixed текст не тянется vs Fill container */
const fgFillText = (good: boolean) =>
  screen(12, 8, 216, 138, 12) +
  card(22, 24, 196, 94, 8) +
  (good
    ? rect(32, 34, 176, 42, 'field-focus', 6) +
      text(40, 52, 'Текст: Fill container', { size: 9, weight: 700, cls: 'accent' }) +
      text(40, 66, 'Тянется вместе с карточкой', { size: 8, cls: 'ink' })
    : rect(32, 34, 96, 42, 'field-error', 6) +
      text(40, 52, 'Fixed 96 px', { size: 9, weight: 700, cls: 'danger' }) +
      text(40, 66, 'Справа пусто', { size: 8, cls: 'muted' })) +
  text(120, 108, good ? 'Ширина подстраивается сама' : 'При ресайзе карточки текст узкий', { size: 8, cls: 'muted', anchor: 'middle' });

/** Figma Variables: Scoping (область применения) */
const fgScoping = (good: boolean) =>
  screen(12, 8, 216, 146, 12) +
  title(24, 28, 'Переменная radius/md', 10) +
  card(24, 38, 192, 92, 8) +
  (good
    ? text(34, 56, 'Scope: только Corner radius ✓', { size: 8.5, weight: 700, cls: 'success' }) +
      text(34, 76, 'Не засоряет списки Gap,', { size: 8.5, cls: 'ink' }) +
      text(34, 90, 'Width и Font size.', { size: 8.5, cls: 'ink' }) +
      text(34, 114, 'Дизайнер не перепутает токен', { size: 8, cls: 'muted' })
    : text(34, 56, 'Scope: All properties (всё)', { size: 8.5, weight: 700, cls: 'danger' }) +
      text(34, 76, 'Выпадает в Gap, Padding,', { size: 8.5, cls: 'ink' }) +
      text(34, 90, 'Width, Opacity и Font size!', { size: 8.5, cls: 'danger' }) +
      text(34, 114, '100 лишних токенов в списке', { size: 8, cls: 'muted' }));

/** Figma Prototyping: Fixed header при скролле vs уезжающая шапка */
const fgScrollFixed = (good: boolean) =>
  screen(12, 8, 216, 150, 12) +
  rect(12, 8, 216, 30, good ? 'accent' : 'block', 8) +
  text(120, 27, good ? 'Шапка (Fixed — остаётся сверху)' : 'Шапка уехала вверх при скролле', { size: 8.5, weight: 700, cls: good ? 'on-accent' : 'danger', anchor: 'middle' }) +
  card(24, 48, 192, 38, 6) +
  lines(34, 60, [120, 80], 10, 4) +
  card(24, 94, 192, 38, 6) +
  lines(34, 106, [140, 96], 10, 4);

/** Design Systems: семантические имена токенов vs имена цветов */
const dsTokenNaming = (good: boolean) =>
  screen(12, 8, 216, 144, 12) +
  title(24, 28, 'Токены в компонентах', 10.5) +
  card(24, 38, 192, 90, 8) +
  (good
    ? text(34, 58, 'bg/surface-primary', { size: 9, weight: 700, cls: 'accent' }) +
      text(34, 76, 'text/danger', { size: 9, weight: 700, cls: 'danger' }) +
      text(34, 94, 'border/focus', { size: 9, weight: 700, cls: 'ink' }) +
      text(34, 116, 'Названы по роли — легко менять темы', { size: 7.5, cls: 'success' })
    : text(34, 58, 'white-100', { size: 9, weight: 700, cls: 'ink' }) +
      text(34, 76, 'red-500', { size: 9, weight: 700, cls: 'danger' }) +
      text(34, 94, 'blue-600', { size: 9, weight: 700, cls: 'ink' }) +
      text(34, 116, 'В тёмной теме «white-100» станет чёрным', { size: 7.5, cls: 'danger' }));

/** Figma Auto Layout: 3 ошибки ресайза на одной карточке (spot) */
const fgAlSpot = () =>
  phone(20, 10, 280, 294, 'Карточка (Auto Layout)') +
  // Зона 1: бейдж в потоке сдвинул заголовок
  card(36, 40, 248, 46, 8) +
  rect(46, 48, 36, 14, 'danger', 7) +
  text(64, 58, 'NEW', { size: 7, weight: 700, cls: 'on-accent', anchor: 'middle' }) +
  text(46, 76, 'Бейдж сдвинул всё (нет Ignore AL)', { size: 8, cls: 'danger' }) +
  // Зона 2: текст Fixed 100 px
  card(36, 118, 248, 52, 8) +
  rect(46, 128, 106, 32, 'field-error', 5) +
  text(54, 148, 'Текст Fixed 106 px', { size: 8.5, cls: 'danger' }) +
  // Зона 3: чипы без Wrap вылезли за правый край
  card(36, 206, 248, 54, 8) +
  rect(46, 224, 74, 20, 'block', 10) +
  rect(126, 224, 74, 20, 'block', 10) +
  rect(206, 224, 86, 20, 'danger', 10) +
  text(249, 237, 'Wrap: OFF', { size: 8, weight: 700, cls: 'on-accent', anchor: 'middle' });

export const expansion2Art: Record<string, Illustration> = {
  'h-pay-spot': ill(
    320,
    314,
    'Экран оплаты с тремя нарушениями эвристик: нет шага и Назад, банковский жаргон и списание без отмены',
    hPaySpot(),
    {
      noNav: [28, 18, 264, 34],
      jargon: [32, 100, 256, 62],
      noCancel: [32, 220, 256, 42],
    },
  ),
  'h-minimal-good': ill(240, 164, 'Чистый посадочный талон с главным: маршрут, время, выход и место', hMinimal(true)),
  'h-minimal-bad': ill(240, 164, 'Посадочный талон, перегруженный лишними бейджами и рекламой', hMinimal(false)),
  'law-fitts-good': ill(240, 168, 'Большая кнопка «Оплатить» во всю ширину в нижней зоне большого пальца', lawFitts(true)),
  'law-fitts-bad': ill(240, 168, 'Крошечная кнопка «Оплатить» в дальнем верхнем углу экрана', lawFitts(false)),
  'law-hick-good': ill(240, 164, 'Выбор из 3 понятных тарифов по закону Хика', lawHick(true)),
  'law-hick-bad': ill(240, 164, 'Сетка из 9 похожих тарифов, перегружающая выбор', lawHick(false)),
  'law-restorff-good': ill(240, 164, 'Один тариф визуально выделен акцентом по эффекту фон Ресторф', lawRestorff(true)),
  'law-restorff-bad': ill(240, 164, 'Три совершенно одинаковые карточки тарифов без акцента', lawRestorff(false)),
  'uw-verb-good': ill(240, 160, 'Диалог удаления с конкретными кнопками «Оставить» и «Удалить»', uwVerb(true)),
  'uw-verb-bad': ill(240, 160, 'Диалог удаления с расплывчатыми кнопками «Нет» и «Да»', uwVerb(false)),
  'uw-blame-good': ill(240, 158, 'Спокойная подсказка формата почты без обвинения', uwBlame(true)),
  'uw-blame-bad': ill(240, 158, 'Обвиняющее сообщение «Вы ввели неправильный адрес!»', uwBlame(false), {
    blame: [22, 80, 196, 20],
  }),
  'ut-plan-spot': ill(
    320,
    314,
    'План юзабилити-теста с тремя ошибками: 40 коллег, подсказки через 3 сек и вопрос «понравилось ли» вместо задач',
    utPlanSpot(),
    {
      sample: [32, 36, 256, 54],
      hints: [32, 114, 256, 54],
      opinion: [32, 194, 256, 62],
    },
  ),
  'vd-photo-good': ill(240, 162, 'Белый текст поверх фото с тёмной подложкой для читаемости', vdPhotoOverlay(true)),
  'vd-photo-bad': ill(240, 162, 'Серый текст поверх пёстрого фото без подложки', vdPhotoOverlay(false), {
    text: [28, 92, 160, 38],
  }),
  'vd-dark-good': ill(240, 162, 'Тёмная тема с разделением уровней через светлоту карточек', vdDarkElev(true)),
  'vd-dark-bad': ill(240, 162, 'Тёмная тема, где всё слилось в сплошной чёрный фон', vdDarkElev(false)),
  'hig-perm-good': ill(240, 170, 'Пре-экран iOS с объяснением пользы уведомлений перед системным запросом', higPermission(true)),
  'hig-perm-bad': ill(240, 170, 'Системный запрос пушей iOS в первую секунду без объяснения', higPermission(false)),
  'm3-nav-good': ill(240, 158, 'Material 3 Navigation Bar с активным индикатором-пилюлей', m3NavBar(true)),
  'm3-nav-bad': ill(240, 158, 'Нижняя навигация без пилюли активного раздела', m3NavBar(false)),
  'wcag-reflow-good': ill(240, 164, 'Страница при масштабе 200% аккуратно перестраивается без горизонтального скролла', wcagReflow(true)),
  'wcag-reflow-bad': ill(240, 164, 'При масштабе 200% заголовок и кнопка обрезаются за краем экрана', wcagReflow(false)),
  'wcag-contrast-good': ill(240, 152, 'Кнопка с контрастом текста 7.2:1 (проходит WCAG AA)', wcagContrast(true)),
  'wcag-contrast-bad': ill(240, 152, 'Бледная кнопка с контрастом 2.1:1 (нарушает WCAG AA)', wcagContrast(false)),
  'fg-wrap-good': ill(240, 156, 'Чипы в автолейауте с включённым Wrap переносятся на вторую строку', fgWrap(true)),
  'fg-wrap-bad': ill(240, 156, 'Чипы без Wrap вылезают за правую границу карточки', fgWrap(false)),
  'fg-fill-good': ill(240, 154, 'Текстовый слой с Fill container тянется по ширине карточки', fgFillText(true)),
  'fg-fill-bad': ill(240, 154, 'Текстовый слой с Fixed 96 px оставляет пустоту справа при ресайзе', fgFillText(false), {
    fixed: [30, 32, 100, 46],
  }),
  'fg-scope-good': ill(240, 162, 'Переменная радиуса с ограниченным Scope: только Corner radius', fgScoping(true)),
  'fg-scope-bad': ill(240, 162, 'Переменная радиуса без Scoping выпадает во всех числовых свойствах', fgScoping(false)),
  'fg-scroll-good': ill(240, 166, 'Прототип с Fixed-шапкой, остающейся на месте при прокрутке', fgScrollFixed(true)),
  'fg-scroll-bad': ill(240, 166, 'Прототип с уезжающей шапкой при прокрутке', fgScrollFixed(false)),
  'ds-token-good': ill(240, 160, 'Семантические имена токенов по роли: bg/surface-primary, text/danger', dsTokenNaming(true)),
  'ds-token-bad': ill(240, 160, 'Имена токенов, привязанные к конкретным цветам: white-100, red-500', dsTokenNaming(false)),
  'fg-al-spot': ill(
    320,
    314,
    'Карточка в Auto Layout с тремя ошибками: бейдж без Ignore AL, Fixed текст и чипы без Wrap',
    fgAlSpot(),
    {
      badge: [32, 36, 256, 52],
      fixed: [32, 114, 256, 58],
      nowrap: [32, 202, 256, 60],
    },
  ),
};
