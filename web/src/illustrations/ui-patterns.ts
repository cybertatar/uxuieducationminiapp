import { button, card, circle, field, icon, ill, lines, path, rect, screen, scrim, text, title, type Illustration } from './kit';

const phone = (x: number, y: number, w: number, h: number, heading: string) =>
  screen(x, y, w, h) + icon('back', x + 10, y + 12, 14) + title(x + 32, y + 24, heading, 12);

/** Форма в 1 колонку vs 2 колонки */
const formCols = (single: boolean) =>
  screen(12, 8, 216, 166, 12) +
  title(26, 30, 'Доставка', 12) +
  (single
    ? field(26, 46, 188, 22, { label: 'Имя', value: 'Анна' }) +
      field(26, 84, 188, 22, { label: 'Телефон', value: '+7 912 345-67-89' }) +
      field(26, 122, 188, 22, { label: 'Город', value: 'Казань' })
    : field(26, 46, 88, 22, { label: 'Имя', value: 'Анна' }) +
      field(126, 46, 88, 22, { label: 'Фамилия', value: 'Иванова' }) +
      field(26, 84, 88, 22, { label: 'Телефон', value: '+7 912…' }) +
      field(126, 84, 88, 22, { label: 'Почта', value: 'a@ex…' }) +
      field(26, 122, 88, 22, { label: 'Город', value: 'Казань' }) +
      field(126, 122, 88, 22, { label: 'Индекс', value: '420000' }));

/** Преждевременная валидация (красная ошибка, пока человек ещё печатает) */
const prematureValidation = (good: boolean) =>
  screen(12, 8, 216, 134, 12) +
  title(26, 30, 'Вход', 12) +
  (good
    ? field(26, 52, 188, 26, { label: 'Электронная почта', value: 'ann', state: 'focus', caret: false }) +
      rect(52, 58, 1.5, 14, 'accent', 0.75) +
      text(26, 92, 'Проверим после ввода', { size: 8.5, cls: 'muted' })
    : field(26, 52, 188, 26, { label: 'Электронная почта', value: 'ann', state: 'error', hint: 'Неверный формат почты!' }));

/** Форма заказа с 3 проблемами: 2 колонки, плейсхолдер вместо лейбла и красная кнопка сброса рядом с оплатой */
const formSpot = () =>
  phone(20, 10, 280, 290, 'Оформление') +
  // Зона 1: 2 колонки с обрезанными полями
  field(36, 48, 118, 24, { label: 'Имя', value: 'Александ…' }) +
  field(166, 48, 118, 24, { label: 'Фамилия', value: 'Констант…' }) +
  // Зона 2: поле без лейбла, только плейсхолдер пропал после ввода
  field(36, 112, 248, 26, { value: '420012' }) +
  text(284, 150, 'Что это за цифры?', { size: 8, cls: 'muted', anchor: 'end' }) +
  // Обычное поле
  field(36, 174, 248, 26, { label: 'Комментарий (необязательно)', placeholder: 'Код домофона' }) +
  // Зона 3: кнопка «Очистить форму» того же веса рядом с «Оплатить»
  button(36, 236, 118, 32, 'Очистить', 'danger') +
  button(166, 236, 118, 32, 'Оплатить');

/** Фильтры: с активными чипами и сбросом vs скрытые без индикации */
const filtersView = (good: boolean) =>
  screen(12, 8, 216, 156, 12) +
  title(26, 30, 'Кроссовки', 12) +
  text(214, 30, 'Найдено: 18', { size: 8.5, cls: 'muted', anchor: 'end' }) +
  (good
    ? rect(26, 40, 56, 20, 'accent', 10) +
      text(50, 53, '42 ×', { size: 8.5, weight: 600, cls: 'on-accent', anchor: 'middle' }) +
      rect(88, 40, 68, 20, 'accent', 10) +
      text(122, 53, 'Чёрные ×', { size: 8.5, weight: 600, cls: 'on-accent', anchor: 'middle' }) +
      text(164, 53, 'Сбросить', { size: 8.5, cls: 'accent' }) +
      card(26, 70, 88, 76, 8) +
      card(126, 70, 88, 76, 8) +
      rect(34, 78, 72, 34, 'block', 6) +
      rect(134, 78, 72, 34, 'block', 6) +
      lines(34, 120, [56, 40], 9, 4) +
      lines(134, 120, [62, 36], 9, 4)
    : button(26, 40, 84, 20, 'Фильтры', 'secondary', 10) +
      card(26, 70, 88, 76, 8) +
      card(126, 70, 88, 76, 8) +
      rect(34, 78, 72, 34, 'block', 6) +
      rect(134, 78, 72, 34, 'block', 6) +
      lines(34, 120, [56, 40], 9, 4) +
      lines(134, 120, [62, 36], 9, 4));

