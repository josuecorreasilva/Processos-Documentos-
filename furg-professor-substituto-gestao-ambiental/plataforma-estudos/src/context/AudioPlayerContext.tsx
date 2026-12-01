import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AUDIO_TRACKS, STUDY_TOPICS } from '../data';
import type { AudioTrack } from '../types';

export type SleepTimerMode = 'off' | 'end' | '10m' | '20m' | '30m';

interface AudioPlayerContextValue {
  currentTrack: AudioTrack | null;
  queue: AudioTrack[];
  isPlaying: boolean;
  isLoading: boolean;
  errorMessage: string | null;
  currentTime: number;
  duration: number;
  playbackRate: number;
  autoAdvance: boolean;
  sleepTimer: SleepTimerMode;
  sleepRemainingSec: number | null;
  sheetOpen: boolean;
  setSheetOpen: (open: boolean) => void;
  playTrack: (track: AudioTrack, customQueue?: AudioTrack[]) => void;
  togglePlay: () => void;
  seekTo: (sec: number) => void;
  skipBy: (deltaSec: number) => void;
  setPlaybackRate: (rate: number) => void;
  cyclePlaybackRate: () => void;
  setAutoAdvance: (v: boolean) => void;
  setSleepTimer: (mode: SleepTimerMode) => void;
  playNext: () => void;
  playPrev: () => void;
  closePlayer: () => void;
}

const RATES = [0.85, 1, 1.25, 1.5, 1.75, 2];

const AudioPlayerContext = createContext<AudioPlayerContextValue | null>(null);

interface AudioPlayerProviderProps {
  children: React.ReactNode;
  onTrackCompleted?: (track: AudioTrack) => void;
}

