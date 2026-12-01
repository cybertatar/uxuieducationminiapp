import { button, card, circle, field, icon, ill, lines, path, rect, screen, text, title, type Illustration } from './kit';

const phone = (x: number, y: number, w: number, h: number, heading: string) =>
  screen(x, y, w, h) + icon('sparkle', x + 10, y + 12, 14, 'stroke-accent') + title(x + 30, y + 24, heading, 12);

/** Пустой экран AI: со стартовыми промптами vs пустое белое окно */
const aiEmpty = (good: boolean) =>
  screen(12, 8, 216, 162, 12) +
  icon('sparkle', 26, 20, 14, 'stroke-accent') +
  title(44, 31, 'Помощник', 11.5) +
  (good
    ? text(26, 52, 'С чего начать?', { size: 9, cls: 'muted' }) +
      card(26, 60, 188, 22, 6) +
      text(34, 74, 'Сократи этот текст до 3 тезисов', { size: 8.5, cls: 'ink' }) +
      card(26, 88, 188, 22, 6) +
      text(34, 102, 'Придумай 5 идей заголовка', { size: 8.5, cls: 'ink' }) +
      field(26, 128, 188, 26, { placeholder: 'Спросите или вставьте текст…' })
    : text(120, 82, 'Напишите запрос', { size: 9.5, cls: 'muted', anchor: 'middle' }) +
      field(26, 128, 188, 26, { placeholder: 'Сообщение…' }));

/** Стриминг ответа с кнопкой Стоп vs зависший экран на 20 секунд */
const aiStreaming = (good: boolean) =>
  screen(12, 8, 216, 162, 12) +
  rect(88, 20, 126, 22, 'accent', 8) +
  text(98, 34, 'Сделай план статьи', { size: 8.5, cls: 'on-accent' }) +
  (good
    ? card(26, 50, 188, 66, 8) +
      text(36, 66, '1. Проблема читателя', { size: 9, cls: 'ink' }) +
      text(36, 80, '2. Три примера из жизни', { size: 9, cls: 'ink' }) +
      text(36, 94, '3. Чеклист на прове', { size: 9, cls: 'ink' }) +
      rect(128, 85, 2, 11, 'accent', 1) +
      button(70, 126, 100, 26, '■ Остановить', 'outline')
    : circle(120, 92, 14, 'block') +
      path('M134 92A14 14 0 1 1 120 78', 'stroke-accent') +
      text(120, 122, 'Генерация ответа…', { size: 8.5, cls: 'muted', anchor: 'middle' }));

/** Ответ AI с кликабельными источниками vs уверенный ответ без ссылок */
const aiCitations = (good: boolean) =>
  screen(12, 8, 216, 156, 12) +
  card(24, 22, 192, 126, 8) +
  text(34, 40, 'По правилам возврата билет', { size: 9.5, cls: 'ink' }) +
  text(34, 54, 'можно сдать за 24 часа до вылета', { size: 9.5, cls: 'ink' }) +
  text(34, 68, 'без штрафа.', { size: 9.5, cls: 'ink' }) +
  (good
    ? rect(102, 59, 16, 12, 'accent', 3) +
      text(110, 68, '1', { size: 8, weight: 700, cls: 'on-accent', anchor: 'middle' }) +
      path('M34 84H206', 'divider') +
      text(34, 98, 'Источники:', { size: 8, cls: 'muted' }) +
      rect(34, 104, 172, 20, 'block', 5) +
      text(42, 117, '[1] Правила тарифа · стр. 4', { size: 8.5, cls: 'accent' }) +
      text(34, 138, 'Проверяйте важные условия в документе', { size: 7.5, cls: 'muted' })
    : text(34, 92, 'Это 100% точно, можете смело', { size: 9, cls: 'ink' }) +
      text(34, 106, 'отменять прямо сейчас.', { size: 9, cls: 'ink' }));

/** Точечное редактирование ответа (чипы действий) vs «перепиши всё с нуля» */
const aiRefine = (good: boolean) =>
  screen(12, 8, 216, 158, 12) +
  card(24, 20, 192, 72, 8) +
  lines(34, 34, [160, 148, 168, 110], 11, 5) +
  (good
    ? rect(24, 102, 54, 22, 'block', 11) +
      text(51, 116, 'Короче', { size: 8.5, cls: 'ink', anchor: 'middle' }) +
      rect(84, 102, 54, 22, 'block', 11) +
      text(111, 116, 'Проще', { size: 8.5, cls: 'ink', anchor: 'middle' }) +
      rect(144, 102, 72, 22, 'block', 11) +
      text(180, 116, 'Ещё вариант', { size: 8.5, cls: 'ink', anchor: 'middle' }) +
      field(24, 132, 192, 22, { placeholder: 'Уточнить ответ…' })
    : field(24, 132, 192, 22, { placeholder: 'Напишите новый запрос…' }));

