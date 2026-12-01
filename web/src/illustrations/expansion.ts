import { button, card, circle, field, icon, ill, lines, path, rect, screen, scrim, tabbar, text, title, type Illustration } from './kit';

const phone = (x: number, y: number, w: number, h: number, heading: string) =>
  screen(x, y, w, h) + icon('back', x + 10, y + 12, 14) + title(x + 32, y + 24, heading, 12);

// ============================================================
// VISUAL DESIGN
// ============================================================

/** Оптическое выравнивание треугольника Play в круге */
const opticalPlay = (optical: boolean) =>
  screen(12, 8, 216, 134, 12) +
  circle(120, 74, 34, 'accent') +
  // Геометрический центр треугольника выглядит смещённым влево; оптический — +3px вправо
  path(
    optical ? 'M111 58l26 16-26 16z' : 'M107 58l26 16-26 16z',
    'on-accent',
  ) +
  text(120, 128, optical ? 'Сдвиг +3 px по массе' : 'Строго по геометрическому центру', { size: 8.5, cls: 'muted', anchor: 'middle' });

/** Вложенное скругление: R_inner = R_outer - padding vs одинаковый радиус */
const nestedRadius = (correct: boolean) =>
  screen(12, 8, 216, 134, 12) +
  rect(40, 26, 160, 82, 'block', 22) +
  rect(52, 38, 136, 58, 'accent', correct ? 10 : 22) +
  text(120, 71, 'Вложенный блок', { size: 10, weight: 600, cls: 'on-accent', anchor: 'middle' }) +
  text(120, 126, correct ? 'R = 22 − 12 = 10 px' : 'Оба радиуса 22 px', { size: 8.5, cls: 'muted', anchor: 'middle' });

/** Две равнозначные акцентные кнопки рядом (конфликт иерархии) */
const doubleCta = (fixed: boolean) =>
  screen(12, 8, 216, 144, 12) +
  title(26, 32, 'Подписка Pro', 12) +
  text(26, 48, '499 ₽/мес · всё включено', { size: 9, cls: 'muted' }) +
  lines(26, 62, [160, 140], 10, 5) +
  button(26, 98, 88, 30, 'Отмена', fixed ? 'secondary' : 'primary') +
  button(126, 98, 88, 30, 'Оформить', 'primary');

/** Экран профиля с 3 ошибками визуального дизайна (spot) */
const profileSpot = () =>
  phone(20, 10, 280, 294, 'Профиль') +
  // Зона 1: длинный биографический абзац по центру
  text(160, 56, 'Привет! Я продуктовый дизайнер из Казани,', { size: 8.5, cls: 'ink', anchor: 'middle' }) +
  text(160, 68, 'люблю проектировать мобильные сервисы,', { size: 8.5, cls: 'ink', anchor: 'middle' }) +
  text(160, 80, 'дизайн-системы и проводить интервью.', { size: 8.5, cls: 'ink', anchor: 'middle' }) +
  // Зона 2: сломанная группировка (подпись ближе к чужому блоку)
  text(36, 124, 'Электронная почта', { size: 9, cls: 'muted' }) +
  text(36, 152, 'anna@design.ru', { size: 11, weight: 700, cls: 'ink' }) +
  text(36, 165, 'Телефон', { size: 9, cls: 'muted' }) +
  text(36, 194, '+7 912 345-67-89', { size: 11, weight: 700, cls: 'ink' }) +
  // Зона 3: две одинаковые акцентные кнопки
  button(36, 240, 118, 32, 'Выйти', 'primary') +
  button(166, 240, 118, 32, 'Сохранить', 'primary');

// ============================================================
// UX LAWS
// ============================================================

/** Чанкинг номера карты: 4×4 vs 16 цифр подряд */
const cardChunking = (chunked: boolean) =>
  screen(12, 8, 216, 134, 12) +
  title(26, 30, 'Оплата картой', 11.5) +
  field(26, 52, 188, 28, {
    label: 'Номер карты',
    value: chunked ? '4276  3800  1920  4412' : '4276380019204412',
    state: 'focus',
  }) +
  button(26, 94, 188, 26, 'Оплатить');

