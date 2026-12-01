import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Layers,
  Headphones,
  Radio,
  Play,
  Pause,
  Download,
  Clock,
  Brain,
  HelpCircle,
  FileText,
  CheckCircle2,
  Circle,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  Timer,
  Eye,
  EyeOff,
  Award,
  Sparkles,
  CheckCheck,
} from 'lucide-react';
import { getTopicAudioTracks, RUBRIC_CRITERIA } from '../data';
import { useAudioPlayer } from '../context/AudioPlayerContext';
import { formatAudioTime } from './FloatingAudioPlayer';
import { SlidePreviewCard } from './SlidePreviewCard';
import type {
  AppView,
  FlashcardRating,
  RubricScores,
  StudyTopic,
  TopicProgressState,
} from '../types';
import type { TopicMetrics } from '../hooks/useStudyStore';

interface TopicDetailViewProps {
  topic: StudyTopic;
  progress: TopicProgressState;
  metrics: TopicMetrics;
  listenedAudioIds: string[];
  onNavigate: (view: AppView, topicId?: string) => void;
  onToggleSyllabus: (modId: string) => void;
  onToggleTimeline: (idx: number) => void;
  onMarkSlideViewed: (idx: number) => void;
  onMarkAllSlidesViewed: (total: number) => void;
  onRateFlashcard: (cardId: string, rating: FlashcardRating) => void;
  onSaveQuiz: (scorePct: number, answers: Record<string, number>) => void;
  onUpdateRubric: (rubric: RubricScores) => void;
  onUpdateNotes: (notes: string) => void;
}

type DetailTab = 'plan' | 'slides' | 'audio' | 'flashcards' | 'quiz' | 'rubric';

