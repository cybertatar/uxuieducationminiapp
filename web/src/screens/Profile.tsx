import { useMemo, useState } from 'react';
import type { Profile as ProfileT } from '../../../src/api-types';
import { DIAGNOSTIC_AXES, type DiagnosticAxisScore } from '../../../src/diagnostic';
import { evaluateAwards, type Award } from '../awards';
import { BackButton } from '../buttons';
import { AwardDetailModal, AwardMedal } from '../components/AwardMedal';
import { SkillRadar } from '../components/SkillRadar';
import { getTelegramIdentity, TelegramAvatar } from '../components/TelegramAvatar';
import { useLanguage } from '../i18n';
import { ShareButton } from '../share';
import { haptic } from '../tg';

interface Props {
  profile: ProfileT;
  onBack: () => void;
  onCalendar: () => void;
  onSettings: () => void;
}

const TOTAL_LESSONS = 174;

const AXIS_LABELS_EN: Record<string, { label: string; shortLabel: string }> = {
  ux: { label: 'UX Foundations', shortLabel: 'UX Base' },
  ui: { label: 'UI & Visual', shortLabel: 'UI' },
  research: { label: 'Research & Metrics', shortLabel: 'Research' },
  guidelines: { label: 'Guidelines', shortLabel: 'HIG / M3' },
  a11y: { label: 'Accessibility', shortLabel: 'WCAG' },
  figma: { label: 'Figma & Systems', shortLabel: 'Figma' },
};