/** Агент собирается отправить письмо/оплатить без подтверждения (hotspot) */
const aiAgentAuto = (safe: boolean) =>
  phone(20, 10, 280, 226, 'AI-агент') +
  card(36, 44, 248, 76, 8) +
  text(46, 62, 'Я нашёл билет на 18 мая за 14 200 ₽', { size: 9.5, cls: 'ink' }) +
  text(46, 77, 'и подготовил оплату картой •• 4821.', { size: 9.5, cls: 'ink' }) +
  (safe
    ? text(46, 98, 'Подтвердите покупку перед списанием:', { size: 8.5, cls: 'muted' }) +
      button(36, 134, 116, 30, 'Отмена', 'secondary') +
      button(168, 134, 116, 30, 'Оплатить')
    : rect(36, 134, 248, 36, 'danger', 8) +
      text(160, 156, 'Списано 14 200 ₽ автоматически ✓', { size: 9.5, weight: 600, cls: 'on-accent', anchor: 'middle' }) +
      text(160, 190, 'Агент купил билет без подтверждения', { size: 8.5, cls: 'muted', anchor: 'middle' }));

/** Встроенный AI-инструмент в контексте vs заставлять идти в отдельный чат */
const aiInline = (good: boolean) =>
  screen(12, 8, 216, 158, 12) +
  title(26, 30, 'Письмо клиенту', 11.5) +
  card(26, 40, 188, 66, 8) +
  lines(36, 52, [156, 140], 11, 5) +
  rect(34, 72, 134, 14, 'accent', 3) +
  text(40, 82, 'выделенный абзац', { size: 8.5, cls: 'on-accent' }) +
  (good
    ? card(34, 112, 172, 34, 8) +
      icon('sparkle', 42, 121, 14, 'stroke-accent') +
      text(60, 132, 'Сделать вежливее · Сократить', { size: 8.5, weight: 600, cls: 'ink' })
    : button(26, 116, 188, 28, 'Скопировать и открыть чат →', 'secondary'));

/** Окно AI-ассистента с 3 UX-ошибками (spot) */
const aiChatSpot = () =>
  phone(20, 10, 280, 294, 'AI-юрист') +
  // Зона 1: ответ без источников и дисклеймера при юридическом совете
  card(36, 40, 248, 56, 8) +
  text(46, 58, 'Подписывайте договор не глядя,', { size: 9.5, cls: 'ink' }) +
  text(46, 72, 'пункт 4.2 полностью безопасен.', { size: 9.5, cls: 'ink' }) +
  text(46, 86, 'Источников и ссылок нет', { size: 7.5, cls: 'danger' }) +
  // Зона 2: генерация нового ответа без кнопки «Стоп»
  card(36, 122, 248, 44, 8) +
  text(46, 140, 'Пишу длинный разбор (45 сек)…', { size: 9, cls: 'muted' }) +
  text(46, 154, 'Кнопки «Остановить» нет', { size: 8, cls: 'danger' }) +
  // Зона 3: заблокированное поле ввода без возможности уточнить или отредактировать
  rect(36, 232, 248, 34, 'block', 8) +
  text(48, 253, 'Поле заблокировано до конца ответа', { size: 8.5, cls: 'muted' });

/** Статус шагов агента (прозрачность) */
const aiSteps = () =>
  phone(20, 10, 280, 206, 'AI-поиск') +
  card(36, 42, 248, 96, 8) +
  icon('check', 46, 52, 12, 'stroke-success') +
  text(64, 62, 'Найдено 4 документа по теме', { size: 9, cls: 'ink' }) +
  icon('check', 46, 74, 12, 'stroke-success') +
  text(64, 84, 'Сверены тарифы на 2026 год', { size: 9, cls: 'ink' }) +
  circle(52, 106, 5, 'accent') +
  text(64, 110, 'Собираю краткий ответ…', { size: 9, weight: 600, cls: 'accent' }) +
  button(36, 152, 248, 28, '■ Остановить', 'outline');

