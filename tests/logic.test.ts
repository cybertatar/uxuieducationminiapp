import { describe, expect, it } from 'vitest';
import { createHmac } from 'node:crypto';
import { validateInitData } from '../src/auth';
import { applyAnswer } from '../src/review';
import { pickDailyQuestion, pickDiagnosticSession, pickTrackSession, pickWarmupSession } from '../src/select';
import { DIAGNOSTIC_AXES, DIAGNOSTIC_PER_AXIS, diagnosticLevel, scoreDiagnostic } from '../src/diagnostic';
import { nextRoadmapLesson, ROADMAP_STAGES } from '../src/roadmap';
import { shareContent } from '../src/share';
import { applyActivity, streakAtRisk, streakFreezePending, visibleStreak } from '../src/streak';
import { searchLessons } from '../src/lesson-search';
import { addDays, localDate, nextOccurrence, zonedToUtc } from '../src/time';
import { plural } from '../src/bot';
import { lessons, questionById, questions, questionsByTrack, sections, trackById, tracks, warmupPool, type ChoiceQuestion, type OrderQuestion, type Question, type TrackId } from '../content';
import { REPORT_COMMENT_MAX, REPORT_REASONS } from '../src/api-types';
import { parseReport, reportText, type ReportRow } from '../src/reports';
import { authorName, nextQuestionId, normalizeSource, parseSuggestion, questionSnippet, suggestionText, type SuggestionRow } from '../src/suggestions';
import { accuracy, trackHighlights, weakTopics } from '../src/stats';
import { parseSource, type UserRow } from '../src/db';
import { shouldOfferSupport } from '../src/support';

describe('time', () => {
  it('считает локальную дату в поясе пользователя', () => {
    const ms = Date.UTC(2026, 0, 1, 22, 30); // 22:30 UTC = 01:30 по Москве
    expect(localDate('Europe/Moscow', ms)).toBe('2026-01-02');
    expect(localDate('Europe/London', ms)).toBe('2026-01-01');
  });

  it('переводит локальное время в UTC с учётом летнего времени', () => {
    expect(zonedToUtc('2026-01-15', '10:00', 'Europe/Moscow')).toBe(Date.UTC(2026, 0, 15, 7, 0));
    expect(zonedToUtc('2026-01-15', '10:00', 'Europe/Berlin')).toBe(Date.UTC(2026, 0, 15, 9, 0));
    expect(zonedToUtc('2026-07-15', '10:00', 'Europe/Berlin')).toBe(Date.UTC(2026, 6, 15, 8, 0));
  });

  it('nextOccurrence: сегодня, если время ещё не наступило, иначе завтра', () => {
    const at9 = Date.UTC(2026, 0, 15, 6, 0); // 09:00 Москва
    expect(nextOccurrence('Europe/Moscow', '10:00', at9)).toBe(Date.UTC(2026, 0, 15, 7, 0));
    expect(nextOccurrence('Europe/Moscow', '08:00', at9)).toBe(Date.UTC(2026, 0, 16, 5, 0));
    expect(nextOccurrence('Europe/Moscow', '09:00', at9)).toBe(Date.UTC(2026, 0, 16, 6, 0));
  });

  it('addDays переходит через границы месяцев', () => {
    expect(addDays('2026-02-28', 1)).toBe('2026-03-01');
    expect(addDays('2026-01-01', -1)).toBe('2025-12-31');
  });
});