/** Закон общей области: карточки в рамках vs сплошной список вперемешку */
const commonRegion = (good: boolean) =>
  screen(12, 8, 216, 148, 12) +
  (good
    ? card(24, 22, 192, 52, 8) +
      text(34, 40, 'Доставка курьером', { size: 10, weight: 700, cls: 'ink' }) +
      text(34, 56, 'Завтра · 290 ₽', { size: 9, cls: 'muted' }) +
      card(24, 84, 192, 52, 8) +
      text(34, 102, 'Пункт выдачи', { size: 10, weight: 700, cls: 'ink' }) +
      text(34, 118, 'Послезавтра · Бесплатно', { size: 9, cls: 'muted' })
    : text(30, 38, 'Доставка курьером', { size: 10, weight: 700, cls: 'ink' }) +
      text(30, 56, 'Завтра · 290 ₽', { size: 9, cls: 'muted' }) +
      text(30, 74, 'Пункт выдачи', { size: 10, weight: 700, cls: 'ink' }) +
      text(30, 92, 'Послезавтра · Бесплатно', { size: 9, cls: 'muted' }) +
      text(30, 110, 'Экспресс за 2 часа', { size: 10, weight: 700, cls: 'ink' }) +
      text(30, 128, 'Сегодня · 590 ₽', { size: 9, cls: 'muted' }));

/** Закон единообразной связанности: шаги соединены линией vs висят отдельно */
const uniformConnected = (connected: boolean) =>
  screen(12, 8, 216, 124, 12) +
  title(26, 30, 'Статус заказа', 11.5) +
  (connected ? path('M46 68H194', 'stroke-accent', 'stroke-width="2"') : '') +
  [46, 120, 194]
    .map((cx, i) =>
      circle(cx, 68, 10, i < 2 ? 'accent' : 'block') +
      text(cx, 94, ['Принят', 'В пути', 'Доставлен'][i], { size: 8.5, cls: i < 2 ? 'ink' : 'muted', anchor: 'middle' }),
    )
    .join('');

/** Бритва Оккама: чистый экран поиска vs перегруженный 6 виджетами */
const occamScreen = (simple: boolean) =>
  screen(12, 8, 216, 148, 12) +
  title(26, 30, 'Авиабилеты', 11.5) +
  field(26, 44, 188, 24, { placeholder: 'Куда летим?' }) +
  (simple
    ? button(26, 78, 188, 28, 'Найти билеты') +
      text(26, 126, 'Популярные: Сочи · Казань · Стамбул', { size: 8, cls: 'muted' })
    : rect(26, 74, 88, 18, 'block', 4) +
      rect(126, 74, 88, 18, 'block', 4) +
      rect(26, 98, 58, 18, 'block', 4) +
      rect(90, 98, 58, 18, 'block', 4) +
      rect(154, 98, 60, 18, 'block', 4) +
      button(26, 122, 188, 22, 'Искать со скидкой 14 параметров'));

// ============================================================
// UX WRITING
// ============================================================

/** Сообщение об ошибке в форме: человечное vs сухой код */
const formErrorCopy = (good: boolean) =>
  screen(12, 8, 216, 142, 12) +
  title(26, 30, 'Новый пароль', 11.5) +
  field(26, 52, 188, 26, {
    label: 'Пароль',
    value: 'qwerty',
    state: 'error',
    hint: good ? 'Добавьте ещё 2 символа и цифру' : 'Ошибка валидации: INVALID_PWD_04',
  }) +
  button(26, 104, 188, 26, 'Сохранить');

