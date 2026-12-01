import rawTopics from './generatedTopics.json';
import { TOPIC_EXTRAS } from './studyExtras';
import type { StudyTopic } from '../types';

export const STUDY_TOPICS: StudyTopic[] = (rawTopics as Omit<StudyTopic, 'flashcards' | 'quiz'>[]).map(
  (topic) => {
    const extras = TOPIC_EXTRAS[topic.id] ?? { flashcards: [], quiz: [] };
    return {
      ...topic,
      flashcards: extras.flashcards,
      quiz: extras.quiz,
    };
  },
);

export * from './studyExtras';
export { PODCASTS, podcastByTopic, formatClock } from './podcasts';