describe('streak', () => {
  const s = (current: number, lastActiveDate: string | null) => ({ current, best: current, lastActiveDate });

  it('растёт, если вчера был активен', () => {
    expect(applyActivity(s(3, '2026-05-09'), '2026-05-10')).toMatchObject({ current: 4, best: 4, extended: true });
  });
  it('не растёт дважды за день', () => {
    expect(applyActivity(s(3, '2026-05-10'), '2026-05-10')).toMatchObject({ current: 3, extended: false });
  });
  it('сбрасывается после пропуска, но лучший результат сохраняется', () => {
    expect(applyActivity({ current: 5, best: 5, lastActiveDate: '2026-05-07' }, '2026-05-10')).toMatchObject({
      current: 1,
      best: 5,
    });
  });
  it('сгоревший стрик показывается как 0', () => {
    expect(visibleStreak(s(5, '2026-05-08'), '2026-05-10')).toBe(0);
    expect(visibleStreak(s(5, '2026-05-09'), '2026-05-10')).toBe(5);
  });
  it('под угрозой — только если вчера был активен, а сегодня нет', () => {
    expect(streakAtRisk(s(5, '2026-05-09'), '2026-05-10')).toBe(true);
    expect(streakAtRisk(s(5, '2026-05-10'), '2026-05-10')).toBe(false);
    expect(streakAtRisk(s(0, null), '2026-05-10')).toBe(false);
  });
  it('заморозка спасает стрик после пропуска одного дня и сохраняет дату пропуска', () => {
    const state = { current: 5, best: 5, lastActiveDate: '2026-05-08', freezes: 1 };
    expect(visibleStreak(state, '2026-05-10')).toBe(5);
    expect(streakFreezePending(state, '2026-05-10')).toBe(true);
    expect(streakAtRisk(state, '2026-05-10')).toBe(true);

    const res = applyActivity(state, '2026-05-10');
    expect(res).toMatchObject({ current: 6, best: 6, freezes: 0, extended: true, frozenDates: ['2026-05-09'], freezeEarned: false });
  });
  it('если пропущено больше дней, чем заморозок, стрик сгорает, а заморозки не тратятся', () => {
    const state = { current: 5, best: 5, lastActiveDate: '2026-05-07', freezes: 1 };
    expect(visibleStreak(state, '2026-05-10')).toBe(0);
    expect(streakFreezePending(state, '2026-05-10')).toBe(false);
    expect(applyActivity(state, '2026-05-10')).toMatchObject({ current: 1, best: 5, freezes: 1, frozenDates: [] });
  });
  it('каждые 7 дней подряд дают +1 заморозку, но не больше 2', () => {
    expect(applyActivity({ current: 6, best: 6, lastActiveDate: '2026-05-09', freezes: 1 }, '2026-05-10')).toMatchObject({
      current: 7,
      freezes: 2,
      freezeEarned: true,
    });
    expect(applyActivity({ current: 6, best: 6, lastActiveDate: '2026-05-09', freezes: 2 }, '2026-05-10')).toMatchObject({
      current: 7,
      freezes: 2,
      freezeEarned: false,
    });
  });
});

describe('поиск по учебнику', () => {
  it('находит уроки по заголовку, терминам и с уравниванием ё/е', () => {
    const fitts = searchLessons('Фиттс', lessons, trackById);
    expect(fitts.length).toBeGreaterThan(0);
    expect(fitts[0].lesson.title.toLowerCase()).toContain('фиттс');

    const withYo = searchLessons('тёмн', lessons, trackById);
    const withYe = searchLessons('темн', lessons, trackById);
    expect(withYo.length).toBeGreaterThan(0);
    expect(withYo.map((h) => h.lesson.id)).toEqual(withYe.map((h) => h.lesson.id));
  });

  it('требует совпадения всех слов и возвращает пустой список для пустого запроса', () => {
    expect(searchLessons('   ', lessons, trackById)).toEqual([]);
    expect(searchLessons('абракадабра12345', lessons, trackById)).toEqual([]);
    const single = searchLessons('контраст', lessons, trackById);
    const multi = searchLessons('контраст wcag', lessons, trackById);
    expect(multi.length).toBeGreaterThan(0);
    expect(multi.length).toBeLessThanOrEqual(single.length);
  });

  it('понимает RU↔EN синонимы и сбитую раскладку (фигма ↔ figma, fitts ↔ фиттс, ашпьф)', () => {
    const figmaEn = searchLessons('figma', lessons, trackById);
    const figmaRu = searchLessons('фигма', lessons, trackById);
    const figmaLayout = searchLessons('ашпьф', lessons, trackById);
    expect(figmaEn.length).toBeGreaterThan(0);
    expect(figmaRu.length).toBeGreaterThan(0);
    expect(figmaLayout.length).toBeGreaterThan(0);
    expect(figmaRu.map((h) => h.lesson.id)).toEqual(figmaEn.map((h) => h.lesson.id));

    const fittsEn = searchLessons('fitts', lessons, trackById);
    expect(fittsEn.length).toBeGreaterThan(0);
    expect(fittsEn[0].lesson.title.toLowerCase()).toContain('фиттс');

    expect(searchLessons('wireframe', lessons, trackById).length).toBeGreaterThan(0);
    expect(searchLessons('вайрфрейм', lessons, trackById).length).toBeGreaterThan(0);
  });
});

describe('review', () => {
  const today = '2026-05-10';
  it('ошибка ставит вопрос на повторение завтра', () => {
    expect(applyAnswer(null, false, today)).toMatchObject({ box: 0, dueDate: '2026-05-11', lastCorrect: false });
  });
  it('верный ответ с первого раза не попадает в повторение', () => {
    expect(applyAnswer(null, true, today)).toMatchObject({ dueDate: null, lastCorrect: true });
  });
  it('верные повторения отодвигают показ 1 → 3 → 7 дней и выпускают вопрос', () => {
    let a = applyAnswer(null, false, today);
    a = applyAnswer(a, true, '2026-05-11');
    expect(a).toMatchObject({ box: 1, dueDate: '2026-05-14' });
    a = applyAnswer(a, true, '2026-05-14');
    expect(a).toMatchObject({ box: 2, dueDate: '2026-05-21' });
    a = applyAnswer(a, true, '2026-05-21');
    expect(a.dueDate).toBeNull();
  });
});

