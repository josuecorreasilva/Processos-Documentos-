import rawTopics from './generatedTopics.json';
import rawAudio from './generatedAudio.json';
import { TOPIC_EXTRAS } from './studyExtras';
import type { AudioTrack, StudyTopic } from '../types';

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

export const AUDIO_TRACKS: AudioTrack[] = rawAudio as AudioTrack[];

export function getTopicAudioTracks(topicId: string): AudioTrack[] {
  return AUDIO_TRACKS.filter((t) => t.topicId === topicId);
}

export * from './studyExtras';
