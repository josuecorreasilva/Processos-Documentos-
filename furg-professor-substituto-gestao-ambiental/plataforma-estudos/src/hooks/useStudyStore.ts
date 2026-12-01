import { useState, useEffect, useCallback, useMemo } from 'react';
import { STUDY_TOPICS } from '../data';
import type {
  FlashcardRating,
  RehearsalRecord,
  RubricScores,
  StudySessionLog,
  StudyStoreData,
  StudyTopic,
  TopicProgressState,
} from '../types';

const STORAGE_KEY = 'furg_ga_study_platform_v1';

export const DEFAULT_RUBRIC: RubricScores = {
  planoAula: 0,
  dominio: 0,
  clareza: 0,
  organizacao: 0,
  recursos: 0,
  tempo: 0,
};

export function createEmptyTopicProgress(): TopicProgressState {
  return {
    completedSyllabusIds: [],
    completedTimelineIndexes: [],
    viewedSlideIndexes: [],
    flashcardRatings: {},
    quizBestScore: null,
    quizLastAnswers: {},
    rubric: { ...DEFAULT_RUBRIC },
    personalNotes: '',
    lastStudiedISO: null,
    podcastRecallIds: [],
  };
}

function createInitialStore(): StudyStoreData {
  const topics: Record<string, TopicProgressState> = {};
  for (const t of STUDY_TOPICS) {
    topics[t.id] = createEmptyTopicProgress();
  }
  return {
    version: 1,
    topics,
    rehearsals: [],
    sessions: [],
    actionChecklist: {},
    dailyGoalMinutes: 60,
  };
}

function getTodayKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export interface TopicMetrics {
  topicId: string;
  syllabusPct: number;     // 0..100
  slidesPct: number;       // 0..100
  flashcardsPct: number;   // 0..100
  quizPct: number;         // 0..100
  rehearsalPct: number;    // 0..100
  overallPct: number;      // weighted 0..100
  rubricTotal: number;     // 0..10
  rehearsalCount: number;
  bestRehearsalSec: number | null;
  status: 'not-started' | 'in-progress' | 'ready' | 'mastered';
}

export function computeTopicMetrics(
  topic: StudyTopic,
  progress: TopicProgressState,
  rehearsals: RehearsalRecord[],
): TopicMetrics {
  const totalSyllabus = Math.max(1, topic.plan.syllabus.length);
  const syllabusPct = Math.round((progress.completedSyllabusIds.length / totalSyllabus) * 100);

  const totalSlides = Math.max(1, topic.slides.length);
  const slidesPct = Math.round((progress.viewedSlideIndexes.length / totalSlides) * 100);

  const totalCards = Math.max(1, topic.flashcards.length);
  let cardPoints = 0;
  for (const card of topic.flashcards) {
    const r = progress.flashcardRatings[card.id];
    if (r === 'mastered') cardPoints += 1;
    else if (r === 'good') cardPoints += 0.65;
    else if (r === 'again') cardPoints += 0.2;
  }
  const flashcardsPct = Math.round((cardPoints / totalCards) * 100);

  const quizPct = progress.quizBestScore ?? 0;

  const topicRehearsals = rehearsals.filter((r) => r.topicId === topic.id);
  let rehearsalPct = 0;
  let bestRehearsalSec: number | null = null;
  if (topicRehearsals.length > 0) {
    // Prefer rehearsal closest to 45 min (2700s)
    const ideal = 2700;
    const sorted = [...topicRehearsals].sort(
      (a, b) => Math.abs(a.durationSeconds - ideal) - Math.abs(b.durationSeconds - ideal),
    );
    bestRehearsalSec = sorted[0].durationSeconds;
    const mins = bestRehearsalSec / 60;
    if (mins >= 40 && mins <= 48) rehearsalPct = 100;
    else if (mins >= 25 && mins <= 50) rehearsalPct = 75;
    else rehearsalPct = 40;
  }

  const overallPct = Math.round(
    syllabusPct * 0.25 +
      slidesPct * 0.2 +
      flashcardsPct * 0.2 +
      quizPct * 0.2 +
      rehearsalPct * 0.15,
  );

  const rubricTotal = Number(
    (
      progress.rubric.planoAula +
      progress.rubric.dominio +
      progress.rubric.clareza +
      progress.rubric.organizacao +
      progress.rubric.recursos +
      progress.rubric.tempo
    ).toFixed(1),
  );

  let status: TopicMetrics['status'] = 'not-started';
  if (overallPct >= 85) status = 'mastered';
  else if (overallPct >= 60) status = 'ready';
  else if (overallPct > 0 || progress.lastStudiedISO) status = 'in-progress';

  return {
    topicId: topic.id,
    syllabusPct,
    slidesPct,
    flashcardsPct,
    quizPct,
    rehearsalPct,
    overallPct,
    rubricTotal,
    rehearsalCount: topicRehearsals.length,
    bestRehearsalSec,
    status,
  };
}