describe('select', () => {
  const pool = questionsByTrack('heuristics');
  it('сессия из 10 уникальных вопросов трека', () => {
    const ids = pickTrackSession(pool, new Map(), '2026-05-10');
    expect(ids).toHaveLength(10);
    expect(new Set(ids).size).toBe(10);
  });
  it('новые вопросы идут раньше уже отвеченных', () => {
    const answers = new Map(
      pool.slice(0, 25).map((q) => [q.id, { attempts: 1, correctTotal: 1, lastCorrect: true, box: 0, dueDate: null }]),
    );
    const ids = pickTrackSession(pool, answers, '2026-05-10');
    expect(ids.slice(0, 5).every((id) => !answers.has(id))).toBe(true);
  });
  it('вопрос дня никогда не содержит картинку', () => {
    for (let i = 0; i < 50; i++) {
      const id = pickDailyQuestion(pool, new Map(), '2026-05-10');
      expect(pool.find((q) => q.id === id)!.image).toBeUndefined();
    }
  });
});

describe('разминка', () => {
  const sectionOf = (id: string) => sections.find((s) => s.tracks.includes(questionById.get(id)!.track))!.id;
  const correct = { attempts: 1, correctTotal: 1, lastCorrect: true, box: 0, dueDate: null };

  it('10 уникальных вопросов: 4 из UX, 3 из гайдлайнов, 3 из Figma', () => {
    const ids = pickWarmupSession(questionById, new Map());
    expect(ids).toHaveLength(10);
    expect(new Set(ids).size).toBe(10);
    const count = (s: string) => ids.filter((id) => sectionOf(id) === s).length;
    expect([count('ux'), count('guidelines'), count('figma')]).toEqual([4, 3, 3]);
  });

  it('разделы чередуются, начинаем с UX', () => {
    const ids = pickWarmupSession(questionById, new Map());
    expect(ids.map(sectionOf)).toEqual(['ux', 'guidelines', 'figma', 'ux', 'guidelines', 'figma', 'ux', 'guidelines', 'figma', 'ux']);
  });

  it('при повторной разминке сначала новые вопросы', () => {
    const first = pickWarmupSession(questionById, new Map());
    const answers = new Map(first.map((id) => [id, correct]));
    const second = pickWarmupSession(questionById, answers);
    // В каждом разделе новые занимают столько мест, сколько их осталось (но не больше доли раздела)
    const shares = { ux: 4, guidelines: 3, figma: 3 } as const;
    const expected = sections.reduce((n, s) => n + Math.min(shares[s.id], warmupPool[s.id].filter((id) => !answers.has(id)).length), 0);
    expect(second.filter((id) => !answers.has(id))).toHaveLength(expected);
    expect(second).toHaveLength(10);
  });
});

describe('auth', () => {
  const token = '123456:TEST';
  function sign(fields: Record<string, string>) {
    const dcs = Object.keys(fields).sort().map((k) => `${k}=${fields[k]}`).join('\n');
    const secret = createHmac('sha256', 'WebAppData').update(token).digest();
    const hash = createHmac('sha256', secret).update(dcs).digest('hex');
    return new URLSearchParams({ ...fields, hash }).toString();
  }
  const now = Date.UTC(2026, 4, 10);
  const fields = { auth_date: String(now / 1000 - 60), user: JSON.stringify({ id: 42, first_name: 'Аня' }) };

  it('принимает корректную подпись', async () => {
    expect(await validateInitData(sign(fields), token, 86400, now)).toMatchObject({ id: 42 });
  });
  it('отклоняет подделку', async () => {
    const tampered = sign(fields).replace('42', '43');
    expect(await validateInitData(tampered, token, 86400, now)).toBeNull();
  });
  it('отклоняет устаревшие данные', async () => {
    expect(await validateInitData(sign(fields), token, 30, now)).toBeNull();
  });
});

describe('источник из ссылки', () => {
  it('принимает метки из букв, цифр, _ и -', () => {
    expect(parseSource('vc')).toBe('vc');
    expect(parseSource('Chat_Figma-2')).toBe('chat_figma-2');
  });

  it('пустая или чужая метка — без источника', () => {
    expect(parseSource('')).toBeNull();
    expect(parseSource(undefined)).toBeNull();
    expect(parseSource(null)).toBeNull();
    expect(parseSource('vc ru')).toBeNull();
    expect(parseSource('x'.repeat(65))).toBeNull();
  });
});

