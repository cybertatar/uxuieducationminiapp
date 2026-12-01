import { button, card, circle, icon, ill, lines, path, rect, screen, text, title, type Illustration } from './kit';

const phone = (x: number, y: number, w: number, h: number, heading: string) =>
  screen(x, y, w, h) + icon('back', x + 10, y + 12, 14) + title(x + 32, y + 24, heading, 12);

/** График кривой ускорения (Easing) */
const easingGraph = (type: 'ease-out' | 'ease-in' | 'linear') => {
  const curve =
    type === 'ease-out'
      ? 'M52 104 C56 36, 98 32, 188 32'
      : type === 'ease-in'
        ? 'M52 104 C142 104, 184 100, 188 32'
        : 'M52 104 L188 32';
  const caption =
    type === 'ease-out'
      ? 'Быстрый старт → мягкая остановка'
      : type === 'ease-in'
        ? 'Медленный старт → ускорение в конце'
        : 'Одинаковая скорость от начала до конца';
  const label = type === 'ease-out' ? 'ease-out' : type === 'ease-in' ? 'ease-in' : 'linear';
  return (
    screen(12, 8, 216, 142, 12) +
    // Оси
    path('M52 28V104H192', 'stroke', 'fill="none"') +
    // Кривая
    path(curve, 'stroke-accent', 'fill="none" stroke-width="2.5"') +
    circle(52, 104, 3.5, 'accent') +
    circle(188, 32, 3.5, 'accent') +
    text(120, 124, label, { size: 10.5, weight: 700, cls: 'ink', anchor: 'middle' }) +
    text(120, 138, caption, { size: 8, cls: 'muted', anchor: 'middle' })
  );
};

/** Пространственная непрерывность: шторка выезжает снизу vs прыгает сверху */
const sheetDirection = (good: boolean) =>
  screen(12, 8, 216, 158, 12) +
  title(24, 30, 'Фильтры', 11) +
  (good
    ? card(24, 68, 192, 88, 10) +
      rect(102, 74, 36, 4, 'block', 2) +
      path('M120 144V104M112 112l8-8 8 8', 'stroke-accent', 'fill="none" stroke-width="2"') +
      text(120, 152, 'Выезжает снизу · закрывается вниз', { size: 7.5, cls: 'success', anchor: 'middle' })
    : card(24, 42, 192, 74, 10) +
      path('M120 48V88M112 80l8 8 8-8', 'stroke-danger', 'fill="none" stroke-width="2"') +
      text(120, 138, 'Вылетает сверху, а закрывать свайпом вниз', { size: 7.5, cls: 'danger', anchor: 'middle' }));

/** Микровзаимодействие кнопки «В корзину»: мгновенный отклик vs тишина */
const microFeedback = (good: boolean) =>
  screen(12, 8, 216, 138, 12) +
  title(24, 30, 'Кроссовки Run', 11) +
  text(24, 46, '8 900 ₽', { size: 10, weight: 700, cls: 'ink' }) +
  (good
    ? rect(24, 64, 192, 32, 'success', 8) +
      text(120, 84, '✓ Добавлено в корзину', { size: 10, weight: 600, cls: 'on-accent', anchor: 'middle' }) +
      text(120, 118, 'Счётчик корзины подпрыгнул: 0 → 1', { size: 8.5, cls: 'muted', anchor: 'middle' })
    : button(24, 64, 192, 32, 'В корзину') +
      text(120, 118, 'Нажал — кнопка никак не отреагировала', { size: 8.5, cls: 'danger', anchor: 'middle' }));

/** Доступность: prefers-reduced-motion (мягкий fade vs агрессивный зум и вращение) */
const reducedMotion = (good: boolean) =>
  screen(12, 8, 216, 146, 12) +
  text(24, 28, 'prefers-reduced-motion: reduce', { size: 8, weight: 700, cls: 'accent' }) +
  card(24, 40, 192, 72, 8) +
  (good
    ? text(120, 72, 'Плавное появление (Opacity)', { size: 9.5, weight: 600, cls: 'ink', anchor: 'middle' }) +
      text(120, 88, 'Без резких перелётов и параллакса', { size: 8, cls: 'success', anchor: 'middle' })
    : text(120, 72, '3D-вращение + параллакс + зум', { size: 9.5, weight: 600, cls: 'danger', anchor: 'middle' }) +
      text(120, 88, 'Игнорирует настройку системы', { size: 8, cls: 'danger', anchor: 'middle' })) +
  text(120, 132, good ? 'Комфортно при вестибулярной чувствительности' : 'Может вызывать головокружение', { size: 7.5, cls: 'muted', anchor: 'middle' });

/** Экран с 3 ошибками моушна (spot) */
const motionSpot = () =>
  phone(20, 10, 280, 294, 'Каталог') +
  // Зона 1: бесконечное мигание и прыгание баннера
  rect(36, 40, 248, 36, 'danger', 8) +
  text(160, 62, 'СКИДКА! (прыгает каждую секунду)', { size: 9, weight: 700, cls: 'on-accent', anchor: 'middle' }) +
  // Зона 2: слишком медленный переход карточки (1800 мс)
  card(36, 114, 248, 60, 8) +
  text(48, 136, 'Открытие карточки: 1 800 мс', { size: 10, weight: 700, cls: 'ink' }) +
  text(48, 154, 'Пользователь ждёт почти 2 секунды на каждый клик', { size: 8, cls: 'danger' }) +
  // Зона 3: декоративная кнопка блокирует ввод во время анимации
  button(36, 224, 248, 34, 'Нажатие заблокировано, пока идёт анимация', 'disabled');

