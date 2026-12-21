/** Тексты сообщений «Поделиться»: результат сессии, стрик и урок. Чистая логика, покрыта тестами. */
import { lessonById, questions, readingMinutes, trackById } from '../content';
import type { ShareRequest } from './api-types';
import { plural } from './bot';

/** Картинка карточки: web/public/share/<image>.jpg, рисуется скриптом scripts/render-share.mjs */
export type ShareImage = 'result' | 'streak' | 'lesson';

export interface ShareContent {
  image: ShareImage;
  /** Строки сообщения; **жирный** превращается в <b> в подписи и убирается в обычном тексте */
  lines: string[];
  button: string;
  /** Параметр ссылки t.me/<бот>?startapp=…: метка источника, а для урока — ещё и какой урок открыть */
  startParam: string;
}

const days = (n: number) => `${n} ${plural(n, 'день', 'дня', 'дней')}`;

/** Сколько вопросов, с запасом вниз до сотни: «больше 1000» не устареет при каждом новом вопросе */
const questionsRounded = () => `${Math.floor(questions.length / 100) * 100}+`;

/**
 * Что отправить. streak — текущий стрик и рекорд из базы, а не с клиента.
 * Глаголы без рода («мой результат», а не «я прошёл»): пол человека мы не знаем.
 */
