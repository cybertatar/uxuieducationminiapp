import { button, card, circle, icon, ill, lines, path, rect, screen, text, title, type Illustration } from './kit';

const phone = (x: number, y: number, w: number, h: number, heading: string) =>
  screen(x, y, w, h) + icon('back', x + 10, y + 12, 14) + title(x + 32, y + 24, heading, 12);

/** Хлебные крошки: с понятным путём vs без ориентиров */
const breadcrumbs = (good: boolean) =>
  screen(12, 8, 216, 144, 12) +
  (good
    ? text(24, 30, 'Каталог  ›  Обувь  ›  Кроссовки', { size: 8.5, cls: 'accent' }) +
      title(24, 52, 'Кроссовки для бега', 12) +
      card(24, 64, 192, 72, 8) +
      lines(34, 78, [140, 110, 80], 12, 5)
    : title(24, 34, 'Кроссовки для бега', 12) +
      text(24, 50, 'Где я нахожусь? Как вернуться в «Обувь»?', { size: 8, cls: 'muted' }) +
      card(24, 64, 192, 72, 8) +
      lines(34, 78, [140, 110, 80], 12, 5));

/** Широкая и неглубокая иерархия vs слишком глубокое дерево (6 кликов) */
const hierarchyDepth = (balanced: boolean) =>
  screen(12, 8, 216, 150, 12) +
  rect(80, 20, 80, 22, 'accent', 6) +
  text(120, 34, 'Главная', { size: 9, weight: 600, cls: 'on-accent', anchor: 'middle' }) +
  (balanced
    ? path('M120 42V56M48 56H192M48 56V68M120 56V68M192 56V68', 'stroke', 'fill="none"') +
      [
        [20, 'Каталог'],
        [92, 'Доставка'],
        [164, 'Помощь'],
      ]
        .map(([x, lbl]) => rect(x as number, 68, 56, 22, 'block', 5) + text((x as number) + 28, 82, lbl as string, { size: 8, cls: 'ink', anchor: 'middle' }))
        .join('') +
      text(120, 116, '2–3 уровня · 5–7 разделов', { size: 8.5, cls: 'success', anchor: 'middle' }) +
      text(120, 132, 'Быстрый путь к товару', { size: 8, cls: 'muted', anchor: 'middle' })
    : path('M120 42V54M120 72V82M120 100V110', 'stroke', 'fill="none"') +
      rect(76, 54, 88, 18, 'block', 4) +
      text(120, 66, 'Товары →', { size: 8, cls: 'ink', anchor: 'middle' }) +
      rect(76, 82, 88, 18, 'block', 4) +
      text(120, 94, 'Для дома →', { size: 8, cls: 'ink', anchor: 'middle' }) +
      rect(76, 110, 88, 18, 'danger', 4) +
      text(120, 122, 'Уровень 6…', { size: 8, cls: 'on-accent', anchor: 'middle' }));

/** Ярлыки меню: понятные пользователю vs внутренний жаргон компании */
const navLabels = (clear: boolean) =>
  screen(12, 8, 216, 148, 12) +
  title(24, 30, 'Личный кабинет', 11.5) +
  (clear
    ? ['Мои заказы', 'Возврат товара', 'Способы оплаты', 'Помощь']
    : ['Реестр транзакций', 'Рекламации SLA', 'Биллинг-шлюз', 'Тикет-деск']
  )
    .map((lbl, i) => {
      const y = 44 + i * 24;
      return card(24, y, 192, 20, 5) + text(34, y + 13, lbl, { size: 9, cls: 'ink' }) + icon('chevron', 198, y + 4, 12);
    })
    .join('');

/** Подсветка текущего раздела в навигации (active state) */
const navActiveState = (good: boolean) =>
  screen(12, 8, 216, 136, 12) +
  rect(20, 20, 68, 112, 'block', 8) +
  ['Обзор', 'Задачи', 'Команда', 'Отчёты']
    .map((lbl, i) => {
      const y = 32 + i * 24;
      const active = good && i === 1;
      return (
        (active ? rect(24, y - 4, 60, 18, 'accent', 5) : '') +
        text(32, y + 8, lbl, { size: 8.5, weight: active ? 700 : 400, cls: active ? 'on-accent' : 'ink' })
      );
    })
    .join('') +
  title(100, 38, 'Задачи', 12) +
  lines(100, 52, [104, 88, 96, 70], 12, 5);

