import React, { useEffect, useState } from 'react';
import { Headphones } from 'lucide-react';
import { PODCASTS, formatClock } from '../data/podcasts';
import { PodcastPlayer } from './PodcastPlayer';

interface PodcastsViewProps {
  initialTopicId?: string;
  recalledByTopic: Record<string, string[]>;
  onToggleRecall: (topicId: string, checkId: string) => void;
  onHeard: (topicId: string, minutes: number) => void;
}

export const PodcastsView: React.FC<PodcastsViewProps> = ({
  initialTopicId,
  recalledByTopic,
  onToggleRecall,
  onHeard,
}) => {
  const [selectedId, setSelectedId] = useState(initialTopicId && PODCASTS.some((item) => item.id === initialTopicId) ? initialTopicId : PODCASTS[0]?.id);

  useEffect(() => {
    if (initialTopicId && PODCASTS.some((item) => item.id === initialTopicId)) {
      setSelectedId(initialTopicId);
    }
  }, [initialTopicId]);
  const episode = PODCASTS.find((item) => item.id === selectedId) ?? PODCASTS[0];
  const totalMinutes = Math.round(PODCASTS.reduce((sum, item) => sum + item.durationSeconds, 0) / 60);

  if (!episode) {
    return (
      <div className="p-6 rounded-2xl bg-[#11192B] border border-slate-800 text-slate-300">
        Os episódios ainda não estão neste pacote.
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-wider text-teal-300">
            <Headphones className="w-3.5 h-3.5" />
            Série de fixação
          </div>
          <h1 className="text-2xl font-extrabold text-white mt-1">Podcasts dos 9 pontos</h1>
          <p className="text-sm text-slate-400 mt-1 max-w-2xl">
            Cada episódio percorre o conteúdo do ponto, repete a espinha devagar e fecha com perguntas. São cerca de {totalMinutes} minutos no total.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {PODCASTS.map((item) => {
          const active = item.id === episode.id;
          const recalled = (recalledByTopic[item.id] ?? []).length;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedId(item.id)}
              className={`text-left rounded-xl px-3 py-3 border cursor-pointer ${
                active ? 'bg-teal-400/15 border-teal-400/50' : 'bg-[#11192B] border-slate-800 hover:border-slate-600'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-teal-300">
                <span>Ponto {String(item.number).padStart(2, '0')}</span>
                <span>{formatClock(item.durationSeconds)}</span>
              </div>
              <div className="text-sm font-bold text-white mt-1 leading-snug">{item.title}</div>
              <div className="text-[11px] text-slate-400 mt-1">
                Ficha {recalled}/{item.checks.length}
              </div>
            </button>
          );
        })}
      </div>

      <PodcastPlayer
        key={episode.id}
        episode={episode}
        recalledIds={recalledByTopic[episode.id] ?? []}
        onToggleRecall={(checkId) => onToggleRecall(episode.id, checkId)}
        onHeard={(minutes) => onHeard(episode.id, minutes)}
      />
    </div>
  );
};