describe('plural', () => {
  it('склоняет «день»', () => {
    expect([1, 2, 5, 11, 21, 22, 25].map((n) => plural(n, 'день', 'дня', 'дней'))).toEqual([
      'день', 'дня', 'дней', 'дней', 'день', 'дня', 'дней',
    ]);
  });
});

describe('тексты бота', () => {
  it('укладываются в лимиты Telegram', async () => {
    const { botDescription, botShortDescription, welcomeText } = await import('../src/texts');
    expect(botDescription().length).toBeLessThanOrEqual(512);
    expect(botShortDescription().length).toBeLessThanOrEqual(120);
    // Приветствие уходит подписью к анимации, а у подписи лимит 1024 символа
    expect(welcomeText('Аня').length).toBeLessThanOrEqual(1024);
    expect(welcomeText('А'.repeat(64)).length).toBeLessThanOrEqual(1024);
  });
});

describe('предложение вопроса дня', async () => {
  const { shouldOfferDaily } = await import('../src/service');
  const user = (fields: Partial<UserRow>) => ({ can_message: 1, daily_enabled: 0, daily_offered: 0, ...fields }) as UserRow;

  it('приходит один раз и только тем, кому бот может писать', () => {
    expect(shouldOfferDaily(user({}))).toBe(true);
    expect(shouldOfferDaily(user({ daily_offered: 1 }))).toBe(false);
    expect(shouldOfferDaily(user({ can_message: 0 }))).toBe(false);
  });

  it('не приходит, если вопрос дня уже включён', () => {
    expect(shouldOfferDaily(user({ daily_enabled: 1 }))).toBe(false);
  });
});

describe('статистика', () => {
  it('сильная и слабая темы — только при достаточном числе ответов', () => {
    const t = (id: TrackId, attempts: number, correct: number) => ({ id, attempts, correct });
    expect(trackHighlights([t('wcag', 9, 9), t('hig', 20, 5)])).toEqual({ strongest: null, weakest: null });
    expect(trackHighlights([t('wcag', 10, 9), t('hig', 20, 5), t('material', 10, 7)])).toEqual({
      strongest: { id: 'wcag', accuracy: 0.9 },
      weakest: { id: 'hig', accuracy: 0.25 },
    });
    expect(trackHighlights([t('wcag', 10, 8), t('hig', 20, 16)])).toEqual({ strongest: null, weakest: null });
  });

  it('точность без ответов не считается', () => {
    expect(accuracy({ attempts: 0, correct: 0 })).toBeNull();
    expect(accuracy({ attempts: 4, correct: 3 })).toBe(0.75);
  });

  describe('что почитать', () => {
    const link = (url: string) => ({ title: url, url });
    const q = (id: string, topic: string, url: string) =>
      ({ id, track: 'heuristics', topic, text: '', summary: '', explanation: '', options: ['a', 'b'], correct: 0, links: [link(url), link('extra')] }) as Question;
    const a = (attempts: number, correctTotal: number) => ({ attempts, correctTotal });
    const pool = [q('1', 'A', 'a1'), q('2', 'A', 'a2'), q('3', 'A', 'a2'), q('4', 'B', 'b1'), q('5', 'C', 'c1'), q('6', 'D', 'a2')];

    it('темы по числу ошибок, статья — та, на чьих вопросах ошибались чаще', () => {
      const answers = new Map([['1', a(3, 1)], ['2', a(2, 0)], ['3', a(2, 1)], ['4', a(1, 0)], ['5', a(4, 4)]]);
      expect(weakTopics(pool, answers)).toEqual([
        { track: 'heuristics', topic: 'A', mistakes: 5, link: link('a2') },
        { track: 'heuristics', topic: 'B', mistakes: 1, link: link('b1') },
      ]);
    });

    it('при равенстве ошибок выше тема с худшей точностью', () => {
      const answers = new Map([['4', a(10, 8)], ['5', a(2, 0)]]);
      expect(weakTopics(pool, answers).map((t) => t.topic)).toEqual(['C', 'B']);
    });

    it('одна статья не повторяется, список ограничен', () => {
      const answers = new Map([['2', a(5, 0)], ['6', a(3, 0)], ['4', a(1, 0)], ['5', a(1, 0)]]);
      expect(weakTopics(pool, answers).map((t) => t.topic)).toEqual(['A', 'B', 'C']);
      expect(weakTopics(pool, answers, 1)).toHaveLength(1);
    });
  });
});