/** Модалка удаления с 3 текстовыми ошибками (spot) */
const modalWritingSpot = () =>
  phone(20, 10, 280, 290, 'Проект') +
  scrim(20, 10, 280, 290, 14) +
  card(36, 42, 248, 216, 12) +
  // Зона 1: расплывчатый заголовок «Вы уверены?»
  title(50, 68, 'Вы уверены?', 13) +
  // Зона 2: канцелярит и обвинение пользователя
  text(50, 120, 'Осуществление данной операции', { size: 9, cls: 'ink' }) +
  text(50, 134, 'приведёт к безвозвратной утрате', { size: 9, cls: 'ink' }) +
  text(50, 148, 'сущности по вашей вине.', { size: 9, cls: 'ink' }) +
  // Зона 3: неоднозначные кнопки «ОК» и «Отмена»
  button(50, 206, 104, 30, 'Отмена', 'secondary') +
  button(166, 206, 104, 30, 'ОК', 'danger');

// ============================================================
// APPLE HIG & MATERIAL DESIGN 3
// ============================================================

/** iOS Tab Bar: 4 вкладки с подписями vs 7 тесных иконок без подписей */
const higTabbar = (good: boolean) =>
  screen(12, 8, 216, 142, 12) +
  title(26, 32, 'Главная', 12) +
  lines(26, 46, [160, 130], 10, 5) +
  (good
    ? path('M12 104H228', 'divider') +
      [
        ['home', 'Главная'],
        ['search', 'Поиск'],
        ['heart', 'Сохр.'],
        ['user', 'Профиль'],
      ]
        .map(([ic, lbl], i) => {
          const cx = 12 + 27 + i * 54;
          return icon(ic, cx - 7, 110, 14, i === 0 ? 'stroke-accent' : 'stroke') + text(cx, 136, lbl, { size: 7.5, cls: i === 0 ? 'accent' : 'muted', anchor: 'middle' });
        })
        .join('')
    : tabbar(12, 106, 216, ['home', 'search', 'cart', 'bell', 'heart', 'folder', 'gear'], 0));

/** iOS экран с 3 нарушениями HIG (spot) */
const higSpot = () =>
  phone(20, 10, 280, 294, 'Чат') +
  // Зона 1: FAB (андроидный паттерн) поверх iOS-контента справа
  card(36, 42, 248, 48, 8) +
  lines(48, 56, [150, 110], 10, 5) +
  circle(256, 72, 16, 'accent') +
  icon('plus', 249, 65, 14, 'stroke-on-accent') +
  // Зона 2: алерт с красной кнопкой «Удалить» на месте отмены без ясности
  card(48, 120, 224, 72, 10) +
  text(160, 140, 'Удалить переписку?', { size: 10.5, weight: 700, cls: 'ink', anchor: 'middle' }) +
  button(58, 156, 98, 24, 'Удалить', 'danger') +
  button(164, 156, 98, 24, 'Удалить все', 'danger') +
  // Зона 3: перегруженный таб-бар из 7 иконок без подписей
  tabbar(20, 254, 280, ['home', 'search', 'cart', 'bell', 'heart', 'folder', 'gear'], 0);

/** Material 3: 1 главный FAB vs 2 FAB на одном экране */
const m3Fab = (good: boolean) =>
  screen(12, 8, 216, 154, 12) +
  title(26, 30, 'Заметки', 12) +
  card(26, 42, 188, 34, 8) +
  lines(36, 54, [120, 80], 9, 4) +
  card(26, 84, 188, 34, 8) +
  lines(36, 96, [136, 90], 9, 4) +
  // Главный FAB справа
  rect(176, 114, 34, 34, 'accent', 10) +
  icon('plus', 186, 124, 14, 'stroke-on-accent') +
  (good
    ? ''
    : // Второй конкурирующий FAB слева!
      rect(28, 114, 34, 34, 'accent', 10) + icon('search', 38, 124, 14, 'stroke-on-accent'));

