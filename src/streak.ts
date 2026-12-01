import { addDays } from './time';

export const MAX_FREEZES = 2;
export const FREEZE_EARN_EVERY = 7;

export interface StreakState {
  current: number;
  best: number;
  lastActiveDate: string | null;
  /** Сколько заморозок в запасе (0..MAX_FREEZES). По умолчанию 0. */
  freezes?: number;
}

/** Разница в целых днях между YYYY-MM-DD (b - a) */
function daysBetween(a: string, b: string): number {
  const ms = Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`);
  return Math.round(ms / 86_400_000);
}

/**
 * Засчитывает активность за today. extended — стрик вырос именно сейчас.
 * Если пропущено 1..freezes дней, заморозки автоматически закрывают пропуски и стрик не сгорает.
 * Каждые FREEZE_EARN_EVERY дней подряд дают +1 заморозку (до MAX_FREEZES).
 */
export function applyActivity(
  s: StreakState,
  today: string,
): {
  current: number;
  best: number;
  lastActiveDate: string;
  freezes: number;
  extended: boolean;
  frozenDates: string[];
  freezeEarned: boolean;
} {
  const available = Math.max(0, Math.min(MAX_FREEZES, s.freezes ?? 0));
  if (s.lastActiveDate === today) {
    return {
      current: s.current,
      best: s.best,
      lastActiveDate: today,
      freezes: available,
      extended: false,
      frozenDates: [],
      freezeEarned: false,
    };
  }

  const gap = s.lastActiveDate ? daysBetween(s.lastActiveDate, today) : Infinity;
  let current: number;
  let freezes = available;
  const frozenDates: string[] = [];

  if (gap === 1) {
    current = s.current + 1;
  } else if (s.current > 0 && gap > 1 && gap - 1 <= available) {
    const needed = gap - 1;
    freezes -= needed;
    for (let i = 1; i <= needed; i++) frozenDates.push(addDays(s.lastActiveDate!, i));
    current = s.current + 1;
  } else {
    current = 1;
  }

  let freezeEarned = false;
  if (current % FREEZE_EARN_EVERY === 0 && freezes < MAX_FREEZES) {
    freezes += 1;
    freezeEarned = true;
  }

  return {
    current,
    best: Math.max(s.best, current),
    lastActiveDate: today,
    freezes,
    extended: true,
    frozenDates,
    freezeEarned,
  };
}

/** Стрик, который видит пользователь: жив, если занимался сегодня/вчера или пропуски покрыты заморозками. */
export function visibleStreak(s: StreakState, today: string): number {
  if (s.current <= 0 || !s.lastActiveDate) return 0;
  const gap = daysBetween(s.lastActiveDate, today);
  if (gap <= 1) return s.current;
  const available = Math.max(0, Math.min(MAX_FREEZES, s.freezes ?? 0));
  return gap - 1 <= available ? s.current : 0;
}

/** Стрик держится на заморозке: пропущен 1+ день, но заморозок хватает — сегодняшнее занятие спасёт стрик. */
export function streakFreezePending(s: StreakState, today: string): boolean {
  if (s.current <= 0 || !s.lastActiveDate) return false;
  const gap = daysBetween(s.lastActiveDate, today);
  const available = Math.max(0, Math.min(MAX_FREEZES, s.freezes ?? 0));
  return gap > 1 && gap - 1 <= available;
}

/** Стрик под угрозой: жив, но сегодня ещё не было занятия. */
export function streakAtRisk(s: StreakState, today: string): boolean {
  if (s.current <= 0 || !s.lastActiveDate) return false;
  const gap = daysBetween(s.lastActiveDate, today);
  const available = Math.max(0, Math.min(MAX_FREEZES, s.freezes ?? 0));
  return gap >= 1 && gap - 1 <= available;
}