/** Страница сайта с 3 ошибками информационной архитектуры (spot) */
const iaSiteSpot = () =>
  phone(20, 10, 280, 294, 'Портал') +
  // Зона 1: нет подсветки текущего пункта в меню и 2 одинаковых названия
  rect(32, 40, 256, 26, 'block', 6) +
  text(44, 57, 'Услуги   Сервисы   Разное   Прочее', { size: 8.5, cls: 'ink' }) +
  // Зона 2: сломанные хлебные крошки (нет родителя, только «Главная > Товар»)
  text(36, 114, 'Главная › 84920-item-sku', { size: 8.5, cls: 'danger' }) +
  text(36, 128, 'Пропущены категории и показан технический ID', { size: 7.5, cls: 'muted' }) +
  // Зона 3: свалка «Прочее» на 9 несвязанных ссылок
  card(36, 184, 248, 86, 8) +
  text(46, 202, 'Раздел «Прочее»:', { size: 9.5, weight: 700, cls: 'ink' }) +
  text(46, 218, 'Оплата · Вакансии · Возврат · Пресса', { size: 8.5, cls: 'muted' }) +
  text(46, 234, 'Карта офисов · Договор · Блог · API', { size: 8.5, cls: 'muted' }) +
  text(46, 252, 'Смешаны несвязанные задачи', { size: 8, cls: 'danger' });

/** Карточная сортировка (схема) */
const cardSorting = () =>
  screen(12, 8, 296, 148, 12) +
  title(26, 30, 'Открытая карточная сортировка', 11) +
  [
    [24, 'Группа А', ['Доставка', 'Самовывоз']],
    [116, 'Группа Б', ['Оплата', 'Возврат']],
    [208, 'Группа В', ['Скидки', 'Бонусы']],
  ]
    .map(([x, heading, items]) => {
      const gx = x as number;
      return (
        card(gx, 44, 82, 94, 8) +
        text(gx + 41, 60, heading as string, { size: 8.5, weight: 700, cls: 'accent', anchor: 'middle' }) +
        (items as string[])
          .map((it, idx) => rect(gx + 8, 70 + idx * 28, 66, 20, 'block', 4) + text(gx + 41, 83 + idx * 28, it, { size: 8, cls: 'ink', anchor: 'middle' }))
          .join('')
      );
    })
    .join('');

/** Повторяющиеся синонимы в навигации (hotspot) */
const iaDuplicateNav = () =>
  phone(20, 10, 280, 210, 'Магазин') +
  rect(34, 46, 252, 34, 'block', 8) +
  text(62, 67, 'Каталог', { size: 9, cls: 'ink', anchor: 'middle' }) +
  text(122, 67, 'Товары', { size: 9, weight: 700, cls: 'danger', anchor: 'middle' }) +
  text(184, 67, 'Скидки', { size: 9, cls: 'ink', anchor: 'middle' }) +
  text(244, 67, 'Акции', { size: 9, weight: 700, cls: 'danger', anchor: 'middle' }) +
  card(34, 96, 252, 92, 8) +
  text(46, 118, 'Куда нажать, чтобы найти кроссовки', { size: 9.5, cls: 'ink' }) +
  text(46, 134, 'со скидкой? В «Каталог», «Товары»,', { size: 9.5, cls: 'ink' }) +
  text(46, 150, '«Скидки» или «Акции»?', { size: 9.5, cls: 'muted' });