/** Material 3: экран с 3 нарушениями (spot) */
const m3Spot = () =>
  phone(20, 10, 280, 294, 'Почта') +
  // Зона 1: карточка внутри карточки
  card(36, 40, 248, 66, 10) +
  card(48, 52, 224, 42, 8) +
  text(58, 76, 'Вложенная карточка в карточке', { size: 9, cls: 'ink' }) +
  // Зона 2: два FAB на одном уровне
  rect(40, 146, 36, 36, 'accent', 10) +
  icon('search', 51, 157, 14, 'stroke-on-accent') +
  rect(244, 146, 36, 36, 'accent', 10) +
  icon('plus', 255, 157, 14, 'stroke-on-accent') +
  // Зона 3: снэкбар перекрывает навигацию и имеет 2 строки кнопок
  rect(28, 242, 264, 44, 'toast', 8) +
  text(40, 260, 'Письмо удалено', { size: 9.5, cls: 'inverse' }) +
  text(280, 260, 'Отмена · Архив · Удалить', { size: 8, weight: 700, cls: 'accent-inverse', anchor: 'end' });

// ============================================================
// WCAG
// ============================================================

/** Фокус-кольцо: видимый контур vs outline: none */
const wcagFocus = (visible: boolean) =>
  screen(12, 8, 216, 128, 12) +
  title(26, 30, 'Навигация с Tab', 11) +
  button(26, 52, 84, 30, 'Назад', 'secondary') +
  (visible ? `<rect x="122" y="48" width="96" height="38" rx="11" fill="none" class="wf-stroke-accent" stroke-width="2.5"/>` : '') +
  button(126, 52, 88, 30, 'Продолжить', 'primary') +
  text(120, 108, visible ? 'Видно, какая кнопка в фокусе' : 'Фокус на кнопке, но его не видно', { size: 8.5, cls: 'muted', anchor: 'middle' });

/** Статус только цветом vs цвет + иконка + текст */
const wcagColorStatus = (accessible: boolean) =>
  screen(12, 8, 216, 134, 12) +
  title(26, 30, 'Серверы', 11.5) +
  card(26, 44, 188, 34, 8) +
  circle(40, 61, 5, 'success') +
  text(54, 65, 'Оплата', { size: 10, cls: 'ink' }) +
  (accessible ? text(204, 65, 'Работает', { size: 9, weight: 600, cls: 'success', anchor: 'end' }) : '') +
  card(26, 86, 188, 34, 8) +
  circle(40, 103, 5, 'danger') +
  text(54, 107, 'Доставка', { size: 10, cls: 'ink' }) +
  (accessible ? text(204, 107, 'Сбой', { size: 9, weight: 600, cls: 'danger', anchor: 'end' }) : '');

/** Экран с 3 нарушениями WCAG (spot) */
const wcagSpot = () =>
  phone(20, 10, 280, 294, 'Заказ') +
  // Зона 1: ошибка показана только красной рамкой без текста
  field(36, 48, 248, 26, { label: 'Телефон', value: '123', state: 'error' }) +
  // Зона 2: крошечные кнопки-иконки 16×16 вплотную друг к другу
  text(36, 126, 'Действия:', { size: 9, cls: 'muted' }) +
  rect(96, 114, 16, 16, 'block', 3) +
  rect(116, 114, 16, 16, 'block', 3) +
  rect(136, 114, 16, 16, 'block', 3) +
  text(162, 126, '16×16 px вплотную', { size: 8, cls: 'danger' }) +
  // Зона 3: ссылка «Нажмите сюда» без контекста
  text(36, 224, 'Условия возврата можно посмотреть', { size: 9.5, cls: 'ink' }) +
  text(36, 240, 'тут', { size: 9.5, weight: 700, cls: 'accent' }) +
  text(58, 240, 'или узнать подробнее', { size: 9.5, cls: 'ink' }) +
  text(174, 240, 'здесь', { size: 9.5, weight: 700, cls: 'accent' });

// ============================================================
// FIGMA (Prototyping, Variables, Auto Layout, Components)
// ============================================================

