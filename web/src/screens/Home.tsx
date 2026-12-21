import { Suspense, type ReactNode } from 'react';
import { sections, trackById, type SectionId, type TrackId } from '../../../content/meta';
import type { Profile } from '../../../src/api-types';
import { ROADMAP_STAGES } from '../../../src/roadmap';
import { accuracy, trackHighlights } from '../../../src/stats';
import { lazyRetry } from '../lazy';

const LearnTab = lazyRetry(() => import('./LearnTab'));
const SearchTab = lazyRetry(() => import('./SearchTab'));
import type { SessionMode } from '../App';
import { days, plural, questionsWord, shortDate, WEEKDAYS } from '../format';
import { useEnContent } from '../enContent';
import { notificationsOff, notificationsSummary } from '../notify';
import { AUTHOR_URL, openTelegramLink } from '../tg';
import { SectionPager } from '../SectionPager';
import { StudyLinks } from '../StudyLinks';
import { SuggestCard } from '../SuggestCard';
import { APP_VERSION } from '../version';
import { evaluateAwards } from '../awards';
import { getTelegramIdentity, TelegramAvatar } from '../components/TelegramAvatar';
import { useLanguage } from '../i18n';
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
  onProfile?: () => void;
  onCalendar: () => void;
  onSuggest: () => void;
  onSupport: () => void;
}

