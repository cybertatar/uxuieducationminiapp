import { describe, expect, it } from 'vitest';
import { questionById, questions, trackById } from '../content';
import { getBot } from '../src/bot';
import type { Env } from '../src/env';
import { hardestText, parseHardestArgs, type HardestRow } from '../src/hardest';

const sampleQ1 = questions[0];
const sampleQ2 = questions.find((q) => q.track !== sampleQ1.track)!;

/** D1 на минималках: пользователь — автор, конфиг в памяти, остальное пусто */
function fakeDb() {
  const config = new Map<string, string>();
  let hardestRows: HardestRow[] = [];
  const owner = { id: 1, username: 'everlastinghate', first_name: 'Даниил', can_message: 1, support_pin_id: null };
  const db = {
    prepare(sql: string) {
      let args: unknown[] = [];
      const stmt = {
        bind: (...a: unknown[]) => ((args = a), stmt),
        first: async () => {
          if (sql.includes('FROM config')) return config.has(args[0] as string) ? { value: config.get(args[0] as string) } : null;
          if (sql.includes('INSERT INTO users')) return owner;
          if (sql.includes('SUM(support_pin_id')) return { pinned: 0, failed: 0, waiting: 3 };
          return null;
        },
        run: async () => {
          if (sql.includes('config') && sql.includes('INSERT')) config.set(args[0] as string, args[1] as string);
          if (sql.includes('DELETE FROM config')) config.delete(args[0] as string);
          return { meta: { changes: 1 } };
        },
        all: async () => {
          if (sql.includes('FROM answers a') && sql.includes('open_reports')) {
            const minAttempts = Number(args[0] ?? 0);
            const limit = Number(args[1] ?? 100);
            return { results: hardestRows.filter((r) => r.attempts >= minAttempts).slice(0, limit) };
          }
          return { results: [] };
        },
      };
      return stmt;
    },
  };
  return {
    db: db as unknown as D1Database,
    config,
    setHardestRows: (rows: HardestRow[]) => {
      hardestRows = rows;
    },
  };
}

// getBot кэширует бота на всю жизнь воркера, поэтому база, бот и перехват запросов к Telegram — общие на все тесты
const { db, config, setHardestRows } = fakeDb();
const bot = getBot({ DB: db, BOT_TOKEN: '1:test', WEBHOOK_SECRET: 's', WEBAPP_URL: 'https://example.com' } as Env);
bot.botInfo = { id: 99, is_bot: true, first_name: 'Bot', username: 'uxuitrainer_bot' } as typeof bot.botInfo;
let calls: { method: string; payload: Record<string, unknown> }[] = [];
bot.api.config.use(async (_prev, method, payload) => {
  calls.push({ method, payload: payload as Record<string, unknown> });
  return { ok: true, result: { message_id: 5 } } as never;
});

async function send(update: object) {
  calls = [];
  config.clear();
  await bot.handleUpdate({ update_id: 1, ...update } as never);
  return { calls, config };
}

const chat = { id: 1, type: 'private' as const, first_name: 'Даниил' };
const owner = { id: 1, is_bot: false, first_name: 'Даниил', username: 'everlastinghate' };