export const TopicDetailView: React.FC<TopicDetailViewProps> = ({
  topic,
  progress,
  metrics,
  listenedAudioIds,
  onNavigate,
  onToggleSyllabus,
  onToggleTimeline,
  onMarkSlideViewed,
  onMarkAllSlidesViewed,
  onRateFlashcard,
  onSaveQuiz,
  onUpdateRubric,
  onUpdateNotes,
}) => {
  const [activeTab, setActiveTab] = useState<DetailTab>('plan');
  const { currentTrack, isPlaying, currentTime, playTrack, seekTo, setSheetOpen } = useAudioPlayer();
  const topicAudioTracks = getTopicAudioTracks(topic.id);
  const topicPodcast = topicAudioTracks.find((t) => t.format === 'podcast');

  // Touch swipe tracking for Slides & Flashcards on mobile
  const touchStartX = useRef<number | null>(null);
  const handleSwipeStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const handleSlideSwipeEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (dx < -45) setSlideIdx((i) => Math.min(topic.slides.length - 1, i + 1));
    else if (dx > 45) setSlideIdx((i) => Math.max(0, i - 1));
  };
  const handleCardSwipeEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (dx < -45) {
      setFlipped(false);
      setCardIdx((i) => (i + 1) % topic.flashcards.length);
    } else if (dx > 45) {
      setFlipped(false);
      setCardIdx((i) => (i - 1 + topic.flashcards.length) % topic.flashcards.length);
    }
  };

  // Slides state
  const [slideIdx, setSlideIdx] = useState(0);
  const [showNotes, setShowNotes] = useState(true);

  // Flashcards state
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  // Quiz state
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>(progress.quizLastAnswers ?? {});
  const [quizSubmitted, setQuizSubmitted] = useState(
    Object.keys(progress.quizLastAnswers ?? {}).length === topic.quiz.length && topic.quiz.length > 0,
  );

  // Reset local view state when topic switches
  useEffect(() => {
    setSlideIdx(0);
    setCardIdx(0);
    setFlipped(false);
    setQuizAnswers(progress.quizLastAnswers ?? {});
    setQuizSubmitted(
      Object.keys(progress.quizLastAnswers ?? {}).length === topic.quiz.length && topic.quiz.length > 0,
    );
  }, [topic.id]);

  // Mark slide viewed when visiting slide tab
  useEffect(() => {
    if (activeTab === 'slides') {
      onMarkSlideViewed(slideIdx);
    }
  }, [activeTab, slideIdx, onMarkSlideViewed]);

  // Keyboard shortcuts for Slides & Flashcards
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (
        document.activeElement?.tagName === 'TEXTAREA' ||
        document.activeElement?.tagName === 'INPUT'
      ) {
        return;
      }
      if (activeTab === 'slides') {
        if (e.key === 'ArrowRight') {
          setSlideIdx((i) => Math.min(topic.slides.length - 1, i + 1));
        } else if (e.key === 'ArrowLeft') {
          setSlideIdx((i) => Math.max(0, i - 1));
        }
      } else if (activeTab === 'flashcards') {
        if (e.key === ' ') {
          e.preventDefault();
          setFlipped((f) => !f);
        } else if (e.key === 'ArrowRight') {
          setFlipped(false);
          setCardIdx((i) => (i + 1) % topic.flashcards.length);
        } else if (e.key === 'ArrowLeft') {
          setFlipped(false);
          setCardIdx((i) => (i - 1 + topic.flashcards.length) % topic.flashcards.length);
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeTab, topic.slides.length, topic.flashcards.length]);

  const handleSubmitQuiz = () => {
    let correct = 0;
    for (const q of topic.quiz) {
      if (quizAnswers[q.id] === q.correctIndex) correct += 1;
    }
    const pct = Math.round((correct / Math.max(1, topic.quiz.length)) * 100);
    setQuizSubmitted(true);
    onSaveQuiz(pct, quizAnswers);
  };

  const handleRetryQuiz = () => {
    setQuizAnswers({});
    setQuizSubmitted(false);
  };

  const currentCard = topic.flashcards[cardIdx];
  const currentCardRating = currentCard ? progress.flashcardRatings[currentCard.id] : undefined;

  const topicListenedCount = topicAudioTracks.filter((t) => listenedAudioIds.includes(t.id)).length;

  const tabs: Array<{ id: DetailTab; label: string; icon: React.ReactNode; stat: string }> = [
    { id: 'plan', label: 'Plano', icon: <BookOpen className="w-4 h-4" />, stat: `${metrics.syllabusPct}%` },
    {
      id: 'slides',
      label: 'Slides',
      icon: <Layers className="w-4 h-4" />,
      stat: `${progress.viewedSlideIndexes.length}/${topic.slides.length}`,
    },
    {
      id: 'audio',
      label: 'Podcast & Áudio',
      icon: <Headphones className="w-4 h-4" />,
      stat: `${topicListenedCount}/${topicAudioTracks.length}`,
    },
    {
      id: 'flashcards',
      label: 'Flashcards',
      icon: <Brain className="w-4 h-4" />,
      stat: `${metrics.flashcardsPct}%`,
    },
    {
      id: 'quiz',
      label: 'Quiz Banca',
      icon: <HelpCircle className="w-4 h-4" />,
      stat: progress.quizBestScore !== null ? `${progress.quizBestScore}%` : '—',
    },
    {
      id: 'rubric',
      label: 'Rubrica',
      icon: <FileText className="w-4 h-4" />,
      stat: `${metrics.rubricTotal.toFixed(1)}/10`,
    },
  ];

  const quizCorrectCount = topic.quiz.filter((q) => quizAnswers[q.id] === q.correctIndex).length;

  return (
    <div className="space-y-5">
      {/* Top Breadcrumb + Topic Banner */}
      <div
        className="p-5 rounded-2xl border border-slate-800/90 relative overflow-hidden"
        style={{
          background: `linear-gradient(110deg, ${topic.theme.primaryHex}dd 0%, #11192B 60%, #0E1525 100%)`,
          borderTop: `3px solid ${topic.theme.accentHex}`,
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <button
            onClick={() => onNavigate('topics')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white transition cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Voltar para os 9 Pontos
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className="hidden sm:inline-block text-[11px] font-mono px-2.5 py-1 rounded-full text-white font-semibold"
              style={{
                backgroundColor: `${topic.theme.secondaryHex}99`,
                border: `1px solid ${topic.theme.accentHex}77`,
              }}
            >
              Tema Visual: {topic.theme.themeName}
            </span>
            {topicPodcast && (
              <button
                onClick={() => playTrack(topicPodcast, topicAudioTracks)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-500/20 hover:bg-teal-500/30 text-teal-200 text-xs font-bold border border-teal-400/40 transition active:scale-95 cursor-pointer"
              >
                <Headphones className="w-3.5 h-3.5" />
                {currentTrack?.id === topicPodcast.id && isPlaying ? 'Tocando' : 'Ouvir Podcast'}
              </button>
            )}
            <button
              onClick={() => onNavigate('rehearsal', topic.id)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 text-xs font-bold border border-amber-500/35 transition active:scale-95 cursor-pointer"
            >
              <Timer className="w-3.5 h-3.5" />
              45 min
            </button>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-4 max-w-3xl">
            <img
              src={topic.theme.illustrationUrl}
              alt={topic.theme.themeName}
              className="hidden sm:block w-16 h-20 rounded-xl object-cover shrink-0 border-2 shadow-lg"
              style={{ borderColor: topic.theme.accentHex }}
            />
            <div className="space-y-1.5">
              <div
                className="text-xs font-mono font-bold uppercase tracking-wider"
                style={{ color: topic.theme.accentHex }}
              >
                PONTO {String(topic.number).padStart(2, '0')} · {topic.disciplina}
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-white leading-snug">
                {topic.title}
              </h1>
            </div>
          </div>

          <div className="lg:w-64 shrink-0 bg-[#0A101D]/80 p-3 rounded-xl border border-slate-800">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-slate-400">Domínio deste Ponto</span>
              <span className="font-mono font-extrabold text-teal-300">{metrics.overallPct}%</span>
            </div>
            <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-teal-500 via-cyan-400 to-amber-400 rounded-full transition-all duration-500"
                style={{ width: `${metrics.overallPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* 6 Workspace Tabs — Horizontally Scrollable Snap Rail on Mobile */}
        <div className="mt-4 flex overflow-x-auto no-scrollbar snap-x gap-1.5 pt-3 border-t border-slate-800/80 -mx-1 px-1 pb-0.5">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`shrink-0 snap-start inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition active:scale-95 cursor-pointer ${
                  active
                    ? 'bg-teal-500 text-slate-950 shadow-md shadow-teal-950/50'
                    : 'bg-slate-900/80 text-slate-300 hover:bg-slate-800 border border-slate-800'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
                <span
                  className={`font-mono text-[10px] px-1.5 py-0.5 rounded ${
                    active ? 'bg-slate-950/20 text-slate-950 font-bold' : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {tab.stat}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: PLANO DE AULA & CONTEÚDO */}
      {activeTab === 'plan' && (
        <div className="space-y-5">
          {/* Context + Objectives */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-5 p-5 rounded-2xl bg-[#11192B] border border-slate-800/90 space-y-4">
              <div>
                <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-teal-400 mb-2">
                  Contextualização no PPC (IO/FURG)
                </h2>
                <p className="text-sm text-slate-300 leading-relaxed">{topic.plan.context}</p>
              </div>
              <div className="p-4 rounded-xl bg-[#0F2A44]/70 border border-teal-500/30">
                <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-300 mb-1">
                  Objetivo Geral
                </div>
                <p className="text-sm text-slate-100 leading-relaxed">{topic.plan.generalObjective}</p>
              </div>
            </div>

            <div className="lg:col-span-7 p-5 rounded-2xl bg-[#11192B] border border-slate-800/90">
              <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-teal-400 mb-3">
                Objetivos Específicos de Aprendizagem
              </h2>
              <ol className="space-y-2.5">
                {topic.plan.specificObjectives.map((obj, idx) => (
                  <li key={idx} className="flex gap-3 text-sm text-slate-200 leading-relaxed">
                    <span className="font-mono text-xs font-bold w-6 h-6 rounded-lg bg-teal-500/15 border border-teal-500/30 text-teal-300 flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span>{obj}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* Interactive Syllabus Checklist */}
          <div className="p-5 rounded-2xl bg-[#11192B] border border-slate-800/90">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="text-sm font-bold text-white">
                  Conteúdo Programático Interativo (Marque conforme dominar cada eixo)
                </h2>
                <p className="text-xs text-slate-400">
                  Cada módulo concluído soma automaticamente ao progresso nos gráficos e registra sua sessão de estudo.
                </p>
              </div>
              <span className="font-mono text-xs px-2.5 py-1 rounded-lg bg-teal-500/15 text-teal-300 border border-teal-500/30">
                {progress.completedSyllabusIds.length}/{topic.plan.syllabus.length} concluídos
              </span>
            </div>

            <div className="space-y-3">
              {topic.plan.syllabus.map((mod) => {
                const done = progress.completedSyllabusIds.includes(mod.id);
                return (
                  <div
                    key={mod.id}
                    className={`p-4 rounded-xl border transition ${
                      done
                        ? 'bg-emerald-950/20 border-emerald-500/35'
                        : 'bg-[#0C1322] border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <button
                      onClick={() => onToggleSyllabus(mod.id)}
                      className="w-full flex items-start gap-3 text-left cursor-pointer"
                    >
                      {done ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                      ) : (
                        <Circle className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
                      )}
                      <div className="flex-1">
                        <div className={`text-sm font-bold ${done ? 'text-emerald-200' : 'text-white'}`}>
                          {mod.title}
                        </div>
                        <ul className="mt-2 space-y-1.5 text-xs text-slate-300 leading-relaxed">
                          {mod.items.map((item, i) => (
                            <li key={i} className="flex gap-2">
                              <span className="text-teal-400">•</span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 45-min Timeline */}
          <div className="p-5 rounded-2xl bg-[#11192B] border border-slate-800/90">
            <div className="mb-4">
              <h2 className="text-sm font-bold text-white">Cronograma Minuto a Minuto (Meta: 45 min)</h2>
              {topic.plan.approach && (
                <p className="text-xs text-slate-400 mt-1">{topic.plan.approach}</p>
              )}
            </div>
            {/* Mobile Stacked Timeline Cards (< sm) */}
            <div className="sm:hidden space-y-2.5">
              {topic.plan.timeline.map((row, idx) => {
                const checked = progress.completedTimelineIndexes.includes(idx);
                return (
                  <button
                    key={idx}
                    onClick={() => onToggleTimeline(idx)}
                    className={`w-full text-left p-3.5 rounded-xl border transition cursor-pointer ${
                      checked
                        ? 'bg-teal-950/25 border-teal-500/40'
                        : 'bg-[#0C1322] border-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-amber-300">
                        {checked ? (
                          <CheckCircle2 className="w-4 h-4 text-teal-400" />
                        ) : (
                          <Circle className="w-4 h-4 text-slate-600" />
                        )}
                        {row.time} · {row.duration}
                      </span>
                      <span className="font-mono text-[10px] text-teal-300/90 truncate max-w-[140px]">
                        {row.resources}
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-slate-100 leading-relaxed">
                      {row.stage}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-1">{row.strategy}</div>
                  </button>
                );
              })}
            </div>

            {/* Desktop Timeline Table (sm+) */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#0B1221] text-teal-300 border-b border-slate-800">
                    <th className="p-3 w-10">✓</th>
                    <th className="p-3 font-mono whitespace-nowrap">Tempo</th>
                    <th className="p-3">Etapa / Conteúdo</th>
                    <th className="p-3">Estratégia</th>
                    <th className="p-3 whitespace-nowrap">Recursos</th>
                  </tr>
                </thead>
                <tbody>
                  {topic.plan.timeline.map((row, idx) => {
                    const checked = progress.completedTimelineIndexes.includes(idx);
                    return (
                      <tr
                        key={idx}
                        onClick={() => onToggleTimeline(idx)}
                        className={`border-b border-slate-800/70 cursor-pointer transition ${
                          checked ? 'bg-teal-950/25' : 'hover:bg-slate-800/40'
                        }`}
                      >
                        <td className="p-3">
                          {checked ? (
                            <CheckCircle2 className="w-4 h-4 text-teal-400" />
                          ) : (
                            <Circle className="w-4 h-4 text-slate-600" />
                          )}
                        </td>
                        <td className="p-3 font-mono font-bold text-amber-300 whitespace-nowrap">
                          {row.time}
                          <div className="text-[10px] text-slate-500 font-normal">{row.duration}</div>
                        </td>
                        <td className="p-3 text-slate-200 leading-relaxed">{row.stage}</td>
                        <td className="p-3 text-slate-400">{row.strategy}</td>
                        <td className="p-3 font-mono text-teal-300/90 whitespace-nowrap">{row.resources}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Activity, Resources & References */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="p-5 rounded-2xl bg-[#11192B] border border-slate-800/90 space-y-3">
              <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-amber-300">
                Atividade Participativa & Avaliação Formativa
              </h2>
              <ul className="space-y-2.5 text-sm text-slate-300 leading-relaxed">
                {topic.plan.activities.map((a, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="text-amber-400">▸</span>
                    <span>{a}</span>
                  </li>
                ))}
              </ul>
              <div className="pt-3 border-t border-slate-800">
                <div className="text-[11px] font-mono text-slate-400 mb-1">Arquivos Prontos no Repositório:</div>
                <div className="flex flex-wrap gap-2 text-xs font-mono">
                  <span className="px-2.5 py-1 rounded bg-slate-900 border border-slate-700 text-teal-300">
                    {topic.docxFilename}
                  </span>
                  <span className="px-2.5 py-1 rounded bg-slate-900 border border-slate-700 text-amber-300">
                    {topic.pptxFilename}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-[#11192B] border border-slate-800/90 space-y-3">
              <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-teal-400">
                Referências Bibliográficas ({topic.plan.references.length})
              </h2>
              <ul className="space-y-1.5 text-xs text-slate-300 leading-relaxed max-h-64 overflow-y-auto pr-2">
                {topic.plan.references.map((r, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="font-mono text-teal-500">[{i + 1}]</span>
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: SLIDES & ROTEIRO DE FALA */}
      {activeTab === 'slides' && (
        <div className="space-y-4">
          {/* Controls */}
          <div className="p-3.5 rounded-2xl bg-[#11192B] border border-slate-800/90 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                disabled={slideIdx === 0}
                onClick={() => setSlideIdx((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-xs font-semibold text-white transition cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                Anterior
              </button>
              <span className="font-mono text-xs text-slate-300 px-2">
                Slide <strong>{slideIdx + 1}</strong> de {topic.slides.length}
              </span>
              <button
                disabled={slideIdx === topic.slides.length - 1}
                onClick={() => setSlideIdx((i) => Math.min(topic.slides.length - 1, i + 1))}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-teal-500 hover:bg-teal-400 disabled:opacity-40 text-xs font-bold text-slate-950 transition cursor-pointer"
              >
                Próximo
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowNotes((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 border border-slate-700 cursor-pointer"
              >
                {showNotes ? <EyeOff className="w-3.5 h-3.5 text-amber-400" /> : <Eye className="w-3.5 h-3.5 text-teal-400" />}
                {showNotes ? 'Ocultar Fala' : 'Mostrar Fala'}
              </button>
              <button
                onClick={() => onMarkAllSlidesViewed(topic.slides.length)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 text-xs font-semibold border border-emerald-500/30 cursor-pointer"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                Marcar Deck Revisado
              </button>
            </div>
          </div>

          {/* Slide Navigator Pills */}
          <div className="flex flex-wrap gap-1.5">
            {topic.slides.map((s, idx) => {
              const viewed = progress.viewedSlideIndexes.includes(idx);
              const active = idx === slideIdx;
              return (
                <button
                  key={idx}
                  onClick={() => setSlideIdx(idx)}
                  className={`px-2.5 py-1 rounded-lg font-mono text-xs transition cursor-pointer border ${
                    active
                      ? 'bg-teal-500 text-slate-950 font-bold border-teal-400'
                      : viewed
                      ? 'bg-teal-950/40 text-teal-300 border-teal-500/30 hover:bg-teal-900/50'
                      : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                  }`}
                  title={s.title ?? 'Capa'}
                >
                  {String(idx + 1).padStart(2, '0')}
                </button>
              );
            })}
          </div>

          <div onTouchStart={handleSwipeStart} onTouchEnd={handleSlideSwipeEnd}>
            <SlidePreviewCard
              topic={topic}
              slide={topic.slides[slideIdx]}
              slideIndex={slideIdx}
              totalSlides={topic.slides.length}
              showNotes={showNotes}
            />
          </div>

          <p className="text-center text-[11px] text-slate-500 font-mono">
            Dica: deslize para o lado no celular ou use ← e → no teclado para navegar pelos slides.
          </p>
        </div>
      )}

      {/* TAB 2.5: PODCAST COMENTADO & ÁUDIO-AULA DO PONTO */}
      {activeTab === 'audio' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {topicAudioTracks.map((track) => {
              const isCurrent = currentTrack?.id === track.id;
              const isThisPlaying = isCurrent && isPlaying;
              const listened = listenedAudioIds.includes(track.id);
              const accent = topic.theme.accentHex;
              return (
                <div
                  key={track.id}
                  className={`rounded-2xl overflow-hidden border transition flex flex-col justify-between ${
                    isCurrent ? 'bg-[#131F36] shadow-xl' : 'bg-[#11192B] border-slate-800/90'
                  }`}
                  style={isCurrent ? { borderColor: accent } : undefined}
                >
                  <div className="p-4 sm:p-5 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 text-[11px] font-mono font-bold px-2.5 py-1 rounded-full border ${
                          track.format === 'podcast'
                            ? 'bg-teal-500/15 text-teal-300 border-teal-500/35'
                            : 'bg-amber-500/15 text-amber-300 border-amber-500/35'
                        }`}
                      >
                        {track.format === 'podcast' ? (
                          <Radio className="w-3.5 h-3.5" />
                        ) : (
                          <Headphones className="w-3.5 h-3.5" />
                        )}
                        {track.format === 'podcast'
                          ? 'Podcast Comentado · 2 Vozes'
                          : 'Áudio-Aula Guiada · Solo'}
                      </span>
                      <span className="font-mono text-xs text-slate-400 inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {formatAudioTime(track.durationSec)}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-base font-bold text-white leading-snug">{track.title}</h3>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">{track.subtitle}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        onClick={() => playTrack(track, topicAudioTracks)}
                        className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs text-slate-950 transition active:scale-95 cursor-pointer"
                        style={{ backgroundColor: accent }}
                      >
                        {isThisPlaying ? (
                          <>
                            <Pause className="w-4 h-4 fill-slate-950" />
                            Pausar
                          </>
                        ) : (
                          <>
                            <Play className="w-4 h-4 fill-slate-950" />
                            {isCurrent ? 'Retomar Áudio' : 'Reproduzir Agora'}
                          </>
                        )}
                      </button>
                      <button
                        onClick={() => {
                          playTrack(track, topicAudioTracks);
                          setSheetOpen(true);
                        }}
                        className="px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white border border-slate-700 cursor-pointer"
                      >
                        Player Cheio
                      </button>
                      <a
                        href={track.audioUrl}
                        download={`${track.id}.mp3`}
                        className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-teal-300 border border-slate-800"
                        title="Baixar MP3 offline"
                      >
                        <Download className="w-4 h-4" />
                      </a>
                    </div>

                    {listened && (
                      <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-300">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Faixa concluída e registrada nos seus gráficos!
                      </div>
                    )}
                  </div>

                  {/* Interactive Dialogue / Section Transcript */}
                  <div className="px-4 sm:px-5 py-3.5 bg-[#0B1221]/90 border-t border-slate-800/80 space-y-2 max-h-72 overflow-y-auto">
                    <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold">
                      Capítulos & Roteiro Comentado (toque para pular para o trecho)
                    </div>
                    {track.transcript.map((turn, idx) => {
                      const activeLine =
                        isCurrent &&
                        currentTime >= turn.startSec - 0.15 &&
                        currentTime <= turn.endSec + 0.35;
                      return (
                        <button
                          key={idx}
                          onClick={() => {
                            if (!isCurrent) playTrack(track, topicAudioTracks);
                            setTimeout(() => seekTo(turn.startSec), isCurrent ? 0 : 180);
                          }}
                          className={`w-full text-left p-2.5 rounded-xl border text-xs transition cursor-pointer ${
                            activeLine
                              ? 'bg-slate-800/95'
                              : 'bg-[#0F172A]/60 border-slate-800/80 hover:border-slate-700'
                          }`}
                          style={activeLine ? { borderColor: accent } : undefined}
                        >
                          <div className="flex items-center justify-between gap-2 mb-0.5">
                            <span
                              className="font-bold text-[11px]"
                              style={{
                                color:
                                  turn.role === 'host-b'
                                    ? '#38BDF8'
                                    : turn.role === 'host-a'
                                    ? accent
                                    : '#2DD4BF',
                              }}
                            >
                              {turn.speaker} · {turn.chapter}
                            </span>
                            <span className="font-mono text-[10px] text-slate-500">
                              {formatAudioTime(turn.startSec)}
                            </span>
                          </div>
                          <p className="text-slate-300 leading-relaxed">{turn.text}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: FLASHCARDS 3D (ANKI) */}
      {activeTab === 'flashcards' && currentCard && (
        <div className="max-w-3xl mx-auto space-y-5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-mono text-slate-400">
              Cartão <strong className="text-white">{cardIdx + 1}</strong> de {topic.flashcards.length}
            </span>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-full bg-violet-500/15 text-violet-300 border border-violet-500/30 font-mono">
                Retenção do Ponto: {metrics.flashcardsPct}%
              </span>
            </div>
          </div>

          {/* 3D Flip Card — Touch Swipe & Scroll-Safe on Mobile */}
          <div
            onClick={() => setFlipped((f) => !f)}
            onTouchStart={handleSwipeStart}
            onTouchEnd={handleCardSwipeEnd}
            className="perspective-1000 cursor-pointer select-none"
          >
            <div
              className={`relative w-full h-[350px] sm:h-[315px] transition-transform duration-500 transform-style-3d ${
                flipped ? 'rotate-y-180' : ''
              }`}
            >
              {/* FRONT */}
              <div className="absolute inset-0 backface-hidden rounded-2xl bg-gradient-to-br from-[#131D33] to-[#0D1424] border border-slate-700/80 p-5 sm:p-7 flex flex-col justify-between shadow-2xl overflow-y-auto">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono font-bold uppercase tracking-wider px-2.5 py-1 rounded-md bg-teal-500/15 text-teal-300 border border-teal-500/30">
                    {currentCard.tag}
                  </span>
                  {currentCardRating && (
                    <span className="text-[11px] font-mono text-slate-400">
                      Status:{' '}
                      <strong
                        className={
                          currentCardRating === 'mastered'
                            ? 'text-emerald-400'
                            : currentCardRating === 'good'
                            ? 'text-teal-300'
                            : 'text-amber-400'
                        }
                      >
                        {currentCardRating === 'mastered'
                          ? 'Dominado'
                          : currentCardRating === 'good'
                          ? 'Bom'
                          : 'Rever'}
                      </strong>
                    </span>
                  )}
                </div>

                <div className="my-6 text-center">
                  <div className="text-[10px] font-mono uppercase tracking-widest text-slate-500 mb-2">
                    Pergunta / Conceito-Chave
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-white leading-relaxed">
                    {currentCard.front}
                  </h3>
                </div>

                <div className="flex items-center justify-center gap-2 text-xs text-slate-400 font-mono">
                  <RotateCw className="w-3.5 h-3.5 text-teal-400" />
                  Clique no cartão ou pressione Espaço para ver a resposta
                </div>
              </div>

              {/* BACK */}
              <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-2xl bg-gradient-to-br from-[#0F2A44] to-[#0B1726] border border-teal-500/40 p-5 sm:p-7 flex flex-col justify-between shadow-2xl overflow-y-auto">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono font-bold uppercase tracking-wider px-2.5 py-1 rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/35">
                    Resposta Fundamentada · {currentCard.tag}
                  </span>
                  <span className="text-[11px] font-mono text-teal-300">PONTO {String(topic.number).padStart(2, '0')}</span>
                </div>

                <p className="my-5 text-base text-slate-100 leading-relaxed text-center">
                  {currentCard.back}
                </p>

                <div className="text-center text-xs text-teal-300/80 font-mono">
                  Avalie seu nível de domínio abaixo para atualizar seus gráficos
                </div>
              </div>
            </div>
          </div>

          {/* Anki Rating Buttons */}
          <div className="grid grid-cols-3 gap-3">
            <button
              onClick={() => {
                onRateFlashcard(currentCard.id, 'again');
                setFlipped(false);
                setCardIdx((i) => (i + 1) % topic.flashcards.length);
              }}
              className="p-3 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/35 text-rose-300 text-xs font-bold transition cursor-pointer"
            >
              Rever Novamente
              <span className="block text-[10px] font-normal text-rose-200/70 mt-0.5">20% retenção</span>
            </button>
            <button
              onClick={() => {
                onRateFlashcard(currentCard.id, 'good');
                setFlipped(false);
                setCardIdx((i) => (i + 1) % topic.flashcards.length);
              }}
              className="p-3 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/35 text-amber-300 text-xs font-bold transition cursor-pointer"
            >
              Bom / Quase Lá
              <span className="block text-[10px] font-normal text-amber-200/70 mt-0.5">65% retenção</span>
            </button>
            <button
              onClick={() => {
                onRateFlashcard(currentCard.id, 'mastered');
                setFlipped(false);
                setCardIdx((i) => (i + 1) % topic.flashcards.length);
              }}
              className="p-3 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-emerald-300 text-xs font-bold transition cursor-pointer"
            >
              Dominado!
              <span className="block text-[10px] font-normal text-emerald-200/70 mt-0.5">100% retenção</span>
            </button>
          </div>

          {/* Card selector dots */}
          <div className="flex items-center justify-center gap-2">
            {topic.flashcards.map((c, idx) => {
              const r = progress.flashcardRatings[c.id];
              const color =
                r === 'mastered'
                  ? 'bg-emerald-400'
                  : r === 'good'
                  ? 'bg-amber-400'
                  : r === 'again'
                  ? 'bg-rose-400'
                  : 'bg-slate-700';
              return (
                <button
                  key={c.id}
                  onClick={() => {
                    setFlipped(false);
                    setCardIdx(idx);
                  }}
                  className={`h-2.5 rounded-full transition-all cursor-pointer ${color} ${
                    idx === cardIdx ? 'w-8 ring-2 ring-teal-400/60' : 'w-2.5 opacity-70 hover:opacity-100'
                  }`}
                />
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: QUIZ & ARGUIÇÃO DA BANCA */}
      {activeTab === 'quiz' && (
        <div className="max-w-4xl mx-auto space-y-5">
          {quizSubmitted && (
            <div className="p-5 rounded-2xl bg-gradient-to-r from-[#0F2A44] to-[#11192B] border border-teal-500/40 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-xl bg-teal-500/20 text-teal-300">
                  <Award className="w-6 h-6" />
                </div>
                <div>
                  <div className="text-xs font-mono uppercase tracking-wider text-teal-400">
                    Resultado do Simulado da Banca
                  </div>
                  <div className="text-xl font-extrabold text-white">
                    {quizCorrectCount} de {topic.quiz.length} acertos (
                    {Math.round((quizCorrectCount / Math.max(1, topic.quiz.length)) * 100)}%)
                  </div>
                </div>
              </div>
              <button
                onClick={handleRetryQuiz}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white border border-slate-700 transition cursor-pointer"
              >
                Refazer Simulado
              </button>
            </div>
          )}

          {topic.quiz.map((q, qIdx) => {
            const chosen = quizAnswers[q.id];
            return (
              <div
                key={q.id}
                className="p-5 rounded-2xl bg-[#11192B] border border-slate-800/90 space-y-3.5"
              >
                <div className="flex items-start gap-3">
                  <span className="font-mono text-xs font-bold px-2 py-1 rounded-lg bg-teal-500/15 text-teal-300 border border-teal-500/30 shrink-0">
                    Q{qIdx + 1}
                  </span>
                  <h3 className="text-sm sm:text-base font-bold text-white leading-snug">
                    {q.question}
                  </h3>
                </div>

                <div className="space-y-2 pl-0 sm:pl-9">
                  {q.options.map((opt, optIdx) => {
                    const isSelected = chosen === optIdx;
                    const isCorrect = optIdx === q.correctIndex;
                    let cls =
                      'bg-[#0B1221] border-slate-800 text-slate-300 hover:border-slate-600';
                    if (quizSubmitted) {
                      if (isCorrect) {
                        cls = 'bg-emerald-500/15 border-emerald-500/50 text-emerald-100';
                      } else if (isSelected && !isCorrect) {
                        cls = 'bg-rose-500/15 border-rose-500/50 text-rose-200';
                      }
                    } else if (isSelected) {
                      cls = 'bg-teal-500/15 border-teal-400 text-white';
                    }

                    return (
                      <button
                        key={optIdx}
                        disabled={quizSubmitted}
                        onClick={() =>
                          setQuizAnswers((prev) => ({
                            ...prev,
                            [q.id]: optIdx,
                          }))
                        }
                        className={`w-full text-left p-3.5 rounded-xl border text-sm transition flex items-start gap-3 cursor-pointer disabled:cursor-default ${cls}`}
                      >
                        <span className="font-mono text-xs font-bold uppercase opacity-75 mt-0.5">
                          {String.fromCharCode(65 + optIdx)})
                        </span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>

                {quizSubmitted && (
                  <div className="sm:ml-9 space-y-2 pt-2">
                    <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-700/80 text-xs text-slate-200 leading-relaxed">
                      <strong className="text-teal-300">Gabarito comentado: </strong>
                      {q.explanation}
                    </div>
                    {q.bancaTip && (
                      <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200 flex gap-2 items-start">
                        <Sparkles className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                        <span>
                          <strong>Dica para a Banca IO/FURG:</strong> {q.bancaTip}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {!quizSubmitted && (
            <div className="flex justify-end">
              <button
                disabled={Object.keys(quizAnswers).length < topic.quiz.length}
                onClick={handleSubmitQuiz}
                className="px-6 py-3 rounded-xl bg-teal-500 hover:bg-teal-400 disabled:opacity-40 text-slate-950 font-extrabold text-sm transition cursor-pointer"
              >
                Corrigir Simulado ({Object.keys(quizAnswers).length}/{topic.quiz.length} respondidas)
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 5: NOTAS PESSOAIS & RUBRICA RES. COEPEA 310/2025 */}
      {activeTab === 'rubric' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Rubric */}
          <div className="lg:col-span-7 p-5 rounded-2xl bg-[#11192B] border border-slate-800/90 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-white">
                  Autoavaliação — Rubrica Oficial (Res. COEPEA/FURG nº 310/2025)
                </h2>
                <p className="text-xs text-slate-400">
                  Nota mínima eliminatória na Prova Didática: <strong className="text-amber-300">7,0 / 10,0</strong>
                </p>
              </div>
              <div
                className={`px-3.5 py-2 rounded-xl font-mono text-lg font-extrabold border ${
                  metrics.rubricTotal >= 7
                    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                    : 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                }`}
              >
                {metrics.rubricTotal.toFixed(1)}
                <span className="text-xs font-normal text-slate-400"> / 10</span>
              </div>
            </div>

            <div className="space-y-4">
              {RUBRIC_CRITERIA.map((c) => {
                const val = progress.rubric[c.key];
                return (
                  <div key={c.key} className="p-3.5 rounded-xl bg-[#0B1221] border border-slate-800">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-white">{c.label}</span>
                      <span className="font-mono text-xs font-bold text-teal-300">
                        {val.toFixed(1)} / {c.max.toFixed(1)}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mb-2.5">{c.desc}</p>
                    <input
                      type="range"
                      min={0}
                      max={c.max}
                      step={0.1}
                      value={val}
                      onChange={(e) =>
                        onUpdateRubric({
                          ...progress.rubric,
                          [c.key]: Number(e.target.value),
                        })
                      }
                      className="w-full accent-teal-400 cursor-pointer"
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Personal Notes */}
          <div className="lg:col-span-5 p-5 rounded-2xl bg-[#11192B] border border-slate-800/90 flex flex-col">
            <h2 className="text-sm font-bold text-white mb-1">Caderno de Anotações do Ponto</h2>
            <p className="text-xs text-slate-400 mb-3">
              Registre exemplos da sua dissertação/doutorado, esquemas para o quadro branco e ajustes de fala. Salvo automaticamente.
            </p>
            <textarea
              value={progress.personalNotes}
              onChange={(e) => onUpdateNotes(e.target.value)}
              placeholder="Ex.: Desenhar o Arco de Maguerez no quadro aos 24 min; citar experiência prática com qualidade de água/solo na Zona Sul do RS..."
              className="flex-1 min-h-[320px] w-full p-4 rounded-xl bg-[#0B1221] border border-slate-800 text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-teal-500/60 resize-none leading-relaxed"
            />
          </div>
        </div>
      )}
    </div>
  );
};