/** Таблица: текст по левому краю, числа по правому vs всё по центру */
const tableAlign = (good: boolean) => {
  const rows: [string, string][] = [
    ['Футболка', '1 990 ₽'],
    ['Куртка', '12 400 ₽'],
    ['Носки', '490 ₽'],
  ];
  return (
    screen(12, 8, 216, 138, 12) +
    text(good ? 26 : 64, 30, 'Товар', { size: 9, weight: 700, cls: 'muted', anchor: good ? 'start' : 'middle' }) +
    text(good ? 212 : 176, 30, 'Цена', { size: 9, weight: 700, cls: 'muted', anchor: good ? 'end' : 'middle' }) +
    path('M24 38H216', 'divider') +
    rows
      .map(([name, price], i) => {
        const y = 58 + i * 26;
        return (
          text(good ? 26 : 64, y, name, { size: 10, cls: 'ink', anchor: good ? 'start' : 'middle' }) +
          text(good ? 212 : 176, y, price, { size: 10, weight: 600, cls: 'ink', anchor: good ? 'end' : 'middle' }) +
          path(`M24 ${y + 10}H216`, 'divider')
        );
      })
      .join('')
  );
};

/** Скелетон vs пустой экран со спиннером */
const loadingSkeleton = (skeleton: boolean) =>
  screen(12, 8, 216, 152, 12) +
  title(26, 30, 'Лента', 12) +
  (skeleton
    ? [0, 1].map((i) => {
        const y = 44 + i * 52;
        return card(26, y, 188, 44, 8) + circle(46, y + 22, 12, 'block') + lines(66, y + 14, [110, 74], 12, 5);
      }).join('')
    : circle(120, 92, 14, 'block') +
      path('M134 92A14 14 0 1 1 120 78', 'stroke-accent') +
      text(120, 124, 'Загрузка…', { size: 9, cls: 'muted', anchor: 'middle' }));

/** Модалка поверх модалки (hotspot) */
const nestedModal = () =>
  phone(20, 10, 280, 224, 'Настройки') +
  scrim(20, 10, 280, 224, 14) +
  card(36, 38, 248, 168, 10) +
  title(50, 60, 'Редактировать адрес', 11) +
  field(50, 72, 220, 22, { value: 'ул. Ленина, 14' }) +
  // Вторая модалка поверх первой!
  scrim(36, 38, 248, 168, 10) +
  card(58, 76, 204, 104, 10) +
  title(72, 98, 'Уточнить подъезд?', 11) +
  text(72, 114, 'Откроется ещё одно окно.', { size: 8.5 }) +
  button(72, 134, 82, 26, 'Отмена', 'secondary') +
  button(162, 134, 86, 26, 'Открыть');

/** Онбординг: 6 слайдов карусели до входа vs контекстная подсказка в деле */
const onboardingStyle = (contextual: boolean) =>
  screen(12, 8, 216, 162, 12) +
  (contextual
    ? title(26, 30, 'Задачи', 12) +
      card(26, 42, 188, 34, 8) +
      text(36, 62, 'Купить молоко', { size: 10, cls: 'ink' }) +
      // Контекстный тултип у кнопки +
      card(54, 92, 148, 36, 8) +
      text(64, 108, 'Нажмите +, чтобы создать', { size: 8.5, cls: 'ink' }) +
      text(64, 120, 'первую задачу', { size: 8.5, cls: 'muted' }) +
      circle(196, 146, 14, 'accent') +
      icon('plus', 189, 139, 14, 'stroke-on-accent')
    : rect(66, 26, 108, 52, 'block', 10) +
      text(120, 96, 'Добро пожаловать!', { size: 11, weight: 700, cls: 'ink', anchor: 'middle' }) +
      text(120, 110, 'Удобный трекер задач 1/6', { size: 8.5, cls: 'muted', anchor: 'middle' }) +
      [0, 1, 2, 3, 4, 5].map((i) => circle(88 + i * 12, 124, 2.5, i === 0 ? 'accent' : 'block')).join('') +
      button(26, 136, 188, 24, 'Далее'));

/** Бесконечный скролл, из-за которого невозможно добраться до футера */
const infiniteFooter = () =>
  phone(20, 10, 280, 232, 'Каталог') +
  [0, 1, 2].map((i) => {
    const y = 42 + i * 44;
    return card(36, y, 248, 36, 8) + rect(44, y + 6, 24, 24, 'block', 4) + lines(76, y + 12, [120, 80], 10, 4);
  }).join('') +
  text(160, 184, 'Подгружаем ещё 40 товаров…', { size: 8.5, cls: 'accent', anchor: 'middle' }) +
  rect(36, 198, 248, 30, 'block', 6) +
  text(160, 217, 'Контакты · Возврат · Доставка (убегает вниз)', { size: 8, cls: 'muted', anchor: 'middle' });

