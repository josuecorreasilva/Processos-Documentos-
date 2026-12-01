import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Headphones } from 'lucide-react';
import { formatClock, type PodcastEpisode } from '../data/podcasts';

interface PodcastPlayerProps {
  episode: PodcastEpisode;
  recalledIds: string[];
  onToggleRecall: (checkId: string) => void;
  onHeard: (minutes: number) => void;
}

const SPEEDS = [0.85, 1, 1.15, 1.35];

export const PodcastPlayer: React.FC<PodcastPlayerProps> = ({
  episode,
  recalledIds,
  onToggleRecall,
  onHeard,
}) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [time, setTime] = useState(0);
  const [speed, setSpeed] = useState(1);
  const heardRef = useRef(false);

  const flat = useMemo(
    () => episode.chapters.flatMap((chapter) => chapter.paragraphs.map((paragraph) => ({ chapter, paragraph }))),
    [episode],
  );

  const activeIndex = flat.reduce((found, item, index) => (item.paragraph.startSeconds <= time + 0.15 ? index : found), 0);

  useEffect(() => {
    heardRef.current = false;
    setTime(0);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current.playbackRate = speed;
    }
  }, [episode.id]);

  useEffect(() => {
    const node = scrollerRef.current?.querySelector<HTMLElement>(`[data-idx="${activeIndex}"]`);
    node?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [activeIndex]);

  const jumpTo = (seconds: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = seconds;
    setTime(seconds);
    void audio.play();
  };

  const recalled = episode.checks.filter((check) => recalledIds.includes(check.id)).length;

  return (
    <div className="space-y-4">
      <div className="p-5 rounded-2xl bg-[#11192B] border border-slate-800/90 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-wider text-teal-300">
              <Headphones className="w-3.5 h-3.5" />
              Episódio {String(episode.number).padStart(2, '0')} · {formatClock(episode.durationSeconds)}
            </div>
            <h2 className="text-lg font-extrabold text-white">{episode.title}</h2>
            <p className="text-sm text-slate-400">{episode.blurb}</p>
          </div>
          <div className="text-xs font-mono text-amber-300 bg-amber-500/10 border border-amber-500/30 rounded-full px-3 py-1">
            Ficha {recalled}/{episode.checks.length}
          </div>
        </div>

        <audio
          ref={audioRef}
          controls
          preload="metadata"
          src={episode.src}
          className="w-full"
          onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)}
          onEnded={() => {
            if (heardRef.current) return;
            heardRef.current = true;
            onHeard(Math.max(1, Math.round(episode.durationSeconds / 60)));
          }}
          onPlay={(event) => {
            event.currentTarget.playbackRate = speed;
          }}
        />

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] uppercase tracking-wider text-slate-500">Velocidade</span>
          {SPEEDS.map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => {
                setSpeed(value);
                if (audioRef.current) audioRef.current.playbackRate = value;
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                speed === value
                  ? 'bg-teal-400 text-slate-950 border-teal-300'
                  : 'bg-slate-900 text-slate-300 border-slate-700'
              }`}
            >
              {value === 1 ? '1×' : `${String(value).replace('.', ',')}×`}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-2">
          {episode.chapters.map((chapter) => (
            <button
              key={chapter.title}
              type="button"
              onClick={() => jumpTo(chapter.startSeconds)}
              className="px-3 py-1.5 rounded-full text-xs font-semibold bg-[#0A101D] border border-slate-700 text-slate-200 hover:border-teal-400/60 cursor-pointer"
            >
              {chapter.title}
              <span className="ml-2 font-mono text-teal-300/80">{formatClock(chapter.startSeconds)}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-4">
        <div className="xl:col-span-3 p-5 rounded-2xl bg-[#11192B] border border-slate-800/90">
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-teal-400 mb-3">
            Acompanhe o texto
          </h3>
          <div ref={scrollerRef} className="max-h-[32rem] overflow-y-auto pr-2 space-y-2">
            {flat.map((item, index) => {
              const active = index === activeIndex && time > 0.2;
              return (
                <button
                  key={`${item.paragraph.startSeconds}-${index}`}
                  type="button"
                  data-idx={index}
                  onClick={() => jumpTo(item.paragraph.startSeconds)}
                  className={`w-full text-left rounded-xl px-3 py-2.5 border cursor-pointer transition ${
                    active
                      ? 'bg-teal-400/15 border-teal-400/50 text-white'
                      : 'bg-[#0A101D] border-slate-800 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  {index === 0 || flat[index - 1].chapter.title !== item.chapter.title ? (
                    <span className="block text-[10px] font-mono uppercase tracking-wider text-amber-300 mb-1">
                      {item.chapter.title}
                    </span>
                  ) : null}
                  <span className="text-sm leading-relaxed">{item.paragraph.text}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="xl:col-span-2 p-5 rounded-2xl bg-[#11192B] border border-slate-800/90 space-y-3">
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-amber-300">
            Ficha de fixação
          </h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Ouça até o fim e marque só o que você consegue dizer sem olhar o texto.
          </p>
          {episode.checks.map((check) => {
            const done = recalledIds.includes(check.id);
            return (
              <button
                key={check.id}
                type="button"
                onClick={() => onToggleRecall(check.id)}
                className={`w-full text-left rounded-xl px-3 py-3 border cursor-pointer flex gap-3 ${
                  done ? 'bg-teal-500/10 border-teal-400/40' : 'bg-[#0A101D] border-slate-800'
                }`}
              >
                <span
                  className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                    done ? 'bg-teal-400 border-teal-300 text-slate-950' : 'border-slate-600'
                  }`}
                >
                  {done ? <Check className="w-3.5 h-3.5" /> : null}
                </span>
                <span className={`text-sm leading-snug ${done ? 'text-teal-100' : 'text-slate-200'}`}>
                  {check.prompt}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