export function useStudyStore() {
  const [data, setData] = useState<StudyStoreData>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createInitialStore();
      const parsed = JSON.parse(raw) as Partial<StudyStoreData>;
      const base = createInitialStore();
      const mergedTopics: Record<string, TopicProgressState> = { ...base.topics };
      if (parsed.topics) {
        for (const t of STUDY_TOPICS) {
          if (parsed.topics[t.id]) {
            mergedTopics[t.id] = {
              ...createEmptyTopicProgress(),
              ...parsed.topics[t.id],
              rubric: { ...DEFAULT_RUBRIC, ...(parsed.topics[t.id].rubric ?? {}) },
            };
          }
        }
      }
      return {
        version: 1,
        topics: mergedTopics,
        rehearsals: Array.isArray(parsed.rehearsals) ? parsed.rehearsals : [],
        sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
        actionChecklist: parsed.actionChecklist ?? {},
        dailyGoalMinutes: parsed.dailyGoalMinutes ?? 60,
      };
    } catch {
      return createInitialStore();
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // ignore storage quota errors
    }
  }, [data]);

  const logSession = useCallback(
    (topicId: string, minutes: number, activity: StudySessionLog['activity']) => {
      if (minutes <= 0) return;
      const dateKey = getTodayKey();
      setData((prev) => ({
        ...prev,
        sessions: [
          ...prev.sessions,
          {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            dateKey,
            topicId,
            minutes: Math.max(1, Math.round(minutes)),
            activity,
          },
        ],
      }));
    },
    [],
  );

  const toggleSyllabusModule = useCallback((topicId: string, modId: string) => {
    setData((prev) => {
      const cur = prev.topics[topicId] ?? createEmptyTopicProgress();
      const exists = cur.completedSyllabusIds.includes(modId);
      const nextIds = exists
        ? cur.completedSyllabusIds.filter((x) => x !== modId)
        : [...cur.completedSyllabusIds, modId];
      const sessions = exists
        ? prev.sessions
        : [
            ...prev.sessions,
            {
              id: `${Date.now()}-syl`,
              dateKey: getTodayKey(),
              topicId,
              minutes: 10,
              activity: 'leitura' as const,
            },
          ];
      return {
        ...prev,
        sessions,
        topics: {
          ...prev.topics,
          [topicId]: {
            ...cur,
            completedSyllabusIds: nextIds,
            lastStudiedISO: new Date().toISOString(),
          },
        },
      };
    });
  }, []);

  const toggleTimelineStep = useCallback((topicId: string, index: number) => {
    setData((prev) => {
      const cur = prev.topics[topicId] ?? createEmptyTopicProgress();
      const exists = cur.completedTimelineIndexes.includes(index);
      const nextIndexes = exists
        ? cur.completedTimelineIndexes.filter((x) => x !== index)
        : [...cur.completedTimelineIndexes, index];
      return {
        ...prev,
        topics: {
          ...prev.topics,
          [topicId]: {
            ...cur,
            completedTimelineIndexes: nextIndexes,
            lastStudiedISO: new Date().toISOString(),
          },
        },
      };
    });
  }, []);

  const markSlideViewed = useCallback((topicId: string, slideIndex: number) => {
    setData((prev) => {
      const cur = prev.topics[topicId] ?? createEmptyTopicProgress();
      if (cur.viewedSlideIndexes.includes(slideIndex)) return prev;
      return {
        ...prev,
        sessions: [
          ...prev.sessions,
          {
            id: `${Date.now()}-sl-${slideIndex}`,
            dateKey: getTodayKey(),
            topicId,
            minutes: 3,
            activity: 'slides',
          },
        ],
        topics: {
          ...prev.topics,
          [topicId]: {
            ...cur,
            viewedSlideIndexes: [...cur.viewedSlideIndexes, slideIndex],
            lastStudiedISO: new Date().toISOString(),
          },
        },
      };
    });
  }, []);

  const markAllSlidesViewed = useCallback((topicId: string, totalSlides: number) => {
    setData((prev) => {
      const cur = prev.topics[topicId] ?? createEmptyTopicProgress();
      const all = Array.from({ length: totalSlides }, (_, i) => i);
      return {
        ...prev,
        sessions: [
          ...prev.sessions,
          {
            id: `${Date.now()}-sl-all`,
            dateKey: getTodayKey(),
            topicId,
            minutes: 15,
            activity: 'slides',
          },
        ],
        topics: {
          ...prev.topics,
          [topicId]: {
            ...cur,
            viewedSlideIndexes: all,
            lastStudiedISO: new Date().toISOString(),
          },
        },
      };
    });
  }, []);

  const rateFlashcard = useCallback((topicId: string, cardId: string, rating: FlashcardRating) => {
    setData((prev) => {
      const cur = prev.topics[topicId] ?? createEmptyTopicProgress();
      return {
        ...prev,
        sessions: [
          ...prev.sessions,
          {
            id: `${Date.now()}-fc-${cardId}`,
            dateKey: getTodayKey(),
            topicId,
            minutes: 2,
            activity: 'flashcards',
          },
        ],
        topics: {
          ...prev.topics,
          [topicId]: {
            ...cur,
            flashcardRatings: { ...cur.flashcardRatings, [cardId]: rating },
            lastStudiedISO: new Date().toISOString(),
          },
        },
      };
    });
  }, []);

  const saveQuizAttempt = useCallback(
    (topicId: string, scorePct: number, answers: Record<string, number>) => {
      setData((prev) => {
        const cur = prev.topics[topicId] ?? createEmptyTopicProgress();
        const best = cur.quizBestScore === null ? scorePct : Math.max(cur.quizBestScore, scorePct);
        return {
          ...prev,
          sessions: [
            ...prev.sessions,
            {
              id: `${Date.now()}-qz`,
              dateKey: getTodayKey(),
              topicId,
              minutes: 8,
              activity: 'quiz',
            },
          ],
          topics: {
            ...prev.topics,
            [topicId]: {
              ...cur,
              quizBestScore: best,
              quizLastAnswers: answers,
              lastStudiedISO: new Date().toISOString(),
            },
          },
        };
      });
    },
    [],
  );

  const updateRubric = useCallback((topicId: string, rubric: RubricScores) => {
    setData((prev) => {
      const cur = prev.topics[topicId] ?? createEmptyTopicProgress();
      return {
        ...prev,
        topics: {
          ...prev.topics,
          [topicId]: {
            ...cur,
            rubric,
            lastStudiedISO: new Date().toISOString(),
          },
        },
      };
    });
  }, []);

  const updateNotes = useCallback((topicId: string, personalNotes: string) => {
    setData((prev) => {
      const cur = prev.topics[topicId] ?? createEmptyTopicProgress();
      return {
        ...prev,
        topics: {
          ...prev.topics,
          [topicId]: {
            ...cur,
            personalNotes,
            lastStudiedISO: new Date().toISOString(),
          },
        },
      };
    });
  }, []);

  const saveRehearsal = useCallback(
    (topicId: string, durationSeconds: number, rubric?: RubricScores, notes?: string) => {
      const rubricTotal = rubric
        ? Number(
            (
              rubric.planoAula +
              rubric.dominio +
              rubric.clareza +
              rubric.organizacao +
              rubric.recursos +
              rubric.tempo
            ).toFixed(1),
          )
        : undefined;
      const mins = Math.max(1, Math.round(durationSeconds / 60));
      setData((prev) => {
        const cur = prev.topics[topicId] ?? createEmptyTopicProgress();
        return {
          ...prev,
          rehearsals: [
            {
              id: `${Date.now()}-reh`,
              topicId,
              dateISO: new Date().toISOString(),
              durationSeconds,
              rubricTotal,
              notes,
            },
            ...prev.rehearsals,
          ],
          sessions: [
            ...prev.sessions,
            {
              id: `${Date.now()}-reh-s`,
              dateKey: getTodayKey(),
              topicId,
              minutes: mins,
              activity: 'ensaio',
            },
          ],
          topics: {
            ...prev.topics,
            [topicId]: {
              ...cur,
              rubric: rubric ?? cur.rubric,
              lastStudiedISO: new Date().toISOString(),
            },
          },
        };
      });
    },
    [],
  );

  const toggleActionItem = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      actionChecklist: {
        ...prev.actionChecklist,
        [id]: !prev.actionChecklist[id],
      },
    }));
  }, []);

  const exportProgressJSON = useCallback(() => {
    return JSON.stringify(data, null, 2);
  }, [data]);

  const importProgressJSON = useCallback((jsonStr: string): boolean => {
    try {
      const parsed = JSON.parse(jsonStr) as StudyStoreData;
      if (!parsed || typeof parsed !== 'object' || !parsed.topics) return false;
      const base = createInitialStore();
      const mergedTopics: Record<string, TopicProgressState> = { ...base.topics };
      for (const t of STUDY_TOPICS) {
        if (parsed.topics[t.id]) {
          mergedTopics[t.id] = {
            ...createEmptyTopicProgress(),
            ...parsed.topics[t.id],
            rubric: { ...DEFAULT_RUBRIC, ...(parsed.topics[t.id].rubric ?? {}) },
          };
        }
      }
      setData({
        version: 1,
        topics: mergedTopics,
        rehearsals: Array.isArray(parsed.rehearsals) ? parsed.rehearsals : [],
        sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
        actionChecklist: parsed.actionChecklist ?? {},
        dailyGoalMinutes: parsed.dailyGoalMinutes ?? 60,
      });
      return true;
    } catch {
      return false;
    }
  }, []);

  const resetProgress = useCallback(() => {
    setData(createInitialStore());
  }, []);

  const togglePodcastRecall = useCallback((topicId: string, checkId: string) => {
    setData((prev) => {
      const cur = prev.topics[topicId] ?? createEmptyTopicProgress();
      const ids = cur.podcastRecallIds ?? [];
      const next = ids.includes(checkId) ? ids.filter((id) => id !== checkId) : [...ids, checkId];
      return {
        ...prev,
        topics: {
          ...prev.topics,
          [topicId]: {
            ...cur,
            podcastRecallIds: next,
            lastStudiedISO: new Date().toISOString(),
          },
        },
      };
    });
  }, []);

  const markPodcastHeard = useCallback((topicId: string, minutes: number) => {
    setData((prev) => {
      const today = getTodayKey();
      const already = prev.sessions.some(
        (session) => session.topicId === topicId && session.dateKey === today && session.activity === 'podcast',
      );
      const cur = prev.topics[topicId] ?? createEmptyTopicProgress();
      return {
        ...prev,
        sessions: already
          ? prev.sessions
          : [
              ...prev.sessions,
              {
                id: `${Date.now()}-pod`,
                dateKey: today,
                topicId,
                minutes: Math.max(1, Math.round(minutes)),
                activity: 'podcast' as const,
              },
            ],
        topics: {
          ...prev.topics,
          [topicId]: {
            ...cur,
            lastStudiedISO: new Date().toISOString(),
          },
        },
      };
    });
  }, []);

  const metricsByTopic = useMemo(() => {
    const map: Record<string, TopicMetrics> = {};
    for (const topic of STUDY_TOPICS) {
      const prog = data.topics[topic.id] ?? createEmptyTopicProgress();
      map[topic.id] = computeTopicMetrics(topic, prog, data.rehearsals);
    }
    return map;
  }, [data.topics, data.rehearsals]);

  const globalStats = useMemo(() => {
    const list = Object.values(metricsByTopic);
    const overallPct = Math.round(list.reduce((acc, m) => acc + m.overallPct, 0) / list.length);
    const masteredCount = list.filter((m) => m.status === 'mastered').length;
    const readyOrMasteredCount = list.filter((m) => m.status === 'ready' || m.status === 'mastered').length;
    const totalMinutes = data.sessions.reduce((acc, s) => acc + s.minutes, 0);
    const quizScores = STUDY_TOPICS.map((t) => data.topics[t.id]?.quizBestScore).filter(
      (s): s is number => s !== null && s !== undefined,
    );
    const avgQuiz = quizScores.length
      ? Math.round(quizScores.reduce((a, b) => a + b, 0) / quizScores.length)
      : 0;

    // Streak calculation (consecutive days with >=1 session ending today or yesterday)
    const activeDates = new Set(data.sessions.map((s) => s.dateKey));
    let streakDays = 0;
    const cursor = new Date();
    const todayStr = getTodayKey();
    if (!activeDates.has(todayStr)) {
      cursor.setDate(cursor.getDate() - 1);
    }
    while (true) {
      const key = `${cursor.getFullYear()}-${String(cursor.getMonth() + 1).padStart(2, '0')}-${String(
        cursor.getDate(),
      ).padStart(2, '0')}`;
      if (activeDates.has(key)) {
        streakDays += 1;
        cursor.setDate(cursor.getDate() - 1);
      } else {
        break;
      }
    }

    const todayMinutes = data.sessions
      .filter((s) => s.dateKey === todayStr)
      .reduce((acc, s) => acc + s.minutes, 0);

    // Recommend lowest-score topic
    const recommendedTopic = [...STUDY_TOPICS].sort(
      (a, b) => metricsByTopic[a.id].overallPct - metricsByTopic[b.id].overallPct,
    )[0];

    return {
      overallPct,
      masteredCount,
      readyOrMasteredCount,
      totalMinutes,
      todayMinutes,
      avgQuiz,
      rehearsalCount: data.rehearsals.length,
      streakDays,
      recommendedTopic,
    };
  }, [metricsByTopic, data.sessions, data.topics, data.rehearsals]);

  return {
    data,
    metricsByTopic,
    globalStats,
    logSession,
    toggleSyllabusModule,
    toggleTimelineStep,
    markSlideViewed,
    markAllSlidesViewed,
    rateFlashcard,
    saveQuizAttempt,
    updateRubric,
    updateNotes,
    saveRehearsal,
    toggleActionItem,
    exportProgressJSON,
    importProgressJSON,
    resetProgress,
    togglePodcastRecall,
    markPodcastHeard,
  };
}
