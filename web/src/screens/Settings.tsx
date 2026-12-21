import { useState } from 'react';
import type { Profile, Settings as SettingsT, SettingsPatch } from '../../../src/api-types';
import { BackButton } from '../buttons';
import { shortDate, timeZoneLabel } from '../format';
import { useLanguage, type AppLanguage } from '../i18n';
import { dailyOn, reminderOn, saveSettings } from '../notify';
import { openLink, openTelegramLink } from '../tg';
import { APP_VERSION } from '../version';

const DAILY_TIMES = ['07:00', '08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '17:00', '18:00', '19:00', '20:00', '21:00', '22:00'];
const REMINDER_TIMES = ['18:00', '19:00', '20:00', '21:00', '22:00'];

interface Props {
  profile: Profile;
  onBack: () => void;
  onChange: (p: Profile) => void;
  onSupport?: () => void;
}

export function Settings({ profile, onBack, onChange, onSupport }: Props) {
  const { pref, tr, setLanguage } = useLanguage();
  const s = profile.settings;
  // Тумблеры показывают, придут ли сообщения на деле: без разрешения писать они выключены, даже если в базе «вкл»
  const [denied, setDenied] = useState(false);

  const save = async (patch: SettingsPatch, optimistic: Partial<SettingsT>) => {
    setDenied(!(await saveSettings(profile, patch, optimistic, onChange)));
  };

  const pausedUntil = s.pausedUntil;

  return (
    <main className="screen settings">
      <BackButton onClick={onBack} />
      <h1 className="page-title">{tr('Настройки', 'Settings')}</h1>

      <h2 className="section-title">{tr('Интерфейс', 'Interface')}</h2>
      <div className="group">
        <label className="cell">
          <span>{tr('Язык', 'Language')}</span>
          <select
            className="select"
            value={pref}
            onChange={(e) => setLanguage(e.target.value as AppLanguage)}
          >
            <option value="system">{tr('Система', 'System')}</option>
            <option value="ru">Русский</option>
            <option value="en">English</option>
          </select>
        </label>
      </div>

      <h2 className="section-title">{tr('Вопрос дня', 'Daily Question')}</h2>
      <div className="group">
        <label className="cell">
          <span>{tr('Присылать в чат с ботом', 'Send to bot chat')}</span>
          <Toggle
            checked={dailyOn(s)}
            onChange={(v) => save({ dailyEnabled: v }, { dailyEnabled: v })}
          />
        </label>
        {dailyOn(s) && (
          <label className="cell">
            <span>{tr('Время', 'Time')}</span>
            <TimeSelect value={s.dailyTime} options={DAILY_TIMES} onChange={(t) => save({ dailyTime: t }, { dailyTime: t })} />
          </label>
        )}
      </div>
      <p className="hint section-hint">
        {tr('Один вопрос в день. Ответ на него тоже продлевает стрик.', 'One question a day. Answering it also keeps your streak alive.')}
      </p>

      <h2 className="section-title">{tr('Напоминание о стрике', 'Streak Reminder')}</h2>
      <div className="group">
        <label className="cell">
          <span>{tr('Напоминать', 'Remind me')}</span>
          <Toggle
            checked={reminderOn(s)}
            onChange={(v) => save({ reminderEnabled: v }, { reminderEnabled: v })}
          />
        </label>
        {reminderOn(s) && (
          <label className="cell">
            <span>{tr('Время', 'Time')}</span>
            <TimeSelect
              value={s.reminderTime}
              options={REMINDER_TIMES}
              onChange={(t) => save({ reminderTime: t }, { reminderTime: t })}
            />
          </label>
        )}
      </div>
      <p className="hint section-hint">
        {tr(
          'Придёт, только если стрик под угрозой: вчера было занятие, а сегодня ещё нет.',
          'Only arrives if your streak is at risk: active yesterday, not yet today.',
        )}
      </p>

      <div className="group">
        <button
          className="cell cell--action"
          onClick={() =>
            save({ pause: !pausedUntil }, { pausedUntil: pausedUntil ? null : inDays(7) })
          }
        >
          {pausedUntil
            ? tr(`▶️ Снять паузу (до ${shortDate(pausedUntil)})`, `▶️ Resume (paused until ${shortDate(pausedUntil)})`)
            : tr('⏸ Не беспокоить 7 дней', '⏸ Pause for 7 days')}
        </button>
      </div>

      {denied && (
        <p className="notice">
          {tr(
            'Без разрешения бот не сможет присылать сообщения. Открой бота и нажми «Старт», тогда всё заработает.',
            'Without permission the bot cannot message you. Open the bot and tap Start to enable it.',
          )}
        </p>
      )}

      <p className="hint section-hint">
        {tr(`Часовой пояс: ${timeZoneLabel(s.tz)}. Берём его из настроек телефона.`, `Time zone: ${timeZoneLabel(s.tz)}. Taken from your device.`)}
      </p>

      <h2 className="section-title">{tr('О проекте', 'About')}</h2>
      <div className="group">
        <button className="cell cell--action" onClick={() => openTelegramLink('https://t.me/daniiltyncherov')}>
          <span>{tr('Канал автора (@daniiltyncherov)', 'Author channel (@daniiltyncherov)')}</span>
          <span className="chevron" aria-hidden>
            ›
          </span>
        </button>
        <button className="cell cell--action" onClick={() => openLink('https://github.com/cybertatar/ux-trainer-ios')}>
          <span>{tr('Нативное приложение для iOS', 'Native iOS App')}</span>
          <span className="chevron" aria-hidden>
            ›
          </span>
        </button>
        <button className="cell cell--action" onClick={() => openLink('https://github.com/cybertatar/ux-trainer-android')}>
          <span>{tr('Нативное приложение для Android', 'Native Android App')}</span>
          <span className="chevron" aria-hidden>
            ›
          </span>
        </button>
        {onSupport && (
          <button className="cell cell--action" onClick={onSupport}>
            <span>{profile.supporter ? tr('Спасибо за поддержку ⭐', 'Thanks for supporting ⭐') : tr('Поддержать проект ⭐', 'Support project ⭐')}</span>
            <span className="chevron" aria-hidden>
              ›
            </span>
          </button>
        )}
      </div>
      <p className="hint section-hint">
        {tr(`Версия ${APP_VERSION}`, `Version ${APP_VERSION}`)}
      </p>
    </main>
  );
}

function inDays(n: number) {
  const d = new Date(Date.now() + n * 86_400_000);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <input
      type="checkbox"
      role="switch"
      className="toggle"
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
    />
  );
}

function TimeSelect({ value, options, onChange }: { value: string; options: string[]; onChange: (v: string) => void }) {
  return (
    <select className="select" value={value} onChange={(e) => onChange(e.target.value)}>
      {options.map((t) => (
        <option key={t} value={t}>
          {t}
        </option>
      ))}
    </select>
  );
}