/** Поиск с автодополнением и историей vs пустое поле без подсказок */
const searchAssist = (good: boolean) =>
  screen(12, 8, 216, 152, 12) +
  field(26, 22, 188, 26, { value: 'науш', state: 'focus' }) +
  (good
    ? card(26, 54, 188, 92, 8) +
      text(36, 72, 'наушники беспроводные', { size: 9.5, cls: 'ink' }) +
      path('M34 82H206', 'divider') +
      text(36, 98, 'наушники для бега', { size: 9.5, cls: 'ink' }) +
      path('M34 108H206', 'divider') +
      text(36, 124, 'наушники с шумоподавлением', { size: 9.5, cls: 'ink' })
    : text(120, 100, 'Нажмите Enter для поиска', { size: 9, cls: 'muted', anchor: 'middle' }));

/** Пустое состояние с действием (good) vs пустой белый экран (bad) */
const emptyState = (good: boolean) =>
  screen(12, 8, 216, 152, 12) +
  title(26, 30, 'Избранное', 12) +
  (good
    ? icon('heart', 108, 52, 24, 'stroke-accent') +
      text(120, 92, 'Пока пусто', { size: 11, weight: 700, cls: 'ink', anchor: 'middle' }) +
      text(120, 106, 'Сохраняйте товары сердечком', { size: 8.5, cls: 'muted', anchor: 'middle' }) +
      button(48, 118, 144, 24, 'Перейти в каталог')
    : text(120, 92, 'Нет данных', { size: 10, cls: 'muted', anchor: 'middle' }));

/** Страница каталога с 3 проблемами паттернов */
const catalogSpot = () =>
  phone(20, 10, 280, 286, 'Каталог') +
  // Зона 1: непонятно, какие фильтры включены, а список почти пустой
  button(36, 40, 112, 24, 'Фильтры (4)', 'secondary', 8) +
  text(284, 56, 'Сброса нет', { size: 8, cls: 'muted', anchor: 'end' }) +
  // Зона 2: бесконечный спиннер поверх всей карточки без скелетона
  card(36, 96, 248, 66, 8) +
  circle(160, 129, 14, 'block') +
  path('M174 129A14 14 0 1 1 160 115', 'stroke-accent') +
  // Зона 3: 5 кнопок пагинации с крошечными номерами и без «Дальше»
  text(160, 232, '1  2  3  4  5  6  7  8  9  10  11  12', { size: 8, cls: 'ink', anchor: 'middle' }) +
  text(160, 248, 'Нет текущей страницы и кнопок Назад/Вперёд', { size: 7.5, cls: 'muted', anchor: 'middle' });