describe('календарь занятий', async () => {
  const { addMonths, dayLevel, monthGrid, summarize, yearWeeks } = await import('../src/calendar');
  const day = (date: string, active: boolean, answers = 0, correct = 0) => ({ date, active, answers, correct });

  it('листает месяцы через границу года', () => {
    expect(addMonths('2026-01', -1)).toBe('2025-12');
    expect(addMonths('2026-12', 1)).toBe('2027-01');
    expect(addMonths('2026-10', -14)).toBe('2025-08');
  });

  it('сетка месяца начинается с понедельника', () => {
    // 1 октября 2026 — четверг
    const g = monthGrid('2026-10');
    expect(g[0]).toEqual([null, null, null, '2026-10-01', '2026-10-02', '2026-10-03', '2026-10-04']);
    expect(g.flat().filter(Boolean)).toHaveLength(31);
    expect(g.every((w) => w.length === 7)).toBe(true);
  });

  it('уровень дня растёт с числом ответов, незасчитанный день — самый бледный', () => {
    expect(dayLevel(undefined)).toBe(0);
    expect(dayLevel(day('2026-10-01', false, 3))).toBe(1);
    expect(dayLevel(day('2026-10-01', true))).toBe(2);
    expect(dayLevel(day('2026-10-01', true, 12))).toBe(3);
    expect(dayLevel(day('2026-10-01', true, 25))).toBe(4);
  });

  it('итоги считают точность только по дням с ответами', () => {
    expect(summarize([day('2026-10-01', true, 10, 8), day('2026-10-02', true), day('2026-10-03', false, 10, 6)])).toEqual({
      activeDays: 2,
      answers: 20,
      accuracy: 0.7,
    });
    expect(summarize([day('2026-10-02', true)]).accuracy).toBeNull();
  });

  it('годовая карта заканчивается текущей неделей без будущих дней', () => {
    const w = yearWeeks('2026-10-21'); // среда
    expect(w).toHaveLength(53);
    expect(w.at(-1)).toEqual(['2026-10-19', '2026-10-20', '2026-10-21', null, null, null, null]);
    expect(w[0][0]).toBe('2025-10-20');
  });
});

