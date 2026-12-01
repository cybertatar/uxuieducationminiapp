import { button, card, circle, icon, ill, lines, path, rect, screen, scrim, text, title, type Illustration } from './kit';

const phone = (x: number, y: number, w: number, h: number, heading: string) =>
  screen(x, y, w, h) + icon('back', x + 10, y + 12, 14) + title(x + 32, y + 24, heading, 12);

const checkbox = (x: number, y: number, checked: boolean, label: string, sub?: string) =>
  rect(x, y, 14, 14, checked ? 'accent' : 'field', 3) +
  (checked ? icon('check', x + 1, y + 1, 12, 'stroke-on-accent') : '') +
  text(x + 22, y + 11, label, { size: 9.5, cls: 'ink' }) +
  (sub ? text(x + 22, y + 22, sub, { size: 8, cls: 'muted' }) : '');

/** Экран оформления билета: скрытый сбор, предустановленная страховка и фейковый таймер */
const checkoutSpot = () =>
  phone(20, 10, 280, 286, 'Оплата билета') +
  // Зона 1: фейковый таймер сверху
  rect(36, 40, 248, 26, 'danger', 6) +
  text(160, 57, 'Осталось 01:42 · Смотрят 34 чел.', { size: 9.5, weight: 600, cls: 'on-accent', anchor: 'middle' }) +
  // Товар
  card(36, 78, 248, 44, 8) +
  text(48, 96, 'Билет Москва — Казань', { size: 10.5, weight: 700, cls: 'ink' }) +
  text(48, 111, '14 мая, 08:20', { size: 8.5, cls: 'muted' }) +
  text(272, 98, '4 200 ₽', { size: 11, weight: 700, cls: 'ink', anchor: 'end' }) +
  // Зона 2: предвыбранная страховка
  card(36, 136, 248, 40, 8) +
  checkbox(46, 146, true, 'Страховка багажа (+890 ₽)', 'Снимите галочку, если не нужно') +
  // Зона 3: скрытый сервисный сбор на последнем шаге
  path('M36 196H284', 'divider') +
  text(36, 212, 'Сервисный сбор сайта', { size: 9, cls: 'muted' }) +
  text(284, 212, '+650 ₽', { size: 9.5, weight: 700, cls: 'danger', anchor: 'end' }) +
  text(36, 232, 'Итого к оплате', { size: 11, weight: 700, cls: 'ink' }) +
  text(284, 232, '5 740 ₽', { size: 12, weight: 700, cls: 'ink', anchor: 'end' }) +
  button(36, 248, 248, 32, 'Оплатить 5 740 ₽');

/** Попап подписки с confirmshaming */
const confirmShamingPopup = (honest: boolean) =>
  screen(12, 8, 216, 164, 12) +
  scrim(12, 8, 216, 164, 12) +
  card(26, 24, 188, 132, 10) +
  title(40, 48, 'Скидка 15% на заказ', 12) +
  text(40, 66, 'Оставьте почту — пришлём', { size: 9.5 }) +
  text(40, 79, 'промокод и подборки.', { size: 9.5 }) +
  button(40, 92, 160, 26, 'Получить скидку') +
  (honest
    ? button(40, 124, 160, 22, 'Нет, спасибо', 'ghost')
    : text(120, 139, 'Нет, я люблю переплачивать', { size: 8.5, cls: 'muted', anchor: 'middle' }));

/** Cookie-баннер: честный vs манипулятивный */
const cookieBanner = (honest: boolean) =>
  screen(12, 8, 216, 150, 12) +
  lines(26, 24, [150, 184, 120], 10, 5) +
  card(20, 68, 200, 82, 10) +
  text(32, 86, 'Мы используем cookies', { size: 10.5, weight: 700, cls: 'ink' }) +
  text(32, 100, 'Для аналитики и рекламы.', { size: 8.5 }) +
  (honest
    ? button(32, 112, 84, 26, 'Только нужные', 'secondary') + button(124, 112, 84, 26, 'Принять все')
    : button(32, 112, 176, 26, 'Принять все') +
      text(120, 146, 'Настроить (14 партнёров)', { size: 7.5, cls: 'muted', anchor: 'middle' }));