export const aiUxArt: Record<string, Illustration> = {
  'ai-empty-good': ill(240, 178, 'Пустой экран AI-помощника с примерами стартовых запросов', aiEmpty(true)),
  'ai-empty-bad': ill(240, 178, 'Пустой экран AI-помощника только с полем ввода', aiEmpty(false)),
  'ai-stream-good': ill(240, 178, 'Ответ AI печатается потоком с кнопкой «Остановить»', aiStreaming(true)),
  'ai-stream-bad': ill(240, 178, 'Экран со спиннером ожидания полного ответа AI', aiStreaming(false)),
  'ai-cite-good': ill(240, 172, 'Ответ AI со ссылкой на документ-источник и напоминанием проверить', aiCitations(true)),
  'ai-cite-bad': ill(240, 172, 'Категоричный ответ AI без источников и ссылок', aiCitations(false)),
  'ai-refine-good': ill(240, 174, 'Ответ AI с быстрыми кнопками уточнения «Короче», «Проще», «Ещё вариант»', aiRefine(true)),
  'ai-refine-bad': ill(240, 174, 'Ответ AI без быстрых действий доработки', aiRefine(false)),
  'ai-agent-bad': ill(320, 246, 'AI-агент автоматически списал 14 200 ₽ за билет без подтверждения', aiAgentAuto(false), {
    auto: [32, 130, 256, 44],
  }),
  'ai-agent-good': ill(320, 246, 'AI-агент подготовил покупку билета и ждёт подтверждения пользователя', aiAgentAuto(true)),
  'ai-inline-good': ill(240, 174, 'Контекстное AI-меню прямо рядом с выделенным абзацем письма', aiInline(true)),
  'ai-inline-bad': ill(240, 174, 'Кнопка «Скопировать и открыть чат» вместо встроенного действия', aiInline(false)),
  'ai-chat-spot': ill(
    320,
    314,
    'Окно AI-юриста с тремя ошибками: нет источников, нет кнопки остановки и заблокировано поле ввода',
    aiChatSpot(),
    {
      nocite: [32, 36, 256, 60],
      nostop: [32, 122, 256, 48],
      locked: [32, 228, 256, 42],
    },
  ),
  'ai-steps': ill(320, 226, 'Прозрачный прогресс шагов AI-поиска с кнопкой остановки', aiSteps()),
  'ai-diff-good': ill(
    240,
    154,
    'Подсветка правок ИИ с кнопками «Принять» и «Отклонить»',
    screen(12, 8, 216, 138, 12) +
      title(24, 28, 'Правка документа', 10.5) +
      card(24, 38, 192, 62, 8) +
      text(34, 56, '− Осуществить возврат средств', { size: 8.5, cls: 'danger' }) +
      text(34, 74, '+ Вернуть деньги за заказ', { size: 8.5, weight: 700, cls: 'success' }) +
      text(34, 90, 'Изменена 1 строка', { size: 7.5, cls: 'muted' }) +
      button(24, 108, 90, 24, 'Отклонить', 'secondary') +
      button(126, 108, 90, 24, 'Принять'),
  ),
  'ai-diff-bad': ill(
    240,
    154,
    'ИИ молча перезаписал весь документ без подсветки изменений и отмены',
    screen(12, 8, 216, 138, 12) +
      title(24, 28, 'Правка документа', 10.5) +
      card(24, 38, 192, 62, 8) +
      lines(34, 52, [156, 168, 140], 11, 5) +
      text(34, 90, 'Весь текст заменён (Undo нет)', { size: 8, cls: 'danger' }) +
      button(24, 108, 192, 24, 'Готово', 'secondary'),
  ),
  'ai-context-good': ill(
    240,
    150,
    'Поле запроса с видимыми чипами прикреплённого контекста: Договор.pdf и Выделение',
    screen(12, 8, 216, 134, 12) +
      title(24, 28, 'Контекст запроса', 10.5) +
      rect(24, 42, 88, 20, 'accent', 10) +
      text(68, 55, 'Договор.pdf ×', { size: 8, weight: 600, cls: 'on-accent', anchor: 'middle' }) +
      rect(118, 42, 84, 20, 'block', 10) +
      text(160, 55, 'Абзац 3 ×', { size: 8, cls: 'ink', anchor: 'middle' }) +
      field(24, 74, 192, 26, { value: 'Найди риски в сроках' }) +
      text(24, 118, 'Видно, на что опирается модель', { size: 8, cls: 'success' }),
  ),
  'ai-context-bad': ill(
    240,
    150,
    'Поле запроса без индикации, какие файлы и страницы видит ассистент',
    screen(12, 8, 216, 134, 12) +
      title(24, 28, 'Чат с ассистентом', 10.5) +
      field(24, 74, 192, 26, { value: 'Найди риски в сроках' }) +
      text(24, 118, 'Непонятно, видит ли ИИ договор', { size: 8, cls: 'danger' }),
  ),
};

export const aiUxTrackArt: Record<string, Illustration> = {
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