/** Ignore auto layout: бейдж «NEW» поверх угла карточки vs сдвигающий заголовок */
const figmaIgnoreAl = (good: boolean) =>
  screen(12, 8, 216, 142, 12) +
  card(30, 26, 180, 96, 10) +
  (good
    ? rect(42, 38, 156, 42, 'block', 6) +
      lines(42, 92, [110, 74], 10, 5) +
      // Бейдж парит в углу через Ignore auto layout
      rect(164, 18, 52, 20, 'danger', 10) +
      text(190, 31, 'NEW', { size: 8.5, weight: 700, cls: 'on-accent', anchor: 'middle' })
    : // Бейдж участвует в потоке и сдвинул картинку вниз
      rect(42, 34, 44, 16, 'danger', 8) +
      text(64, 45, 'NEW', { size: 8, weight: 700, cls: 'on-accent', anchor: 'middle' }) +
      rect(42, 56, 156, 30, 'block', 6) +
      lines(42, 94, [110, 74], 9, 4));

/** Схема прототипа Figma с 3 ошибками (spot) */
const figmaProtoSpot = () =>
  screen(10, 10, 300, 290, 12) +
  // Зона 1: экран-сирота без входящей стрелки и без Flow starting point
  card(24, 26, 76, 68, 6) +
  text(62, 46, 'Экран B', { size: 9, weight: 700, cls: 'ink', anchor: 'middle' }) +
  text(62, 62, 'Нет входа', { size: 8, cls: 'danger', anchor: 'middle' }) +
  text(62, 76, 'и нет Flow', { size: 8, cls: 'danger', anchor: 'middle' }) +
  // Зона 2: Smart animate между слоями с разными именами
  card(24, 126, 114, 58, 6) +
  text(81, 146, 'Layer: Card_1', { size: 8.5, cls: 'ink', anchor: 'middle' }) +
  text(81, 166, 'Smart animate →', { size: 8, cls: 'accent', anchor: 'middle' }) +
  card(182, 126, 114, 58, 6) +
  text(239, 146, 'Layer: Box_New', { size: 8.5, cls: 'danger', anchor: 'middle' }) +
  text(239, 166, 'Имена не совпали', { size: 8, cls: 'muted', anchor: 'middle' }) +
  // Зона 3: оверлей без закрытия (нет Close overlay / клика снаружи)
  card(24, 218, 272, 62, 6) +
  text(36, 238, 'Overlay: «Фильтры»', { size: 9.5, weight: 700, cls: 'ink' }) +
  text(36, 256, 'Open overlay · Close on click outside: OFF · Кнопки Back нет', { size: 8, cls: 'danger' });

/** Переменные Figma: алиас semantic → primitive vs хардкод hex */
const figmaVarAlias = (good: boolean) =>
  screen(12, 8, 216, 136, 12) +
  title(24, 28, 'Кнопка / Fill', 10.5) +
  card(24, 38, 192, 42, 8) +
  circle(40, 59, 8, 'accent') +
  text(56, 56, good ? 'bg/brand-primary' : '#2563EB', { size: 10, weight: 700, cls: 'ink' }) +
  text(56, 70, good ? '→ blue/600 (Light) · blue/400 (Dark)' : 'Жёсткий HEX — не меняется в темах', { size: 7.5, cls: good ? 'accent' : 'danger' }) +
  text(24, 108, good ? 'Смена режима перекрасит всё сама' : 'Придётся перекрашивать вручную', { size: 8.5, cls: 'muted' });

/** Компонент со слотом (Instance swap) vs Detach instance */
const figmaSlotVsDetach = (good: boolean) =>
  screen(12, 8, 216, 138, 12) +
  title(24, 28, 'Модальное окно', 10.5) +
  card(24, 38, 192, 62, 8) +
  rect(34, 48, 172, 42, good ? 'field-focus' : 'field-error', 6) +
  text(120, 66, good ? '◇ Slot: Content (swap)' : 'Detached Frame (связь разорвана)', { size: 8.5, weight: 600, cls: good ? 'accent' : 'danger', anchor: 'middle' }) +
  text(120, 81, good ? 'Обновления библиотеки придут' : 'Обновления больше не придут', { size: 7.5, cls: 'muted', anchor: 'middle' }) +
  text(24, 120, good ? 'Компонент остался живым' : 'Оторванный кусок макета', { size: 8.5, cls: 'muted' });

