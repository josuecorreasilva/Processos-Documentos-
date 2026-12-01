import React, { useEffect, useRef, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Shuffle,
  Save,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Sparkles,
} from 'lucide-react';
import { STUDY_TOPICS } from '../data';
import { SlidePreviewCard } from './SlidePreviewCard';
import type { RehearsalRecord } from '../types';
import type { TopicMetrics } from '../hooks/useStudyStore';

interface RehearsalViewProps {
  initialTopicId?: string;
  rehearsals: RehearsalRecord[];
  metricsByTopic: Record<string, TopicMetrics>;
  onSaveRehearsal: (topicId: string, durationSeconds: number, notes?: string) => void;
}

export const RehearsalView: React.FC<RehearsalViewProps> = ({
  initialTopicId,
  rehearsals,
  metricsByTopic,
  onSaveRehearsal,
}) => {
  const [selectedId, setSelectedId] = useState(initialTopicId || STUDY_TOPICS[0].id);
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  const [slideIdx, setSlideIdx] = useState(0);
  const [rehearsalNote, setRehearsalNote] = useState('');
  const [savedBanner, setSavedBanner] = useState(false);
  const [isDrawing, setIsDrawing] = useState(false);

  const timerRef = useRef<number | null>(null);
  const topic = STUDY_TOPICS.find((t) => t.id === selectedId) ?? STUDY_TOPICS[0];

  useEffect(() => {
    if (initialTopicId) {
      setSelectedId(initialTopicId);
      setSlideIdx(0);
    }
  }, [initialTopicId]);

  useEffect(() => {
    if (running) {
      timerRef.current = window.setInterval(() => {
        setSeconds((s) => s + 1);
      }, 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [running]);

  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  const formatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  const pctOf50 = Math.min(100, (seconds / 3000) * 100);

  // Official FURG COEPEA 310/2025 time zone indicator
  const zone =
    seconds === 0
      ? {
          label: 'Pronto para iniciar',
          desc: 'Meta ideal: 42 a 47 minutos (mínimo eliminatório 25 min · teto 50 min)',
          color: 'text-slate-300',
          bar: 'bg-slate-600',
          border: 'border-slate-700',
        }
      : mins < 25
      ? {
          label: 'Zona de Corte (< 25 min)',
          desc: 'ATENÇÃO: encerrar abaixo de 25 min resulta em nota ZERO pela Res. COEPEA 310/2025.',
          color: 'text-rose-400',
          bar: 'bg-rose-500',
          border: 'border-rose-500/40',
        }
      : mins < 40
      ? {
          label: 'Zona Segura · Em Desenvolvimento (25–40 min)',
          desc: 'Acima do corte eliminatório. Continue desenvolvendo o estudo de caso até a zona ideal.',
          color: 'text-amber-300',
          bar: 'bg-amber-400',
          border: 'border-amber-500/40',
        }
      : mins <= 47
      ? {
          label: 'ZONA VERDE IDEAL (40–47 min)',
          desc: 'Excelente janela para síntese final, mensagens-chave e agradecimento à banca!',
          color: 'text-emerald-400',
          bar: 'bg-emerald-400',
          border: 'border-emerald-500/50',
        }
      : mins <= 50
      ? {
          label: 'Reta Final (48–50 min) — Encerre agora!',
          desc: 'Faltam poucos segundos para o limite regimental de 50 minutos.',
          color: 'text-orange-400',
          bar: 'bg-orange-500',
          border: 'border-orange-500/50',
        }
      : {
          label: 'TETO EXCEDIDO (> 50 min)',
          desc: 'Limite máximo de 50 minutos ultrapassado. Ajuste o ritmo de fala para caber em 45 min.',
          color: 'text-rose-400',
          bar: 'bg-rose-600',
          border: 'border-rose-600/60',
        };

  const handleDrawPoint = (prioritizeWeak: boolean) => {
    setIsDrawing(true);
    setRunning(false);
    setSeconds(0);
    setSlideIdx(0);
    let pool = STUDY_TOPICS;
    if (prioritizeWeak) {
      const sorted = [...STUDY_TOPICS].sort(
        (a, b) => metricsByTopic[a.id].overallPct - metricsByTopic[b.id].overallPct,
      );
      pool = sorted.slice(0, 4);
    }
    let ticks = 0;
    const interval = window.setInterval(() => {
      const rand = STUDY_TOPICS[Math.floor(Math.random() * STUDY_TOPICS.length)];
      setSelectedId(rand.id);
      ticks += 1;
      if (ticks > 12) {
        clearInterval(interval);
        const finalPick = pool[Math.floor(Math.random() * pool.length)];
        setSelectedId(finalPick.id);
        setIsDrawing(false);
      }
    }, 70);
  };

  const handleFinishAndSave = () => {
    if (seconds < 10) return;
    setRunning(false);
    onSaveRehearsal(topic.id, seconds, rehearsalNote.trim() || undefined);
    setRehearsalNote('');
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 3500);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-mono font-bold uppercase tracking-wider text-amber-400">
            Modo Prova Didática · Res. COEPEA/FURG nº 310/2025
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-0.5">
            Simulador de Sorteio & Ensaio Cronometrado (45 min)
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Treine em condições reais de banca com os slides e roteiro de fala sincronizados. Todo ensaio salvo alimenta seus gráficos de prontidão.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => handleDrawPoint(false)}
            disabled={isDrawing}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs transition cursor-pointer"
          >
            <Shuffle className={`w-4 h-4 ${isDrawing ? 'animate-spin' : ''}`} />
            Sortear Ponto (1–9)
          </button>
          <button
            onClick={() => handleDrawPoint(true)}
            disabled={isDrawing}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 font-semibold text-xs border border-amber-500/35 transition cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            Sortear Mais Fracos
          </button>
        </div>
      </div>

      {savedBanner && (
        <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-200 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          Ensaio registrado com sucesso! Seu progresso foi atualizado nos gráficos do Painel.
        </div>
      )}

      {/* Timer Console + Topic Selector */}
      <div className={`p-5 rounded-2xl bg-[#11192B] border transition ${zone.border}`}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          {/* Topic Picker */}
          <div className="lg:col-span-5 space-y-2">
            <label className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400">
              Ponto Selecionado para o Ensaio
            </label>
            <select
              value={selectedId}
              onChange={(e) => {
                setSelectedId(e.target.value);
                setSlideIdx(0);
              }}
              className="w-full p-2.5 rounded-xl bg-[#0A101D] border border-slate-700 text-sm text-white font-semibold focus:outline-none focus:border-teal-500"
            >
              {STUDY_TOPICS.map((t) => (
                <option key={t.id} value={t.id}>
                  Ponto {String(t.number).padStart(2, '0')} — {t.shortTitle}
                </option>
              ))}
            </select>
            <div className={`text-xs font-semibold ${zone.color}`}>{zone.label}</div>
            <p className="text-xs text-slate-400">{zone.desc}</p>
          </div>

          {/* Big Digital Clock */}
          <div className="lg:col-span-4 text-center">
            <div className={`text-5xl sm:text-6xl font-mono font-extrabold tracking-tight ${zone.color}`}>
              {formatted}
            </div>
            <div className="mt-2 flex items-center justify-center gap-3 text-[11px] font-mono text-slate-500">
              <span>Corte: 25:00</span>
              <span>·</span>
              <span className="text-emerald-400">Meta: 45:00</span>
              <span>·</span>
              <span className="text-rose-400">Teto: 50:00</span>
            </div>
          </div>

          {/* Controls */}
          <div className="lg:col-span-3 flex flex-col gap-2">
            <div className="flex gap-2">
              <button
                onClick={() => setRunning((r) => !r)}
                className={`flex-1 inline-flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold text-sm transition cursor-pointer ${
                  running
                    ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                    : 'bg-teal-500 hover:bg-teal-400 text-slate-950'
                }`}
              >
                {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                {running ? 'Pausar' : seconds > 0 ? 'Retomar' : 'Iniciar'}
              </button>
              <button
                onClick={() => {
                  setRunning(false);
                  setSeconds(0);
                }}
                title="Zerar cronômetro"
                className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
            <button
              disabled={seconds < 10}
              onClick={handleFinishAndSave}
              className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 disabled:opacity-40 text-emerald-300 text-xs font-bold border border-emerald-500/35 transition cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              Finalizar e Registrar Ensaio
            </button>
          </div>
        </div>

        {/* Visual 0–50 min Zone Timeline Bar */}
        <div className="mt-5">
          <div className="relative h-3 w-full rounded-full bg-slate-900 overflow-hidden border border-slate-800">
            {/* Reference zones background */}
            <div className="absolute inset-y-0 left-0 w-[50%] bg-rose-500/15" />
            <div className="absolute inset-y-0 left-[50%] w-[30%] bg-amber-400/15" />
            <div className="absolute inset-y-0 left-[80%] w-[14%] bg-emerald-400/25" />
            <div className="absolute inset-y-0 left-[94%] w-[6%] bg-orange-500/25" />
            {/* Live progress bar */}
            <div
              className={`relative h-full transition-all duration-300 ${zone.bar}`}
              style={{ width: `${pctOf50}%` }}
            />
          </div>
          <div className="flex justify-between text-[10px] font-mono text-slate-500 mt-1">
            <span>0m</span>
            <span className="text-rose-400">25m (mín.)</span>
            <span className="text-emerald-400">40–47m (ideal)</span>
            <span className="text-orange-400">50m (teto)</span>
          </div>
        </div>
      </div>

      {/* Synchronized Live Slide Deck */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            Deck do Ponto {String(topic.number).padStart(2, '0')} — Modo Apresentação
          </h2>
          <div className="flex items-center gap-2">
            <button
              disabled={slideIdx === 0}
              onClick={() => setSlideIdx((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-xs font-semibold text-white cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              Anterior
            </button>
            <span className="font-mono text-xs text-slate-300">
              {slideIdx + 1} / {topic.slides.length}
            </span>
            <button
              disabled={slideIdx === topic.slides.length - 1}
              onClick={() => setSlideIdx((i) => Math.min(topic.slides.length - 1, i + 1))}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-teal-500 hover:bg-teal-400 disabled:opacity-40 text-xs font-bold text-slate-950 cursor-pointer"
            >
              Próximo
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <SlidePreviewCard
          topic={topic}
          slide={topic.slides[slideIdx]}
          slideIndex={slideIdx}
          totalSlides={topic.slides.length}
          showNotes={true}
          compact={true}
        />

        <div className="p-4 rounded-xl bg-[#11192B] border border-slate-800 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
          <input
            type="text"
            value={rehearsalNote}
            onChange={(e) => setRehearsalNote(e.target.value)}
            placeholder="Anotação rápida deste ensaio (ex.: 'corri no slide 6, detalhar mais estudo de caso')..."
            className="flex-1 px-3.5 py-2 rounded-lg bg-[#0A101D] border border-slate-800 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-teal-500"
          />
        </div>
      </div>

      {/* Rehearsal History */}
      <div className="p-5 rounded-2xl bg-[#11192B] border border-slate-800/90">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Clock className="w-4 h-4 text-teal-400" />
            Histórico de Ensaios Registrados ({rehearsals.length})
          </h2>
        </div>

        {rehearsals.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-500 border border-dashed border-slate-800 rounded-xl">
            Nenhum ensaio cronometrado registrado ainda. Inicie o cronômetro acima e clique em "Finalizar e Registrar Ensaio" ao concluir.
          </div>
        ) : (
          <div className="space-y-2">
            {rehearsals.slice(0, 10).map((r) => {
              const t = STUDY_TOPICS.find((x) => x.id === r.topicId);
              const rm = Math.floor(r.durationSeconds / 60);
              const rs = r.durationSeconds % 60;
              const ideal = rm >= 40 && rm <= 48;
              const danger = rm < 25 || rm > 50;
              return (
                <div
                  key={r.id}
                  className="p-3 rounded-xl bg-[#0B1221] border border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold text-teal-400">
                      P{String(t?.number ?? 0).padStart(2, '0')}
                    </span>
                    <div>
                      <div className="font-semibold text-white">{t?.shortTitle}</div>
                      {r.notes && <div className="text-slate-400 text-[11px]">{r.notes}</div>}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`font-mono font-bold px-2.5 py-1 rounded-lg border inline-flex items-center gap-1 ${
                        ideal
                          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                          : danger
                          ? 'bg-rose-500/15 text-rose-300 border-rose-500/35'
                          : 'bg-amber-500/15 text-amber-300 border-amber-500/35'
                      }`}
                    >
                      {danger && <AlertTriangle className="w-3 h-3" />}
                      {String(rm).padStart(2, '0')}:{String(rs).padStart(2, '0')}
                    </span>
                    <span className="font-mono text-[11px] text-slate-500">
                      {new Date(r.dateISO).toLocaleDateString('pt-BR')}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
