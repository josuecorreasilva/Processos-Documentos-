import React, { useMemo, useState } from 'react';
import {
  Search,
  BookOpen,
  Layers,
  Brain,
  HelpCircle,
  Timer,
  ArrowUpRight,
  SlidersHorizontal,
  Headphones,
} from 'lucide-react';
import { AUDIO_TRACKS, STUDY_TOPICS } from '../data';
import { useAudioPlayer } from '../context/AudioPlayerContext';
import type { AppView } from '../types';
import type { TopicMetrics } from '../hooks/useStudyStore';

interface TopicListViewProps {
  metricsByTopic: Record<string, TopicMetrics>;
  onNavigate: (view: AppView, topicId?: string) => void;
}

export const TopicListView: React.FC<TopicListViewProps> = ({ metricsByTopic, onNavigate }) => {
  const { playTrack, currentTrack, isPlaying } = useAudioPlayer();
  const [query, setQuery] = useState('');
  const [blockFilter, setBlockFilter] = useState<'ALL' | 'A' | 'B' | 'C'>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | TopicMetrics['status']>('ALL');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return STUDY_TOPICS.filter((t) => {
      if (blockFilter !== 'ALL' && t.blockId !== blockFilter) return false;
      const m = metricsByTopic[t.id];
      if (statusFilter !== 'ALL' && m.status !== statusFilter) return false;
      if (q) {
        const hay = `${t.number} ${t.shortTitle} ${t.title} ${t.disciplina}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [query, blockFilter, statusFilter, metricsByTopic]);

  const blocks: Array<{ id: 'A' | 'B' | 'C'; label: string; desc: string; accent: string }> = [
    {
      id: 'A',
      label: 'Bloco A · Extensão Universitária & Educação Ambiental',
      desc: 'Pontos 01, 02 e 03 — EGA I–IV, Arco de Maguerez, PNEA, EA Crítica e Políticas Públicas.',
      accent: 'from-teal-500/20 to-cyan-500/5 border-teal-500/30 text-teal-300',
    },
    {
      id: 'B',
      label: 'Bloco B · Gestão Ambiental, Ferramentas Legais & Conflitos',
      desc: 'Pontos 04, 05 e 06 — Setores Público/Privado/3º Setor, PNMA, Licenciamento, ISO 14001 e Mediação.',
      accent: 'from-sky-500/20 to-indigo-500/5 border-sky-500/30 text-sky-300',
    },
    {
      id: 'C',
      label: 'Bloco C · Saberes, Comunidades, Impactos & Energia',
      desc: 'Pontos 07, 08 e 09 — Ciência & Saberes Tradicionais, Sistemas Socioecológicos, Clima e Transição Energética.',
      accent: 'from-amber-500/20 to-orange-500/5 border-amber-500/30 text-amber-300',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-mono font-bold uppercase tracking-wider text-teal-400">
            Roteiro Oficial · 018366.pdf
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-0.5">
            Trilha de Estudos — 9 Pontos da Prova Didática
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Cada ponto integra Plano de Aula completo, Slides com roteiro de fala, Flashcards Anki, Simulado da Banca e Autoavaliação.
          </p>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="p-3.5 rounded-2xl bg-[#11192B] border border-slate-800/90 flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar ponto, tema ou disciplina..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#0A101D] border border-slate-800 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-teal-500/60"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-500 flex items-center gap-1 mr-1">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Bloco:
          </span>
          {(['ALL', 'A', 'B', 'C'] as const).map((b) => (
            <button
              key={b}
              onClick={() => setBlockFilter(b)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer ${
                blockFilter === b
                  ? 'bg-teal-500/20 text-teal-300 border border-teal-500/40'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              {b === 'ALL' ? 'Todos' : `Bloco ${b}`}
            </button>
          ))}

          <div className="h-4 w-px bg-slate-800 mx-1 hidden sm:block" />

          {(
            [
              { id: 'ALL', label: 'Todos status' },
              { id: 'not-started', label: 'Não iniciado' },
              { id: 'in-progress', label: 'Em estudo' },
              { id: 'ready', label: 'Pronto' },
              { id: 'mastered', label: 'Dominado' },
            ] as const
          ).map((s) => (
            <button
              key={s.id}
              onClick={() => setStatusFilter(s.id)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition cursor-pointer ${
                statusFilter === s.id
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Grouped Blocks */}
      {blocks.map((block) => {
        const blockTopics = filtered.filter((t) => t.blockId === block.id);
        if (blockTopics.length === 0) return null;

        return (
          <section key={block.id} className="space-y-3.5">
            <div className={`p-3.5 rounded-xl bg-gradient-to-r border ${block.accent}`}>
              <div className="text-sm font-bold">{block.label}</div>
              <div className="text-xs text-slate-300/80 mt-0.5">{block.desc}</div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {blockTopics.map((topic) => {
                const m = metricsByTopic[topic.id];
                const statusBadge =
                  m.status === 'mastered'
                    ? { txt: 'Dominado', cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' }
                    : m.status === 'ready'
                    ? { txt: 'Pronto p/ Banca', cls: 'bg-teal-500/15 text-teal-300 border-teal-500/30' }
                    : m.status === 'in-progress'
                    ? { txt: 'Em Estudo', cls: 'bg-amber-500/15 text-amber-300 border-amber-500/30' }
                    : { txt: 'Não Iniciado', cls: 'bg-slate-800 text-slate-400 border-slate-700' };

                return (
                  <div
                    key={topic.id}
                    className="group rounded-2xl overflow-hidden bg-[#11192B] border border-slate-800/90 hover:border-teal-500/40 flex flex-col justify-between transition shadow-lg shadow-black/20"
                  >
                    {/* Thematic Cover Artwork Banner */}
                    <div
                      className="relative h-28 overflow-hidden border-b-2"
                      style={{
                        backgroundColor: topic.theme.primaryHex,
                        borderColor: topic.theme.accentHex,
                      }}
                    >
                      <img
                        src={topic.theme.illustrationUrl}
                        alt={topic.theme.themeName}
                        className="w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-500"
                      />
                      <div
                        className="absolute inset-0"
                        style={{
                          background: `linear-gradient(180deg, ${topic.theme.primaryHex}33 0%, ${topic.theme.primaryHex}dd 100%)`,
                        }}
                      />
                      <div className="absolute top-2.5 left-3 right-3 flex items-center justify-between gap-2">
                        <span
                          className="font-mono text-[11px] font-extrabold px-2 py-0.5 rounded-md text-white shadow-sm"
                          style={{
                            backgroundColor: topic.theme.secondaryHex,
                            border: `1px solid ${topic.theme.accentHex}88`,
                          }}
                        >
                          PONTO {String(topic.number).padStart(2, '0')}
                        </span>
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border backdrop-blur-xs ${statusBadge.cls}`}>
                          {statusBadge.txt}
                        </span>
                      </div>
                      <div className="absolute bottom-2 left-3 right-3 flex items-center justify-between gap-2">
                        <span
                          className="text-[10px] font-mono uppercase tracking-wider font-bold"
                          style={{ color: topic.theme.accentHex }}
                        >
                          {topic.theme.themeName}
                        </span>
                        <div className="flex items-center gap-1">
                          <span className="w-2.5 h-2.5 rounded-full border border-white/30" style={{ backgroundColor: topic.theme.primaryHex }} />
                          <span className="w-2.5 h-2.5 rounded-full border border-white/30" style={{ backgroundColor: topic.theme.secondaryHex }} />
                          <span className="w-2.5 h-2.5 rounded-full border border-white/30" style={{ backgroundColor: topic.theme.accentHex }} />
                        </div>
                      </div>
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div>
                      <h3 className="text-base font-bold text-white leading-snug group-hover:text-teal-200 transition">
                        {topic.title}
                      </h3>

                      <p className="text-xs text-slate-400 mt-2 line-clamp-2">
                        {topic.disciplina}
                      </p>

                      {/* Progress Bar */}
                      <div className="mt-4">
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="text-slate-400">Domínio do Ponto</span>
                          <span className="font-mono font-bold text-white">{m.overallPct}%</span>
                        </div>
                        <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-teal-500 via-cyan-400 to-amber-400 rounded-full transition-all duration-500"
                            style={{ width: `${m.overallPct}%` }}
                          />
                        </div>
                      </div>

                      {/* 4 Mini Metrics */}
                      <div className="mt-4 grid grid-cols-2 gap-2 text-[11px] font-mono">
                        <div className="px-2.5 py-1.5 rounded-lg bg-[#0B1120] border border-slate-800/80 flex items-center justify-between">
                          <span className="text-slate-400 flex items-center gap-1">
                            <BookOpen className="w-3 h-3 text-teal-400" />
                            Plano
                          </span>
                          <span className="text-slate-200">{m.syllabusPct}%</span>
                        </div>
                        <div className="px-2.5 py-1.5 rounded-lg bg-[#0B1120] border border-slate-800/80 flex items-center justify-between">
                          <span className="text-slate-400 flex items-center gap-1">
                            <Layers className="w-3 h-3 text-sky-400" />
                            Slides
                          </span>
                          <span className="text-slate-200">{m.slidesPct}%</span>
                        </div>
                        <div className="px-2.5 py-1.5 rounded-lg bg-[#0B1120] border border-slate-800/80 flex items-center justify-between">
                          <span className="text-slate-400 flex items-center gap-1">
                            <Brain className="w-3 h-3 text-violet-400" />
                            Cards
                          </span>
                          <span className="text-slate-200">{m.flashcardsPct}%</span>
                        </div>
                        <div className="px-2.5 py-1.5 rounded-lg bg-[#0B1120] border border-slate-800/80 flex items-center justify-between">
                          <span className="text-slate-400 flex items-center gap-1">
                            <HelpCircle className="w-3 h-3 text-amber-400" />
                            Quiz
                          </span>
                          <span className="text-slate-200">{m.quizPct}%</span>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="mt-5 pt-3.5 border-t border-slate-800/80 flex items-center gap-2">
                      <button
                        onClick={() => onNavigate('topic-detail', topic.id)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs transition active:scale-95 cursor-pointer"
                      >
                        Estudar Ponto
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                      {(() => {
                        const pod = AUDIO_TRACKS.find(
                          (a) => a.topicId === topic.id && a.format === 'podcast',
                        );
                        if (!pod) return null;
                        const activePod = currentTrack?.id === pod.id && isPlaying;
                        return (
                          <button
                            onClick={() => playTrack(pod)}
                            title="Ouvir Podcast Comentado deste ponto"
                            className={`inline-flex items-center justify-center gap-1 px-3 py-2.5 rounded-xl text-xs font-semibold border transition active:scale-95 cursor-pointer ${
                              activePod
                                ? 'bg-teal-500/20 text-teal-300 border-teal-400'
                                : 'bg-slate-800 hover:bg-slate-700 text-teal-300 border-slate-700'
                            }`}
                          >
                            <Headphones className="w-3.5 h-3.5" />
                            <span>{activePod ? 'Tocando' : 'Ouvir'}</span>
                          </button>
                        );
                      })()}
                      <button
                        onClick={() => onNavigate('rehearsal', topic.id)}
                        title="Iniciar ensaio cronometrado de 45 min para este ponto"
                        className="inline-flex items-center justify-center gap-1 px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 text-xs font-semibold border border-slate-700 transition active:scale-95 cursor-pointer"
                      >
                        <Timer className="w-3.5 h-3.5" />
                        45m
                      </button>
                    </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}

      {filtered.length === 0 && (
        <div className="p-10 text-center rounded-2xl bg-[#11192B] border border-slate-800 text-slate-400 text-sm">
          Nenhum ponto corresponde aos filtros atuais.
        </div>
      )}
    </div>
  );
};