/** Цена: честная сразу vs drip pricing */
const priceCard = (honest: boolean) =>
  screen(12, 8, 216, 148, 12) +
  title(26, 30, 'Отель «Волна»', 12) +
  text(26, 46, '2 ночи · 12–14 мая', { size: 9 }) +
  card(26, 58, 188, 52, 8) +
  (honest
    ? text(36, 78, '9 400 ₽', { size: 14, weight: 700, cls: 'ink' }) +
      text(36, 94, 'Включая налоги и уборку', { size: 8.5, cls: 'success' })
    : text(36, 78, '5 900 ₽', { size: 14, weight: 700, cls: 'ink' }) +
      text(36, 94, '+ уборка 2 300 ₽ + сбор 1 200 ₽', { size: 7.5, cls: 'muted' })) +
  button(26, 118, 188, 24, 'Выбрать номер');

/** Отмена подписки: roach motel vs честная кнопка */
const cancelScreen = (honest: boolean) =>
  screen(12, 8, 216, 158, 12) +
  title(26, 32, 'Подписка Плюс', 12) +
  text(26, 48, '499 ₽/мес · списание 1 июня', { size: 9 }) +
  (honest
    ? button(26, 66, 188, 28, 'Отменить подписку', 'outline') +
      text(26, 112, 'Доступ сохранится до 1 июня.', { size: 8.5, cls: 'muted' })
    : card(26, 62, 188, 60, 8) +
      text(36, 80, 'Чтобы отключить подписку,', { size: 9, cls: 'ink' }) +
      text(36, 94, 'позвоните в поддержку в будни', { size: 9, cls: 'ink' }) +
      text(36, 108, 'с 10:00 до 16:00 по МСК.', { size: 9, cls: 'muted' }) +
      button(26, 130, 188, 24, 'Оставить подписку'));

/** Замаскированная реклама в ленте новостей */
const feedDisguisedAd = (honest: boolean) =>
  phone(20, 10, 280, 232, 'Новости') +
  card(34, 44, 252, 50, 8) +
  rect(42, 52, 34, 34, 'block', 6) +
  text(84, 65, 'Новые маршруты трамваев', { size: 10, weight: 700, cls: 'ink' }) +
  text(84, 80, 'Город · 12 мин назад', { size: 8.5, cls: 'muted' }) +
  // Средняя карточка — реклама
  card(34, 104, 252, 56, 8) +
  rect(42, 112, 34, 34, 'accent', 6) +
  text(84, 125, 'Секрет быстрого похудения', { size: 10, weight: 700, cls: 'ink' }) +
  (honest
    ? rect(84, 134, 48, 15, 'block', 4) + text(108, 144, 'Реклама', { size: 8, weight: 600, cls: 'muted', anchor: 'middle' })
    : text(84, 142, 'Здоровье · 15 мин назад', { size: 8.5, cls: 'muted' })) +
  card(34, 170, 252, 50, 8) +
  rect(42, 178, 34, 34, 'block', 6) +
  text(84, 191, 'Погода на выходные', { size: 10, weight: 700, cls: 'ink' }) +
  text(84, 206, 'Общество · 28 мин назад', { size: 8.5, cls: 'muted' });

/** Форма регистрации с двойным отрицанием (Trick Wording) */
const trickWordingForm = (clear: boolean) =>
  phone(20, 10, 280, 194, 'Регистрация') +
  rect(36, 44, 248, 28, 'field', 6) +
  text(46, 62, 'anna@example.com', { size: 10, cls: 'ink' }) +
  (clear
    ? checkbox(36, 88, false, 'Присылать новости и акции', 'Можно отписаться в один клик')
    : checkbox(36, 88, false, 'Снимите галочку, если не хотите', 'не получать партнёрские письма')) +
  button(36, 140, 248, 32, 'Создать аккаунт');

/** Экран удаления аккаунта с 3 тёмными паттернами */
const cancelSpot = () =>
  phone(20, 10, 280, 286, 'Вы точно уходите?') +
  // Зона 1: эмоциональное давление + заголовок-вина
  card(36, 42, 248, 54, 8) +
  text(48, 60, 'Вы потеряете всё навсегда!', { size: 11, weight: 700, cls: 'danger' }) +
  text(48, 76, '3 400 бонусов сгорят прямо сейчас.', { size: 9, cls: 'ink' }) +
  // Зона 2: гигантская акцентная кнопка «Остаться» (misdirection)
  button(36, 120, 248, 42, 'Остаться и сохранить бонусы') +
  // Пространство
  lines(36, 184, [180, 140], 10, 4) +
  // Зона 3: крошечная серая ссылка confirmshaming внизу
  text(160, 260, 'Нет, мне плевать на выгоду, удалить', { size: 8, cls: 'muted', anchor: 'middle' });