describe('reports', () => {
  const choice = questions.find((q) => (q.kind ?? 'choice') === 'choice' && !('image' in q && q.image))! as ChoiceQuestion;
  const order = questions.find((q) => q.kind === 'order')! as OrderQuestion;
  const hotspot = questions.find((q) => q.kind === 'hotspot')!;
  const row = (over: Partial<ReportRow> = {}): ReportRow => ({
    id: 1,
    user_id: 42,
    question_id: choice.id,
    reason: 'answer',
    comment: null,
    answer: null,
    context: null,
    status: 'new',
    created_at: 0,
    resolved_at: null,
    ...over,
  });
  const details = {
    from: { first_name: 'Аня', username: 'anya' },
    history: { attempts: 3, correctTotal: 1, lastCorrect: false, box: 0, dueDate: null },
    stats: { answers: 40, correct: 10, topWrong: { option: (choice.correct + 1) % choice.options.length, n: 20 } },
    reports: 3,
  };
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const short = (s: string, max = 70) => esc(s.length > max ? `${s.slice(0, max - 1).trimEnd()}…` : s);

  it('принимает только существующий вопрос и причину из списка', () => {
    expect(parseReport({ questionId: choice.id, reason: 'typo' }, questionById)).toEqual({ questionId: choice.id, reason: 'typo', comment: null, answer: null, context: null });
    expect(parseReport({ questionId: 'нет-такого', reason: 'typo' }, questionById)).toBeNull();
    expect(parseReport({ questionId: choice.id, reason: 'toString' as never }, questionById)).toBeNull();
  });

  it('для «Другое» нужен комментарий, длинный обрезается', () => {
    expect(parseReport({ questionId: choice.id, reason: 'other', comment: '   ' }, questionById)).toBeNull();
    const long = parseReport({ questionId: choice.id, reason: 'other', comment: 'а'.repeat(REPORT_COMMENT_MAX + 100) }, questionById);
    expect(long?.comment).toHaveLength(REPORT_COMMENT_MAX);
  });

  it('ответ и контекст чистятся: мусор отбрасывается, остальное сохраняется', () => {
    const r = parseReport(
      {
        questionId: choice.id,
        reason: 'typo',
        answer: { option: 1, checked: true, picks: [2, 'x' as never], points: [[10.4, 20.6]] },
        context: { session: { mode: 'track', track: 'нет' as never }, position: 2, total: 10, app: '1.8.1', platform: 'x'.repeat(100), extra: 1 } as never,
      },
      questionById,
    );
    expect(r?.answer).toEqual({ option: 1, checked: true, points: [[10, 21]] });
    expect(r?.context).toEqual({ position: 2, total: 10, app: '1.8.1', platform: 'x'.repeat(40) });
    expect(parseReport({ questionId: choice.id, reason: 'typo', answer: { option: -1, checked: true } }, questionById)?.answer).toBeNull();
  });

  it('сообщение автору: слова человека и данные бота', () => {
    const wrong = (choice.correct + 1) % choice.options.length;
    const text = reportText(
      row({
        comment: 'Спорно <b>',
        answer: JSON.stringify({ option: wrong, checked: true }),
        context: JSON.stringify({ session: { mode: 'review' }, position: 2, total: 10, app: '1.8.1', platform: 'ios', tgVersion: '8.0', scheme: 'dark', viewport: '390×844' }),
      }),
      choice,
      details,
    );
    expect(text).toContain(REPORT_REASONS.answer);
    expect(text).toContain(choice.id);
    expect(text).toContain('Спорно &lt;b&gt;');
    expect(text).toContain(`Ответ: «${short(choice.options[wrong])}» ❌`);
    expect(text).toContain(`Верный: «${short(choice.options[choice.correct])}»`);
    expect(text).toContain('Этот человек: попыток 3, верных 1');
    expect(text).toContain('Все пользователи: ответов 40, верно 25%; чаще всего ошибаются на');
    expect(text).toContain('Сессия: повторение ошибок, вопрос 3 из 10');
    expect(text).toContain('приложение 1.8.1 · ios, Telegram 8.0 · тёмная тема · 390×844');
    expect(text).toContain('Аня @anya (id 42) · сообщений о вопросе: 3');
  });

  it('порядок шагов показывается текстом, а без ответа так и сказано', () => {
    const picks = order.items.map((_, i) => i).reverse();
    const text = reportText(row({ question_id: order.id, answer: JSON.stringify({ option: 1, checked: true, picks }) }), order, details);
    expect(text).toContain(`Ответ: «${esc(order.items.at(-1)!.slice(0, 39))}`);
    expect(text).toContain('Верно: «');
    expect(reportText(row({ question_id: hotspot.id }), hotspot, details)).toContain('Ответ: ещё не выбран');
  });

  it('в «тапни» видна точка и нужная зона, разобранное помечено', () => {
    const text = reportText(
      row({ question_id: hotspot.id, answer: JSON.stringify({ option: 1, checked: true, points: [[12, 34]] }), status: 'fixed' }),
      hotspot,
      { ...details, from: { first_name: null, username: null }, history: null, stats: { answers: 0, correct: 0, topWrong: null }, reports: 1 },
    );
    expect(text).toContain('Тап: (12, 34) ❌');
    expect(text).toContain('Нужная зона');
    expect(text).toContain('Этот человек: ответов на вопрос ещё не было');
    expect(text).toContain('ответов ещё нет');
    expect(text).toContain('Исправлено');
    expect(text).toContain('От: (id 42)');
    expect(text).not.toContain('сообщений о вопросе');
  });
});