export const AudioPlayerProvider: React.FC<AudioPlayerProviderProps> = ({
  children,
  onTrackCompleted,
}) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const completedSetRef = useRef<Set<string>>(new Set());

  const [currentTrack, setCurrentTrack] = useState<AudioTrack | null>(null);
  const [queue, setQueue] = useState<AudioTrack[]>(AUDIO_TRACKS);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRateState] = useState(1);
  const [autoAdvance, setAutoAdvance] = useState(true);
  const [sleepTimer, setSleepTimerState] = useState<SleepTimerMode>('off');
  const [sleepRemainingSec, setSleepRemainingSec] = useState<number | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);

  const onTrackCompletedRef = useRef(onTrackCompleted);
  onTrackCompletedRef.current = onTrackCompleted;

  const autoAdvanceRef = useRef(autoAdvance);
  autoAdvanceRef.current = autoAdvance;

  const sleepTimerRef = useRef(sleepTimer);
  sleepTimerRef.current = sleepTimer;

  const playbackRateRef = useRef(playbackRate);
  playbackRateRef.current = playbackRate;

  const queueRef = useRef(queue);
  queueRef.current = queue;

  const currentTrackRef = useRef(currentTrack);
  currentTrackRef.current = currentTrack;

  const loadAndPlay = useCallback((track: AudioTrack) => {
    const el = audioRef.current;
    if (!el) return;
    setCurrentTrack(track);
    setCurrentTime(0);
    setDuration(track.durationSec);
    setErrorMessage(null);
    setIsLoading(true);
    // Avoid redundant el.load() before el.play() to preserve synchronous user-gesture on iOS Safari
    el.pause();
    el.src = track.audioUrl;
    const playPromise = el.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          el.playbackRate = playbackRateRef.current;
          setIsPlaying(true);
          setIsLoading(false);
          setErrorMessage(null);
        })
        .catch((err: unknown) => {
          setIsPlaying(false);
          setIsLoading(false);
          const name = err instanceof Error ? err.name : '';
          if (name === 'NotAllowedError') {
            setErrorMessage('Toque em Play novamente para iniciar o áudio neste navegador.');
          } else if (name !== 'AbortError') {
            setErrorMessage('Não foi possível iniciar o áudio automaticamente. Tente tocar em Play.');
          }
        });
    }
  }, []);

  const playTrack = useCallback(
    (track: AudioTrack, customQueue?: AudioTrack[]) => {
      if (customQueue && customQueue.length > 0) {
        setQueue(customQueue);
      } else {
        // Default queue of same format (all 9 podcasts or all 9 audio-aulas)
        const sameFormat = AUDIO_TRACKS.filter((t) => t.format === track.format);
        setQueue(sameFormat);
      }

      const el = audioRef.current;
      if (currentTrackRef.current?.id === track.id && el) {
        if (el.paused) {
          setErrorMessage(null);
          el.play()
            .then(() => {
              el.playbackRate = playbackRateRef.current;
              setIsPlaying(true);
              setIsLoading(false);
            })
            .catch(() => {
              setIsPlaying(false);
              setIsLoading(false);
              setErrorMessage('Toque em Play novamente para iniciar o áudio.');
            });
        } else {
          el.pause();
          setIsPlaying(false);
        }
        return;
      }
      loadAndPlay(track);
    },
    [loadAndPlay],
  );

  const togglePlay = useCallback(() => {
    const el = audioRef.current;
    const track = currentTrackRef.current;
    if (!el || !track) return;
    if (el.paused) {
      setErrorMessage(null);
      if (!el.src || el.error) {
        loadAndPlay(track);
        return;
      }
      el.play()
        .then(() => {
          el.playbackRate = playbackRateRef.current;
          setIsPlaying(true);
          setIsLoading(false);
        })
        .catch(() => {
          setIsPlaying(false);
          setIsLoading(false);
          setErrorMessage('Não foi possível reproduzir o áudio. Tente novamente ou use o player abaixo.');
        });
    } else {
      el.pause();
      setIsPlaying(false);
    }
  }, [loadAndPlay]);

  const seekTo = useCallback((sec: number) => {
    const el = audioRef.current;
    if (!el) return;
    const clamped = Math.max(0, Math.min(sec, el.duration || currentTrackRef.current?.durationSec || 0));
    el.currentTime = clamped;
    setCurrentTime(clamped);
  }, []);

  const skipBy = useCallback(
    (deltaSec: number) => {
      const el = audioRef.current;
      if (!el) return;
      seekTo(el.currentTime + deltaSec);
    },
    [seekTo],
  );

  const setPlaybackRate = useCallback((rate: number) => {
    setPlaybackRateState(rate);
    if (audioRef.current) {
      audioRef.current.playbackRate = rate;
    }
  }, []);

  const cyclePlaybackRate = useCallback(() => {
    setPlaybackRateState((prev) => {
      const idx = RATES.indexOf(prev);
      const next = RATES[(idx + 1) % RATES.length];
      if (audioRef.current) audioRef.current.playbackRate = next;
      return next;
    });
  }, []);

  const setSleepTimer = useCallback((mode: SleepTimerMode) => {
    setSleepTimerState(mode);
    if (mode === '10m') setSleepRemainingSec(600);
    else if (mode === '20m') setSleepRemainingSec(1200);
    else if (mode === '30m') setSleepRemainingSec(1800);
    else setSleepRemainingSec(null);
  }, []);

  const playNext = useCallback(() => {
    const cur = currentTrackRef.current;
    const q = queueRef.current;
    if (!cur || q.length === 0) return;
    const idx = q.findIndex((t) => t.id === cur.id);
    if (idx >= 0 && idx < q.length - 1) {
      loadAndPlay(q[idx + 1]);
    }
  }, [loadAndPlay]);

  const playPrev = useCallback(() => {
    const el = audioRef.current;
    if (el && el.currentTime > 4) {
      seekTo(0);
      return;
    }
    const cur = currentTrackRef.current;
    const q = queueRef.current;
    if (!cur || q.length === 0) return;
    const idx = q.findIndex((t) => t.id === cur.id);
    if (idx > 0) {
      loadAndPlay(q[idx - 1]);
    }
  }, [loadAndPlay, seekTo]);

  const closePlayer = useCallback(() => {
    const el = audioRef.current;
    if (el) {
      el.pause();
      el.removeAttribute('src');
      el.load();
    }
    setCurrentTrack(null);
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(0);
    setSheetOpen(false);
    setSleepTimerState('off');
    setSleepRemainingSec(null);
  }, []);

  // Sleep countdown interval
  useEffect(() => {
    if (sleepRemainingSec === null || !isPlaying) return;
    const id = window.setInterval(() => {
      setSleepRemainingSec((prev) => {
        if (prev === null) return null;
        if (prev <= 1) {
          audioRef.current?.pause();
          setIsPlaying(false);
          setSleepTimerState('off');
          return null;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [sleepRemainingSec, isPlaying]);

  // Attach native <audio> listeners
  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;

    const handleTimeUpdate = () => {
      setCurrentTime(el.currentTime);
      const track = currentTrackRef.current;
      const dur = el.duration || track?.durationSec || 0;
      if (track && dur > 0 && el.currentTime / dur >= 0.8 && !completedSetRef.current.has(track.id)) {
        completedSetRef.current.add(track.id);
        onTrackCompletedRef.current?.(track);
      }
    };

    const handleLoaded = () => {
      if (el.duration && isFinite(el.duration)) {
        setDuration(el.duration);
      }
      el.playbackRate = playbackRateRef.current;
      setIsLoading(false);
    };

    const handlePlay = () => {
      el.playbackRate = playbackRateRef.current;
      setIsPlaying(true);
      setIsLoading(false);
      setErrorMessage(null);
    };
    const handlePause = () => setIsPlaying(false);
    const handleWaiting = () => setIsLoading(true);
    const handleCanPlay = () => setIsLoading(false);
    const handleError = () => {
      setIsPlaying(false);
      setIsLoading(false);
      setErrorMessage('Erro ao carregar o arquivo de áudio. Verifique a conexão e tente novamente.');
    };
    const handleEnded = () => {
      setIsPlaying(false);
      const track = currentTrackRef.current;
      if (track && !completedSetRef.current.has(track.id)) {
        completedSetRef.current.add(track.id);
        onTrackCompletedRef.current?.(track);
      }
      if (sleepTimerRef.current === 'end') {
        setSleepTimerState('off');
        return;
      }
      if (autoAdvanceRef.current) {
        const q = queueRef.current;
        const idx = track ? q.findIndex((t) => t.id === track.id) : -1;
        if (idx >= 0 && idx < q.length - 1) {
          loadAndPlay(q[idx + 1]);
        }
      }
    };

    el.addEventListener('timeupdate', handleTimeUpdate);
    el.addEventListener('loadedmetadata', handleLoaded);
    el.addEventListener('play', handlePlay);
    el.addEventListener('playing', handlePlay);
    el.addEventListener('pause', handlePause);
    el.addEventListener('waiting', handleWaiting);
    el.addEventListener('canplay', handleCanPlay);
    el.addEventListener('error', handleError);
    el.addEventListener('ended', handleEnded);

    return () => {
      el.removeEventListener('timeupdate', handleTimeUpdate);
      el.removeEventListener('loadedmetadata', handleLoaded);
      el.removeEventListener('play', handlePlay);
      el.removeEventListener('playing', handlePlay);
      el.removeEventListener('pause', handlePause);
      el.removeEventListener('waiting', handleWaiting);
      el.removeEventListener('canplay', handleCanPlay);
      el.removeEventListener('error', handleError);
      el.removeEventListener('ended', handleEnded);
    };
  }, [loadAndPlay]);

  // Lock screen & headphone Media Session API (iOS Safari / Android Chrome)
  useEffect(() => {
    if (!currentTrack || !('mediaSession' in navigator)) return;
    const topic = STUDY_TOPICS.find((t) => t.id === currentTrack.topicId);
    const artUrl = topic
      ? new URL(topic.theme.illustrationUrl, window.location.origin).href
      : undefined;

    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: `P${String(currentTrack.pontoNumber).padStart(2, '0')} · ${currentTrack.title}`,
        artist: currentTrack.hosts,
        album: 'IO/FURG · Gestão Ambiental (Edital 21/2026)',
        artwork: artUrl ? [{ src: artUrl, sizes: '512x512', type: 'image/jpeg' }] : [],
      });

      navigator.mediaSession.setActionHandler('play', () => togglePlay());
      navigator.mediaSession.setActionHandler('pause', () => togglePlay());
      navigator.mediaSession.setActionHandler('seekbackward', () => skipBy(-15));
      navigator.mediaSession.setActionHandler('seekforward', () => skipBy(15));
      navigator.mediaSession.setActionHandler('previoustrack', () => playPrev());
      navigator.mediaSession.setActionHandler('nexttrack', () => playNext());
    } catch {
      // ignore unsupported MediaSession handlers
    }
  }, [currentTrack, togglePlay, skipBy, playPrev, playNext]);

  return (
    <AudioPlayerContext.Provider
      value={{
        currentTrack,
        queue,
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
        playTrack,
        togglePlay,
        seekTo,
        skipBy,
        setPlaybackRate,
        cyclePlaybackRate,
        setAutoAdvance,
        setSleepTimer,
        playNext,
        playPrev,
        closePlayer,
      }}
    >
      <audio ref={audioRef} preload="metadata" playsInline className="sr-only" />
      {children}
    </AudioPlayerContext.Provider>
  );
};

export function useAudioPlayer() {
  const ctx = useContext(AudioPlayerContext);
  if (!ctx) {
    throw new Error('useAudioPlayer must be used inside AudioPlayerProvider');
  }
  return ctx;
}
