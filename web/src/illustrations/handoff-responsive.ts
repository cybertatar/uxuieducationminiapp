import { button, card, circle, icon, ill, lines, path, rect, screen, text, title, type Illustration } from './kit';

const phone = (x: number, y: number, w: number, h: number, heading: string) =>
  screen(x, y, w, h) + icon('back', x + 10, y + 12, 14) + title(x + 32, y + 24, heading, 12);

/** Адаптив сетки: 1 колонка на мобильном vs сжатые 3 колонки с горизонтальным скроллом */
const responsiveGrid = (good: boolean) =>
  screen(12, 8, 216, 158, 12) +
  title(24, 30, 'Тарифы (375 px)', 11) +
  (good
    ? card(24, 42, 192, 50, 8) +
      text(34, 60, 'Базовый · 0 ₽', { size: 10, weight: 700, cls: 'ink' }) +
      text(34, 76, 'Все основные функции', { size: 8.5, cls: 'muted' }) +
      card(24, 100, 192, 50, 8) +
      text(34, 118, 'Про · 499 ₽', { size: 10, weight: 700, cls: 'ink' }) +
      text(34, 134, 'Командный доступ и экспорт', { size: 8.5, cls: 'muted' })
    : [0, 1, 2]
        .map((i) => {
          const x = 22 + i * 66;
          return (
            card(x, 42, 60, 104, 6) +
            text(x + 6, 60, ['Баз…', 'Про…', 'Биз…'][i], { size: 8.5, weight: 700, cls: 'ink' }) +
            lines(x + 6, 72, [44, 38, 42, 30], 10, 4) +
            button(x + 6, 118, 48, 20, 'Выб…', 'primary', 5)
          );
        })
        .join(''));

/** Edge case: длинное имя пользователя в карточке (обрезка с … vs наезд на кнопку) */
const longNameEdge = (good: boolean) =>
  screen(12, 8, 216, 128, 12) +
  card(24, 28, 192, 64, 8) +
  circle(44, 60, 14, 'block') +
  (good
    ? text(66, 55, 'Александра Конст…', { size: 9.5, weight: 700, cls: 'ink' }) +
      text(66, 70, 'Дизайнер', { size: 8.5, cls: 'muted' }) +
      button(166, 48, 42, 24, 'Чат', 'secondary', 6)
    : text(66, 55, 'Александра Константинопольская', { size: 9.5, weight: 700, cls: 'danger' }) +
      text(66, 70, 'Дизайнер', { size: 8.5, cls: 'muted' }) +
      button(166, 48, 42, 24, 'Чат', 'secondary', 6)) +
  text(120, 114, good ? 'Truncate + отступ до кнопки' : 'Текст наехал на кнопку', { size: 8.5, cls: 'muted', anchor: 'middle' });

/** Локализация: немецкий/русский текст вылез за кнопку фиксированной ширины */
const localeOverflow = (good: boolean) =>
  screen(12, 8, 216, 134, 12) +
  title(24, 30, 'Настройки', 11.5) +
  text(24, 48, 'Локализация EN → RU / DE', { size: 8.5, cls: 'muted' }) +
  (good
    ? button(24, 68, 192, 32, 'Сохранить изменения') +
      text(120, 118, 'Кнопка тянется по тексту (Hug / min-width)', { size: 8, cls: 'success', anchor: 'middle' })
    : rect(60, 68, 100, 32, 'accent', 8) +
      text(110, 88, 'Сохранить изменения', { size: 10.5, weight: 600, cls: 'danger', anchor: 'middle' }) +
      text(120, 118, 'Фиксированная ширина сломалась', { size: 8, cls: 'danger', anchor: 'middle' }));

/** Все состояния кнопки в спеке для разработчика vs только Default */
const statesSpec = (complete: boolean) =>
  screen(12, 8, 216, 152, 12) +
  title(24, 28, 'Кнопка: состояния', 10.5) +
  (complete
    ? button(24, 40, 84, 24, 'Default') +
      button(124, 40, 84, 24, 'Hover') +
      `<rect x="21" y="75" width="90" height="30" rx="10" fill="none" class="wf-stroke-accent" stroke-width="2"/>` +
      button(24, 78, 84, 24, 'Focus') +
      button(124, 78, 84, 24, 'Disabled', 'disabled') +
      button(24, 116, 184, 24, 'Loading…', 'secondary')
    : button(56, 68, 128, 32, 'Default') +
      text(120, 122, 'Hover, Focus, Disabled, Loading — не описаны', { size: 7.5, cls: 'danger', anchor: 'middle' }));

/** Макет для разработчика с 3 забытыми edge cases (spot) */
const handoffSpot = () =>
  phone(20, 10, 280, 294, 'Уведомления') +
  // Зона 1: счётчик «1 240» не влезает в круглый бейдж
  card(36, 40, 248, 44, 8) +
  text(48, 66, 'Входящие сообщения', { size: 10, cls: 'ink' }) +
  circle(260, 62, 11, 'danger') +
  text(260, 65, '1240', { size: 8, weight: 700, cls: 'on-accent', anchor: 'middle' }) +
  // Зона 2: обрезанная картинка без aspect-ratio (искажена)
  card(36, 116, 248, 66, 8) +
  rect(46, 126, 74, 46, 'block', 6) +
  text(83, 152, 'Нет фото?', { size: 8, cls: 'danger', anchor: 'middle' }) +
  text(130, 142, 'Нет заглушки при ошибке', { size: 9, cls: 'ink' }) +
  text(130, 156, 'загрузки аватара', { size: 8.5, cls: 'muted' }) +
  // Зона 3: нет состояния загрузки у кнопки отправки
  button(36, 224, 248, 32, 'Отправить (нет состояния Loading)', 'secondary') +
  text(160, 274, 'Что показать при двойном тапе?', { size: 8, cls: 'muted', anchor: 'middle' });