describe('suggestions', () => {
  const ok = {
    track: 'heuristics' as const,
    text: '  Что показать во время долгой загрузки?  ',
    correct: 'Прогресс и оставшееся время',
    wrong: ['Спиннер', '  ', 'Ничего'],
    explanation: 'Так человек понимает, сколько ждать.',
    source: 'https://www.nngroup.com/articles/progress-indicators/',
  };
  const row = (over: Partial<SuggestionRow> = {}): SuggestionRow => ({
    id: 7,
    user_id: 42,
    track: 'heuristics',
    text: "Что значит 'Hug'?",
    correct: 'Размер по содержимому',
    wrong: JSON.stringify(['Фиксированный размер']),
    explanation: 'Строка\nс переносом',
    source: 'https://help.figma.com',
    screen: null,
    status: 'new',
    created_at: 0,
    resolved_at: null,
    ...over,
  });

  it('чистит форму: пробелы по краям, пустые неправильные варианты', () => {
    expect(parseSuggestion(ok)).toEqual({
      track: 'heuristics',
      text: 'Что показать во время долгой загрузки?',
      correct: 'Прогресс и оставшееся время',
      wrong: ['Спиннер', 'Ничего'],
      explanation: 'Так человек понимает, сколько ждать.',
      source: 'https://www.nngroup.com/articles/progress-indicators/',
      screen: null,
    });
  });

  it('отклоняет неизвестную тему, короткие тексты и повторяющиеся варианты', () => {
    expect(parseSuggestion({ ...ok, track: 'нет' as never })).toBeNull();
    expect(parseSuggestion({ ...ok, text: 'Коротко' })).toBeNull();
    expect(parseSuggestion({ ...ok, explanation: 'Мало' })).toBeNull();
    expect(parseSuggestion({ ...ok, wrong: ['  '] })).toBeNull();
    expect(parseSuggestion({ ...ok, wrong: ['a', 'b', 'c', 'd'] })).toBeNull();
    expect(parseSuggestion({ ...ok, wrong: ['прогресс И оставшееся время'] })).toBeNull();
  });

  it('берёт только ссылки http и https, протокол можно не писать', () => {
    expect(parseSuggestion({ ...ok, source: 'javascript:alert(1)' })?.source).toBeNull();
    expect(parseSuggestion({ ...ok, source: 'не ссылка' })?.source).toBeNull();
    expect(normalizeSource('nngroup.com/articles/progress-indicators/')).toBe('https://nngroup.com/articles/progress-indicators/');
    expect(normalizeSource('http://help.figma.com')).toBe('http://help.figma.com/');
    expect(normalizeSource('figma')).toBeNull();
    expect(normalizeSource('localhost:3000')).toBeNull();
  });

  it('следующий id продолжает нумерацию трека', () => {
    const ids = questionsByTrack('heuristics').map((q) => Number(/-(\d+)$/.exec(q.id)![1]));
    expect(nextQuestionId('heuristics', questions)).toBe(`h-${String(Math.max(...ids) + 1).padStart(3, '0')}`);
    expect(questionById.has(nextQuestionId('figma-props', questions))).toBe(false);
  });

  it('подпись автора — ник, а без ника имя', () => {
    expect(authorName({ first_name: 'Аня', username: 'anya' })).toBe('@anya');
    expect(authorName({ first_name: 'Аня', username: null })).toBe('Аня');
  });

  it('сообщение автору: вопрос, варианты, разбор, опыт и статус', () => {
    const d = { from: { first_name: 'Аня', username: 'anya' }, track: { answered: 12, attempts: 20, correct: 15 }, suggested: 3, accepted: 1 };
    const text = suggestionText(row(), d);
    expect(text).toContain("<b>Что значит 'Hug'?</b>");
    expect(text).toContain('✅ Размер по содержимому');
    expect(text).toContain('❌ Фиксированный размер');
    expect(text).toContain('вопросов темы 12, верно 75%');
    expect(text).toContain('Предложено вопросов: 3, принято: 1');
    expect(text).not.toContain('Принят');
    expect(suggestionText(row({ status: 'accepted' }), { ...d, track: { answered: 0, attempts: 0, correct: 0 } })).toContain('в этой теме ответов нет');
    expect(suggestionText(row({ status: 'published' }), d)).toContain('Опубликован');
  });

  it('заготовка для content: кавычки и переносы экранированы, автор подписан', () => {
    const snippet = questionSnippet(row(), 'h-200', '@anya');
    expect(snippet).toContain("text: 'Что значит \\'Hug\\'?',");
    expect(snippet).toContain("options: ['Размер по содержимому', 'Фиксированный размер'],");
    expect(snippet).toContain("explanation: 'Строка\\nс переносом',");
    expect(snippet).toContain("author: '@anya',");
  });
});

describe('предложение поддержать проект', () => {
  const DAY = 86_400_000;
  const now = Date.UTC(2026, 9, 25, 12);
  const state = (fields: Partial<Parameters<typeof shouldOfferSupport>[0]>) => ({ sessionsDone: 3, offeredAt: null, donatedAt: null, ...fields });

  it('впервые — после третьего теста, не раньше', () => {
    expect(shouldOfferSupport(state({ sessionsDone: 2 }), now)).toBeNull();
    expect(shouldOfferSupport(state({ sessionsDone: 3 }), now)).toBe('first');
    // Занимался до появления шторки: показываем, но без «3 теста позади»
    expect(shouldOfferSupport(state({ sessionsDone: 40 }), now)).toBe('again');
  });

  it('повторно — не раньше чем через 21 день после показа', () => {
    expect(shouldOfferSupport(state({ sessionsDone: 10, offeredAt: now - 20 * DAY }), now)).toBeNull();
    expect(shouldOfferSupport(state({ sessionsDone: 10, offeredAt: now - 21 * DAY }), now)).toBe('again');
  });

  it('после доната — пауза 90 дней, потом снова по общему правилу', () => {
    expect(shouldOfferSupport(state({ donatedAt: now - 89 * DAY }), now)).toBeNull();
    expect(shouldOfferSupport(state({ donatedAt: now - 90 * DAY, offeredAt: now - 100 * DAY }), now)).toBe('again');
    expect(shouldOfferSupport(state({ donatedAt: now - 90 * DAY, offeredAt: now - 5 * DAY }), now)).toBeNull();
  });
});

