import { Suspense, type ReactNode } from 'react';
import { sections, trackById, type SectionId, type TrackId } from '../../../content/meta';
import type { Profile } from '../../../src/api-types';
import { ROADMAP_STAGES } from '../../../src/roadmap';
import { accuracy, trackHighlights } from '../../../src/stats';
import { lazyRetry } from '../lazy';

const LearnTab = lazyRetry(() => import('./LearnTab'));
const SearchTab = lazyRetry(() => import('./SearchTab'));
import type { SessionMode } from '../App';
import { Cat, CAT_NAME, type CatMood } from '../Cat';
import { days, plural, questionsWord, shortDate, WEEKDAYS } from '../format';
import { notificationsOff, notificationsSummary } from '../notify';
import { AUTHOR_URL, openTelegramLink } from '../tg';
import { SectionPager } from '../SectionPager';
import { StudyLinks } from '../StudyLinks';
import { SuggestCard } from '../SuggestCard';
import { APP_VERSION } from '../version';
import { SupportTree } from '../WinterDecor';
import { Wireframe } from '../Wireframe';

export type HomeTab = 'progress' | 'tracks' | 'learn' | 'search';

/** Фильтр на вкладке «Темы»: все разделы сразу или один */
export type SectionFilter = 'all' | SectionId;

interface Props {
  profile: Profile | null;
  starting: boolean;
  tab: HomeTab;
  onTab: (tab: HomeTab) => void;
  /** Раздел на вкладке «Темы»: хранится в App, чтобы не сбрасываться после сессии */
  section: SectionFilter;
  onSection: (section: SectionFilter) => void;
  onStart: (s: SessionMode) => void;
  /** Открытый раздел учебника: хранится в App, как и раздел тем */
  learnSection: SectionId;
  onLearnSection: (section: SectionId) => void;
  /** Поисковый запрос по учебнику: хранится в App, чтобы не сбрасывался при возврате из урока */
  learnQuery: string;
  onLearnQuery: (query: string) => void;
  /** Этап роадмапа, к которому нужно прокрутить при переходе из проверки уровня */
  focusStageId?: string | null;
  onClearFocusStage?: () => void;
  /** Открыть тему учебника со списком уроков */
  onLearnTrack: (track: TrackId) => void;
  onLesson: (id: string, back?: 'home') => void;
  onSettings: () => void;
  onCalendar: () => void;
  onSuggest: () => void;
  onSupport: () => void;
}

/** Главная из трёх вкладок: прогресс с трекером занятий, список тем и учебник. */
export function Home({ profile, starting, tab, onTab, section, onSection, onStart, learnSection, onLearnSection, learnQuery, onLearnQuery, focusStageId, onClearFocusStage, onLearnTrack, onLesson, onSettings, onCalendar, onSuggest, onSupport }: Props) {
  return (
    <>
      {!profile ? (
        <HomeSkeleton />
      ) : tab === 'progress' ? (
        <ProgressTab profile={profile} starting={starting} onStart={onStart} onSettings={onSettings} onCalendar={onCalendar} onTab={onTab} onLesson={onLesson} onSupport={onSupport} />
      ) : tab === 'tracks' ? (
        <TracksTab profile={profile} starting={starting} onStart={onStart} section={section} onSection={onSection} onSuggest={onSuggest} />
      ) : tab === 'learn' ? (
        <Suspense fallback={<HomeSkeleton />}>
          <LearnTab profile={profile} learnSection={learnSection} onLearnSection={onLearnSection} focusStageId={focusStageId} onClearFocusStage={onClearFocusStage} onLearnTrack={onLearnTrack} onLesson={onLesson} />
        </Suspense>
      ) : (
        <Suspense fallback={<HomeSkeleton />}>
          <SearchTab profile={profile} query={learnQuery} onQuery={onLearnQuery} onLesson={onLesson} />
        </Suspense>
      )}
      <TabBar tab={tab} onTab={onTab} />
    </>
  );
}

type TabProps = Pick<Props, 'starting' | 'onStart'> & { profile: Profile };

