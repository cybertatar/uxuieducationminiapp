import { useEffect, useMemo, useState } from 'react';
import { toSvg, trackCovers, type Illustration } from './illustrations/covers';
import { importWithRetry } from './lazy';

let allCache: Record<string, Illustration> | null = null;
let allPromise: Promise<Record<string, Illustration>> | null = null;

function loadAllIllustrations() {
  allPromise ??= importWithRetry(() => import('./illustrations'))
    .then((m) => {
      allCache = m.illustrations;
      return m.illustrations;
    })
    .catch((err) => {
      allPromise = null;
      throw err;
    });
  return allPromise;
}

/**
 * Вайрфрейм-иллюстрация по ключу. SVG вставляется inline, чтобы цвета брались из темы.
 * Обложки треков рендерятся сразу; остальные иллюстрации подгружаются отдельным чанком по требованию.
 */
export function Wireframe({ name, className = '' }: { name: string; className?: string }) {
  const sync = trackCovers[name] ?? allCache?.[name];
  const [loaded, setLoaded] = useState<Illustration | undefined>(sync);

  useEffect(() => {
    if (sync) {
      setLoaded(sync);
      return;
    }
    let alive = true;
    loadAllIllustrations()
      .then((all) => {
        if (alive) setLoaded(all[name]);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [name, sync]);

  const item = sync ?? loaded;
  const html = useMemo(() => (item ? toSvg(item) : ''), [item]);
  return <div className={`wf ${className}`} dangerouslySetInnerHTML={{ __html: html }} />;
}
