import { lazy, type ComponentType } from 'react';

const RELOAD_KEY = 'chunk-reload-at';
const RELOAD_COOLDOWN_MS = 15_000;

/**
 * Ошибка подгрузки динамического чанка: случается после свежего деплоя, когда
 * Telegram WebView держит старый index.html со старыми хешами файлов, либо при
 * кратковременном обрыве мобильной сети.
 */
export function isChunkLoadError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err ?? '');
  return (
    /Importing a module script failed/i.test(msg) ||
    /Failed to fetch dynamically imported module/i.test(msg) ||
    /error loading dynamically imported module/i.test(msg) ||
    /Loading chunk [\w-]+ failed/i.test(msg) ||
    /Unable to preload CSS/i.test(msg)
  );
}

/**
 * Мягко перезагружает страницу за свежим index.html.
 * Ограничение по времени в sessionStorage не даёт уйти в бесконечный цикл без сети.
 */
export function tryReloadOnce(): boolean {
  try {
    const last = Number(sessionStorage.getItem(RELOAD_KEY) || 0);
    const now = Date.now();
    if (now - last < RELOAD_COOLDOWN_MS) return false;
    sessionStorage.setItem(RELOAD_KEY, String(now));
  } catch {
    // sessionStorage может быть недоступен — пробуем перезагрузить без кеша
  }
  window.location.reload();
  return true;
}

/** Ловит ошибки Vite modulepreload до того, как они дойдут до ErrorBoundary */
export function installChunkReloadHandler() {
  window.addEventListener('vite:preloadError', (event) => {
    if (tryReloadOnce()) event.preventDefault();
  });
}

/**
 * Динамический import() с одним повтором (от обрыва сети) и автоперезагрузкой
 * (от устаревшего index.html после деплоя).
 */
export async function importWithRetry<T>(loader: () => Promise<T>): Promise<T> {
  try {
    return await loader();
  } catch (firstErr) {
    if (!isChunkLoadError(firstErr)) throw firstErr;
    await new Promise((r) => setTimeout(r, 300));
    try {
      return await loader();
    } catch (secondErr) {
      if (isChunkLoadError(secondErr) && tryReloadOnce()) {
        return new Promise<T>(() => {});
      }
      throw secondErr;
    }
  }
}

/** React.lazy с авто-ретраем и мягкой перезагрузкой при устаревшем бандле */
export function lazyRetry<T extends ComponentType<any>>(
  loader: () => Promise<{ default: T }>,
) {
  return lazy(() => importWithRetry(loader));
}