export function Profile({ profile, onBack, onCalendar, onSettings }: Props) {
  const { lang, tr } = useLanguage();
  const [selectedAward, setSelectedAward] = useState<Award | null>(null);
  const [showAllAwards, setShowAllAwards] = useState(false);

  const identity = getTelegramIdentity(profile, tr('Дизайнер', 'Designer'));

  const awards = useMemo(() => {
    const all = evaluateAwards(profile, lang);
    // Сначала полученные, потом самые близкие к открытию
    return [...all].sort((a, b) => {
      if (a.unlocked !== b.unlocked) return a.unlocked ? -1 : 1;
      return b.current / Math.max(1, b.target) - a.current / Math.max(1, a.target);
    });
  }, [profile, lang]);

  const unlockedCount = awards.filter((a) => a.unlocked).length;

  const totals = useMemo(() => {
    let attempts = 0;
    let correct = 0;
    let answered = 0;
    for (const t of profile.tracks) {
      attempts += t.attempts;
      correct += t.correct;
      answered += t.answered;
    }
    return {
      attempts,
      correct,
      answered,
      accPct: attempts > 0 ? Math.round((correct / attempts) * 100) : 0,
    };
  }, [profile.tracks]);

  const radarAxes: DiagnosticAxisScore[] = useMemo(() => {
    const trackMap = new Map(profile.tracks.map((t) => [t.id, t]));
    return DIAGNOSTIC_AXES.map((axis) => {
      let attempts = 0;
      let correct = 0;
      for (const tid of axis.tracks) {
        const t = trackMap.get(tid);
        if (!t) continue;
        attempts += t.attempts;
        correct += t.correct;
      }
      const pct = attempts > 0 ? Math.round((correct / attempts) * 100) : 0;
      const en = AXIS_LABELS_EN[axis.id];
      return {
        id: axis.id,
        label: lang === 'en' && en ? en.label : axis.label,
        shortLabel: lang === 'en' && en ? en.shortLabel : axis.shortLabel,
        correct,
        total: attempts,
        pct,
      };
    });
  }, [profile.tracks, lang]);

  const hasRadarData = radarAxes.some((a) => a.total > 0);

  return (
    <main className="screen profile-screen">
      <BackButton onClick={onBack} />
      <h1 className="page-title">{tr('Профиль', 'Profile')}</h1>

      {/* Hero card with Telegram avatar, name & @username */}
      <section className="card profile-hero">
        <TelegramAvatar photoUrl={identity.photoUrl} name={identity.displayName} size={72} />
        <div className="profile-hero__info">
          <div className="profile-hero__name">{identity.displayName}</div>
          {identity.username && <div className="profile-hero__handle">{identity.username}</div>}
          {profile.supporter && (
            <span className="profile-hero__badge">{tr('Поддержал проект ⭐', 'Supporter ⭐')}</span>
          )}
        </div>
      </section>

      <ShareButton
        className="share-button--block"
        label={tr('Поделиться профилем', 'Share profile')}
        request={{
          kind: 'profile',
          name: identity.displayName,
          username: identity.username,
          accuracy: totals.accPct,
          lessons: profile.lessonsRead.length,
          awardsUnlocked: unlockedCount,
          awardsTotal: awards.length,
        }}
        card={{
          kind: 'profile',
          tag: tr('UX-тренажёр, профиль', 'UX Trainer, Profile'),
          name: identity.displayName,
          username: identity.username,
          streak: profile.streak.current,
          bestStreak: profile.streak.best,
          accuracy: totals.accPct,
          hasAccuracy: totals.attempts > 0,
          lessons: profile.lessonsRead.length,
          totalLessons: TOTAL_LESSONS,
          awardsUnlocked: unlockedCount,
          awardsTotal: awards.length,
          awardTitles: awards.filter((a) => a.unlocked).map((a) => a.title),
          labels: {
            streak: tr('Стрик', 'Streak'),
            accuracy: tr('Точность', 'Accuracy'),
            lessons: tr('Учебник', 'Lessons'),
            awards: tr('Награды', 'Awards'),
            daysUnit: tr('дн.', 'd'),
          },
        }}
      />

      {/* 3 key stats */}
      <section className="profile-kpis" aria-label={tr('Основные показатели', 'Key metrics')}>
        <div className="card profile-kpi">
          <div className="profile-kpi__value">
            {profile.streak.current} <span className="profile-kpi__unit">{tr('дн.', 'd')}</span>
          </div>
          <div className="profile-kpi__label">{tr('Стрик', 'Streak')}</div>
          <div className="profile-kpi__sub">
            {tr('Рекорд', 'Best')}: {profile.streak.best}
          </div>
        </div>
        <div className="card profile-kpi">
          <div className="profile-kpi__value">{totals.attempts > 0 ? `${totals.accPct}%` : '—'}</div>
          <div className="profile-kpi__label">{tr('Точность', 'Accuracy')}</div>
          <div className="profile-kpi__sub">
            {totals.answered} {tr('вопр.', 'Q')}
          </div>
        </div>
        <div className="card profile-kpi">
          <div className="profile-kpi__value">{profile.lessonsRead.length}</div>
          <div className="profile-kpi__label">{tr('Учебник', 'Lessons')}</div>
          <div className="profile-kpi__sub">
            {tr('из', 'of')} {TOTAL_LESSONS}
          </div>
        </div>
      </section>

      {/* Collectible 3D Awards shelf */}
      <section className="card profile-awards">
        <div className="profile-awards__head">
          <div className="profile-awards__title-wrap">
            <h2 className="profile-card-title">{tr('Награды', 'Awards')}</h2>
            <span className="profile-awards__count">
              {unlockedCount}/{awards.length}
            </span>
          </div>
          <button
            className="profile-awards__all"
            onClick={() => {
              haptic.tap();
              setShowAllAwards((v) => !v);
            }}
          >
            {showAllAwards ? tr('Свернуть', 'Collapse') : tr('Все ›', 'All ›')}
          </button>
        </div>

        {showAllAwards ? (
          <div className="awards-grid">
            {awards.map((award) => (
              <button
                key={award.id}
                className="award-tile"
                onClick={() => {
                  haptic.tap();
                  setSelectedAward(award);
                }}
              >
                <AwardMedal award={award} size={64} />
                <span className="award-tile__title">{award.title}</span>
                <span className="award-tile__meta">
                  {award.unlocked ? '✓' : `${award.current}/${award.target}`}
                </span>
              </button>
            ))}
          </div>
        ) : (
          <div className="awards-shelf">
            {awards.map((award) => (
              <button
                key={award.id}
                className="award-tile award-tile--shelf"
                onClick={() => {
                  haptic.tap();
                  setSelectedAward(award);
                }}
              >
                <AwardMedal award={award} size={62} />
                <span className="award-tile__title">{award.title}</span>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* 6-axis Skill Radar (iOS-style circular interactive radar) */}
      <section className="card profile-radar">
        <div className="profile-radar__head">
          <h2 className="profile-card-title">{tr('Радар навыков', 'Skill Radar')}</h2>
          <p className="hint">
            {hasRadarData
              ? tr('Нажми на направление, чтобы увидеть детали', 'Tap any direction to inspect details')
              : tr('Пройди первый тест, чтобы заполнить карту навыков', 'Complete your first quiz to fill the skill radar')}
          </p>
        </div>
        <SkillRadar axes={radarAxes} tr={tr} />
      </section>

      {/* Quick actions */}
      <div className="group">
        <button className="cell cell--action" onClick={onCalendar}>
          <span>{tr('Календарь активности', 'Activity Calendar')}</span>
          <span className="chevron" aria-hidden>
            ›
          </span>
        </button>
        <button className="cell cell--action" onClick={onSettings}>
          <span>{tr('Настройки приложения', 'App Settings')}</span>
          <span className="chevron" aria-hidden>
            ›
          </span>
        </button>
      </div>

      {selectedAward && <AwardDetailModal award={selectedAward} tr={tr} onClose={() => setSelectedAward(null)} />}
    </main>
  );
}
