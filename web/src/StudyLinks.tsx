import { useEffect, useState } from 'react';
import type { Lesson, Link, TrackId } from '../../content/meta';
import { ExternalLink } from './ExternalLink';
import { useEnContent } from './enContent';
import { useLanguage } from './i18n';
import { importWithRetry } from './lazy';

let lessonLookup: ((track: TrackId, topic: string) => Lesson | undefined) | null = null;
let lookupPromise: Promise<(track: TrackId, topic: string) => Lesson | undefined> | null = null;

function loadLessonLookup() {
  lookupPromise ??= importWithRetry(() => import('../../content/lessons'))
    .then((m) => {
      lessonLookup = m.lessonForTopic;
      return m.lessonForTopic;
    })
    .catch((err) => {
      lookupPromise = null;
      throw err;
    });
  return lookupPromise;
}

interface Props {
  track: TrackId;
  topic: string;
  links: Link[];
  onLesson: (id: string) => void;
}

/** Куда идти разбираться с темой: урок учебника простым языком, если он есть, и статьи-первоисточники */
export function StudyLinks({ track, topic, links, onLesson }: Props) {
  const { lang, tr } = useLanguage();
  const en = useEnContent(lang);
  const [lesson, setLesson] = useState<Lesson | undefined>(() => lessonLookup?.(track, topic));

  useEffect(() => {
    if (lessonLookup) {
      setLesson(lessonLookup(track, topic));
      return;
    }
    let alive = true;
    loadLessonLookup()
      .then((fn) => {
        if (alive) setLesson(fn(track, topic));
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [track, topic]);

  return (
    <div className="study-links">
      {lesson && (
        <button className="study-links__lesson" onClick={() => onLesson(lesson.id)}>
          <svg viewBox="0 0 24 24" aria-hidden>
            <path d="M3 6a2 2 0 0 1 2-2h4a2.75 2.75 0 0 1 2.25 1.17V20.5A2.75 2.75 0 0 0 9 19.25H5a2 2 0 0 1-2-2z" />
            <path d="M21 6a2 2 0 0 0-2-2h-4a2.75 2.75 0 0 0-2.25 1.17V20.5A2.75 2.75 0 0 1 15 19.25h4a2 2 0 0 0 2-2z" />
          </svg>
          <span>
            <span className="study-links__label">{tr('Урок в учебнике', 'Handbook lesson')}</span>
            <span className="study-links__title">{(en?.lessons.get(lesson.id) ?? lesson).title}</span>
          </span>
          <span className="chevron" aria-hidden>
            ›
          </span>
        </button>
      )}
      {links.map((l) => (
        <ExternalLink key={l.url} link={l} />
      ))}
    </div>
  );
}