/** Touch target на мобильном vs десктопная мелочь (hotspot) */
const mobileTouch = () =>
  phone(20, 10, 280, 208, 'Карточка') +
  card(36, 44, 248, 92, 8) +
  rect(46, 54, 68, 68, 'block', 6) +
  title(124, 70, 'Рюкзак City', 11) +
  text(124, 86, '4 500 ₽', { size: 10, weight: 700, cls: 'ink' }) +
  // Крошечный крестик 12×12 в углу карточки
  rect(264, 52, 12, 12, 'danger', 2) +
  icon('close', 265, 53, 10, 'stroke-on-accent') +
  text(160, 168, 'Крестик удаления 12×12 px —', { size: 9, cls: 'danger', anchor: 'middle' }) +
  text(160, 182, 'на телефоне промахиваются в карточку', { size: 8.5, cls: 'muted', anchor: 'middle' });

export const handoffResponsiveArt: Record<string, Illustration> = {
  'hr-grid-good': ill(240, 174, 'Тарифы на мобильном экране в одну колонку друг под другом', responsiveGrid(true)),
  'hr-grid-bad': ill(240, 174, 'Три сжатые колонки тарифов на узком мобильном экране', responsiveGrid(false)),
  'hr-name-good': ill(240, 144, 'Карточка с обрезкой длинного имени многоточием и отступом до кнопки', longNameEdge(true)),
  'hr-name-bad': ill(240, 144, 'Длинное имя пользователя наехало поверх кнопки «Чат»', longNameEdge(false)),
  'hr-locale-good': ill(240, 150, 'Кнопка с гибкой шириной, вмещающая длинный перевод', localeOverflow(true)),
  'hr-locale-bad': ill(240, 150, 'Текст перевода вылез за пределы кнопки фиксированной ширины', localeOverflow(false), {
    overflow: [54, 64, 112, 40],
  }),
  'hr-states-good': ill(240, 168, 'Спецификация кнопки со всеми состояниями: Default, Hover, Focus, Disabled, Loading', statesSpec(true)),
  'hr-states-bad': ill(240, 168, 'Спецификация кнопки только с одним состоянием Default', statesSpec(false)),
  'hr-spot': ill(
    320,
    314,
    'Макет с тремя забытыми edge cases: переполненный бейдж 1240, нет заглушки фото и нет состояния Loading у кнопки',
    handoffSpot(),
    {
      badge: [242, 46, 36, 32],
      fallback: [36, 116, 248, 66],
      loading: [32, 220, 256, 40],
    },
  ),
  'hr-touch-bad': ill(320, 228, 'Крошечный крестик 12×12 px в углу мобильной карточки', mobileTouch(), {
    tiny: [254, 44, 30, 30],
  }),
  'hr-safearea-good': ill(
    240,
    158,
    'Нижняя кнопка на iPhone поднята над домашним индикатором (safe-area-inset-bottom)',
    screen(12, 8, 216, 142, 16) +
      title(24, 30, 'Оплата', 11) +
      lines(24, 44, [156, 130], 10, 5) +
      button(24, 96, 192, 28, 'Оплатить 1 990 ₽') +
      // Home indicator iOS
      rect(84, 138, 72, 4, 'ink', 2),
  ),
  'hr-safearea-bad': ill(
    240,
    158,
    'Нижняя кнопка прижата в самый край и перекрыта системным индикатором iPhone',
    screen(12, 8, 216, 142, 16) +
      title(24, 30, 'Оплата', 11) +
      lines(24, 44, [156, 130], 10, 5) +
      button(24, 118, 192, 28, 'Оплатить 1 990 ₽') +
      // Home indicator прямо поверх кнопки!
      rect(84, 138, 72, 4, 'danger', 2),
  ),
  'hr-aspect-good': ill(
    240,
    144,
    'Карточка товара с заданным соотношением 16:9 и object-fit: cover без искажения пропорций',
    screen(12, 8, 216, 128, 12) +
      card(24, 20, 192, 102, 8) +
      rect(34, 28, 172, 62, 'block', 6) +
      circle(120, 59, 16, 'accent') +
      text(120, 108, 'aspect-ratio + cover · без искажений', { size: 8, cls: 'success', anchor: 'middle' }),
  ),
  'hr-aspect-bad': ill(
    240,
    144,
    'Картинка растянута по ширине без сохранения пропорций (сплющенный овал вместо круга)',
    screen(12, 8, 216, 128, 12) +
      card(24, 20, 192, 102, 8) +
      rect(34, 28, 172, 62, 'block', 6) +
      `<ellipse cx="120" cy="59" rx="34" ry="11" class="wf-danger"/>` +
      text(120, 108, 'Пропорции сломаны (stretched)', { size: 8, cls: 'danger', anchor: 'middle' }),
  ),
};

export const handoffResponsiveTrackArt: Record<string, Illustration> = {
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
