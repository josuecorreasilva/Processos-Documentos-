import React from 'react';
import {
  LayoutDashboard,
  BookOpen,
  Headphones,
  Timer,
  ClipboardCheck,
} from 'lucide-react';
import { useAudioPlayer } from '../context/AudioPlayerContext';
import type { AppView } from '../types';

interface MobileBottomNavProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeView,
  onNavigate,
}) => {
  const { isPlaying, currentTrack } = useAudioPlayer();

  const items: Array<{ id: AppView; label: string; icon: React.ReactNode }> = [
    { id: 'dashboard', label: 'Painel', icon: <LayoutDashboard className="w-5 h-5" /> },
    { id: 'topics', label: '9 Pontos', icon: <BookOpen className="w-5 h-5" /> },
    { id: 'podcasts', label: 'Áudio', icon: <Headphones className="w-5 h-5" /> },
    { id: 'rehearsal', label: '45 min', icon: <Timer className="w-5 h-5" /> },
    { id: 'action-plan', label: 'Edital', icon: <ClipboardCheck className="w-5 h-5" /> },
  ];

  return (
    <nav
      aria-label="Navegação principal móvel"
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[#0B1120]/96 backdrop-blur-xl border-t border-slate-800/90 pb-safe"
    >
      <div className="grid grid-cols-5 h-16 px-1">
        {items.map((item) => {
          const active =
            activeView === item.id ||
            (item.id === 'topics' && activeView === 'topic-detail');
          const showAudioPulse = item.id === 'podcasts' && isPlaying && Boolean(currentTrack);

          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`relative flex flex-col items-center justify-center gap-1 transition active:scale-95 cursor-pointer ${
                active ? 'text-teal-300' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {active && (
                <span className="absolute top-0 w-8 h-0.5 rounded-full bg-teal-400 shadow-[0_0_8px_rgba(45,212,191,0.8)]" />
              )}
              <div className="relative">
                {item.icon}
                {showAudioPulse && (
                  <span className="absolute -top-0.5 -right-1 w-2.5 h-2.5 rounded-full bg-amber-400 ring-2 ring-[#0B1120] animate-pulse" />
                )}
              </div>
              <span className="text-[10px] font-semibold tracking-tight leading-none">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
