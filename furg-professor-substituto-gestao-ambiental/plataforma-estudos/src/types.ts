export interface SyllabusModule {
  id: string;
  title: string;
  items: string[];
}

export interface TimelineStep {
  time: string;
  duration: string;
  stage: string;
  strategy: string;
  resources: string;
}

export interface LessonPlanData {
  context: string;
  generalObjective: string;
  specificObjectives: string[];
  syllabus: SyllabusModule[];
  approach: string;
  timeline: TimelineStep[];
  activities: string[];
  resources: string[];
  references: string[];
  markdownFile: string;
}

export interface TopicTheme {
  themeName: string;
  primaryHex: string;
  secondaryHex: string;
  secondaryDarkHex: string;
  accentHex: string;
  illustrationUrl: string;
  diagramUrl: string;
}

export interface SlideSpec {
  kind:
    | 'cover'
    | 'objectives'
    | 'callout_bullets'
    | 'two_cols_contrast'
    | 'horizontal_bands'
    | 'bullets_kpi'
    | 'four_cards_header'
    | 'four_cols'
    | 'table_slide'
    | 'case_activity'
    | 'diagram_visual'
    | 'refs_closing';
  section?: string;
  title?: string;
  notes?: string;
  general?: string;
  specifics?: string[];
  roadmap?: string;
  callout_label?: string;
  callout_text?: string;
  bullets?: Array<[string, string] | string>;
  left_title?: string;
  left_items?: string[];
  right_title?: string;
  right_items?: string[];
  rows?: Array<[string, string] | string[]>;
  highlight_last?: boolean;
  kpi_label?: string;
  kpi_value?: string;
  kpi_sub?: string;
  kpi_source?: string;
  kpi_note?: string;
  kpi_caption?: string;
  kpi_items?: string[];
  cards?: Array<{ header: string; items: string[] }>;
  footer_note?: string;
  cols?: Array<{ title: string; items: string[]; dark?: boolean }>;
  columns?: Array<{ title: string; items: string[]; highlight?: boolean }>;
  headers?: string[];
  caption?: string;
  case_header?: string;
  case_items?: string[];
  activity_header?: string;
  activity_items?: string[];
  eval_note?: string;
  takeaways?: string[];
  references?: string[];
  refs?: string[];
  closing_text?: string;
}

export interface Flashcard {
  id: string;
  front: string;
  back: string;
  tag: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  bancaTip?: string;
}

export interface StudyTopic {
  id: string;
  number: number;
  shortTitle: string;
  title: string;
  blockId: 'A' | 'B' | 'C';
  blockName: string;
  disciplina: string;
  pptxFilename: string;
  docxFilename: string;
  theme: TopicTheme;
  plan: LessonPlanData;
  slides: SlideSpec[];
  flashcards: Flashcard[];
  quiz: QuizQuestion[];
}

export type FlashcardRating = 'again' | 'good' | 'mastered';

export interface RubricScores {
  planoAula: number;     // max 1.0
  dominio: number;       // max 3.0
  clareza: number;       // max 2.0
  organizacao: number;   // max 2.0
  recursos: number;      // max 1.0
  tempo: number;         // max 1.0
}

export interface RehearsalRecord {
  id: string;
  topicId: string;
  dateISO: string;
  durationSeconds: number;
  rubricTotal?: number;
  notes?: string;
}

export interface AudioChapter {
  title: string;
  startSec: number;
  speaker: string;
}

export interface AudioTranscriptTurn {
  speaker: string;
  role: 'host-a' | 'host-b' | 'narrator';
  chapter: string;
  text: string;
  startSec: number;
  endSec: number;
}

export interface AudioTrack {
  id: string;
  topicId: string;
  pontoNumber: number;
  format: 'podcast' | 'audioaula';
  title: string;
  subtitle: string;
  hosts: string;
  audioUrl: string;
  durationSec: number;
  chapters: AudioChapter[];
  transcript: AudioTranscriptTurn[];
}

export interface StudySessionLog {
  id: string;
  dateKey: string; // YYYY-MM-DD
  topicId: string;
  minutes: number;
  activity: 'leitura' | 'slides' | 'flashcards' | 'quiz' | 'ensaio' | 'audio';
}

export interface TopicProgressState {
  completedSyllabusIds: string[];
  completedTimelineIndexes: number[];
  viewedSlideIndexes: number[];
  flashcardRatings: Record<string, FlashcardRating>;
  quizBestScore: number | null; // 0..100
  quizLastAnswers: Record<string, number>;
  rubric: RubricScores;
  personalNotes: string;
  lastStudiedISO: string | null;
}

export interface StudyStoreData {
  version: number;
  topics: Record<string, TopicProgressState>;
  rehearsals: RehearsalRecord[];
  sessions: StudySessionLog[];
  actionChecklist: Record<string, boolean>;
  listenedAudioIds: string[];
  dailyGoalMinutes: number;
}

export type AppView =
  | 'dashboard'
  | 'topics'
  | 'topic-detail'
  | 'podcasts'
  | 'rehearsal'
  | 'action-plan';
