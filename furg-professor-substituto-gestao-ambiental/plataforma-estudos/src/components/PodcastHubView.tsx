import React, { useMemo, useState } from 'react';
import {
  Headphones,
  Radio,
  Play,
  Pause,
  CheckCircle2,
  Download,
  Sparkles,
  BookOpen,
  Clock,
  Volume2,
  ListOrdered,
} from 'lucide-react';
import { AUDIO_TRACKS, STUDY_TOPICS } from '../data';
import { useAudioPlayer } from '../context/AudioPlayerContext';
import { formatAudioTime } from './FloatingAudioPlayer';
import type { AppView } from '../types';

interface PodcastHubViewProps {
  listenedAudioIds: string[];
  onNavigate: (view: AppView, topicId?: string) => void;
}

export const PodcastHubView: React.FC<PodcastHubViewProps> = ({
  listenedAudioIds,
  onNavigate,
}) => {
  const { currentTrack, isPlaying, playTrack, setSheetOpen, setAutoAdvance } = useAudioPlayer();
  const [formatFilter, setFormatFilter] = useState<'all' | 'podcast' | 'audioaula'>('podcast');
  const [blockFilter, setBlockFilter] = useState<'ALL' | 'A' | 'B' | 'C'>('ALL');

  const podcasts = useMemo(() => AUDIO_TRACKS.filter((t) => t.format === 'podcast'), []);
  const audioAulas = useMemo(() => AUDIO_TRACKS.filter((t) => t.format === 'audioaula'), []);

  const filtered = useMemo(() => {
    return AUDIO_TRACKS.filter((track) => {
      if (formatFilter !== 'all' && track.format !== formatFilter) return false;
      if (blockFilter !== 'ALL') {
        const topic = STUDY_TOPICS.find((t) => t.id === track.topicId);
        if (topic?.blockId !== blockFilter) return false;
      }
      return true;
    });
  }, [formatFilter, blockFilter]);

  const totalMin = Math.round(AUDIO_TRACKS.reduce((acc, t) => acc + t.durationSec, 0) / 60);
  const listenedCount = listenedAudioIds.length;
  const listenedPct = Math.round((listenedCount / Math.max(1, AUDIO_TRACKS.length)) * 100);

  const startMarathon = (fmt: 'podcast' | 'audioaula') => {
    const list = fmt === 'podcast' ? podcasts : audioAulas;
    if (list.length === 0) return;
    setAutoAdvance(true);
    playTrack(list[0], list);
  };

  return (
    <div className="space-y-5">
      {/* Hero Banner */}
      <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-br from-[#0F2A44]/90 via-[#11192B] to-[#0C1322] border border-slate-800/90 relative overflow-hidden">
        <div className="absolute -right-10 -top-10 w-48 h-48 bg-teal-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="relative space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-teal-500/15 text-teal-300 border border-teal-500/30">
              <Headphones className="w-3.5 h-3.5" />
              Estúdio Móvel · Áudio-Aulas & Podcasts
            </span>
            <span className="text-xs font-mono text-amber-300 bg-amber-500/10 border border-amber-500/25 px-2.5 py-1 rounded-full">
              {listenedCount}/{AUDIO_TRACKS.length} ouvidos ({listenedPct}%)
            </span>
          </div>

          <div>
            <h1 className="text-xl sm:text-3xl font-extrabold text-white tracking-tight">
              Podcasts Comentados & Áudio-Aulas dos 9 Pontos
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1.5 leading-relaxed max-w-3xl">
              Ouça no celular com a tela bloqueada, no transporte ou caminhando ({totalMin} min no total).
              Escolha entre <strong className="text-white">Podcasts em dupla</strong> (Prof.ª Marina & Prof. Lucas
              debatendo autores, leis e casos de Rio Grande/RS) ou{' '}
              <strong className="text-white">Áudio-Aulas guiadas</strong> na ordem exata da Prova Didática de 45 min.
            </p>
          </div>

          {/* 1-Tap Marathon Launchers */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            <button
              onClick={() => startMarathon('podcast')}
              className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold transition active:scale-[0.99] cursor-pointer"
            >
              <div className="flex items-center gap-2.5 text-left">
                <div className="w-9 h-9 rounded-lg bg-slate-950/15 flex items-center justify-center shrink-0">
                  <Radio className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs sm:text-sm font-extrabold">Maratona Podcast (P01 → P09)</div>
                  <div className="text-[11px] font-medium opacity-80">9 episódios em dupla · reprodução contínua</div>
                </div>
              </div>
              <Play className="w-5 h-5 fill-slate-950 shrink-0" />
            </button>

            <button
              onClick={() => startMarathon('audioaula')}
              className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#0A101D]/90 hover:bg-slate-800/90 text-white border border-amber-500/40 font-bold transition active:scale-[0.99] cursor-pointer"
            >
              <div className="flex items-center gap-2.5 text-left">
                <div className="w-9 h-9 rounded-lg bg-amber-500/15 text-amber-300 flex items-center justify-center shrink-0">
                  <ListOrdered className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs sm:text-sm font-extrabold">Maratona Áudio-Aulas (P01 → P09)</div>
                  <div className="text-[11px] text-slate-400 font-medium">9 revisões diretas · roteiro 45 min</div>
                </div>
              </div>
              <Play className="w-5 h-5 text-amber-300 fill-amber-300 shrink-0" />
            </button>
          </div>
        </div>
      </div>

      {/* Format + Block Filter Bar (Mobile-Friendly Horizontal Rail) */}
      <div className="flex flex-col sm:flex-row gap-2.5 sm:items-center justify-between">
        <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#11192B] border border-slate-800">
          {(
            [
              { id: 'podcast', label: 'Podcasts (9)' },
              { id: 'audioaula', label: 'Áudio-Aulas (9)' },
              { id: 'all', label: 'Todos (18)' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              onClick={() => setFormatFilter(f.id)}
              className={`py-2 px-2.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                formatFilter === f.id
                  ? 'bg-teal-500 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {(['ALL', 'A', 'B', 'C'] as const).map((b) => (
            <button
              key={b}
              onClick={() => setBlockFilter(b)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 border transition cursor-pointer ${
                blockFilter === b
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                  : 'bg-[#11192B] text-slate-400 border-slate-800 hover:text-white'
              }`}
            >
              {b === 'ALL' ? 'Todos Blocos' : `Bloco ${b}`}
            </button>
          ))}
        </div>
      </div>

      {/* Episode Cards List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {filtered.map((track) => {
          const topic = STUDY_TOPICS.find((t) => t.id === track.topicId);
          const isCurrent = currentTrack?.id === track.id;
          const isThisPlaying = isCurrent && isPlaying;
          const listened = listenedAudioIds.includes(track.id);
          const accent = topic?.theme.accentHex ?? '#14B8A6';
          const secondary = topic?.theme.secondaryHex ?? '#007A8C';

          return (
            <div
              key={track.id}
              className={`rounded-2xl overflow-hidden border transition flex flex-col justify-between ${
                isCurrent
                  ? 'bg-[#131F36] shadow-xl'
                  : 'bg-[#11192B] border-slate-800/90 hover:border-slate-700'
              }`}
              style={isCurrent ? { borderColor: accent } : undefined}
            >
              <div className="p-4 flex items-start gap-3.5">
                {/* Artwork with Play Overlay */}
                <button
                  onClick={() => playTrack(track, filtered)}
                  className="relative w-20 h-24 rounded-xl overflow-hidden shrink-0 border-2 group cursor-pointer active:scale-95 transition"
                  style={{ borderColor: isCurrent ? accent : `${accent}66` }}
                  aria-label={isThisPlaying ? 'Pausar episódio' : 'Reproduzir episódio'}
                >
                  {topic && (
                    <img
                      src={topic.theme.illustrationUrl}
                      alt={topic.theme.themeName}
                      className="w-full h-full object-cover"
                    />
                  )}
                  <div className="absolute inset-0 bg-black/45 flex items-center justify-center">
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center text-slate-950 shadow-lg"
                      style={{ backgroundColor: accent }}
                    >
                      {isThisPlaying ? (
                        <Pause className="w-5 h-5 fill-slate-950" />
                      ) : (
                        <Play className="w-5 h-5 fill-slate-950 ml-0.5" />
                      )}
                    </div>
                  </div>
                </button>

                {/* Episode Info */}
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className="font-mono text-[10px] font-extrabold px-2 py-0.5 rounded text-white"
                      style={{ backgroundColor: secondary }}
                    >
                      PONTO {String(track.pontoNumber).padStart(2, '0')}
                    </span>
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                        track.format === 'podcast'
                          ? 'bg-teal-500/15 text-teal-300 border-teal-500/30'
                          : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                      }`}
                    >
                      {track.format === 'podcast' ? 'Podcast · 2 Vozes' : 'Áudio-Aula'}
                    </span>
                    {listened && (
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-emerald-300">
                        <CheckCircle2 className="w-3 h-3" />
                        Ouvido
                      </span>
                    )}
                  </div>

                  <h3 className="text-sm font-bold text-white leading-snug">{track.title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">
                    {track.subtitle}
                  </p>

                  <div className="flex items-center gap-3 text-[11px] font-mono text-slate-400 pt-0.5">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-500" />
                      {formatAudioTime(track.durationSec)}
                    </span>
                    <span>·</span>
                    <span>{track.chapters.length} capítulos</span>
                  </div>
                </div>
              </div>

              {/* Action Strip */}
              <div className="px-4 py-2.5 bg-[#0B1221]/90 border-t border-slate-800/80 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => {
                      playTrack(track, filtered);
                      setSheetOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white transition cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" style={{ color: accent }} />
                    {isCurrent ? 'Abrir Transcrição' : 'Ouvir & Ler'}
                  </button>
                  <a
                    href={track.audioUrl}
                    download={`${track.id}.mp3`}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs text-slate-300 transition"
                    title="Baixar MP3 para ouvir offline"
                  >
                    <Download className="w-3.5 h-3.5 text-teal-400" />
                    <span className="hidden sm:inline">Offline</span>
                  </a>
                </div>

                <button
                  onClick={() => onNavigate('topic-detail', track.topicId)}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400 hover:text-teal-300 transition cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  Abrir Ponto
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Helpful Mobile Tip */}
      <div className="p-4 rounded-xl bg-[#11192B] border border-slate-800/90 flex items-start gap-3">
        <Sparkles className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
        <p className="text-xs text-slate-300 leading-relaxed">
          <strong className="text-white">Dica para o celular:</strong> o áudio continua tocando no
          mini-player mesmo enquanto você revisa os{' '}
          <strong className="text-teal-300">Flashcards</strong>, lê o{' '}
          <strong className="text-teal-300">Plano de Aula</strong> ou bloqueia a tela. Toque no
          botão <strong className="text-white">Offline (MP3)</strong> se quiser salvar as faixas no
          aparelho para ouvir sem internet.
        </p>
      </div>
    </div>
  );
};