/** Навязчивый запрос уведомлений (Nagging) без варианта «Не сейчас» */
const naggingModal = () =>
  phone(20, 10, 280, 210, 'Главная') +
  scrim(20, 10, 280, 210, 14) +
  card(42, 46, 236, 138, 12) +
  icon('bell', 148, 58, 24, 'stroke-accent') +
  text(160, 100, 'Включите уведомления!', { size: 11.5, weight: 700, cls: 'ink', anchor: 'middle' }) +
  text(160, 116, 'Мы напомним о скидках каждый день.', { size: 8.5, anchor: 'middle' }) +
  button(58, 132, 204, 28, 'Разрешить') +
  text(160, 174, 'Напомнить через 1 час', { size: 8.5, cls: 'muted', anchor: 'middle' });

/** Скрытая автоподписка после пробного периода */
const hiddenTrial = (honest: boolean) =>
  screen(12, 8, 216, 152, 12) +
  title(26, 32, 'Попробуйте бесплатно', 12) +
  text(26, 50, '7 дней полный доступ', { size: 10, cls: 'ink' }) +
  button(26, 68, 188, 30, honest ? 'Начать 7 дней бесплатно' : 'Получить бесплатно') +
  (honest
    ? text(26, 114, 'Далее 399 ₽/мес. Напомним за', { size: 8.5, cls: 'ink' }) +
      text(26, 127, '2 дня до списания. Отмена в 1 клик.', { size: 8.5, cls: 'muted' })
    : text(26, 138, 'Требуется карта. Автопродление 1 990 ₽/мес*', { size: 6.5, cls: 'muted' }));

/** Предустановленный чаевой/донат или рассылка (для multi-images) */
const precheckedCard = () =>
  screen(12, 8, 216, 148, 12) +
  title(26, 30, 'Доставка еды', 11.5) +
  text(26, 48, 'Заказ на 1 450 ₽', { size: 9.5, cls: 'ink' }) +
  card(26, 60, 188, 42, 8) +
  checkbox(36, 70, true, 'Подписка на акции (+299 ₽)') +
  button(26, 112, 188, 26, 'Оплатить');

const honestPromoCard = () =>
  screen(12, 8, 216, 148, 12) +
  title(26, 30, 'Доставка еды', 11.5) +
  text(26, 48, 'Заказ на 1 450 ₽', { size: 9.5, cls: 'ink' }) +
  card(26, 60, 188, 42, 8) +
  checkbox(36, 70, false, 'Добавить приборы (бесплатно)') +
  button(26, 112, 188, 26, 'Оплатить 1 450 ₽');

/** Покупка в корзине: товар подложен незаметно (Sneak into basket) */
const sneakBasket = () =>
  phone(20, 10, 280, 224, 'Корзина') +
  card(36, 44, 248, 46, 8) +
  rect(44, 52, 30, 30, 'block', 6) +
  text(82, 64, 'Наушники Pro', { size: 10.5, weight: 700, cls: 'ink' }) +
  text(82, 79, '7 990 ₽', { size: 9.5, cls: 'muted' }) +
  // Подложенный товар
  card(36, 102, 248, 52, 8) +
  rect(44, 110, 30, 30, 'warning', 6) +
  text(82, 122, 'Защита экрана + чехол', { size: 10, weight: 700, cls: 'ink' }) +
  text(82, 136, 'Добавлено автоматически · 1 490 ₽', { size: 8, cls: 'danger' }) +
  icon('close', 262, 118, 12, 'stroke') +
  button(36, 174, 248, 32, 'Перейти к оплате · 9 480 ₽');

/** Fake social proof + scarcity карточка товара */
const fakeUrgencyCard = () =>
  phone(20, 10, 280, 214, 'Кроссовки Run') +
  rect(36, 42, 248, 60, 'block', 8) +
  text(36, 122, '8 900 ₽', { size: 14, weight: 700, cls: 'ink' }) +
  // Зона фейкового дефицита
  rect(36, 132, 248, 28, 'danger', 6) +
  text(160, 150, 'Осталась 1 пара! Купили 19 раз за час', { size: 9, weight: 600, cls: 'on-accent', anchor: 'middle' }) +
  button(36, 172, 248, 30, 'Купить срочно');