describe('бот', () => {
  it('не отвечает подсказкой на служебное «бот закрепил сообщение»', async () => {
    const { calls } = await send({
      message: { message_id: 6, date: 0, chat, from: { id: 99, is_bot: true, first_name: 'Bot' }, pinned_message: { message_id: 5, date: 0, chat } },
    });
    expect(calls).toEqual([]);
  });

  it('понимает скопированную /pinsupport on без отметки «команда» и отвечает панелью', async () => {
    const { calls, config } = await send({ message: { message_id: 7, date: 0, chat, from: owner, text: '/pinsupport on', entities: [{ type: 'code', offset: 0, length: 14 }] } });
    expect(config.get('support_pin')).toBe('on');
    const reply = calls.find((c) => c.method === 'sendMessage')!;
    expect(reply.payload.text).toContain('Включил раздачу');
  });

  it('чужая /pinsupport не работает', async () => {
    const { calls, config } = await send({ message: { message_id: 8, date: 0, chat, from: { ...owner, username: 'someone' }, text: '/pinsupport on' } });
    expect(config.has('support_pin')).toBe(false);
    expect(calls).toEqual([]);
  });

  it('автор получает список самых сложных вопросов по /hardest', async () => {
    setHardestRows([
      { question_id: sampleQ1.id, attempts: 20, correct: 4, reports: 2 },
      { question_id: sampleQ2.id, attempts: 15, correct: 6, reports: 0 },
    ]);
    const { calls } = await send({ message: { message_id: 9, date: 0, chat, from: owner, text: '/hardest' } });
    const reply = calls.find((c) => c.method === 'sendMessage')!;
    expect(reply.payload.parse_mode).toBe('HTML');
    expect(reply.payload.text).toContain('Самые сложные вопросы');
    expect(reply.payload.text).toContain(`20%</b> (4/20)`);
    expect(reply.payload.text).toContain(`<code>${sampleQ1.id}</code>`);
    expect(reply.payload.text).toContain('🚩 2');
    expect(reply.payload.text).toContain(`<code>${sampleQ2.id}</code>`);
  });

  it('фильтрует /hardest по порогу и теме', async () => {
    setHardestRows([
      { question_id: sampleQ1.id, attempts: 6, correct: 1, reports: 0 },
      { question_id: sampleQ2.id, attempts: 25, correct: 5, reports: 0 },
    ]);
    const { calls } = await send({
      message: { message_id: 10, date: 0, chat, from: owner, text: `/hardest 5 ${sampleQ1.track}` },
    });
    const reply = calls.find((c) => c.method === 'sendMessage')!;
    expect(reply.payload.text).toContain(`<code>${sampleQ1.id}</code>`);
    expect(reply.payload.text).not.toContain(`<code>${sampleQ2.id}</code>`);
  });

  it('подсказывает список тем при опечатке в /hardest', async () => {
    const { calls } = await send({ message: { message_id: 11, date: 0, chat, from: owner, text: '/hardest nonexistent' } });
    const reply = calls.find((c) => c.method === 'sendMessage')!;
    expect(reply.payload.text).toContain('Не знаю тему');
    expect(reply.payload.text).toContain(`<code>${sampleQ1.track}</code>`);
  });

  it('чужая /hardest не работает', async () => {
    setHardestRows([{ question_id: sampleQ1.id, attempts: 20, correct: 4, reports: 0 }]);
    const { calls } = await send({ message: { message_id: 12, date: 0, chat, from: { ...owner, username: 'someone' }, text: '/hardest' } });
    expect(calls).toEqual([]);
  });

  it('переключает порог по кнопке h:<min>:<track> для автора и игнорирует чужих', async () => {
    setHardestRows([{ question_id: sampleQ1.id, attempts: 7, correct: 2, reports: 0 }]);
    const ownerRes = await send({
      callback_query: { id: 'cb1', from: owner, message: { message_id: 13, date: 0, chat }, data: `h:5:${sampleQ1.track}` },
    });
    const edit = ownerRes.calls.find((c) => c.method === 'editMessageText')!;
    expect(edit.payload.text).toContain(`<code>${sampleQ1.id}</code>`);

    const strangerRes = await send({
      callback_query: { id: 'cb2', from: { ...owner, username: 'someone' }, message: { message_id: 13, date: 0, chat }, data: 'h:5:' },
    });
    expect(strangerRes.calls.find((c) => c.method === 'editMessageText')).toBeUndefined();
  });

  it('по /topic присылает клавиатуру тем, а по /topic wcag и кнопке t:wcag — вопрос из выбранной темы', async () => {
    const menu = await send({
      message: { message_id: 14, date: 0, chat, from: owner, text: '/topic', entities: [{ type: 'bot_command', offset: 0, length: 6 }] },
    });
    const menuReply = menu.calls.find((c) => c.method === 'sendMessage')!;
    expect(menuReply.payload.text).toContain('Выбери тему');

    const direct = await send({
      message: { message_id: 15, date: 0, chat, from: owner, text: '/topic wcag', entities: [{ type: 'bot_command', offset: 0, length: 6 }] },
    });
    const directReply = direct.calls.find((c) => c.method === 'sendMessage')!;
    expect(directReply.payload.text).toContain(trackById.get('wcag')!.title);

    const viaBtn = await send({
      callback_query: { id: 'cb3', from: owner, message: { message_id: 14, date: 0, chat }, data: 't:wcag' },
    });
    const btnReply = viaBtn.calls.find((c) => c.method === 'sendMessage')!;
    expect(btnReply.payload.text).toContain(trackById.get('wcag')!.title);
  });
});

describe('hardest форматирование', () => {
  it('разбирает аргументы в любом порядке и ограничивает порог', () => {
    expect(parseHardestArgs(undefined, trackById)).toEqual({ minAttempts: 10, track: null, unknownTrack: null });
    expect(parseHardestArgs(`${sampleQ1.track} 5`, trackById)).toEqual({ minAttempts: 5, track: sampleQ1.track, unknownTrack: null });
    expect(parseHardestArgs('0', trackById).minAttempts).toBe(1);
    expect(parseHardestArgs('99999', trackById).minAttempts).toBe(1000);
    expect(parseHardestArgs('badtrack', trackById).unknownTrack).toBe('badtrack');
  });

  it('пропускает удалённые вопросы и корректно показывает пустой список', () => {
    const empty = hardestText([{ question_id: 'deleted-id', attempts: 50, correct: 0, reports: 3 }], {
      minAttempts: 10,
      track: null,
      questionById,
      trackById,
    });
    expect(empty).toContain('Пока нет вопросов с 10+ ответами.');
  });
});
