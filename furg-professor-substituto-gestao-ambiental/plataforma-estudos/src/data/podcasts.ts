import raw from './podcasts.json';

export interface PodcastParagraph {
  text: string;
  startSeconds: number;
}

export interface PodcastChapter {
  title: string;
  startSeconds: number;
  paragraphs: PodcastParagraph[];
}

export interface PodcastCheck {
  id: string;
  prompt: string;
}

export interface PodcastEpisode {
  id: string;
  number: number;
  title: string;
  blurb: string;
  src: string;
  durationSeconds: number;
  checks: PodcastCheck[];
  chapters: PodcastChapter[];
}

export const PODCASTS = raw as PodcastEpisode[];

export function podcastByTopic(topicId: string): PodcastEpisode | undefined {
  return PODCASTS.find((episode) => episode.id === topicId);
}

export function formatClock(totalSeconds: number): string {
  const seconds = Math.max(0, Math.round(totalSeconds));
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return `${minutes}:${String(rest).padStart(2, '0')}`;
}