function ProgressTab({ profile, starting, onStart, onSettings, onCalendar, onTab, onLesson, onSupport }: TabProps & Pick<Props, 'onSettings' | 'onCalendar' | 'onTab' | 'onLesson' | 'onSupport'>) {
  const { streak } = profile;
  // Новичок ещё не прошёл ни одной сессии и не открывал уроки
  const firstRun = streak.activeDays === 0 && profile.lessonsRead.length === 0;
  // Карточку поэтапного маршрута показываем только тем, кто уже пошёл по учебнику
  const learningPath = profile.lessonsRead.length > 0;
  const answered = profile.tracks.some((t) => t.attempts > 0);
  const [mood, phrase] = catLine(profile);

  return (
    <main className="screen" aria-busy={starting}>
      <h1 className="visually-hidden">Прогресс</h1>
      <section className="hello">
        <Cat mood={mood} size={76} />
        <p className="hello__bubble">{phrase}</p>
      </section>

      {firstRun && (
        <RoadmapCard
          profile={profile}
          firstRun
          starting={starting}
          onDiagnostic={() => onStart({ mode: 'diagnostic' })}
          onOpen={() => {
            onTab('learn');
            window.scrollTo({ top: 0 });
          }}
        />
      )}

      {/* Тем, кто просто решает тесты без учебника, сразу даём «Продолжить» над стриком */}
      {!firstRun && !learningPath && profile.lastTrack && <Continue profile={profile} track={profile.lastTrack} starting={starting} onStart={onStart} />}

      {/* Вся карточка стрика ведёт в календарь занятий: поверх неё растянута прозрачная кнопка */}
      <section className="streak card">
        <button className="streak__open" onClick={onCalendar} aria-label="Открыть календарь занятий" />
        <div className="streak__head">
          <div className={`streak__flame ${streak.todayDone ? 'is-lit' : ''}`} aria-hidden>
            🔥
          </div>
          <div>
            <div className="streak__count">
              {streak.current} <span>{days(streak.current)} подряд</span>
              {streak.freezes > 0 && (
                <span className="streak__freeze-pill" title="Заморозки стрика">
                  ❄️ {streak.freezes}
                </span>
              )}
            </div>
            <div className="hint">
              {streak.todayDone
                ? 'Сегодня в зачёте — увидимся завтра!'
                : streak.freezePending
                  ? '❄️ Заморозка держит стрик — пройди тест сегодня'
                  : streak.current > 0
                    ? 'Пройди один тест сегодня, чтобы стрик не сгорел'
                    : 'Пройди первый тест — и пойдёт стрик'}
            </div>
          </div>
          <span className="streak__more" aria-hidden>
            Календарь ›
          </span>
        </div>
        <ol className="week" aria-label="Активность на этой неделе">
          {streak.week.map((d, i) => (
            <li key={d.date} className={`week__day ${d.active ? 'is-active' : d.frozen ? 'is-frozen' : ''} ${d.isToday ? 'is-today' : ''}`}>
              <span className="week__dot">{d.active ? '✓' : d.frozen ? '❄' : ''}</span>
              <span className="week__label">{WEEKDAYS[i]}</span>
            </li>
          ))}
        </ol>
        <NotifyRow settings={profile.settings} onClick={onSettings} />
      </section>

      {!firstRun && learningPath && (
        <RoadmapCard
          profile={profile}
          firstRun={false}
          starting={starting}
          onDiagnostic={() => onStart({ mode: 'diagnostic' })}
          onOpen={() => {
            onTab('learn');
            window.scrollTo({ top: 0 });
          }}
        />
      )}

      {!firstRun && learningPath && (
        <button className="card review diagnostic-cta" disabled={starting} onClick={() => onStart({ mode: 'diagnostic' })}>
          <span className="review__icon diagnostic-cta__icon" aria-hidden>
            🧭
          </span>
          <span className="review__body">
            <span className="review__title">Проверить уровень</span>
            <span className="hint">18 коротких вопросов · карта навыков и сильные стороны</span>
          </span>
          <span className="chevron" aria-hidden>
            ›
          </span>
        </button>
      )}

      {profile.reviewDue > 0 && (
        <button className="card review" disabled={starting} onClick={() => onStart({ mode: 'review' })}>
          <span className="review__icon" aria-hidden>
            ↻
          </span>
          <span className="review__body">
            <span className="review__title">Повторение</span>
            <span className="hint">
              {profile.reviewDue} {questionsWord(profile.reviewDue)}, к которым пора вернуться
            </span>
          </span>
          <span className="chevron" aria-hidden>
            ›
          </span>
        </button>
      )}

      {!firstRun && learningPath && profile.lastTrack && <Continue profile={profile} track={profile.lastTrack} starting={starting} onStart={onStart} />}

      {!firstRun && !learningPath && (
        <button className="card review diagnostic-cta" disabled={starting} onClick={() => onStart({ mode: 'diagnostic' })}>
          <span className="review__icon diagnostic-cta__icon" aria-hidden>
            🧭
          </span>
          <span className="review__body">
            <span className="review__title">Проверить уровень</span>
            <span className="hint">18 коротких вопросов · карта навыков и сильные стороны</span>
          </span>
          <span className="chevron" aria-hidden>
            ›
          </span>
        </button>
      )}

      {answered && (
        <>
          <h2 className="section-title">Статистика</h2>
          <Stats profile={profile} starting={starting} onStart={onStart} />
        </>
      )}

      {profile.weakTopics.length > 0 && <Reading topics={profile.weakTopics} onLesson={onLesson} />}

      <footer className="author">
        {/* Донаты — только здесь, в подписи: без баннеров и просьб посреди занятий */}
        <div className="author__support">
          <button className="link author__support-btn" onClick={onSupport}>
            <SupportTree />
            <span>{profile.supporter ? 'Спасибо за поддержку ⭐' : 'Поддержать проект ⭐'}</span>
          </button>
        </div>
        <div className="author__credit">
          Автор —{' '}
          <button className="link" onClick={() => openTelegramLink(AUTHOR_URL)}>
            Daniil Tyncherov
          </button>
        </div>
        <div className="author__version">
          Версия {APP_VERSION}
        </div>
      </footer>
    </main>
  );
}