/** Долгая анимация кнопки (hotspot) */
const slowButton = () =>
  phone(20, 10, 280, 206, 'Настройки') +
  card(36, 44, 248, 56, 8) +
  text(48, 66, 'Переключатель «Тёмная тема»', { size: 10, weight: 700, cls: 'ink' }) +
  text(48, 84, 'Анимация тумблера: 1 200 мс (linear)', { size: 8.5, cls: 'danger' }) +
  text(160, 134, 'Маленький контрол должен откликаться', { size: 9, cls: 'ink', anchor: 'middle' }) +
  text(160, 150, 'за 100–200 мс, иначе интерфейс кажется тяжёлым.', { size: 8.5, cls: 'muted', anchor: 'middle' });

export const motionUxArt: Record<string, Illustration> = {
  'mo-ease-out': ill(240, 158, 'График кривой ease-out: быстрый старт и плавное торможение', easingGraph('ease-out')),
  'mo-ease-in': ill(240, 158, 'График кривой ease-in: медленный старт и ускорение к концу', easingGraph('ease-in')),
  'mo-linear': ill(240, 158, 'График линейной анимации с постоянной скоростью', easingGraph('linear')),
  'mo-sheet-good': ill(240, 174, 'Нижняя шторка выезжает снизу и закрывается свайпом вниз', sheetDirection(true)),
  'mo-sheet-bad': ill(240, 174, 'Шторка вылетает сверху, но требует свайпа вниз для закрытия', sheetDirection(false)),
  'mo-feedback-good': ill(240, 154, 'Кнопка «В корзину» сразу меняется на «Добавлено» и обновляет счётчик', microFeedback(true)),
  'mo-feedback-bad': ill(240, 154, 'Кнопка «В корзину» без визуального отклика после нажатия', microFeedback(false)),
  'mo-reduced-good': ill(240, 162, 'Режим prefers-reduced-motion: плавный opacity вместо резких перелётов', reducedMotion(true)),
  'mo-reduced-bad': ill(240, 162, 'Игнорирование prefers-reduced-motion с 3D-вращением и параллаксом', reducedMotion(false)),
  'mo-spot': ill(
    320,
    314,
    'Экран с тремя ошибками моушна: прыгающий баннер, открытие карточки за 1800 мс и блокировка нажатий во время анимации',
    motionSpot(),
    {
      bounce: [32, 36, 256, 44],
      slow: [32, 110, 256, 68],
      blocking: [32, 220, 256, 44],
    },
  ),
  'mo-slow-toggle': ill(320, 226, 'Переключатель с медленной линейной анимацией 1200 мс', slowButton(), {
    toggle: [32, 40, 256, 64],
  }),
  'mo-stagger-good': ill(
    240,
    148,
    'Быстрый каскад списка (stagger 30 мс на строку) — все карточки появляются за 250 мс',
    screen(12, 8, 216, 132, 12) +
      title(24, 28, 'Каскад (30 мс шаг)', 10.5) +
      [0, 1, 2]
        .map((i) => {
          const y = 40 + i * 24;
          return rect(24 + i * 10, y, 168 - i * 10, 18, i === 0 ? 'accent' : 'block', 5) + text(34 + i * 10, y + 12, `${i * 30} мс`, { size: 8, cls: i === 0 ? 'on-accent' : 'ink' });
        })
        .join('') +
      text(120, 124, 'Ритмично и без ожидания', { size: 8, cls: 'success', anchor: 'middle' }),
  ),
  'mo-stagger-bad': ill(
    240,
    148,
    'Медленный каскад (300 мс на каждую строку) — 10 строк едут 3 секунды',
    screen(12, 8, 216, 132, 12) +
      title(24, 28, 'Каскад (300 мс шаг)', 10.5) +
      [0, 1, 2]
        .map((i) => {
          const y = 40 + i * 24;
          return rect(24 + i * 32, y, 118, 18, 'danger', 5) + text(34 + i * 32, y + 12, `${i * 300} мс…`, { size: 8, cls: 'on-accent' });
        })
        .join('') +
      text(120, 124, 'Пользователь ждёт 3 секунды', { size: 8, cls: 'danger', anchor: 'middle' }),
  ),
  'mo-spring-good': ill(
    240,
    152,
    'Пружинная анимация с умеренным затуханием: живая и без долгой тряски',
    screen(12, 8, 216, 136, 12) +
      path('M36 96H204', 'divider') +
      path('M36 96 C56 26, 86 22, 110 34 C130 42, 154 34, 204 34', 'stroke-accent', 'fill="none" stroke-width="2.5"') +
      text(120, 116, 'Сдержанная пружина (spring)', { size: 9, weight: 700, cls: 'ink', anchor: 'middle' }) +
      text(120, 130, 'Подхватывает скорость жеста', { size: 8, cls: 'success', anchor: 'middle' }),
  ),
  'mo-spring-bad': ill(
    240,
    152,
    'Чрезмерно прыгучая пружина с долгими колебаниями туда-сюда',
    screen(12, 8, 216, 136, 12) +
      path('M36 96H204', 'divider') +
      path('M36 96 C52 14, 68 72, 86 24 C104 68, 122 26, 142 58 C162 28, 180 50, 204 38', 'stroke-danger', 'fill="none" stroke-width="2.5"') +
      text(120, 116, 'Излишняя «желейность»', { size: 9, weight: 700, cls: 'danger', anchor: 'middle' }) +
      text(120, 130, 'Долго трясётся и отвлекает', { size: 8, cls: 'muted', anchor: 'middle' }),
  ),
};

export const motionUxTrackArt: Record<string, Illustration> = {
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