export const infoArchitectureArt: Record<string, Illustration> = {
  'ia-crumbs-good': ill(240, 160, 'Страница товара с хлебными крошками «Каталог › Обувь › Кроссовки»', breadcrumbs(true)),
  'ia-crumbs-bad': ill(240, 160, 'Страница товара без хлебных крошек и пути возврата', breadcrumbs(false)),
  'ia-depth-good': ill(240, 166, 'Сбалансированная структура сайта в 2–3 уровня', hierarchyDepth(true)),
  'ia-depth-bad': ill(240, 166, 'Слишком глубокое дерево разделов в 6 кликов', hierarchyDepth(false)),
  'ia-labels-good': ill(240, 164, 'Меню личного кабинета на языке пользователя', navLabels(true)),
  'ia-labels-bad': ill(240, 164, 'Меню личного кабинета с внутренним жаргоном', navLabels(false)),
  'ia-active-good': ill(240, 152, 'Боковое меню с чётко подсвеченным активным разделом «Задачи»', navActiveState(true)),
  'ia-active-bad': ill(240, 152, 'Боковое меню без подсветки текущего раздела', navActiveState(false)),
  'ia-site-spot': ill(
    320,
    314,
    'Страница с тремя ошибками ИА: синонимы в меню, сломанные крошки с ID и свалка «Прочее»',
    iaSiteSpot(),
    {
      nav: [28, 36, 264, 34],
      crumbs: [28, 102, 264, 36],
      misc: [28, 180, 264, 94],
    },
  ),
  'ia-card-sort': ill(320, 164, 'Схема открытой карточной сортировки с тремя группами карточек', cardSorting()),
  'ia-dup-nav': ill(320, 230, 'Верхнее меню с пересекающимися пунктами «Каталог / Товары» и «Скидки / Акции»', iaDuplicateNav(), {
    dup: [30, 42, 260, 42],
  }),
  'ia-mega-good': ill(
    240,
    154,
    'Структурированное мегаменю с 3 колонками и заголовками групп',
    screen(12, 8, 216, 138, 12) +
      rect(20, 20, 200, 20, 'block', 5) +
      text(30, 33, 'Одежда ▾   Обувь   Спорт', { size: 8.5, weight: 700, cls: 'ink' }) +
      card(20, 44, 200, 92, 8) +
      text(30, 60, 'Верх', { size: 8.5, weight: 700, cls: 'accent' }) +
      text(30, 74, 'Куртки', { size: 8, cls: 'ink' }) +
      text(30, 88, 'Худи', { size: 8, cls: 'ink' }) +
      text(30, 102, 'Футболки', { size: 8, cls: 'ink' }) +
      text(96, 60, 'Низ', { size: 8.5, weight: 700, cls: 'accent' }) +
      text(96, 74, 'Джинсы', { size: 8, cls: 'ink' }) +
      text(96, 88, 'Брюки', { size: 8, cls: 'ink' }) +
      text(96, 102, 'Шорты', { size: 8, cls: 'ink' }) +
      text(158, 60, 'Обувь', { size: 8.5, weight: 700, cls: 'accent' }) +
      text(158, 74, 'Кроссовки', { size: 8, cls: 'ink' }) +
      text(158, 88, 'Ботинки', { size: 8, cls: 'ink' }),
  ),
  'ia-mega-bad': ill(
    240,
    154,
    'Длинное выпадающее меню со скроллом и вложенными подменю вправо',
    screen(12, 8, 216, 138, 12) +
      rect(20, 20, 200, 20, 'block', 5) +
      text(30, 33, 'Каталог ▾', { size: 8.5, weight: 700, cls: 'ink' }) +
      card(20, 44, 92, 92, 6) +
      text(28, 58, 'Одежда ▸', { size: 8, cls: 'ink' }) +
      text(28, 72, 'Обувь ▸', { size: 8, cls: 'danger' }) +
      text(28, 86, 'Спорт ▸', { size: 8, cls: 'ink' }) +
      text(28, 100, 'Дом ▸', { size: 8, cls: 'ink' }) +
      text(28, 114, '↓ ещё 24…', { size: 7.5, cls: 'muted' }) +
      card(116, 62, 98, 56, 6) +
      text(124, 78, 'Подменю 3 ур. ▸', { size: 8, cls: 'danger' }) +
      text(124, 96, 'Легко сорвать мышь', { size: 7.5, cls: 'muted' }),
  ),
  'ia-mobile-tabs-good': ill(
    240,
    154,
    'Мобильная навигация: 4 главных раздела видны внизу сразу без гамбургера',
    screen(12, 8, 216, 138, 12) +
      title(24, 30, 'Каталог', 11.5) +
      lines(24, 44, [156, 120, 140], 11, 5) +
      path('M12 104H228', 'divider') +
      ['Главная', 'Каталог', 'Корзина', 'Профиль']
        .map((lbl, i) => text(39 + i * 54, 128, lbl, { size: 7.5, weight: i === 1 ? 700 : 400, cls: i === 1 ? 'accent' : 'muted', anchor: 'middle' }))
        .join(''),
  ),
  'ia-mobile-tabs-bad': ill(
    240,
    154,
    'Все основные разделы мобильного приложения спрятаны в кнопку «гамбургер»',
    screen(12, 8, 216, 138, 12) +
      icon('menu', 22, 18, 14, 'stroke-danger') +
      title(44, 30, 'Магазин', 11.5) +
      lines(24, 48, [156, 120, 140], 11, 5) +
      text(120, 120, 'Все разделы спрятаны в ☰', { size: 8.5, cls: 'danger', anchor: 'middle' }),
  ),
};

export const infoArchitectureTrackArt: Record<string, Illustration> = {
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
