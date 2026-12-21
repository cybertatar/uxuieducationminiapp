import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { lessonById, readingMinutes } from '../../../content/lessons';
import { trackById, type LessonBlock, type TrackId } from '../../../content/meta';
import { typo } from '../../../src/typography';
import { BackButton, MainButton } from '../buttons';
import { useEnContent } from '../enContent';
import { ExternalLink } from '../ExternalLink';
import { plural } from '../format';
import { useLanguage } from '../i18n';
import { ShareButton } from '../share';
import { Wireframe } from '../Wireframe';

interface Props {
  lessonId: string;
  read: boolean;
  starting: boolean;
  onBack: (track: TrackId) => void;
  /** Человек долистал до «Запомни главное» — урок прочитан */
  onRead: () => void;
  onPractice: () => void;
}

/** Урок «Учебника»: текст простым языком, главное в тезисах, первоисточники и вопросы на закрепление */
export function Lesson({ lessonId, read, starting, onBack, onRead, onPractice }: Props) {
  const { lang, tr } = useLanguage();
  const en = useEnContent(lang);
  const lesson = en?.lessons.get(lessonId) ?? lessonById.get(lessonId)!;
  const takeaways = useRef<HTMLElement>(null);
  const track = en?.tracks.get(lesson.track) ?? trackById.get(lesson.track)!;
  const minutes = readingMinutes(lesson);
  // «NN/g: Visibility of System Status» → «NN/g»
  const origin = lesson.sources[0].title.split(':')[0];

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [lesson.id]);

  const onReadRef = useRef(onRead);
  onReadRef.current = onRead;
  useEffect(() => {
    const el = takeaways.current;
    if (read || !el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        onReadRef.current();
      },
      { threshold: 0.6 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [lesson.id, read]);

  const count = lesson.practice.length;
  const sections = sectionsOf(lesson.blocks);
  const root = useRef<HTMLElement>(null);

  return (
    <main className="screen lesson" ref={root}>
      <BackButton onClick={() => onBack(lesson.track)} />

      {/* Шапка как у теста: сегменты — части урока и «Запомни главное», под ними тема и «Поделиться» */}
      <div className="lesson__sticky">
        <ReadingProgress root={root} parts={sections.length + 1} />
        <div className="lesson__top">
          <span className="chip">{track.title}</span>
          <ShareButton
            request={{ kind: 'lesson', lessonId: lesson.id }}
            card={{
              kind: 'lesson',
              tag: `${tr('Учебник', 'Handbook')}, ${track.title}`,
              title: lesson.title,
              description: lesson.description,
              meta: tr(`${minutes} мин, по материалам ${origin}`, `${minutes} min, based on ${origin}`),
            }}
          />
        </div>
      </div>

      <header className="lesson__head">
        <h1 className="page-title">{lesson.title}</h1>
        <p className="hint">
          {tr(`${minutes} мин, по материалам ${origin}`, `${minutes} min, based on ${origin}`)}
          {read && tr(', прочитано', ', read')}
        </p>
      </header>

      <article className="lesson__body">
        {sections.map((section, i) => (
          <section key={i} className="card lesson__section">
            {section.title && <h2 className="lesson__h">{section.title}</h2>}
            {section.blocks.map(renderBlock)}
          </section>
        ))}
      </article>

      <section className="card lesson__takeaways" ref={takeaways} aria-labelledby="takeaways-title">
        <h2 id="takeaways-title" className="lesson__takeaways-title">
          {tr('Запомни главное', 'Key Takeaways')}
        </h2>
        <ul>
          {lesson.takeaways.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </section>

      <h2 className="section-title">{tr('Первоисточники', 'Sources')}</h2>
      <p className="hint section-hint">
        {tr('Если захочешь копнуть глубже. Статьи на английском.', 'For deeper reading from original sources.')}
      </p>
      <div className="card lesson__sources">
        {lesson.sources.map((l) => (
          <ExternalLink key={l.url} link={l} />
        ))}
      </div>

      <MainButton
        text={tr(
          `Закрепить: ${count} ${plural(count, 'вопрос', 'вопроса', 'вопросов')}`,
          `Practice: ${count} ${count === 1 ? 'question' : 'questions'}`,
        )}
        onClick={onPractice}
        loading={starting}
      />
    </main>
  );
}

/**
 * Прогресс чтения сегментами, как в тесте: сегмент на каждую карточку урока и на «Запомни главное».
 * Прочитанные карточки закрашены, текущая заполняется по мере прокрутки.
 */
function ReadingProgress({ root, parts }: { root: RefObject<HTMLElement | null>; parts: number }) {
  const [fills, setFills] = useState<number[]>(() => Array(parts).fill(0));

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const cards = root.current?.querySelectorAll<HTMLElement>('.lesson__section, .lesson__takeaways');
      if (!cards) return;
      // Линия чтения едет вместе с прокруткой: в начале урока она у нижнего края шапки — прочитано ноль,
      // в конце — у кнопки «Закрепить», и прочитано всё. Что выше линии, то прочитано
      const top = root.current!.querySelector('.lesson__sticky')?.getBoundingClientRect().bottom ?? 0;
      const bottom = document.querySelector('.main-button-dock')?.getBoundingClientRect().top ?? window.innerHeight;
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const scrolled = scrollable > 0 ? Math.min(1, window.scrollY / scrollable) : 1;
      const line = top + (bottom - top) * scrolled;
      setFills(
        [...cards].map((el) => {
          const r = el.getBoundingClientRect();
          return Math.min(1, Math.max(0, (line - r.top) / r.height));
        }),
      );
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    // Высота урока может поменяться и без прокрутки: шрифты, поворот экрана
    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [root]);

  const done = fills.filter((f) => f >= 1).length;
  return (
    <ol className="segments" aria-label={`Прочитано частей урока: ${done} из ${parts}`}>
      {fills.map((f, i) => (
        <li key={i} className="segments__item lesson__segment">
          <span style={{ transform: `scaleX(${f})` }} />
        </li>
      ))}
    </ol>
  );
}

/** Каждый подзаголовок открывает новую карточку: так длинный урок не сливается в одну простыню */
function sectionsOf(blocks: LessonBlock[]) {
  const sections: { title?: string; blocks: LessonBlock[] }[] = [{ blocks: [] }];
  for (const b of blocks) {
    if (b.type === 'h') sections.push({ title: b.text, blocks: [] });
    else sections[sections.length - 1].blocks.push(b);
  }
  return sections.filter((s) => s.title || s.blocks.length > 0);
}

function renderBlock(b: LessonBlock, i: number): ReactNode {
  switch (b.type) {
    case 'list':
      return (
        <ul key={i} className="lesson__list">
          {b.items.map((item) => (
            <li key={item}>{rich(item)}</li>
          ))}
        </ul>
      );
    case 'life':
      return (
        <aside key={i} className="lesson__life">
          <span className="lesson__label">Из жизни</span>
          <p>{rich(b.text)}</p>
        </aside>
      );
    case 'term':
      return (
        <dl key={i} className="lesson__term">
          <dt>{b.term}</dt>
          <dd>{rich(b.text)}</dd>
        </dl>
      );
    case 'image':
      return (
        <figure key={i} className="lesson__figure">
          <Wireframe name={b.image} />
          <figcaption className="hint">{b.caption}</figcaption>
        </figure>
      );
    case 'compare':
      return (
        <figure key={i} className="lesson__compare">
          <div className="lesson__variant is-bad">
            <span className="lesson__label">Так себе</span>
            <Wireframe name={b.bad} />
          </div>
          <div className="lesson__variant is-good">
            <span className="lesson__label">Лучше</span>
            <Wireframe name={b.good} />
          </div>
          <figcaption className="hint">{b.caption}</figcaption>
        </figure>
      );
    default:
      return <p key={i}>{rich(b.text)}</p>;
  }
}

/** **жирный** внутри строки урока; предлоги и тире не висят на краю строки */
function rich(text: string): ReactNode {
  return typo(text)
    .split(/\*\*(.+?)\*\*/)
    .map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part));
}