export const darkPatternsArt: Record<string, Illustration> = {
  'dp-checkout-spot': ill(
    320,
    306,
    'Экран оплаты билета с тремя тёмными паттернами: таймером, предустановленной страховкой и скрытым сбором',
    checkoutSpot(),
    {
      timer: [32, 36, 256, 34],
      prechecked: [32, 132, 256, 44],
      fee: [32, 200, 256, 38],
    },
  ),
  'dp-cancel-spot': ill(
    320,
    306,
    'Экран удаления аккаунта с тремя манипуляциями: запугиванием, яркой кнопкой остаться и унизительной ссылкой удаления',
    cancelSpot(),
    {
      fear: [32, 38, 256, 58],
      misdirect: [32, 120, 256, 46],
      shame: [48, 242, 224, 30],
    },
  ),
  'dp-shaming-bad': ill(240, 180, 'Попап скидки с кнопкой отказа «Нет, я люблю переплачивать»', confirmShamingPopup(false), {
    shame: [36, 124, 168, 26],
  }),
  'dp-shaming-good': ill(240, 180, 'Попап скидки с нейтральной кнопкой отказа «Нет, спасибо»', confirmShamingPopup(true)),
  'dp-cookie-bad': ill(240, 166, 'Cookie-баннер с крупной кнопкой «Принять все» и мелкой ссылкой настроек', cookieBanner(false)),
  'dp-cookie-good': ill(240, 166, 'Cookie-баннер с равнозначными кнопками «Только нужные» и «Принять все»', cookieBanner(true)),
  'dp-price-bad': ill(240, 164, 'Карточка отеля со скрытыми сборами мелким шрифтом', priceCard(false)),
  'dp-price-good': ill(240, 164, 'Карточка отеля с итоговой ценой включая налоги и уборку', priceCard(true)),
  'dp-cancel-bad': ill(240, 174, 'Экран подписки, где для отмены нужно звонить в поддержку по будням', cancelScreen(false)),
  'dp-cancel-good': ill(240, 174, 'Экран подписки с прямой кнопкой отмены', cancelScreen(true)),
  'dp-ad-bad': ill(320, 252, 'Лента новостей с рекламой, замаскированной под обычную новость', feedDisguisedAd(false), {
    ad: [30, 100, 260, 64],
  }),
  'dp-ad-good': ill(320, 252, 'Лента новостей с явно помеченной рекламной карточкой', feedDisguisedAd(true)),
  'dp-trick-bad': ill(320, 214, 'Форма с двойным отрицанием в подписи чекбокса', trickWordingForm(false), {
    trick: [30, 82, 260, 44],
  }),
  'dp-trick-good': ill(320, 214, 'Форма с понятным пустым чекбоксом подписки на новости', trickWordingForm(true)),
  'dp-nagging': ill(320, 230, 'Модалка уведомлений без отказа — только «Разрешить» и «Напомнить через час»', naggingModal(), {
    remind: [80, 160, 160, 26],
  }),
  'dp-trial-bad': ill(240, 168, 'Экран пробного периода со скрытым автопродлением мелким шрифтом', hiddenTrial(false)),
  'dp-trial-good': ill(240, 168, 'Экран пробного периода с честным предупреждением о цене и отмене', hiddenTrial(true)),
  'dp-prechecked': ill(240, 164, 'Оформление доставки с предустановленной платной подпиской', precheckedCard()),
  'dp-honest-check': ill(240, 164, 'Оформление доставки с пустым чекбоксом бесплатных приборов', honestPromoCard()),
  'dp-sneak': ill(320, 244, 'Корзина с товаром, добавленным автоматически без спроса', sneakBasket(), {
    sneak: [32, 98, 256, 60],
  }),
  'dp-urgency': ill(320, 234, 'Карточка товара с навязчивой плашкой «Осталась 1 пара! Купили 19 раз за час»', fakeUrgencyCard(), {
    urgency: [32, 128, 256, 36],
  }),
  'dp-compare-bad': ill(
    240,
    158,
    'Два тарифа с разными единицами измерения: один за неделю, другой за год — сложно сравнить',
    screen(12, 8, 216, 142, 12) +
      title(24, 28, 'Выберите тариф', 11) +
      card(24, 38, 90, 96, 8) +
      text(69, 56, 'Старт', { size: 9.5, weight: 700, cls: 'ink', anchor: 'middle' }) +
      text(69, 76, '149 ₽', { size: 12, weight: 700, cls: 'ink', anchor: 'middle' }) +
      text(69, 90, 'в неделю', { size: 8, cls: 'danger', anchor: 'middle' }) +
      text(69, 108, '≈ 7 748 ₽/год', { size: 7.5, cls: 'muted', anchor: 'middle' }) +
      card(126, 38, 90, 96, 8) +
      text(171, 56, 'Про', { size: 9.5, weight: 700, cls: 'ink', anchor: 'middle' }) +
      text(171, 76, '4 990 ₽', { size: 12, weight: 700, cls: 'ink', anchor: 'middle' }) +
      text(171, 90, 'за 12 мес.', { size: 8, cls: 'muted', anchor: 'middle' }) +
      text(171, 108, '≈ 416 ₽/мес', { size: 7.5, cls: 'muted', anchor: 'middle' }),
  ),
  'dp-compare-good': ill(
    240,
    158,
    'Два тарифа в одинаковых единицах — цена в месяц видна сразу для обоих',
    screen(12, 8, 216, 142, 12) +
      title(24, 28, 'Выберите тариф', 11) +
      card(24, 38, 90, 96, 8) +
      text(69, 56, 'Старт', { size: 9.5, weight: 700, cls: 'ink', anchor: 'middle' }) +
      text(69, 76, '645 ₽/мес', { size: 11, weight: 700, cls: 'ink', anchor: 'middle' }) +
      text(69, 92, 'помесячно', { size: 8, cls: 'muted', anchor: 'middle' }) +
      card(126, 38, 90, 96, 8) +
      text(171, 56, 'Про', { size: 9.5, weight: 700, cls: 'ink', anchor: 'middle' }) +
      text(171, 76, '416 ₽/мес', { size: 11, weight: 700, cls: 'accent', anchor: 'middle' }) +
      text(171, 92, '4 990 ₽/год', { size: 8, cls: 'muted', anchor: 'middle' }),
  ),
  'dp-privacy-bad': ill(
    320,
    224,
    'Экран приватности, где «Публичный профиль» и «Передача партнёрам» включены по умолчанию',
    phone(20, 10, 280, 204, 'Приватность') +
      card(36, 44, 248, 44, 8) +
      text(46, 63, 'Передавать данные 80 партнёрам', { size: 9, cls: 'ink' }) +
      text(46, 77, 'Включено по умолчанию', { size: 8, cls: 'danger' }) +
      rect(246, 56, 28, 16, 'accent', 8) +
      circle(266, 64, 6, 'on-accent') +
      card(36, 100, 248, 44, 8) +
      text(46, 119, 'Показывать телефон в поиске', { size: 9, cls: 'ink' }) +
      text(46, 133, 'Включено по умолчанию', { size: 8, cls: 'danger' }) +
      rect(246, 112, 28, 16, 'accent', 8) +
      circle(266, 120, 6, 'on-accent') +
      button(36, 160, 248, 30, 'Продолжить'),
    {
      partners: [32, 40, 256, 52],
    },
  ),
  'dp-fake-close': ill(
    320,
    220,
    'Рекламный баннер с поддельным крестиком, который ведёт на сайт рекламодателя',
    phone(20, 10, 280, 200, 'Статья') +
      scrim(20, 10, 280, 200, 14) +
      card(40, 42, 240, 136, 10) +
      // Фейковый крестик справа сверху
      circle(264, 58, 9, 'danger') +
      icon('close', 258, 52, 12, 'stroke-on-accent') +
      title(54, 72, 'Выиграйте смартфон!', 12) +
      text(54, 90, 'Нажатие на × открывает рекламу.', { size: 8.5, cls: 'danger' }) +
      text(54, 104, 'Настоящее закрытие появится', { size: 8.5, cls: 'muted' }) +
      text(54, 118, 'через 10 секунд внизу слева.', { size: 8.5, cls: 'muted' }) +
      button(54, 136, 212, 28, 'Забрать приз'),
    {
      fakeX: [248, 42, 32, 32],
    },
  ),
};

export const darkPatternsTrackArt: Record<string, Illustration> = {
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