export const expansionArt: Record<string, Illustration> = {
  // Visual Design
  'vd-opt-good': ill(240, 150, 'Треугольник Play оптически сдвинут вправо внутри круга', opticalPlay(true)),
  'vd-opt-bad': ill(240, 150, 'Треугольник Play по геометрическому центру, кажется смещённым влево', opticalPlay(false)),
  'vd-radius-good': ill(240, 150, 'Вложенный блок с радиусом R_outer − padding', nestedRadius(true)),
  'vd-radius-bad': ill(240, 150, 'Вложенный блок с тем же радиусом, что у внешнего контейнера', nestedRadius(false)),
  'vd-cta-double': ill(240, 160, 'Экран с двумя одинаковыми акцентными кнопками «Отмена» и «Оформить»', doubleCta(false), {
    cancel: [22, 94, 96, 38],
  }),
  'vd-cta-fixed': ill(240, 160, 'Экран с второстепенной кнопкой «Отмена» и главной «Оформить»', doubleCta(true)),
  'vd-profile-spot': ill(
    320,
    314,
    'Экран профиля с тремя ошибками: абзац по центру, сломанная близость подписей и две акцентные кнопки',
    profileSpot(),
    {
      centered: [28, 42, 264, 48],
      proximity: [28, 114, 264, 88],
      doubleCta: [28, 234, 264, 44],
    },
  ),

  // UX Laws
  'law-chunk-good': ill(240, 150, 'Поле номера карты, разбитое на группы по 4 цифры', cardChunking(true)),
  'law-chunk-bad': ill(240, 150, 'Поле номера карты из 16 цифр слитно', cardChunking(false)),
  'law-common-good': ill(240, 164, 'Способы доставки, разделённые карточками по закону общей области', commonRegion(true)),
  'law-common-bad': ill(240, 164, 'Способы доставки сплошным списком без группировки', commonRegion(false)),
  'law-connected-good': ill(240, 140, 'Шаги статуса заказа, соединённые общей линией', uniformConnected(true)),
  'law-connected-bad': ill(240, 140, 'Шаги статуса заказа без соединительной линии', uniformConnected(false)),
  'law-occam-good': ill(240, 164, 'Чистый экран поиска авиабилетов без лишних виджетов', occamScreen(true)),
  'law-occam-bad': ill(240, 164, 'Экран поиска авиабилетов, перегруженный десятком параметров', occamScreen(false)),

  // UX Writing
  'uw-err-good': ill(240, 158, 'Поле пароля с понятной подсказкой «Добавьте ещё 2 символа и цифру»', formErrorCopy(true)),
  'uw-err-bad': ill(240, 158, 'Поле пароля с техническим кодом ошибки INVALID_PWD_04', formErrorCopy(false), {
    code: [22, 80, 196, 20],
  }),
  'uw-modal-spot': ill(
    320,
    310,
    'Модалка удаления с тремя текстовыми ошибками: расплывчатый заголовок, канцелярит с обвинением и кнопки ОК/Отмена',
    modalWritingSpot(),
    {
      heading: [44, 50, 232, 30],
      jargon: [44, 108, 232, 52],
      buttons: [44, 200, 232, 42],
    },
  ),

  // HIG & Material 3
  'hig-tabbar-good': ill(240, 158, 'iOS Tab Bar с 4 вкладками и подписями', higTabbar(true)),
  'hig-tabbar-bad': ill(240, 158, 'Перегруженный iOS Tab Bar из 7 иконок без подписей', higTabbar(false)),
  'hig-screen-spot': ill(
    320,
    314,
    'Экран iOS с тремя нарушениями HIG: андроидный FAB, две красные кнопки в алерте и 7 иконок в таб-баре',
    higSpot(),
    {
      fab: [234, 50, 44, 44],
      alert: [44, 118, 232, 78],
      tabbar: [20, 250, 280, 44],
    },
  ),
  'm3-fab-good': ill(240, 170, 'Экран Material 3 с одной главной кнопкой FAB', m3Fab(true)),
  'm3-fab-bad': ill(240, 170, 'Экран Material 3 с двумя конкурирующими кнопками FAB', m3Fab(false), {
    secondFab: [24, 110, 42, 42],
  }),
  'm3-screen-spot': ill(
    320,
    314,
    'Экран Material 3 с тремя нарушениями: вложенная карточка, два FAB и перегруженный снэкбар',
    m3Spot(),
    {
      nested: [32, 36, 256, 74],
      twoFabs: [32, 140, 256, 48],
      snackbar: [24, 238, 272, 52],
    },
  ),

  // WCAG
  'wcag-focus-good': ill(240, 144, 'Кнопка с контрастным контуром фокуса при навигации с клавиатуры', wcagFocus(true)),
  'wcag-focus-bad': ill(240, 144, 'Кнопка без видимого контура фокуса', wcagFocus(false)),
  'wcag-color-good': ill(240, 150, 'Статусы серверов показаны цветом и текстом «Работает / Сбой»', wcagColorStatus(true)),
  'wcag-color-bad': ill(240, 150, 'Статусы серверов показаны только зелёной и красной точками', wcagColorStatus(false)),
  'wcag-screen-spot': ill(
    320,
    314,
    'Экран с тремя нарушениями WCAG: ошибка только красной рамкой, цели 16×16 вплотную и ссылки «тут» и «здесь»',
    wcagSpot(),
    {
      colorOnly: [32, 42, 256, 38],
      tinyTargets: [88, 108, 180, 32],
      badLinks: [32, 212, 256, 42],
    },
  ),

  // Figma
  'fg-ignore-al-good': ill(240, 158, 'Бейдж NEW поверх угла карточки с включённым Ignore auto layout', figmaIgnoreAl(true)),
  'fg-ignore-al-bad': ill(240, 158, 'Бейдж NEW внутри потока автолейаута сдвинул содержимое вниз', figmaIgnoreAl(false)),
  'fg-proto-spot': ill(
    320,
    310,
    'Схема прототипа Figma с тремя ошибками: экран без входа, разные имена слоёв в Smart animate и оверлей без закрытия',
    figmaProtoSpot(),
    {
      orphan: [20, 22, 86, 76],
      rename: [20, 122, 280, 66],
      overlay: [20, 214, 280, 70],
    },
  ),
  'fg-var-alias-good': ill(240, 152, 'Заливка кнопки через семантическую переменную-алиас для светлой и тёмной темы', figmaVarAlias(true)),
  'fg-var-alias-bad': ill(240, 152, 'Заливка кнопки жёстким HEX-кодом без переменной', figmaVarAlias(false)),
  'fg-slot-good': ill(240, 154, 'Модальное окно со слотом Instance swap, сохраняющее связь с библиотекой', figmaSlotVsDetach(true)),
  'fg-slot-bad': ill(240, 154, 'Оторванный от библиотеки экземпляр (Detach instance)', figmaSlotVsDetach(false)),

  // Heuristics, Usability Testing, Figma Props
  'h-settings-spot-2': ill(
    320,
    314,
    'Экран настроек с тремя нарушениями эвристик: нет кнопки Назад, непонятный код ERR_502 и удаление аккаунта без подтверждения',
    screen(20, 10, 280, 294) +
      // Зона 1: нет кнопки назад / выхода в шапке
      title(36, 36, 'Настройки (нет «Назад»)', 11.5) +
      path('M20 48H300', 'divider') +
      // Зона 2: баннер с непонятным кодом ошибки
      rect(36, 106, 248, 42, 'danger', 8) +
      text(48, 124, 'Сбой: ERR_502_BAD_GATEWAY', { size: 9.5, weight: 700, cls: 'on-accent' }) +
      text(48, 138, 'Обратитесь к администратору', { size: 8, cls: 'on-accent' }) +
      // Зона 3: мгновенное удаление аккаунта рядом с «Сохранить» без подтверждения
      button(36, 224, 118, 32, 'Удалить аккаунт', 'danger') +
      button(166, 224, 118, 32, 'Сохранить') +
      text(160, 274, 'Удаляет аккаунт сразу по первому тапу', { size: 8, cls: 'muted', anchor: 'middle' }),
    {
      noBack: [28, 18, 264, 34],
      errCode: [32, 102, 256, 50],
      instantDelete: [32, 220, 126, 40],
    },
  ),
  'ut-task-good': ill(
    240,
    148,
    'Реалистичное задание теста без подсказок интерфейса',
    screen(12, 8, 216, 132, 12) +
      title(24, 30, 'Задание для участника', 10.5) +
      card(24, 42, 192, 74, 8) +
      text(34, 60, 'Вы ищете кроссовки для бега', { size: 9, cls: 'ink' }) +
      text(34, 74, '42 размера до 7 000 ₽.', { size: 9, cls: 'ink' }) +
      text(34, 92, 'Покажите, как вы выберете', { size: 9, cls: 'ink' }) +
      text(34, 106, 'подходящую пару.', { size: 9, cls: 'ink' }),
  ),
  'ut-task-bad': ill(
    240,
    148,
    'Наводящее задание теста, диктующее конкретные кнопки',
    screen(12, 8, 216, 132, 12) +
      title(24, 30, 'Задание для участника', 10.5) +
      card(24, 42, 192, 74, 8) +
      text(34, 60, 'Нажмите зелёную кнопку', { size: 9, cls: 'danger' }) +
      text(34, 74, '«Фильтры», откройте «Размер»', { size: 9, cls: 'danger' }) +
      text(34, 92, 'и выберите 42, затем отсортируйте', { size: 9, cls: 'danger' }) +
      text(34, 106, 'по цене.', { size: 9, cls: 'danger' }),
    {
      leading: [24, 42, 192, 74],
    },
  ),
  'fp-props-good': ill(
    240,
    152,
    'Компактный компонент кнопки: 6 вариантов + Boolean Show icon + Instance swap',
    screen(12, 8, 216, 136, 12) +
      title(24, 28, 'Button (6 вариантов)', 10.5) +
      card(24, 38, 192, 86, 8) +
      text(34, 56, 'Variant: Type (Primary / Secondary)', { size: 8.5, cls: 'ink' }) +
      text(34, 72, 'Variant: State (Default / Hover / Off)', { size: 8.5, cls: 'ink' }) +
      text(34, 90, 'Boolean: Show icon ✓', { size: 8.5, weight: 700, cls: 'accent' }) +
      text(34, 106, 'Instance swap: Icon ◇', { size: 8.5, weight: 700, cls: 'accent' }),
  ),
  'fp-props-bad': ill(
    240,
    152,
    'Раздутый компонент кнопки на 48 вариантов из-за дублирования HasIcon и каждой иконки',
    screen(12, 8, 216, 136, 12) +
      title(24, 28, 'Button (48 вариантов)', 10.5) +
      card(24, 38, 192, 86, 8) +
      text(34, 56, 'Type × State × HasIcon=Yes/No', { size: 8.5, cls: 'danger' }) +
      text(34, 72, '× Icon=Plus/Check/Trash/Arrow', { size: 8.5, cls: 'danger' }) +
      text(34, 94, 'Комбинаторный взрыв:', { size: 8.5, weight: 700, cls: 'ink' }) +
      text(34, 108, 'тяжело обновлять и искать', { size: 8, cls: 'muted' }),
  ),
};