export const uiPatternsArt: Record<string, Illustration> = {
  'up-form-1col': ill(240, 182, 'Форма доставки в одну колонку', formCols(true)),
  'up-form-2col': ill(240, 182, 'Форма доставки в две колонки с обрезанными значениями', formCols(false)),
  'up-val-good': ill(240, 150, 'Поле почты в фокусе без преждевременной ошибки во время ввода', prematureValidation(true)),
  'up-val-bad': ill(240, 150, 'Поле почты с красной ошибкой уже после трёх введённых букв', prematureValidation(false)),
  'up-form-spot': ill(
    320,
    310,
    'Форма оформления с тремя ошибками: две колонки, поле без лейбла и красная кнопка «Очистить» рядом с «Оплатить»',
    formSpot(),
    {
      twocol: [32, 38, 256, 40],
      nolabel: [32, 108, 256, 44],
      reset: [32, 230, 126, 44],
    },
  ),
  'up-filters-good': ill(240, 172, 'Каталог с чипами активных фильтров и кнопкой «Сбросить»', filtersView(true)),
  'up-filters-bad': ill(240, 172, 'Каталог со скрытыми фильтрами без индикации активных', filtersView(false)),
  'up-table-good': ill(240, 154, 'Таблица с текстом по левому краю и ценами по правому', tableAlign(true)),
  'up-table-bad': ill(240, 154, 'Таблица со всеми колонками по центру', tableAlign(false)),
  'up-loading-skeleton': ill(240, 168, 'Скелетон-загрузка, повторяющая форму карточек ленты', loadingSkeleton(true)),
  'up-loading-spinner': ill(240, 168, 'Пустой экран со спиннером по центру', loadingSkeleton(false)),
  'up-nested-modal': ill(320, 244, 'Модальное окно, открытое поверх другого модального окна', nestedModal(), {
    nested: [54, 72, 212, 112],
  }),
  'up-onboard-context': ill(240, 178, 'Контекстная подсказка рядом с кнопкой добавления задачи', onboardingStyle(true)),
  'up-onboard-carousel': ill(240, 178, 'Карусель онбординга из 6 экранов до показа интерфейса', onboardingStyle(false)),
  'up-infinite-footer': ill(320, 252, 'Бесконечная лента, из-за которой футер постоянно уезжает вниз', infiniteFooter(), {
    footer: [32, 194, 256, 38],
  }),
  'up-search-good': ill(240, 168, 'Поиск с выпадающими подсказками автодополнения', searchAssist(true)),
  'up-search-bad': ill(240, 168, 'Поиск без подсказок до нажатия Enter', searchAssist(false)),
  'up-empty-good': ill(240, 168, 'Пустой экран «Избранное» с объяснением и кнопкой перехода в каталог', emptyState(true)),
  'up-empty-bad': ill(240, 168, 'Пустой экран с одинокой подписью «Нет данных»', emptyState(false)),
  'up-catalog-spot': ill(
    320,
    306,
    'Страница каталога с тремя проблемами: скрытые фильтры без сброса, пустой спиннер и неудобная пагинация',
    catalogSpot(),
    {
      filters: [32, 36, 256, 34],
      spinner: [32, 92, 256, 74],
      pager: [32, 218, 256, 40],
    },
  ),
  'up-toast-good': ill(
    240,
    148,
    'Ненавязчивый тост «Сохранено» внизу экрана без блокировки работы',
    screen(12, 8, 216, 132, 12) +
      title(24, 30, 'Заметка', 11.5) +
      lines(24, 44, [168, 152, 130], 11, 5) +
      rect(24, 96, 192, 30, 'toast', 8) +
      text(36, 115, 'Изменения сохранены', { size: 9, cls: 'inverse' }),
  ),
  'up-toast-bad': ill(
    240,
    148,
    'Модальное окно «Сохранено! Нажмите ОК» после каждого сохранения',
    screen(12, 8, 216, 132, 12) +
      scrim(12, 8, 216, 132, 12) +
      card(40, 32, 160, 84, 10) +
      text(120, 56, 'Сохранено!', { size: 11, weight: 700, cls: 'ink', anchor: 'middle' }) +
      text(120, 72, 'Нажмите ОК, чтобы продолжить', { size: 8, cls: 'muted', anchor: 'middle' }) +
      button(70, 84, 100, 24, 'ОК'),
  ),
  'up-stepper-good': ill(
    240,
    152,
    'Длинное оформление разбито на 3 понятных шага: Доставка, Адрес, Оплата',
    screen(12, 8, 216, 136, 12) +
      [0, 1, 2]
        .map((i) => {
          const cx = 44 + i * 76;
          return (
            circle(cx, 30, 9, i === 0 ? 'success' : i === 1 ? 'accent' : 'block') +
            text(cx, 33.5, i === 0 ? '✓' : String(i + 1), { size: 8.5, weight: 700, cls: i < 2 ? 'on-accent' : 'ink', anchor: 'middle' }) +
            text(cx, 50, ['Доставка', 'Адрес', 'Оплата'][i], { size: 8, cls: i === 1 ? 'ink' : 'muted', anchor: 'middle' })
          );
        })
        .join('') +
      field(24, 68, 192, 24, { label: 'Улица и дом', value: 'ул. Баумана, 12' }) +
      button(24, 106, 192, 26, 'К оплате →'),
  ),
  'up-prog-disc-good': ill(
    240,
    152,
    'Прогрессивное раскрытие: базовые настройки открыты, редкие спрятаны под «Дополнительно»',
    screen(12, 8, 216, 136, 12) +
      title(24, 30, 'Экспорт файла', 11) +
      field(24, 46, 192, 24, { label: 'Формат', value: 'PNG · 2x' }) +
      card(24, 80, 192, 22, 6) +
      text(34, 94, '▸ Дополнительные настройки (цвет, DPI)', { size: 8, cls: 'accent' }) +
      button(24, 110, 192, 24, 'Скачать'),
  ),
  'up-prog-disc-bad': ill(
    240,
    152,
    'Все 12 редких настроек экспорта вывалены на один экран сразу',
    screen(12, 8, 216, 136, 12) +
      title(24, 28, 'Экспорт файла', 11) +
      [0, 1, 2, 3, 4]
        .map((i) => rect(24, 36 + i * 16, 90, 11, 'block', 3) + rect(122, 36 + i * 16, 94, 11, 'block', 3))
        .join('') +
      button(24, 120, 192, 18, 'Скачать'),
  ),
};

export const uiPatternsTrackArt: Record<string, Illustration> = {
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