/**
 * Уведомления — строкой внизу карточки стрика: напоминания нужны ради него, а карточку видят все.
 * Иконка без подписи в шапке терялась рядом с облачком кота. Пока ничего не приходит, строка выделена и зовёт включить.
 */
function NotifyRow({ settings, onClick }: { settings: Profile['settings']; onClick: () => void }) {
  const off = notificationsOff(settings) || !!settings.pausedUntil;
  const text = settings.pausedUntil ? `Уведомления на паузе до ${shortDate(settings.pausedUntil)}` : off ? 'Напоминания выключены' : notificationsSummary(settings);
  return (
    <button className={`streak__notify ${off ? 'is-off' : ''}`} onClick={onClick}>
      <svg viewBox="0 0 24 24" aria-hidden>
        <path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z" />
        <path d="M10 21h4" />
      </svg>
      <span className="streak__notify-text">{text}</span>
      <span className="streak__notify-action">{off ? 'Включить' : 'Изменить'} ›</span>
    </button>
  );
}

/** «Продолжить»: сразу в тему, где человек последний раз проходил тест, без поиска по вкладке «Темы» */
function Continue({ profile, track, starting, onStart }: TabProps & { track: TrackId }) {
  const t = profile.tracks.find((p) => p.id === track)!;
  const info = trackById.get(track)!;
  const pct = Math.round((t.mastered / t.total) * 100);
  return (
    <button className="card track continue" disabled={starting} onClick={() => onStart({ mode: 'track', track })}>
      <span className="track__art" aria-hidden>
        <Wireframe name={info.art} />
      </span>
      <span className="track__body">
        <span className="continue__label">Продолжить</span>
        <span className="track__title">{info.title}</span>
        <span className="progress" role="progressbar" aria-label="Освоено вопросов" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
          <span className="progress__fill" style={{ width: `${pct}%` }} />
        </span>
        <span className="track__meta">{t.mastered === t.total ? 'Всё освоено — можно повторить' : `Освоено ${t.mastered} из ${t.total}`}</span>
      </span>
      <span className="continue__go" aria-hidden>
        <svg viewBox="0 0 24 24">
          <path d="M8.5 6.5v11L18 12z" />
        </svg>
      </span>
    </button>
  );
}

