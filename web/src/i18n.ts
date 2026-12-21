import { useSyncExternalStore } from 'react';
import { tg } from './tg';

export type AppLanguage = 'system' | 'ru' | 'en';
export type ResolvedLang = 'ru' | 'en';

const STORAGE_KEY = 'ux-lang';
const listeners = new Set<() => void>();

function readStored(): AppLanguage {
  try {
    const val = localStorage.getItem(STORAGE_KEY);
    if (val === 'ru' || val === 'en' || val === 'system') return val;
  } catch {
    // ignore storage errors
  }
  return 'system';
}

let currentPref: AppLanguage = readStored();

export function setAppLanguage(next: AppLanguage) {
  currentPref = next;
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // ignore storage errors
  }
  for (const fn of listeners) fn();
}

export function resolveLang(pref: AppLanguage): ResolvedLang {
  if (pref === 'ru' || pref === 'en') return pref;
  const raw = (tg?.initDataUnsafe?.user?.language_code || navigator.language || 'ru').toLowerCase();
  return raw.startsWith('ru') ? 'ru' : 'en';
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

export function useLanguage() {
  const pref = useSyncExternalStore(subscribe, () => currentPref, () => 'system' as AppLanguage);
  const lang = resolveLang(pref);
  const tr = (ru: string, en: string) => (lang === 'en' ? en : ru);
  return { pref, lang, tr, setLanguage: setAppLanguage };
}