/** Главная из трёх вкладок: прогресс с трекером занятий, список тем и учебник. */
export function Home({ profile, starting, tab, onTab, section, onSection, onStart, learnSection, onLearnSection, learnQuery, onLearnQuery, focusStageId, onClearFocusStage, onLearnTrack, onLesson, onSettings, onProfile, onCalendar, onSuggest, onSupport }: Props) {
  return (
    <>
      {!profile ? (
        <HomeSkeleton />
      ) : tab === 'progress' ? (
        <ProgressTab profile={profile} starting={starting} onStart={onStart} onSettings={onSettings} onProfile={onProfile} onCalendar={onCalendar} onTab={onTab} onLesson={onLesson} onSupport={onSupport} />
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

function ProgressTab({ profile, starting, onStart, onSettings, onProfile, onCalendar, onTab, onLesson, onSupport }: TabProps & Pick<Props, 'onSettings' | 'onProfile' | 'onCalendar' | 'onTab' | 'onLesson' | 'onSupport'>) {
  const { lang, tr } = useLanguage();
  const { streak } = profile;
  const firstRun = streak.activeDays === 0 && profile.lessonsRead.length === 0;
  const learningPath = profile.lessonsRead.length > 0;
  const answered = profile.tracks.some((t) => t.attempts > 0);
  const identity = getTelegramIdentity(profile, tr('Дизайнер', 'Designer'));
  const awards = evaluateAwards(profile, lang);
  const unlockedAwards = awards.filter((a) => a.unlocked).length;
  const weekdays = lang === 'en' ? ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'] : WEEKDAYS;

  return (
    <main className="screen" aria-busy={starting}>
      <h1 className="visually-hidden">{tr('Прогресс', 'Progress')}</h1>

      {/* Верхняя шапка в стиле нативного iOS-клиента: профиль слева, настройки справа */}
      <header className="home-topbar">
        <button className="home-topbar__profile" onClick={onProfile} aria-label={tr('Открыть профиль и награды', 'Open profile and awards')}>
          <TelegramAvatar photoUrl={identity.photoUrl} name={identity.displayName} size={44} />
          <span className="home-topbar__meta">
            <span className="home-topbar__name">
              <span>{identity.displayName}</span>
              <span className="home-topbar__chev" aria-hidden>
                ›
              </span>
            </span>
            <span className="home-topbar__sub">
              {unlockedAwards > 0
                ? tr(`Награды: ${unlockedAwards} из ${awards.length}`, `Awards: ${unlockedAwards} of ${awards.length}`)
                : tr('Профиль и награды', 'Profile and awards')}
            </span>
          </span>
        </button>

        <button className="home-topbar__gear" onClick={onSettings} aria-label={tr('Настройки', 'Settings')}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
          </svg>
        </button>
      </header>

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
        <button className="streak__open" onClick={onCalendar} aria-label={tr('Открыть календарь занятий', 'Open activity calendar')} />
        <div className="streak__head">
          <div className={`streak__flame ${streak.todayDone ? 'is-lit' : ''}`} aria-hidden>
            🔥
          </div>
          <div>
            <div className="streak__count">
              {streak.current} <span>{tr(`${days(streak.current)} подряд`, streak.current === 1 ? 'day streak' : 'days streak')}</span>
              {streak.freezes > 0 && (
                <span className="streak__freeze-pill" title={tr('Заморозки стрика', 'Streak freezes')}>
                  ❄️ {streak.freezes}
                </span>
              )}
            </div>
            <div className="hint">
              {streak.todayDone
                ? tr('Сегодня в зачёте, увидимся завтра!', 'Today is done, see you tomorrow!')
                : streak.freezePending
                  ? tr('❄️ Заморозка держит стрик, пройди тест сегодня', '❄️ Freeze is holding your streak, practice today')
                  : streak.current > 0
                    ? tr('Пройди один тест сегодня, чтобы стрик не сгорел', 'Complete one quiz today to keep your streak')
                    : tr('Пройди первый тест, и пойдёт стрик', 'Complete your first quiz to start a streak')}
            </div>
          </div>
          <span className="streak__more" aria-hidden>
            {tr('Календарь ›', 'Calendar ›')}
          </span>
        </div>
        <ol className="week" aria-label={tr('Активность на этой неделе', 'Activity this week')}>
          {streak.week.map((d, i) => (
            <li key={d.date} className={`week__day ${d.active ? 'is-active' : d.frozen ? 'is-frozen' : ''} ${d.isToday ? 'is-today' : ''}`}>
              <span className="week__dot">{d.active ? '✓' : d.frozen ? '❄' : ''}</span>
              <span className="week__label">{weekdays[i]}</span>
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
            <span className="review__title">{tr('Проверить уровень', 'Skill Check')}</span>
            <span className="hint">{tr('18 коротких вопросов, карта навыков и сильные стороны', '18 short questions, skill map and strengths')}</span>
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
            <span className="review__title">{tr('Повторение', 'Mistake Review')}</span>
            <span className="hint">
              {tr(
                `${profile.reviewDue} ${questionsWord(profile.reviewDue)}, к которым пора вернуться`,
                `${profile.reviewDue} ${profile.reviewDue === 1 ? 'question' : 'questions'} due for review`,
              )}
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
            <span className="review__title">{tr('Проверить уровень', 'Skill Check')}</span>
            <span className="hint">{tr('18 коротких вопросов, карта навыков и сильные стороны', '18 short questions, skill map and strengths')}</span>
          </span>
          <span className="chevron" aria-hidden>
            ›
          </span>
        </button>
      )}

      {answered && (
        <>
          <h2 className="section-title">{tr('Статистика', 'Statistics')}</h2>
          <Stats profile={profile} starting={starting} onStart={onStart} />
        </>
      )}

      {profile.weakTopics.length > 0 && <Reading topics={profile.weakTopics} onLesson={onLesson} />}

      <footer className="author">
        {/* Донаты — только здесь, в подписи: без баннеров и просьб посреди занятий */}
        <div className="author__support">
          <button className="link author__support-btn" onClick={onSupport}>
            <SupportTree />
            <span>{profile.supporter ? tr('Спасибо за поддержку ⭐', 'Thanks for supporting ⭐') : tr('Поддержать проект ⭐', 'Support project ⭐')}</span>
          </button>
        </div>
        <div className="author__credit">
          {tr('Автор:', 'Created by')}{' '}
          <button className="link" onClick={() => openTelegramLink(AUTHOR_URL)}>
            Daniil Tyncherov
          </button>
        </div>
        <div className="author__version">
          {tr('Версия', 'Version')} {APP_VERSION}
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
  const { lang, tr } = useLanguage();
  const off = notificationsOff(settings) || !!settings.pausedUntil;
  const text = settings.pausedUntil
    ? tr(`Уведомления на паузе до ${shortDate(settings.pausedUntil)}`, `Notifications paused until ${shortDate(settings.pausedUntil)}`)
    : off
      ? tr('Напоминания выключены', 'Reminders are off')
      : lang === 'en'
        ? 'Reminders enabled'
        : notificationsSummary(settings);
  return (
    <button className={`streak__notify ${off ? 'is-off' : ''}`} onClick={onClick}>
      <svg viewBox="0 0 24 24" aria-hidden>
        <path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z" />
        <path d="M10 21h4" />
      </svg>
      <span className="streak__notify-text">{text}</span>
      <span className="streak__notify-action">{off ? tr('Включить', 'Enable') : tr('Изменить', 'Edit')} ›</span>
    </button>
  );
}

/** «Продолжить»: сразу в тему, где человек последний раз проходил тест, без поиска по вкладке «Темы» */
function Continue({ profile, track, starting, onStart }: TabProps & { track: TrackId }) {
  const { lang, tr } = useLanguage();
  const en = useEnContent(lang);
  const t = profile.tracks.find((p) => p.id === track)!;
  const info = en?.tracks.get(track) ?? trackById.get(track)!;
  const pct = Math.round((t.mastered / t.total) * 100);
  return (
    <button className="card track continue" disabled={starting} onClick={() => onStart({ mode: 'track', track })}>
      <span className="track__art" aria-hidden>
        <Wireframe name={info.art} />
      </span>
      <span className="track__body">
        <span className="continue__label">{tr('Продолжить', 'Continue')}</span>
        <span className="track__title">{info.title}</span>
        <span className="progress" role="progressbar" aria-label={tr('Освоено вопросов', 'Questions mastered')} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
          <span className="progress__fill" style={{ width: `${pct}%` }} />
        </span>
        <span className="track__meta">
          {t.mastered === t.total
            ? tr('Всё освоено, можно повторить', 'All mastered, ready to review')
            : tr(`Освоено ${t.mastered} из ${t.total}`, `Mastered ${t.mastered} of ${t.total}`)}
        </span>
      </span>
      <span className="continue__go" aria-hidden>
        <svg viewBox="0 0 24 24">
          <path d="M8.5 6.5v11L18 12z" />
        </svg>
      </span>
    </button>
  );
}

/** Единая карточка 5-этапного маршрута на главной */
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
  const { lang, tr } = useLanguage();
  const en = useEnContent(lang);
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
  const currentTitle = en?.stages.get(current.stage.id)?.title ?? current.stage.title;
  const nextTrackId =
    current.stage.tracks.find((id) => {
      const t = byTrack.get(id);
      return t && t.mastered < t.total;
    }) ?? current.stage.tracks[0];
  const nextTrack = en?.tracks.get(nextTrackId) ?? trackById.get(nextTrackId)!;
  const pct = current.total > 0 ? Math.round((current.mastered / current.total) * 100) : 0;

  const rail = (
    <ol className="home-roadmap__rail" aria-label={tr(`Этап ${current.stage.code} из ${stages.length}`, `Stage ${current.stage.code} of ${stages.length}`)}>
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
          <span className="home-roadmap__label">{tr('Путь дизайнера, 5 этапов', 'Designer Roadmap, 5 stages')}</span>
          <button type="button" className="link home-roadmap__more" onClick={onOpen}>
            {tr('Маршрут ›', 'Roadmap ›')}
          </button>
        </div>
        {rail}
        <div className="home-roadmap__body">
          <div className="home-roadmap__title">
            {tr(`Этап ${current.stage.code}, ${currentTitle}`, `Stage ${current.stage.code}, ${currentTitle}`)}
          </div>
          <div className="hint">
            {tr('18 коротких вопросов, покажу сильные стороны и соберу карту навыков.', '18 short questions to reveal your strengths and build a skill map.')}
          </div>
        </div>
        <button className="button button--primary home-roadmap__cta" disabled={starting} onClick={onDiagnostic}>
          {tr('Узнать свой уровень', 'Check your level')}
        </button>
      </section>
    );
  }

  return (
    <button className="card home-roadmap" onClick={onOpen}>
      <div className="home-roadmap__top">
        <span className="home-roadmap__label">{tr('Твой маршрут, 5 этапов', 'Your Roadmap, 5 stages')}</span>
        <span className="home-roadmap__more" aria-hidden>
          {tr('Учебник ›', 'Handbook ›')}
        </span>
      </div>
      {rail}
      <div className="home-roadmap__body">
        <div className="home-roadmap__title">
          {tr(`Этап ${current.stage.code}, ${currentTitle}`, `Stage ${current.stage.code}, ${currentTitle}`)}
        </div>
        <div className="hint">
          {current.mastered > 0
            ? tr(`Дальше: ${nextTrack.emoji} ${nextTrack.title}, ${pct}% этапа`, `Next: ${nextTrack.emoji} ${nextTrack.title}, ${pct}% of stage`)
            : tr(`Начни с ${nextTrack.emoji} ${nextTrack.title}`, `Start with ${nextTrack.emoji} ${nextTrack.title}`)}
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

/** Темы по разделам: пилюли сверху, разделы листаются свайпом */
function TracksTab({ profile, starting, onStart, section, onSection, onSuggest }: TabProps & Pick<Props, 'section' | 'onSection' | 'onSuggest'>) {
  const { lang, tr } = useLanguage();
  const en = useEnContent(lang);
  const progress = new Map(profile.tracks.map((t) => [t.id, t]));
  const filters: { id: SectionFilter; title: string }[] = [
    { id: 'all', title: tr('Все', 'All') },
    ...sections.map((s) => ({ id: s.id, title: en?.sections.get(s.id)?.title ?? s.title })),
  ];
  return (
    <main className="screen screen--tracks" aria-busy={starting}>
      <h1 className="visually-hidden">{tr('Темы', 'Topics')}</h1>
      <SectionPager
        label={tr('Разделы тем', 'Topic sections')}
        idPrefix="section"
        items={filters}
        active={section}
        onChange={onSection}
        renderPage={(id) => {
          const shown = id === 'all' ? sections : sections.filter((s) => s.id === id);
          const trackCount = shown.reduce((n, s) => n + s.tracks.length, 0);
          const count = shown.reduce((n, s) => n + s.tracks.reduce((m, t) => m + (progress.get(t)?.total ?? 0), 0), 0);
          return (
            <>
              <p className="hint section-hint">
                {tr(
                  `${trackCount} ${plural(trackCount, 'тема', 'темы', 'тем')}, ${count} ${questionsWord(count)}`,
                  `${trackCount} ${trackCount === 1 ? 'topic' : 'topics'}, ${count} questions`,
                )}
              </p>
              {shown.map((s) =>
                id === 'all' ? (
                  <section key={s.id} className="section-page__group" aria-labelledby={`group-${s.id}`}>
                    <h2 id={`group-${s.id}`} className="section-title">
                      {en?.sections.get(s.id)?.title ?? s.title}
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
  const { lang, tr } = useLanguage();
  const en = useEnContent(lang);
  return (
    <div className="tracks">
      {ids.map((id) => {
        const t = progress.get(id)!;
        const track = en?.tracks.get(id) ?? trackById.get(id)!;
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
                {tr(`Освоено ${t.mastered} из ${t.total}`, `Mastered ${t.mastered} of ${t.total}`)}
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
  const { lang, tr } = useLanguage();
  const en = useEnContent(lang);
  const sum = (key: 'total' | 'mastered' | 'attempts' | 'correct') => profile.tracks.reduce((n, t) => n + t[key], 0);
  const total = sum('total');
  const mastered = sum('mastered');
  const attempts = sum('attempts');
  const acc = accuracy({ attempts, correct: sum('correct') });
  const { strongest, weakest } = trackHighlights(profile.tracks);
  const { best, activeDays } = profile.streak;

  const tiles: [string, string][] = [
    [acc === null ? '—' : percent(acc), tr('верных ответов', 'accuracy')],
    [`${attempts}`, tr(plural(attempts, 'ответ', 'ответа', 'ответов'), attempts === 1 ? 'answer' : 'answers')],
    [`${activeDays}`, tr(`${days(activeDays)} занятий`, activeDays === 1 ? 'active day' : 'active days')],
    [`${best}`, tr(`${days(best)}, рекорд стрика`, best === 1 ? 'day best streak' : 'days best streak')],
  ];

  return (
    <section className="card stats">
      <div className="stats__head">
        <div className="stats__big">
          {mastered} <span>{tr(`из ${total}`, `of ${total}`)}</span>
        </div>
        <div className="hint">
          {tr(`${plural(mastered, 'вопрос освоен', 'вопроса освоено', 'вопросов освоено')}, ${percent(mastered / total)}`, `questions mastered, ${percent(mastered / total)}`)}
        </div>
      </div>
      <span className="progress" role="progressbar" aria-label={tr('Освоено вопросов', 'Questions mastered')} aria-valuenow={Math.round((mastered / total) * 100)} aria-valuemin={0} aria-valuemax={100}>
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
              <span className="hint">{tr('Сильнее всего', 'Strongest topic')}</span>
              <span>
                {(en?.tracks.get(strongest.id) ?? trackById.get(strongest.id)!).title}, {percent(strongest.accuracy)}
              </span>
            </span>
          </div>
          <button className="stats__row" disabled={starting} onClick={() => onStart({ mode: 'track', track: weakest.id })}>
            <span className="stats__row-body">
              <span className="hint">{tr('Стоит подтянуть', 'Focus next')}</span>
              <span>
                {(en?.tracks.get(weakest.id) ?? trackById.get(weakest.id)!).title}, {percent(weakest.accuracy)}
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
            ? tr('Ответь на первые вопросы, здесь появится статистика.', 'Answer your first questions to unlock stats.')
            : tr('Порешай пару тем, покажу сильные стороны и зоны роста.', 'Practice a couple more topics to see strengths and areas to improve.')}
        </p>
      )}
    </section>
  );
}

/** Темы, где больше всего ошибок: урок учебника простым языком и статья-первоисточник */
function Reading({ topics, onLesson }: { topics: Profile['weakTopics'] } & Pick<Props, 'onLesson'>) {
  const { tr } = useLanguage();
  return (
    <>
      <h2 className="section-title">{tr('Что почитать', 'Recommended Reading')}</h2>
      <p className="hint section-hint">{tr('Уроки и статьи по темам, где чаще попадались ошибки.', 'Lessons and sources for topics with the most mistakes.')}</p>
      <div className="mistakes">
        {topics.map((t) => (
          <div key={`${t.track}|${t.topic}`} className="card mistake">
            <span className="reading__head">
              <span className="chip">{t.topic}</span>
              <span className="hint nowrap">
                {t.mistakes} {tr(plural(t.mistakes, 'ошибка', 'ошибки', 'ошибок'), t.mistakes === 1 ? 'mistake' : 'mistakes')}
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

/** Плавающий таббар-капсула + отдельная круглая кнопка поиска справа (паттерн iOS 26 HIG) */
function TabBar({ tab, onTab }: Pick<Props, 'tab' | 'onTab'>) {
  const { tr } = useLanguage();
  const labels: Record<MainTab, string> = {
    progress: tr('Прогресс', 'Progress'),
    tracks: tr('Темы', 'Topics'),
    learn: tr('Учебник', 'Handbook'),
  };
  const select = (t: HomeTab) => {
    if (t === tab) return;
    onTab(t);
    window.scrollTo({ top: 0 });
  };
  return (
    <nav className="tabbar" aria-label={tr('Разделы', 'Sections')}>
      <div className="tabbar__pill" role="tablist">
        {(Object.keys(labels) as MainTab[]).map((t) => (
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
            <span>{labels[t]}</span>
          </button>
        ))}
      </div>
      <button
        type="button"
        role="tab"
        aria-selected={tab === 'search'}
        aria-label={tr('Поиск по учебнику', 'Search handbook')}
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