/** Единая карточка 5-этапного маршрута на главной: у новичка сразу содержит главный CTA диагностики, у вернувшегося — компактный статус этапа */
function RoadmapCard({
  profile,
  firstRun,
  starting,
  onDiagnostic,
  onOpen,
}: {
  profile: Profile;
  firstRun: boolean;
  starting: boolean;
  onDiagnostic: () => void;
  onOpen: () => void;
}) {
  const byTrack = new Map(profile.tracks.map((t) => [t.id, t]));
  const stages = ROADMAP_STAGES.map((stage) => {
    const total = stage.tracks.reduce((sum, id) => sum + (byTrack.get(id)?.total ?? 0), 0);
    const mastered = stage.tracks.reduce((sum, id) => sum + (byTrack.get(id)?.mastered ?? 0), 0);
    return { stage, total, mastered, done: total > 0 && mastered === total };
  });
  const activeIdx = Math.max(
    0,
    stages.findIndex((s) => !s.done),
  );
  const current = stages[activeIdx] ?? stages[stages.length - 1];
  const nextTrackId =
    current.stage.tracks.find((id) => {
      const t = byTrack.get(id);
      return t && t.mastered < t.total;
    }) ?? current.stage.tracks[0];
  const nextTrack = trackById.get(nextTrackId)!;
  const pct = current.total > 0 ? Math.round((current.mastered / current.total) * 100) : 0;

  const rail = (
    <ol className="home-roadmap__rail" aria-label={`Этап ${current.stage.code} из ${stages.length}`}>
      {stages.map((s, i) => {
        const state = s.done ? 'is-done' : i === activeIdx ? 'is-current' : '';
        return (
          <li key={s.stage.id} className={`home-roadmap__step ${state}`}>
            <span className="home-roadmap__dot">{s.done ? '✓' : s.stage.code}</span>
            {i < stages.length - 1 && <span className={`home-roadmap__line ${s.done ? 'is-done' : ''}`} aria-hidden />}
          </li>
        );
      })}
    </ol>
  );

  if (firstRun) {
    return (
      <section className="card home-roadmap">
        <div className="home-roadmap__top">
          <span className="home-roadmap__label">Путь дизайнера · 5 этапов</span>
          <button type="button" className="link home-roadmap__more" onClick={onOpen}>
            Маршрут ›
          </button>
        </div>
        {rail}
        <div className="home-roadmap__body">
          <div className="home-roadmap__title">
            Этап {current.stage.code} · {current.stage.title}
          </div>
          <div className="hint">18 коротких вопросов — покажу сильные стороны и соберу карту навыков.</div>
        </div>
        <button className="button button--primary home-roadmap__cta" disabled={starting} onClick={onDiagnostic}>
          Узнать свой уровень
        </button>
      </section>
    );
  }

  return (
    <button className="card home-roadmap" onClick={onOpen}>
      <div className="home-roadmap__top">
        <span className="home-roadmap__label">Твой маршрут · 5 этапов</span>
        <span className="home-roadmap__more" aria-hidden>
          Учебник ›
        </span>
      </div>
      {rail}
      <div className="home-roadmap__body">
        <div className="home-roadmap__title">
          Этап {current.stage.code} · {current.stage.title}
        </div>
        <div className="hint">
          {current.mastered > 0
            ? `Дальше: ${nextTrack.emoji} ${nextTrack.title} · ${pct}% этапа`
            : `Начни с ${nextTrack.emoji} ${nextTrack.title} — шаг за шагом до Middle`}
        </div>
        {current.mastered > 0 && (
          <span className="progress home-roadmap__bar" aria-hidden>
            <span className="progress__fill" style={{ width: `${pct}%` }} />
          </span>
        )}
      </div>
    </button>
  );
}

const FILTERS: { id: SectionFilter; title: string }[] = [{ id: 'all', title: 'Все' }, ...sections.map((s) => ({ id: s.id, title: s.title }))];

/** Темы по разделам: пилюли сверху, разделы листаются свайпом */
function TracksTab({ profile, starting, onStart, section, onSection, onSuggest }: TabProps & Pick<Props, 'section' | 'onSection' | 'onSuggest'>) {
  const progress = new Map(profile.tracks.map((t) => [t.id, t]));
  return (
    <main className="screen screen--tracks" aria-busy={starting}>
      <h1 className="visually-hidden">Темы</h1>
      <SectionPager
        label="Разделы тем"
        idPrefix="section"
        items={FILTERS}
        active={section}
        onChange={onSection}
        renderPage={(id) => {
          const shown = id === 'all' ? sections : sections.filter((s) => s.id === id);
          const trackCount = shown.reduce((n, s) => n + s.tracks.length, 0);
          const count = shown.reduce((n, s) => n + s.tracks.reduce((m, t) => m + (progress.get(t)?.total ?? 0), 0), 0);
          return (
            <>
              <p className="hint section-hint">
                {trackCount} {plural(trackCount, 'тема', 'темы', 'тем')} · {count} {questionsWord(count)}
              </p>
              {shown.map((s) =>
                id === 'all' ? (
                  <section key={s.id} className="section-page__group" aria-labelledby={`group-${s.id}`}>
                    <h2 id={`group-${s.id}`} className="section-title">
                      {s.title}
                    </h2>
                    <TrackList ids={s.tracks} progress={progress} starting={starting} onStart={onStart} />
                  </section>
                ) : (
                  <TrackList key={s.id} ids={s.tracks} progress={progress} starting={starting} onStart={onStart} />
                ),
              )}
              <SuggestCard onClick={onSuggest} />
            </>
          );
        }}
      />
    </main>
  );
}

