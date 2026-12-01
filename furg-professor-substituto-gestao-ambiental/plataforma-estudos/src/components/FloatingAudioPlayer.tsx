import React, { useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  RotateCw,
  SkipBack,
  SkipForward,
  ChevronUp,
  ChevronDown,
  X,
  Download,
  Moon,
  ListMusic,
  MessageSquareText,
  Headphones,
  Radio,
} from 'lucide-react';
import { STUDY_TOPICS } from '../data';
import { useAudioPlayer, type SleepTimerMode } from '../context/AudioPlayerContext';

export function formatAudioTime(sec: number): string {
  if (!isFinite(sec) || sec < 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export const FloatingAudioPlayer: React.FC = () => {
  const {
    currentTrack,
    isPlaying,
    isLoading,
    errorMessage,
    currentTime,
    duration,
    playbackRate,
    autoAdvance,
    sleepTimer,
    sleepRemainingSec,
    sheetOpen,
    setSheetOpen,
    togglePlay,
    seekTo,
    skipBy,
    cyclePlaybackRate,
    setAutoAdvance,
    setSleepTimer,
    playNext,
    playPrev,
    closePlayer,
  } = useAudioPlayer();

  const [sheetTab, setSheetTab] = useState<'transcript' | 'chapters'>('transcript');

  if (!currentTrack) return null;

  const topic = STUDY_TOPICS.find((t) => t.id === currentTrack.topicId);
  const accent = topic?.theme.accentHex ?? '#14B8A6';
  const primary = topic?.theme.primaryHex ?? '#0F2A44';
  const secondary = topic?.theme.secondaryHex ?? '#007A8C';
  const pct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  const cycleSleep = () => {
    const order: SleepTimerMode[] = ['off', 'end', '10m', '20m', '30m'];
    const next = order[(order.indexOf(sleepTimer) + 1) % order.length];
    setSleepTimer(next);
  };

  const sleepLabel =
    sleepTimer === 'off'
      ? 'Timer off'
      : sleepTimer === 'end'
      ? 'Fim da faixa'
      : sleepRemainingSec !== null
      ? formatAudioTime(sleepRemainingSec)
      : sleepTimer;

  return (
    <>
      {/* Docked Spotify-style Mini Player (floats right above Mobile Bottom Nav, or bottom-right on Desktop) */}
      {!sheetOpen && (
        <div className="fixed left-2 right-2 bottom-[calc(4.35rem+env(safe-area-inset-bottom,0px))] lg:left-76 lg:right-6 lg:bottom-4 z-50">
          <div
            className="rounded-2xl overflow-hidden shadow-2xl shadow-black/70 border backdrop-blur-xl"
            style={{
              backgroundColor: 'rgba(13, 20, 36, 0.96)',
              borderColor: `${accent}55`,
            }}
          >
            {/* Top Thin Scrub Progress Bar */}
            <div className="h-1 w-full bg-slate-800">
              <div
                className="h-full transition-all duration-200"
                style={{ width: `${pct}%`, backgroundColor: accent }}
              />
            </div>

            <div className="px-3 py-2.5 flex items-center gap-2.5">
              {/* Artwork + Title (Tap to expand full player) */}
              <button
                onClick={() => setSheetOpen(true)}
                className="flex items-center gap-2.5 flex-1 min-w-0 text-left cursor-pointer"
              >
                {topic && (
                  <img
                    src={topic.theme.illustrationUrl}
                    alt={topic.theme.themeName}
                    className="w-10 h-10 rounded-xl object-cover shrink-0 border"
                    style={{ borderColor: `${accent}88` }}
                  />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span
                      className="text-[10px] font-mono font-bold uppercase px-1.5 py-0.2 rounded text-white shrink-0"
                      style={{ backgroundColor: secondary }}
                    >
                      P{String(currentTrack.pontoNumber).padStart(2, '0')}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400 truncate">
                      {currentTrack.format === 'podcast' ? 'Podcast' : 'Áudio-Aula'} ·{' '}
                      {formatAudioTime(currentTime)} / {formatAudioTime(duration)}
                    </span>
                  </div>
                  <div className="text-xs sm:text-sm font-bold text-white truncate mt-0.5">
                    {currentTrack.title}
                  </div>
                </div>
              </button>

              {/* Thumb Controls */}
              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={cyclePlaybackRate}
                  title="Velocidade de reprodução"
                  className="hidden sm:inline-flex px-2 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-mono font-bold text-slate-200 cursor-pointer"
                >
                  {playbackRate}x
                </button>
                <button
                  onClick={() => skipBy(-15)}
                  aria-label="Voltar 15 segundos"
                  className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800/80 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  onClick={togglePlay}
                  aria-label={isPlaying ? 'Pausar' : 'Reproduzir'}
                  className="w-10 h-10 rounded-full flex items-center justify-center text-slate-950 font-bold shadow-md transition active:scale-95 cursor-pointer"
                  style={{ backgroundColor: accent }}
                >
                  {isLoading ? (
                    <span className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                  ) : isPlaying ? (
                    <Pause className="w-5 h-5 fill-slate-950" />
                  ) : (
                    <Play className="w-5 h-5 fill-slate-950 ml-0.5" />
                  )}
                </button>
                <button
                  onClick={() => skipBy(15)}
                  aria-label="Avançar 15 segundos"
                  className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800/80 cursor-pointer"
                >
                  <RotateCw className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setSheetOpen(true)}
                  aria-label="Expandir player com transcrição"
                  className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/80 cursor-pointer"
                >
                  <ChevronUp className="w-4 h-4" />
                </button>
                <button
                  onClick={closePlayer}
                  aria-label="Fechar player"
                  className="hidden sm:inline-flex p-2 rounded-xl text-slate-500 hover:text-rose-400 hover:bg-slate-800/80 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            {errorMessage && (
              <div className="px-3 py-1.5 bg-amber-500/15 border-t border-amber-500/30 text-[11px] text-amber-200 flex items-center justify-between gap-2">
                <span className="truncate">{errorMessage}</span>
                <button
                  onClick={() => setSheetOpen(true)}
                  className="shrink-0 font-bold underline text-amber-300 cursor-pointer"
                >
                  Abrir player
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Fullscreen Mobile-First Expanded Player Sheet */}
      {sheetOpen && (
        <div className="fixed inset-0 z-[60] flex flex-col bg-[#080C15]/98 backdrop-blur-xl overflow-hidden pb-safe">
          {/* Top Bar */}
          <div className="px-4 py-3 border-b border-slate-800/80 flex items-center justify-between shrink-0">
            <button
              onClick={() => setSheetOpen(false)}
              className="p-2 -ml-1 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800/80 cursor-pointer"
              aria-label="Minimizar player"
            >
              <ChevronDown className="w-5 h-5" />
            </button>
            <div className="text-center min-w-0 px-2">
              <div className="text-[10px] font-mono uppercase tracking-widest text-slate-400 flex items-center justify-center gap-1.5">
                {currentTrack.format === 'podcast' ? (
                  <>
                    <Radio className="w-3 h-3" style={{ color: accent }} />
                    Podcast Comentado · 2 Vozes
                  </>
                ) : (
                  <>
                    <Headphones className="w-3 h-3" style={{ color: accent }} />
                    Áudio-Aula Guiada
                  </>
                )}
              </div>
              <div className="text-xs font-bold text-white truncate">
                Ponto {String(currentTrack.pontoNumber).padStart(2, '0')} · {topic?.shortTitle}
              </div>
            </div>
            <button
              onClick={closePlayer}
              className="p-2 -mr-1 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-slate-800/80 cursor-pointer"
              aria-label="Encerrar áudio"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Main Scrollable Content */}
          <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 max-w-2xl mx-auto w-full space-y-5">
            {/* Cover + Track Meta */}
            <div
              className="p-4 rounded-2xl border flex items-center gap-4"
              style={{
                background: `linear-gradient(125deg, ${primary}dd 0%, #0E1525 100%)`,
                borderColor: `${accent}55`,
              }}
            >
              {topic && (
                <img
                  src={topic.theme.illustrationUrl}
                  alt={topic.theme.themeName}
                  className="w-20 h-24 sm:w-24 sm:h-28 rounded-xl object-cover shrink-0 border-2 shadow-lg"
                  style={{ borderColor: accent }}
                />
              )}
              <div className="min-w-0 flex-1 space-y-1">
                <span
                  className="inline-block text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-full text-white"
                  style={{ backgroundColor: secondary }}
                >
                  {topic?.theme.themeName}
                </span>
                <h2 className="text-base sm:text-lg font-extrabold text-white leading-snug">
                  {currentTrack.title}
                </h2>
                <p className="text-xs text-slate-300 leading-relaxed">{currentTrack.hosts}</p>
              </div>
            </div>

            {/* Scrubber & Big Touch Controls */}
            <div className="p-4 rounded-2xl bg-[#11192B] border border-slate-800/90 space-y-4">
              <div>
                <input
                  type="range"
                  min={0}
                  max={Math.max(1, duration)}
                  step={0.5}
                  value={currentTime}
                  onChange={(e) => seekTo(Number(e.target.value))}
                  className="w-full h-2 rounded-full cursor-pointer"
                  style={{ accentColor: accent }}
                />
                <div className="flex justify-between text-[11px] font-mono text-slate-400 mt-1.5">
                  <span>{formatAudioTime(currentTime)}</span>
                  <span>-{formatAudioTime(Math.max(0, duration - currentTime))}</span>
                </div>
              </div>

              {/* Main Transport Buttons */}
              <div className="flex items-center justify-center gap-3 sm:gap-5">
                <button
                  onClick={playPrev}
                  aria-label="Faixa anterior"
                  className="p-3 rounded-full bg-slate-800/80 hover:bg-slate-700 text-slate-200 active:scale-95 transition cursor-pointer"
                >
                  <SkipBack className="w-5 h-5" />
                </button>
                <button
                  onClick={() => skipBy(-15)}
                  aria-label="Voltar 15s"
                  className="px-3 py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 text-xs font-mono font-bold flex items-center gap-1 active:scale-95 transition cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  15
                </button>
                <button
                  onClick={togglePlay}
                  aria-label={isPlaying ? 'Pausar' : 'Reproduzir'}
                  className="w-14 h-14 rounded-full flex items-center justify-center text-slate-950 shadow-xl active:scale-95 transition cursor-pointer"
                  style={{ backgroundColor: accent }}
                >
                  {isPlaying ? (
                    <Pause className="w-7 h-7 fill-slate-950" />
                  ) : (
                    <Play className="w-7 h-7 fill-slate-950 ml-0.5" />
                  )}
                </button>
                <button
                  onClick={() => skipBy(15)}
                  aria-label="Avançar 15s"
                  className="px-3 py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 text-xs font-mono font-bold flex items-center gap-1 active:scale-95 transition cursor-pointer"
                >
                  15
                  <RotateCw className="w-4 h-4" />
                </button>
                <button
                  onClick={playNext}
                  aria-label="Próxima faixa"
                  className="p-3 rounded-full bg-slate-800/80 hover:bg-slate-700 text-slate-200 active:scale-95 transition cursor-pointer"
                >
                  <SkipForward className="w-5 h-5" />
                </button>
              </div>

              {errorMessage && (
                <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-200 text-xs space-y-2">
                  <p>{errorMessage}</p>
                  <audio
                    controls
                    playsInline
                    src={currentTrack.audioUrl}
                    className="w-full h-9"
                  />
                </div>
              )}

              {/* Utility Strip: Speed, Auto-play, Sleep Timer, Download MP3 */}
              <div className="grid grid-cols-4 gap-2 pt-2 border-t border-slate-800">
                <button
                  onClick={cyclePlaybackRate}
                  className="py-2 px-2 rounded-xl bg-[#0A101D] border border-slate-800 hover:border-slate-600 text-[11px] font-mono font-bold text-white cursor-pointer"
                >
                  {playbackRate}x
                </button>
                <button
                  onClick={() => setAutoAdvance(!autoAdvance)}
                  className={`py-2 px-2 rounded-xl border text-[11px] font-semibold cursor-pointer ${
                    autoAdvance
                      ? 'bg-teal-500/15 border-teal-500/40 text-teal-300'
                      : 'bg-[#0A101D] border-slate-800 text-slate-400'
                  }`}
                >
                  Auto-próx
                </button>
                <button
                  onClick={cycleSleep}
                  className={`py-2 px-2 rounded-xl border text-[11px] font-medium flex items-center justify-center gap-1 cursor-pointer ${
                    sleepTimer !== 'off'
                      ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                      : 'bg-[#0A101D] border-slate-800 text-slate-400'
                  }`}
                >
                  <Moon className="w-3 h-3 shrink-0" />
                  <span className="truncate">{sleepLabel}</span>
                </button>
                <a
                  href={currentTrack.audioUrl}
                  download={`${currentTrack.id}.mp3`}
                  className="py-2 px-2 rounded-xl bg-[#0A101D] border border-slate-800 hover:border-teal-500/40 text-[11px] font-semibold text-teal-300 flex items-center justify-center gap-1"
                >
                  <Download className="w-3 h-3 shrink-0" />
                  MP3
                </a>
              </div>
            </div>

            {/* Transcript / Chapters Switcher */}
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#11192B] border border-slate-800">
                <button
                  onClick={() => setSheetTab('transcript')}
                  className={`py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                    sheetTab === 'transcript'
                      ? 'bg-teal-500 text-slate-950'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <MessageSquareText className="w-3.5 h-3.5" />
                  Transcrição Sincronizada
                </button>
                <button
                  onClick={() => setSheetTab('chapters')}
                  className={`py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                    sheetTab === 'chapters'
                      ? 'bg-teal-500 text-slate-950'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <ListMusic className="w-3.5 h-3.5" />
                  Capítulos ({currentTrack.chapters.length})
                </button>
              </div>

              {sheetTab === 'transcript' ? (
                <div className="space-y-2.5 pb-6">
                  {currentTrack.transcript.map((turn, idx) => {
                    const isActive =
                      currentTime >= turn.startSec - 0.15 && currentTime <= turn.endSec + 0.35;
                    return (
                      <button
                        key={idx}
                        onClick={() => seekTo(turn.startSec)}
                        className={`w-full text-left p-3.5 rounded-xl border transition cursor-pointer ${
                          isActive
                            ? 'bg-slate-800/95 shadow-lg'
                            : 'bg-[#11192B]/80 border-slate-800/90 hover:border-slate-700'
                        }`}
                        style={isActive ? { borderColor: accent } : undefined}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span
                            className="text-[11px] font-bold"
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
                        <p
                          className={`text-xs sm:text-sm leading-relaxed ${
                            isActive ? 'text-white font-medium' : 'text-slate-300'
                          }`}
                        >
                          {turn.text}
                        </p>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="space-y-2 pb-6">
                  {currentTrack.chapters.map((ch, idx) => {
                    const nextStart = currentTrack.chapters[idx + 1]?.startSec ?? duration + 1;
                    const isActive = currentTime >= ch.startSec - 0.1 && currentTime < nextStart;
                    return (
                      <button
                        key={idx}
                        onClick={() => seekTo(ch.startSec)}
                        className={`w-full text-left p-3.5 rounded-xl border flex items-center justify-between gap-3 transition cursor-pointer ${
                          isActive
                            ? 'bg-slate-800/95'
                            : 'bg-[#11192B]/80 border-slate-800 hover:border-slate-700'
                        }`}
                        style={isActive ? { borderColor: accent } : undefined}
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-white truncate">{ch.title}</div>
                          <div className="text-[11px] text-slate-400">{ch.speaker}</div>
                        </div>
                        <span className="font-mono text-xs font-bold shrink-0" style={{ color: accent }}>
                          {formatAudioTime(ch.startSec)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
