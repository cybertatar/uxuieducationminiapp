import { Hono } from 'hono';
import { webhookCallback } from 'grammy';
import { api } from './api';
import { getBot, runScheduled } from './bot';
import { getShareImage } from './db';
import { byteRange } from './range';
import type { Env } from './env';
import { botDescription, botShortDescription } from './texts';

const app = new Hono<{ Bindings: Env }>();

app.route('/', api);

/**
 * Карточка «Поделиться», нарисованная в Mini App: отсюда её скачивает Telegram.
 * Отдаём и куски по Range, как статика Cloudflare: так файл корректно скачает любой клиент.
 */
app.get('/share-img/:file', async (c) => {
  const id = c.req.param('file').replace(/\.jpg$/, '');
  if (!/^[0-9a-f]{32}$/.test(id)) return c.notFound();
  const data = await getShareImage(c.env.DB, id);
  if (!data) return c.notFound();
  const headers: Record<string, string> = {
    'Content-Type': 'image/jpeg',
    'Cache-Control': 'public, max-age=172800, immutable',
    'Accept-Ranges': 'bytes',
    ETag: `"${id}"`,
  };
  const range = byteRange(c.req.header('Range'), data.length);
  if (range === 'invalid') return new Response(null, { status: 416, headers: { ...headers, 'Content-Range': `bytes */${data.length}` } });
  if (!range) return new Response(data, { headers: { ...headers, 'Content-Length': String(data.length) } });
  const [start, end] = range;
  return new Response(data.slice(start, end + 1), {
    status: 206,
    headers: { ...headers, 'Content-Range': `bytes ${start}-${end}/${data.length}`, 'Content-Length': String(end - start + 1) },
  });
});

app.post('/bot/webhook', (c) =>
  webhookCallback(getBot(c.env), 'cloudflare-mod', { secretToken: c.env.WEBHOOK_SECRET })(c.req.raw),
);

/**
 * Настройка бота после деплоя: вебхук, команды, описание и кнопка меню.
 * Открыть в браузере: https://<домен>/bot/setup?secret=<WEBHOOK_SECRET>
 */
app.get('/bot/setup', async (c) => {
  if (c.req.query('secret') !== c.env.WEBHOOK_SECRET) return c.text('forbidden', 403);
  const bot = getBot(c.env);
  const origin = new URL(c.req.url).origin;
  await bot.api.setWebhook(`${origin}/bot/webhook`, {
    secret_token: c.env.WEBHOOK_SECRET,
    allowed_updates: ['message', 'callback_query', 'my_chat_member', 'pre_checkout_query'],
  });
  await bot.api.setMyCommands([
    { command: 'question', description: 'Вопрос прямо сейчас' },
    { command: 'topic', description: 'Выбрать тему вопроса' },
    { command: 'settings', description: 'Вопрос дня, напоминания, пауза' },
    { command: 'help', description: 'Что умеет бот' },
    { command: 'donate', description: 'Поддержать проект ⭐' },
  ]);
  await bot.api.setMyDescription(botDescription());
  await bot.api.setMyShortDescription(botShortDescription());
  await bot.api.setChatMenuButton({
    menu_button: { type: 'web_app', text: 'Тренажёр', web_app: { url: c.env.WEBAPP_URL } },
  });
  return c.text(`Готово: вебхук ${origin}/bot/webhook, команды, описание и кнопка меню настроены.`);
});

/**
 * Рассылка релизных уведомлений пользователям с can_message = 1.
 * Защищена WEBHOOK_SECRET. Поддерживает тест на один username, dryRun и батчи offset/limit.
 */
app.post('/bot/broadcast', async (c) => {
  const secret = c.req.header('x-webhook-secret') ?? c.req.query('secret');
  if (!secret || secret !== c.env.WEBHOOK_SECRET) return c.text('forbidden', 403);

  const body = (await c.req.json()) as {
    text?: string;
    photoUrl?: string;
    replyMarkup?: { inline_keyboard: Array<Array<Record<string, unknown>>> };
    onlyUsername?: string;
    dryRun?: boolean;
    offset?: number;
    limit?: number;
  };

  if (!body.text && !body.dryRun) return c.json({ error: 'text is required' }, 400);

  const totalRow = await c.env.DB.prepare('SELECT COUNT(*) AS cnt FROM users WHERE can_message = 1').first<{ cnt: number }>();
  const total = totalRow?.cnt ?? 0;

  if (body.dryRun) {
    return c.json({ dryRun: true, total });
  }

  let ids: number[] = [];
  let done = true;
  let nextOffset = 0;

  if (body.onlyUsername) {
    const row = await c.env.DB.prepare('SELECT id FROM users WHERE lower(username) = ?')
      .bind(body.onlyUsername.replace(/^@/, '').toLowerCase())
      .first<{ id: number }>();
    if (!row) return c.json({ error: `user ${body.onlyUsername} not found` }, 404);
    ids = [row.id];
  } else {
    const offset = Math.max(0, body.offset ?? 0);
    const limit = Math.min(50, Math.max(1, body.limit ?? 40));
    const rows = await c.env.DB.prepare('SELECT id FROM users WHERE can_message = 1 ORDER BY id ASC LIMIT ? OFFSET ?')
      .bind(limit, offset)
      .all<{ id: number }>();
    ids = (rows.results ?? []).map((r) => r.id);
    nextOffset = offset + ids.length;
    done = ids.length < limit || nextOffset >= total;
  }

  const bot = getBot(c.env);
  let sent = 0;
  let blocked = 0;
  let failed = 0;
  const errors: string[] = [];

  for (const id of ids) {
    try {
      if (body.photoUrl) {
        await bot.api.sendPhoto(id, body.photoUrl, {
          caption: body.text,
          parse_mode: 'HTML',
          reply_markup: body.replyMarkup as never,
        });
      } else {
        await bot.api.sendMessage(id, body.text!, {
          parse_mode: 'HTML',
          reply_markup: body.replyMarkup as never,
        });
      }
      sent++;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('403') || msg.toLowerCase().includes('blocked') || msg.toLowerCase().includes('deactivated')) {
        blocked++;
        await c.env.DB.prepare('UPDATE users SET can_message = 0 WHERE id = ?').bind(id).run();
      } else {
        failed++;
        if (errors.length < 5) errors.push(`${id}: ${msg}`);
      }
    }
    if (ids.length > 1) {
      await new Promise((resolve) => setTimeout(resolve, 55));
    }
  }

  return c.json({ total, processed: ids.length, sent, blocked, failed, nextOffset, done, errors });
});

export default {
  fetch: app.fetch,
  scheduled: (_event, env, ctx) => {
    ctx.waitUntil(runScheduled(env));
  },
} satisfies ExportedHandler<Env>;