export function shareContent(req: ShareRequest, streak: { current: number; best: number }): ShareContent | null {
  if (req.kind === 'lesson') {
    const lesson = lessonById.get(req.lessonId);
    if (!lesson) return null;
    const origin = lesson.sources[0].title.split(':')[0];
    return {
      image: 'lesson',
      lines: [
        `📖 **«${lesson.title}»** — урок из UX-тренажёра`,
        '',
        lesson.description,
        '',
        `${readingMinutes(lesson)} мин простым языком по материалам ${origin}, а после — три вопроса на закрепление.`,
      ],
      button: 'Читать урок',
      startParam: lesson.id,
    };
  }

  if (req.kind === 'profile') {
    const name = String(req.name ?? '').trim().slice(0, 48);
    if (!name) return null;
    const acc = Math.max(0, Math.min(100, Math.round(Number(req.accuracy) || 0)));
    const lessons = Math.max(0, Math.min(500, Math.round(Number(req.lessons) || 0)));
    const awardsUnlocked = Math.max(0, Math.min(50, Math.round(Number(req.awardsUnlocked) || 0)));
    const awardsTotal = Math.max(1, Math.min(50, Math.round(Number(req.awardsTotal) || 12)));
    const statsParts: string[] = [];
    if (streak.current > 0) statsParts.push(`🔥 ${days(streak.current)}`);
    if (acc > 0) statsParts.push(`🎯 ${acc}%`);
    if (lessons > 0) statsParts.push(`📖 ${lessons} ур.`);
    statsParts.push(`🏅 ${awardsUnlocked}/${awardsTotal}`);
    const lines = [
      `✨ **Профиль в UX-тренажёре: ${name}**`,
      '',
      statsParts.join('   '),
      '',
      `Прокачивай UX/UI, Figma и гайдлайны по 5 минут в день (${questionsRounded()} вопросов):`,
    ];
    return { image: 'streak', lines, button: 'Открыть тренажёр', startParam: 'share_profile' };
  }

  if (req.kind === 'streak') {
    if (streak.current < 1) return null;
    const lines = [`🔥 **${days(streak.current)} подряд** в UX-тренажёре`, ''];
    if (streak.best > streak.current) lines.push(`Рекорд — ${days(streak.best)}. Иду на новый.`);
    else if (streak.current > 1) lines.push('Это мой рекорд!');
    lines.push(`Каждый день по несколько вопросов из UX, гайдлайнов и Figma. Присоединяйся — их тут ${questionsRounded()}.`);
    return { image: 'streak', lines, button: 'Открыть тренажёр', startParam: 'share_streak' };
  }

  if (req.kind === 'diagnostic') {
    const { level, correct, total, axes } = req;
    if (
      typeof level !== 'string' ||
      !level.trim() ||
      level.length > 24 ||
      !Number.isInteger(correct) ||
      !Number.isInteger(total) ||
      total < 1 ||
      total > 50 ||
      correct < 0 ||
      correct > total ||
      !Array.isArray(axes) ||
      axes.length === 0 ||
      axes.length > 8
    ) {
      return null;
    }
    const pct = Math.round((correct / total) * 100);
    const breakdown = axes
      .map((a) => `${String(a.label).slice(0, 20)} ${Math.max(0, Math.min(100, Math.round(Number(a.pct) || 0)))}%`)
      .join(' · ');
    const lines = [
      `🧭 **Карта навыков UX/UI: ${level.trim()}** — ${correct} из ${total} (${pct}%)`,
      '',
      breakdown,
      '',
      'Узнай свой уровень по 6 направлениям за 5 минут:',
    ];
    return { image: 'result', lines, button: 'Узнать свой уровень', startParam: 'share_diagnostic' };
  }

  const { correct, total, session } = req;
  if (!Number.isInteger(correct) || !Number.isInteger(total) || total < 1 || total > 50 || correct < 0 || correct > total) return null;
  const score = `**${correct} из ${total}**`;
  let head: string;
  if (session.mode === 'track') {
    const track = trackById.get(session.track);
    if (!track) return null;
    head = `${track.emoji} Мой результат в UX-тренажёре: ${score} в теме «${track.title}»`;
  } else if (session.mode === 'lesson') {
    const lesson = lessonById.get(session.lesson);
    if (!lesson) return null;
    head = `📖 Урок «${lesson.title}» прочитан, на закреплении — ${score}`;
  } else if (session.mode === 'warmup') {
    head = `🎯 Разминка в UX-тренажёре: ${score}`;
  } else if (session.mode === 'diagnostic') {
    head = `🧭 Диагностика UX/UI: ${score}`;
  } else {
    head = `↻ Повторение в UX-тренажёре: ${score}`;
  }
  const lines = [head, ''];
  if (streak.current > 1) lines.push(`🔥 Стрик — ${days(streak.current)} подряд`);
  lines.push(correct === total ? 'Без единой ошибки. Повторишь?' : 'А сколько наберёшь ты?');
  return { image: 'result', lines, button: 'Проверить себя', startParam: 'share_result' };
}

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Подпись к картинке в HTML-разметке Telegram */
export const shareCaption = (c: ShareContent) => c.lines.map((l) => escapeHtml(l).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')).join('\n');

/** Тот же текст без разметки — для t.me/share и системного «Поделиться» */
export const sharePlainText = (c: ShareContent) => c.lines.map((l) => l.replace(/\*\*(.+?)\*\*/g, '$1')).join('\n');

/** Сколько весит самая тяжёлая карточка 1280×720 с запасом: больше — значит, прислали не то */
const MAX_IMAGE_BYTES = 600_000;

/** JPEG из base64 от клиента, если это правда JPEG разумного размера; иначе null */
export function decodeShareImage(base64: unknown): Uint8Array | null {
  if (typeof base64 !== 'string' || base64.length > (MAX_IMAGE_BYTES * 4) / 3 + 4) return null;
  let bytes: Uint8Array;
  try {
    bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  } catch {
    return null;
  }
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) return null;
  return hasRestartMarkers(bytes) ? null : bytes;
}

/**
 * Есть ли в JPEG интервал перезапуска (DRI). Такие пишет canvas на iPhone; Mini App кодирует сам и их не шлёт.
 * Добавлено, когда искали, почему карточка на iPhone обрезана: причина оказалась в фото по ссылке, а не в DRI,
 * но проверка безвредна — такой файл может прислать только старая версия из кеша, и она получит общую картинку.
 * Смотрим только заголовки до начала данных (SOS).
 */
export function hasRestartMarkers(bytes: Uint8Array): boolean {
  let i = 2;
  while (i + 3 < bytes.length && bytes[i] === 0xff) {
    const marker = bytes[i + 1];
    if (marker === 0xdd) return true;
    if (marker === 0xda) return false;
    i += 2 + ((bytes[i + 2] << 8) | bytes[i + 3]);
  }
  return false;
}