type TrackProgress = Profile['tracks'][number];

function TrackList({ ids, progress, starting, onStart }: Pick<Props, 'starting' | 'onStart'> & { ids: TrackId[]; progress: Map<TrackId, TrackProgress> }) {
  return (
    <div className="tracks">
      {ids.map((id) => {
        const t = progress.get(id)!;
        const track = trackById.get(id)!;
        const pct = Math.round((t.mastered / t.total) * 100);
        return (
          <button key={id} className="card track" disabled={starting} onClick={() => onStart({ mode: 'track', track: id })}>
            <span className="track__art" aria-hidden>
              <Wireframe name={track.art} />
            </span>
            <span className="track__body">
              <span className="track__title">{track.title}</span>
              <span className="hint">{track.description}</span>
              <span className="progress" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
                <span className="progress__fill" style={{ width: `${pct}%` }} />
              </span>
              <span className="track__meta">
                Освоено {t.mastered} из {t.total}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

const percent = (x: number) => `${Math.round(x * 100)}%`;

/** Сколько освоено, цифры по ответам и занятиям, сильная тема и тема, которую стоит подтянуть */
function Stats({ profile, starting, onStart }: TabProps) {
  const sum = (key: 'total' | 'mastered' | 'attempts' | 'correct') => profile.tracks.reduce((n, t) => n + t[key], 0);
  const total = sum('total');
  const mastered = sum('mastered');
  const attempts = sum('attempts');
  const acc = accuracy({ attempts, correct: sum('correct') });
  const { strongest, weakest } = trackHighlights(profile.tracks);
  const { best, activeDays } = profile.streak;

  const tiles: [string, string][] = [
    [acc === null ? '—' : percent(acc), 'верных ответов'],
    [`${attempts}`, plural(attempts, 'ответ', 'ответа', 'ответов')],
    [`${activeDays}`, `${days(activeDays)} занятий`],
    [`${best}`, `${days(best)} — рекорд стрика`],
  ];

  return (
    <section className="card stats">
      <div className="stats__head">
        <div className="stats__big">
          {mastered} <span>из {total}</span>
        </div>
        <div className="hint">
          {plural(mastered, 'вопрос освоен', 'вопроса освоено', 'вопросов освоено')} · {percent(mastered / total)}
        </div>
      </div>
      <span className="progress" role="progressbar" aria-label="Освоено вопросов" aria-valuenow={Math.round((mastered / total) * 100)} aria-valuemin={0} aria-valuemax={100}>
        <span className="progress__fill" style={{ width: percent(mastered / total) }} />
      </span>

      <dl className="stats__grid">
        {tiles.map(([value, label]) => (
          <div key={label} className="stats__tile">
            <dt className="hint">{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      {strongest && weakest ? (
        <div className="stats__tracks">
          <div className="stats__row">
            <span className="stats__row-body">
              <span className="hint">Сильнее всего</span>
              <span>
                {trackById.get(strongest.id)!.title} · {percent(strongest.accuracy)}
              </span>
            </span>
          </div>
          <button className="stats__row" disabled={starting} onClick={() => onStart({ mode: 'track', track: weakest.id })}>
            <span className="stats__row-body">
              <span className="hint">Стоит подтянуть</span>
              <span>
                {trackById.get(weakest.id)!.title} · {percent(weakest.accuracy)}
              </span>
            </span>
            <span className="chevron" aria-hidden>
              ›
            </span>
          </button>
        </div>
      ) : (
        <p className="hint stats__note">
          {attempts === 0
            ? 'Ответь на первые вопросы — здесь появится статистика.'
            : 'Порешай пару тем — покажу, где получается лучше всего, а что стоит подтянуть.'}
        </p>
      )}
    </section>
  );
}

/** Темы, где больше всего ошибок: урок учебника простым языком и статья-первоисточник */
function Reading({ topics, onLesson }: { topics: Profile['weakTopics'] } & Pick<Props, 'onLesson'>) {
  return (
    <>
      <h2 className="section-title">Что почитать</h2>
      <p className="hint section-hint">Уроки и статьи по темам, где чаще попадались ошибки.</p>
      <div className="mistakes">
        {topics.map((t) => (
          <div key={`${t.track}|${t.topic}`} className="card mistake">
            <span className="reading__head">
              <span className="chip">{t.topic}</span>
              <span className="hint nowrap">
                {t.mistakes} {plural(t.mistakes, 'ошибка', 'ошибки', 'ошибок')}
              </span>
            </span>
            <StudyLinks track={t.track} topic={t.topic} links={[t.link]} onLesson={onLesson} />
          </div>
        ))}
      </div>
    </>
  );
}

type MainTab = 'progress' | 'tracks' | 'learn';

/** Иконки вкладок 24×24: столбики прогресса, стопка карточек тем и раскрытая книга */
const TAB_ICONS: Record<MainTab, ReactNode> = {
  progress: (
    <>
      <rect x="3.5" y="12" width="4.5" height="8.5" rx="2" />
      <rect x="9.75" y="7" width="4.5" height="13.5" rx="2" />
      <rect x="16" y="3.5" width="4.5" height="17" rx="2" />
    </>
  ),
  tracks: (
    <>
      <rect x="3.5" y="3.5" width="7.5" height="7.5" rx="2.5" />
      <rect x="13" y="3.5" width="7.5" height="7.5" rx="2.5" />
      <rect x="3.5" y="13" width="7.5" height="7.5" rx="2.5" />
      <rect x="13" y="13" width="7.5" height="7.5" rx="2.5" />
    </>
  ),
  learn: (
    <>
      <path d="M3 6a2 2 0 0 1 2-2h4a2.75 2.75 0 0 1 2.25 1.17V20.5A2.75 2.75 0 0 0 9 19.25H5a2 2 0 0 1-2-2z" />
      <path d="M21 6a2 2 0 0 0-2-2h-4a2.75 2.75 0 0 0-2.25 1.17V20.5A2.75 2.75 0 0 1 15 19.25h4a2 2 0 0 0 2-2z" />
    </>
  ),
};

const TAB_LABELS: Record<MainTab, string> = { progress: 'Прогресс', tracks: 'Темы', learn: 'Учебник' };

/** Плавающий таббар-капсула + отдельная круглая кнопка поиска справа (паттерн iOS 26 HIG) */
function TabBar({ tab, onTab }: Pick<Props, 'tab' | 'onTab'>) {
  const select = (t: HomeTab) => {
    if (t === tab) return;
    onTab(t);
    window.scrollTo({ top: 0 });
  };
  return (
    <nav className="tabbar" aria-label="Разделы">
      <div className="tabbar__pill" role="tablist">
        {(Object.keys(TAB_LABELS) as MainTab[]).map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            className={`tabbar__item ${tab === t ? 'is-active' : ''}`}
            onClick={() => select(t)}
          >
            <svg viewBox="0 0 24 24" aria-hidden>
              {TAB_ICONS[t]}
            </svg>
            <span>{TAB_LABELS[t]}</span>
          </button>
        ))}
      </div>
      <button
        type="button"
        role="tab"
        aria-selected={tab === 'search'}
        aria-label="Поиск по учебнику"
        className={`tabbar__search ${tab === 'search' ? 'is-active' : ''}`}
        onClick={() => select('search')}
      >
        <span className="tabbar__search-inner">
          <svg viewBox="0 0 24 24" aria-hidden>
            <circle cx="11" cy="11" r="6.5" />
            <path d="M19.5 19.5l-3.6-3.6" />
          </svg>
        </span>
      </button>
    </nav>
  );
}

/** Что говорит кот на главной — по ситуации */
function catLine(p: Profile): [CatMood, string] {
  const name = p.firstName ? `, ${p.firstName}` : '';
  if (p.streak.todayDone) return ['happy', `На сегодня всё готово${name}! Если есть настроение — можем порешать ещё.`];
  if (p.reviewDue > 0) return ['idle', `Есть ${p.reviewDue} ${questionsWord(p.reviewDue)} на повторение. Разберём?`];
  if (p.streak.current > 0) return ['idle', `Уже ${p.streak.current} ${days(p.streak.current)} подряд — не дадим стрику сгореть!`];
  return ['idle', `Мяу${name}! Я ${CAT_NAME}. Учим UX/UI поэтапно — с чего начнём?`];
}

function HomeSkeleton() {
  return (
    <main className="screen" aria-busy>
      <div className="card skeleton" style={{ height: 76 }} />
      <div className="card skeleton" style={{ height: 148 }} />
      <div className="skeleton skeleton--text" style={{ width: 100, marginTop: 24 }} />
      <div className="card skeleton" style={{ height: 260 }} />
    </main>
  );
}
