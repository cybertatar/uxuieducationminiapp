import { useEffect, useState } from 'react';
import type { Lesson, Question, Track, Section, TrackId } from '../../content';
import type { Illustration } from './illustrations/covers';
import type { ResolvedLang } from './i18n';

export interface EnRoadmapStage {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  tracks: string[];
}

export interface EnContentBundle {
  sections: Map<string, Section>;
  tracks: Map<TrackId, Track>;
  stages: Map<string, EnRoadmapStage>;
  lessons: Map<string, Lesson>;
  questions: Map<string, Question>;
  allLessons: Lesson[];
}

let cachedBundle: EnContentBundle | null = null;
let bundlePromise: Promise<EnContentBundle | null> | null = null;

let cachedIllustrations: Record<string, Illustration> | null = null;
let illustrationsPromise: Promise<Record<string, Illustration> | null> | null = null;

export function loadEnContent(): Promise<EnContentBundle | null> {
  if (cachedBundle) return Promise.resolve(cachedBundle);
  if (!bundlePromise) {
    bundlePromise = fetch('/i18n/content.en.json')
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          raw: {
            sections?: Section[];
            tracks?: Track[];
            roadmapStages?: EnRoadmapStage[];
            lessons?: Lesson[];
            questions?: Question[];
          } | null,
        ) => {
          if (!raw) return null;
          const bundle: EnContentBundle = {
            sections: new Map((raw.sections ?? []).map((s) => [s.id, s])),
            tracks: new Map((raw.tracks ?? []).map((t) => [t.id as TrackId, t])),
            stages: new Map((raw.roadmapStages ?? []).map((s) => [s.id, s])),
            lessons: new Map((raw.lessons ?? []).map((l) => [l.id, l])),
            questions: new Map((raw.questions ?? []).map((q) => [q.id, q])),
            allLessons: raw.lessons ?? [],
          };
          cachedBundle = bundle;
          return bundle;
        },
      )
      .catch(() => null);
  }
  return bundlePromise;
}

export function loadEnIllustrations(): Promise<Record<string, Illustration> | null> {
  if (cachedIllustrations) return Promise.resolve(cachedIllustrations);
  if (!illustrationsPromise) {
    illustrationsPromise = fetch('/i18n/illustrations.en.json')
      .then((res) => (res.ok ? res.json() : null))
      .then((raw: Record<string, Illustration> | null) => {
        if (raw) cachedIllustrations = raw;
        return raw;
      })
      .catch(() => null);
  }
  return illustrationsPromise;
}

/** Возвращает переведённый EN-контент (лениво загружается один раз только при lang === 'en'). */
export function useEnContent(lang: ResolvedLang): EnContentBundle | null {
  const [bundle, setBundle] = useState<EnContentBundle | null>(() => (lang === 'en' ? cachedBundle : null));

  useEffect(() => {
    if (lang !== 'en') {
      setBundle(null);
      return;
    }
    if (cachedBundle) {
      setBundle(cachedBundle);
      return;
    }
    let alive = true;
    loadEnContent().then((loaded) => {
      if (alive && loaded) setBundle(loaded);
    });
    return () => {
      alive = false;
    };
  }, [lang]);

  return lang === 'en' ? bundle : null;
}

export function useEnIllustrations(lang: ResolvedLang): Record<string, Illustration> | null {
  const [map, setMap] = useState<Record<string, Illustration> | null>(() => (lang === 'en' ? cachedIllustrations : null));

  useEffect(() => {
    if (lang !== 'en') {
      setMap(null);
      return;
    }
    if (cachedIllustrations) {
      setMap(cachedIllustrations);
      return;
    }
    let alive = true;
    loadEnIllustrations().then((loaded) => {
      if (alive && loaded) setMap(loaded);
    });
    return () => {
      alive = false;
    };
  }, [lang]);

  return lang === 'en' ? map : null;
}