describe('типографика', () => {
  it('склеивает короткие слова, тире и числа со следующим словом', async () => {
    const { typo } = await import('../src/typography');
    const n = ' ';
    expect(typo('Тренажёр бесплатный и без рекламы — и таким останется.')).toBe(`Тренажёр бесплатный и${n}без${n}рекламы${n}— и${n}таким останется.`);
    expect(typo('и в то же время')).toBe(`и${n}в${n}то${n}же время`);
    expect(typo('Уже 3 теста позади!')).toBe(`Уже${n}3${n}теста позади!`);
    expect(typo('Было бы здорово')).toBe(`Было${n}бы здорово`);
  });
});


describe('диагностика уровня', () => {
  it('6 осей покрывают все треки ровно по одному разу', () => {
    const covered = DIAGNOSTIC_AXES.flatMap((a) => a.tracks);
    expect(new Set(covered).size).toBe(covered.length);
    expect(new Set(covered)).toEqual(new Set(tracks.map((t) => t.id)));
  });

  it('подбирает 18 уникальных вопросов — по 3 на каждую из 6 осей и покрывает все 5 этапов', () => {
    const ids = pickDiagnosticSession(questions, new Map());
    expect(ids).toHaveLength(DIAGNOSTIC_AXES.length * DIAGNOSTIC_PER_AXIS);
    expect(new Set(ids).size).toBe(ids.length);
    for (const axis of DIAGNOSTIC_AXES) {
      const n = ids.filter((id) => axis.tracks.includes(questionById.get(id)!.track)).length;
      expect(n).toBe(DIAGNOSTIC_PER_AXIS);
    }
    for (const stage of ROADMAP_STAGES) {
      const n = ids.filter((id) => stage.tracks.includes(questionById.get(id)!.track)).length;
      expect(n).toBeGreaterThanOrEqual(2);
    }
  });

  it('считает проценты по осям, грейд и рекомендуемый этап роадмапа', () => {
    const qTracks: TrackId[] = [
      'design-process', 'heuristics', 'info-architecture',
      'visual-design', 'ui-patterns', 'ux-writing',
      'ux-research', 'usability-testing', 'product-metrics',
      'hig', 'material', 'handoff-responsive',
      'wcag', 'wcag', 'wcag',
      'figma-components', 'figma-auto-layout', 'design-systems',
    ];
    // Все верные кроме wcag (0/3) → этапы 01–03 закрыты (100%), провал на этапе 04!
    const ans = qTracks.map((t) => t !== 'wcag');
    const summary = scoreDiagnostic(qTracks, ans);
    expect(summary.correct).toBe(15);
    expect(summary.total).toBe(18);
    expect(summary.level.title).toBe('Middle');
    expect(summary.weakest.id).toBe('a11y');
    expect(summary.weakest.pct).toBe(0);
    expect(summary.recommendedStage?.code).toBe('04');
    expect(summary.recommendedTrack).toBe('wcag');

    const perfect = scoreDiagnostic(qTracks, qTracks.map(() => true));
    expect(perfect.recommendedStage).toBeNull();
    expect(diagnosticLevel(90).title).toBe('Senior');
    expect(diagnosticLevel(50).title).toBe('Junior+');
    expect(diagnosticLevel(20).title).toBe('Junior');
  });

  it('формирует текст шеринга для карточки-радара', () => {
    const content = shareContent(
      {
        kind: 'diagnostic',
        level: 'Middle',
        correct: 14,
        total: 18,
        axes: [
          { label: 'База UX', pct: 100 },
          { label: 'WCAG', pct: 33 },
        ],
      },
      { current: 3, best: 5 },
    );
    expect(content).not.toBeNull();
    expect(content!.startParam).toBe('share_diagnostic');
    expect(content!.lines.join('\n')).toContain('Middle');
    expect(content!.lines.join('\n')).toContain('14 из 18');
  });
});


describe('роадмап дизайнера', () => {
  it('5 этапов покрывают все 22 трека ровно по одному разу', () => {
    const listed = ROADMAP_STAGES.flatMap((s) => s.tracks);
    expect(new Set(listed).size).toBe(listed.length);
    expect(new Set(listed)).toEqual(new Set(tracks.map((t) => t.id)));
  });

  it('nextRoadmapLesson возвращает первый непрочитанный урок по порядку этапов', () => {
    const first = nextRoadmapLesson(lessons, new Set())!;
    expect(first.stage.code).toBe('01');
    expect(first.track).toBe(ROADMAP_STAGES[0].tracks[0]);

    const afterFirst = nextRoadmapLesson(lessons, new Set([first.lesson.id]))!;
    expect(afterFirst.lesson.id).not.toBe(first.lesson.id);

    const allRead = nextRoadmapLesson(lessons, new Set(lessons.map((l) => l.id)));
    expect(allRead).toBeNull();
  });
});
