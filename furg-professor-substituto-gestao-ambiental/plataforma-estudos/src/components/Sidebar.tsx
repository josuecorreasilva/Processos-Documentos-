import React, { useRef, useState } from 'react';
import {
  LayoutDashboard,
  BookOpen,
  Headphones,
  Timer,
  ClipboardCheck,
  Download,
  Upload,
  Flame,
  GraduationCap,
  ChevronRight,
  RotateCcw,
  Menu,
  X,
} from 'lucide-react';
import { STUDY_TOPICS } from '../data';
import type { AppView } from '../types';
import type { TopicMetrics } from '../hooks/useStudyStore';

interface SidebarProps {
  activeView: AppView;
  selectedTopicId: string;
  onNavigate: (view: AppView, topicId?: string) => void;
  overallPct: number;
  streakDays: number;
  metricsByTopic: Record<string, TopicMetrics>;
  onExportJSON: () => string;
  onImportJSON: (json: string) => boolean;
  onReset: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  selectedTopicId,
  onNavigate,
  overallPct,
  streakDays,
  metricsByTopic,
  onExportJSON,
  onImportJSON,
  onReset,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [importFeedback, setImportFeedback] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDownloadBackup = () => {
    const json = onExportJSON();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `progresso-furg-ga-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = onImportJSON(String(reader.result ?? ''));
      setImportFeedback(ok ? 'Progresso restaurado!' : 'Arquivo inválido.');
      setTimeout(() => setImportFeedback(null), 3000);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const navItems: Array<{ id: AppView; label: string; icon: React.ReactNode; badge?: string }> = [
    { id: 'dashboard', label: 'Painel & Gráficos', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'topics', label: 'Trilha dos 9 Pontos', icon: <BookOpen className="w-4 h-4" />, badge: '9' },
    { id: 'podcasts', label: 'Podcasts & Áudio-Aulas', icon: <Headphones className="w-4 h-4" />, badge: '18' },
    { id: 'rehearsal', label: 'Simulador 45 min', icon: <Timer className="w-4 h-4" />, badge: 'PROVA' },
    { id: 'action-plan', label: 'Edital, Banca & Títulos', icon: <ClipboardCheck className="w-4 h-4" /> },
  ];

  const statusColor = (status: TopicMetrics['status']) => {
    switch (status) {
      case 'mastered':
        return 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)]';
      case 'ready':
        return 'bg-teal-400';
      case 'in-progress':
        return 'bg-amber-400';
      default:
        return 'bg-slate-600';
    }
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0C1220] border-r border-slate-800/80 text-slate-200 select-none">
      {/* Brand header */}
      <div className="p-4 border-b border-slate-800/80">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-teal-500 to-cyan-700 flex items-center justify-center shadow-lg shadow-teal-950/50 border border-teal-400/30 shrink-0">
            <GraduationCap className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-bold text-white tracking-tight truncate">
              IO/FURG · Gestão Ambiental
            </div>
            <div className="text-[11px] text-teal-400/90 font-medium truncate">
              Edital nº 21/2026 · Prof. Substituto
            </div>
          </div>
        </div>

        {/* Global progress pill */}
        <div className="mt-4 p-3 rounded-xl bg-[#11192B] border border-slate-800/90">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-slate-400 font-medium">Domínio Geral</span>
            <span className="font-mono font-bold text-teal-300">{overallPct}%</span>
          </div>
          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-teal-500 via-cyan-400 to-amber-400 rounded-full transition-all duration-500"
              style={{ width: `${overallPct}%` }}
            />
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
            <span className="flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-amber-400" />
              {streakDays} {streakDays === 1 ? 'dia seguido' : 'dias seguidos'}
            </span>
            <span className="text-amber-300/90 font-medium">Inscr. até 07/12</span>
          </div>
        </div>
      </div>

      {/* Main Nav */}
      <nav className="p-3 space-y-1">
        <div className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
          Navegação
        </div>
        {navItems.map((item) => {
          const isActive =
            activeView === item.id || (item.id === 'topics' && activeView === 'topic-detail');
          return (
            <button
              key={item.id}
              onClick={() => {
                onNavigate(item.id);
                setMobileOpen(false);
              }}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-all cursor-pointer ${
                isActive
                  ? 'bg-teal-500/15 text-teal-300 border border-teal-500/30 shadow-sm'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60 border border-transparent'
              }`}
            >
              <span className="flex items-center gap-2.5">
                {item.icon}
                {item.label}
              </span>
              {item.badge && (
                <span
                  className={`text-[10px] font-mono px-1.5 py-0.5 rounded-md ${
                    isActive
                      ? 'bg-teal-500/20 text-teal-200'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Quick jump to 9 topics */}
      <div className="flex-1 overflow-y-auto px-3 pb-3">
        <div className="px-2.5 pt-2 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
          Pontos da Prova (01–09)
        </div>
        <div className="space-y-0.5">
          {STUDY_TOPICS.map((topic) => {
            const m = metricsByTopic[topic.id];
            const isSelected = activeView === 'topic-detail' && selectedTopicId === topic.id;
            return (
              <button
                key={topic.id}
                onClick={() => {
                  onNavigate('topic-detail', topic.id);
                  setMobileOpen(false);
                }}
                className={`w-full group flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-left transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-slate-800/90 text-white border border-slate-700/80'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 border border-transparent'
                }`}
              >
                <span className={`w-2 h-2 rounded-full shrink-0 ${statusColor(m.status)}`} />
                <span className="font-mono text-[11px] text-slate-500 shrink-0">
                  P{String(topic.number).padStart(2, '0')}
                </span>
                <span className="text-xs truncate flex-1">{topic.shortTitle}</span>
                <span className="font-mono text-[10px] text-slate-500 group-hover:text-teal-300">
                  {m.overallPct}%
                </span>
                {isSelected && <ChevronRight className="w-3 h-3 text-teal-400 shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Footer Backup / Sync */}
      <div className="p-3 border-t border-slate-800/80 space-y-2 bg-[#0A0F1A]">
        {importFeedback && (
          <div className="text-[11px] text-center py-1 px-2 rounded bg-teal-500/20 text-teal-300 border border-teal-500/30">
            {importFeedback}
          </div>
        )}
        <div className="grid grid-cols-2 gap-1.5">
          <button
            onClick={handleDownloadBackup}
            title="Exportar progresso em JSON para usar em outro dispositivo"
            className="flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-lg bg-slate-800/70 hover:bg-slate-800 text-[11px] text-slate-300 border border-slate-700/70 transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-teal-400" />
            Exportar
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            title="Importar backup JSON do progresso"
            className="flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-lg bg-slate-800/70 hover:bg-slate-800 text-[11px] text-slate-300 border border-slate-700/70 transition cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5 text-amber-400" />
            Importar
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={handleImportFile}
          />
        </div>
        <button
          onClick={() => {
            if (window.confirm('Zerar todo o progresso salvo neste navegador?')) {
              onReset();
            }
          }}
          className="w-full flex items-center justify-center gap-1.5 py-1 text-[11px] text-slate-500 hover:text-rose-400 transition cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
          Reiniciar progresso local
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Header Bar */}
      <div className="lg:hidden fixed top-0 inset-x-0 z-40 h-14 bg-[#0C1220]/95 backdrop-blur-md border-b border-slate-800 flex items-center justify-between px-4">
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setMobileOpen(true)}
            className="p-2 rounded-lg bg-slate-800/80 text-slate-200 hover:bg-slate-700 cursor-pointer"
            aria-label="Abrir menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="text-sm font-bold text-white">IO/FURG · Estudos GA</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => onNavigate('podcasts')}
            className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-300 border border-amber-500/35 active:scale-95 transition cursor-pointer"
          >
            <Headphones className="w-3.5 h-3.5" />
            <span>Áudio</span>
          </button>
          <span className="text-xs font-mono font-bold px-2 py-1 rounded-md bg-teal-500/15 text-teal-300 border border-teal-500/30">
            {overallPct}%
          </span>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="w-72 max-w-[85vw] h-full relative z-10">{sidebarContent}</div>
          <button
            onClick={() => setMobileOpen(false)}
            className="flex-1 bg-black/60 backdrop-blur-xs relative"
            aria-label="Fechar menu"
          >
            <span className="absolute top-3 right-3 p-2 rounded-full bg-slate-900/90 text-slate-200 border border-slate-700">
              <X className="w-5 h-5" />
            </span>
          </button>
        </div>
      )}

      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-72 shrink-0 h-screen sticky top-0">{sidebarContent}</aside>
    </>
  );
};
