import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import {
  Target,
  Award,
  Clock,
  Flame,
  ArrowRight,
  AlertTriangle,
  Play,
  Sparkles,
  CheckCircle2,
  BookOpen,
  Headphones,
  Radio,
} from 'lucide-react';
import { STUDY_TOPICS, ACTION_CHECKLIST, AUDIO_TRACKS } from '../data';
import { useAudioPlayer } from '../context/AudioPlayerContext';
import type { AppView, StudyStoreData, StudyTopic } from '../types';
import type { TopicMetrics } from '../hooks/useStudyStore';

interface DashboardViewProps {
  data: StudyStoreData;
  metricsByTopic: Record<string, TopicMetrics>;
  globalStats: {
    overallPct: number;
    masteredCount: number;
    readyOrMasteredCount: number;
    totalMinutes: number;
    todayMinutes: number;
    avgQuiz: number;
    rehearsalCount: number;
    streakDays: number;
    recommendedTopic: StudyTopic;
  };
  onNavigate: (view: AppView, topicId?: string) => void;
}

const BLOCK_COLORS = ['#14B8A6', '#38BDF8', '#E2B04A'];

export const DashboardView: React.FC<DashboardViewProps> = ({
  data,
  metricsByTopic,
  globalStats,
  onNavigate,
}) => {
  const { playTrack, setAutoAdvance } = useAudioPlayer();
  const recommendedPodcast = AUDIO_TRACKS.find(
    (t) => t.topicId === globalStats.recommendedTopic.id && t.format === 'podcast',
  );
  // 1. Radar data across all 9 topics
  const radarData = useMemo(
    () =>
      STUDY_TOPICS.map((t) => ({
        subject: `P${String(t.number).padStart(2, '0')}`,
        fullName: t.shortTitle,
        domínio: metricsByTopic[t.id].overallPct,
        meta: 85,
      })),
    [metricsByTopic],
  );

  // 2. Stacked breakdown bar data per topic
  const breakdownData = useMemo(
    () =>
      STUDY_TOPICS.map((t) => {
        const m = metricsByTopic[t.id];
        return {
          id: t.id,
          name: `P${String(t.number).padStart(2, '0')}`,
          shortTitle: t.shortTitle,
          Conteúdo: Math.round(m.syllabusPct * 0.25),
          Slides: Math.round(m.slidesPct * 0.2),
          Flashcards: Math.round(m.flashcardsPct * 0.2),
          Quiz: Math.round(m.quizPct * 0.2),
          Ensaio: Math.round(m.rehearsalPct * 0.15),
          total: m.overallPct,
        };
      }),
    [metricsByTopic],
  );

  // 3. Thematic Blocks progress
  const blockStats = useMemo(() => {
    const blocks = [
      { id: 'A', name: 'Bloco A · Extensão & EA', topics: STUDY_TOPICS.filter((t) => t.blockId === 'A') },
      { id: 'B', name: 'Bloco B · Gestão & Conflitos', topics: STUDY_TOPICS.filter((t) => t.blockId === 'B') },
      { id: 'C', name: 'Bloco C · Saberes & Energia', topics: STUDY_TOPICS.filter((t) => t.blockId === 'C') },
    ];
    return blocks.map((b, idx) => {
      const avg = Math.round(
        b.topics.reduce((acc, t) => acc + metricsByTopic[t.id].overallPct, 0) / b.topics.length,
      );
      return {
        name: b.name,
        short: `Bloco ${b.id}`,
        value: Math.max(avg, 2), // visual floor so donut shows slice even at 0%
        realPct: avg,
        color: BLOCK_COLORS[idx],
      };
    });
  }, [metricsByTopic]);

  // 4. Last 14 days study activity (AreaChart)
  const activity14Days = useMemo(() => {
    const byDate: Record<string, number> = {};
    for (const s of data.sessions) {
      byDate[s.dateKey] = (byDate[s.dateKey] ?? 0) + s.minutes;
    }
    const arr = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
        d.getDate(),
      ).padStart(2, '0')}`;
      arr.push({
        date: `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`,
        minutos: byDate[key] ?? 0,
      });
    }
    return arr;
  }, [data.sessions]);

  const checklistDone = ACTION_CHECKLIST.filter((a) => data.actionChecklist[a.id]).length;
  const eligibilityChecked = Boolean(data.actionChecklist['act-1']);
  const dailyGoalPct = Math.min(100, Math.round((globalStats.todayMinutes / data.dailyGoalMinutes) * 100));

  const formatHoursMins = (mins: number) => {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return h > 0 ? `${h}h ${m}m` : `${m} min`;
  };

  return (
    <div className="space-y-6">
      {/* Urgent Edital Eligibility Alert Banner */}
      {!eligibilityChecked && (
        <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/15 via-amber-900/20 to-[#11192B] border border-amber-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-amber-500/20 text-amber-300 shrink-0 mt-0.5">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-mono font-bold uppercase tracking-wider text-amber-300">
                Ação Prioritária · Inscrições até 07/12/2026
              </div>
              <p className="text-sm text-slate-200 mt-0.5">
                Confirmar por escrito junto ao IO/FURG (<span className="font-mono text-amber-200">docadm@furg.br</span>) a aceitação da graduação em{' '}
                <strong className="text-white">Tecnologia em Saneamento Ambiental</strong> para o item 1.2 do Edital nº 21/2026.
              </p>
            </div>
          </div>
          <button
            onClick={() => onNavigate('action-plan')}
            className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 text-xs font-semibold border border-amber-400/40 transition cursor-pointer"
          >
            Ver Modelo de E-mail
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Hero Header + Smart Next Step */}
      <div className="p-6 rounded-2xl bg-gradient-to-br from-[#0F2A44]/80 via-[#11192B] to-[#0D1320] border border-slate-800/90 relative overflow-hidden">
        <div className="absolute -right-12 -top-12 w-56 h-56 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-[11px] font-mono font-semibold text-teal-300 bg-teal-500/10 border border-teal-500/25 px-2.5 py-1 rounded-full">
              <Sparkles className="w-3.5 h-3.5" />
              Centro de Preparação · Prova Didática & Títulos IO/FURG
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Painel de Domínio dos 9 Pontos
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Acompanhe em tempo real seu domínio teórico, revisão dos slides no padrão da apresentação, retenção em flashcards, desempenho nas arguições da banca e ensaios cronometrados de 45 minutos.
            </p>
          </div>

          {/* Recommended Next Step Card */}
          <div className="p-4 rounded-xl bg-[#0A101D]/90 border border-slate-700/80 lg:w-80 shrink-0 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-teal-400">
                Próximo Passo Sugerido
              </span>
              <span className="font-mono text-xs text-amber-300">
                {metricsByTopic[globalStats.recommendedTopic.id].overallPct}% domínio
              </span>
            </div>
            <div>
              <div className="text-sm font-bold text-white">
                Ponto {String(globalStats.recommendedTopic.number).padStart(2, '0')} —{' '}
                {globalStats.recommendedTopic.shortTitle}
              </div>
              <div className="text-xs text-slate-400 mt-0.5 line-clamp-2">
                {globalStats.recommendedTopic.title}
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => onNavigate('topic-detail', globalStats.recommendedTopic.id)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs transition cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5" />
                Estudar
              </button>
              {recommendedPodcast && (
                <button
                  onClick={() => {
                    setAutoAdvance(true);
                    playTrack(recommendedPodcast);
                  }}
                  title="Ouvir Podcast comentado deste ponto"
                  className="inline-flex items-center justify-center gap-1 px-3 py-2.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 font-bold text-xs border border-amber-500/35 transition cursor-pointer"
                >
                  <Headphones className="w-3.5 h-3.5" />
                  Ouvir
                </button>
              )}
              <button
                onClick={() => onNavigate('rehearsal', globalStats.recommendedTopic.id)}
                className="inline-flex items-center justify-center gap-1 px-3 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 font-semibold text-xs border border-slate-700 transition cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 text-amber-400" />
                45m
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile-First Podcast & Audio-Aula Quick Banner */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-[#131F36] via-[#11192B] to-[#0E182A] border border-teal-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-teal-500/15 border border-teal-500/35 flex items-center justify-center text-teal-300 shrink-0">
            <Radio className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs sm:text-sm font-bold text-white">
                Estúdio Móvel · Podcasts & Áudio-Aulas
              </span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-teal-500/15 text-teal-300 border border-teal-500/30">
                {data.listenedAudioIds.length}/{AUDIO_TRACKS.length}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              18 faixas em PT-BR (Podcasts em dupla + Áudio-Aulas solo) para ouvir no celular com tela bloqueada.
            </p>
          </div>
        </div>
        <button
          onClick={() => onNavigate('podcasts')}
          className="shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs transition active:scale-95 cursor-pointer"
        >
          <Headphones className="w-4 h-4" />
          Abrir Podcasts
        </button>
      </div>

      {/* 4 Executive KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-[#11192B] border border-slate-800/90 hover:border-teal-500/30 transition">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Progresso Global</span>
            <Target className="w-4 h-4 text-teal-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold font-mono text-white">
              {globalStats.overallPct}%
            </span>
            <span className="text-xs text-teal-400 font-medium">
              {globalStats.readyOrMasteredCount}/9 prontos
            </span>
          </div>
          <div className="mt-3 w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-teal-500 to-cyan-400 rounded-full transition-all duration-500"
              style={{ width: `${globalStats.overallPct}%` }}
            />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#11192B] border border-slate-800/90 hover:border-cyan-500/30 transition">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Média Simulados Banca</span>
            <Award className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold font-mono text-white">
              {globalStats.avgQuiz}%
            </span>
            <span className="text-xs text-slate-400">meta ≥ 80%</span>
          </div>
          <div className="mt-3 text-[11px] text-slate-400">
            {globalStats.rehearsalCount}{' '}
            {globalStats.rehearsalCount === 1 ? 'ensaio cronometrado' : 'ensaios cronometrados'}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#11192B] border border-slate-800/90 hover:border-amber-500/30 transition">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Tempo Acumulado & Meta</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold font-mono text-white">
              {formatHoursMins(globalStats.totalMinutes)}
            </span>
            <span className="text-xs text-amber-300 font-mono">
              hoje: {globalStats.todayMinutes}m
            </span>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-amber-400 rounded-full transition-all duration-500"
                style={{ width: `${dailyGoalPct}%` }}
              />
            </div>
            <span className="text-[10px] font-mono text-slate-400">{dailyGoalPct}%</span>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#11192B] border border-slate-800/90 hover:border-emerald-500/30 transition">
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium">
            <span>Sequência & Edital</span>
            <Flame className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold font-mono text-white">
              {globalStats.streakDays}d
            </span>
            <span className="text-xs text-emerald-400">consistência</span>
          </div>
          <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
            <span className="flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              Checklist Edital: {checklistDone}/{ACTION_CHECKLIST.length}
            </span>
          </div>
        </div>
      </div>

      {/* Main Charts Row 1: Radar + Stacked Breakdown by Point */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Radar Chart (9 Topics Mastery Map) */}
        <div className="xl:col-span-5 p-5 rounded-2xl bg-[#11192B] border border-slate-800/90 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-sm font-bold text-white">Mapa de Competências (Pontos 01–09)</h2>
              <p className="text-xs text-slate-400">Comparação do domínio atual frente à meta de 85%</p>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-teal-500/15 text-teal-300 border border-teal-500/30">
              RADAR
            </span>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="74%">
                <PolarGrid stroke="#1E293B" />
                <PolarAngleAxis
                  dataKey="subject"
                  tick={{ fill: '#94A3B8', fontSize: 12, fontFamily: 'JetBrains Mono' }}
                />
                <PolarRadiusAxis
                  angle={90}
                  domain={[0, 100]}
                  tick={{ fill: '#475569', fontSize: 10 }}
                  axisLine={false}
                />
                <Radar
                  name="Meta (85%)"
                  dataKey="meta"
                  stroke="#E2B04A"
                  strokeDasharray="4 4"
                  fill="#E2B04A"
                  fillOpacity={0.07}
                />
                <Radar
                  name="Domínio Atual (%)"
                  dataKey="domínio"
                  stroke="#14B8A6"
                  strokeWidth={2.5}
                  fill="#14B8A6"
                  fillOpacity={0.32}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0B1120',
                    borderColor: '#334155',
                    borderRadius: '12px',
                    fontSize: '12px',
                    color: '#F1F5F9',
                  }}
                  formatter={(value: number, name: string) => [`${value}%`, name]}
                  labelFormatter={(label) => {
                    const found = radarData.find((d) => d.subject === label);
                    return found ? `${label} · ${found.fullName}` : label;
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Stacked Progress Bar Chart across the 9 topics */}
        <div className="xl:col-span-7 p-5 rounded-2xl bg-[#11192B] border border-slate-800/90 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-sm font-bold text-white">Composição do Progresso por Ponto</h2>
              <p className="text-xs text-slate-400">
                Pesos: Conteúdo 25% · Slides 20% · Flashcards 20% · Quiz 20% · Ensaio 15% (clique na barra para abrir)
              </p>
            </div>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={breakdownData}
                margin={{ top: 8, right: 12, left: -16, bottom: 4 }}
                onClick={(state) => {
                  const payload = state?.activePayload?.[0]?.payload;
                  if (payload?.id) onNavigate('topic-detail', payload.id);
                }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#94A3B8', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                  axisLine={{ stroke: '#1E293B' }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fill: '#64748B', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  unit="%"
                />
                <Tooltip
                  cursor={{ fill: 'rgba(148,163,184,0.08)' }}
                  contentStyle={{
                    backgroundColor: '#0B1120',
                    borderColor: '#334155',
                    borderRadius: '12px',
                    fontSize: '12px',
                    color: '#F1F5F9',
                  }}
                  labelFormatter={(label) => {
                    const found = breakdownData.find((d) => d.name === label);
                    return found ? `${label} — ${found.shortTitle} (${found.total}%)` : label;
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                <Bar dataKey="Conteúdo" stackId="a" fill="#14B8A6" radius={[0, 0, 0, 0]} className="cursor-pointer" />
                <Bar dataKey="Slides" stackId="a" fill="#38BDF8" className="cursor-pointer" />
                <Bar dataKey="Flashcards" stackId="a" fill="#A78BFA" className="cursor-pointer" />
                <Bar dataKey="Quiz" stackId="a" fill="#F59E0B" className="cursor-pointer" />
                <Bar dataKey="Ensaio" stackId="a" fill="#10B981" radius={[4, 4, 0, 0]} className="cursor-pointer" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Charts Row 2: 14-Day Study Activity AreaChart + Thematic Blocks Donut */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-7 p-5 rounded-2xl bg-[#11192B] border border-slate-800/90">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-sm font-bold text-white">Ritmo Diário de Estudos (Últimos 14 dias)</h2>
              <p className="text-xs text-slate-400">Minutos acumulados em leitura, slides, flashcards, simulados e ensaios</p>
            </div>
            <span className="font-mono text-xs text-teal-300">Meta: {data.dailyGoalMinutes} min/dia</span>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={activity14Days} margin={{ top: 8, right: 10, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="studyGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#14B8A6" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#14B8A6" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                <XAxis
                  dataKey="date"
                  tick={{ fill: '#64748B', fontSize: 10, fontFamily: 'JetBrains Mono' }}
                  axisLine={{ stroke: '#1E293B' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#64748B', fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                  unit="m"
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0B1120',
                    borderColor: '#334155',
                    borderRadius: '12px',
                    fontSize: '12px',
                    color: '#F1F5F9',
                  }}
                  formatter={(v: number) => [`${v} min`, 'Tempo estudado']}
                />
                <Area
                  type="monotone"
                  dataKey="minutos"
                  stroke="#14B8A6"
                  strokeWidth={2.5}
                  fill="url(#studyGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Thematic Blocks Summary */}
        <div className="xl:col-span-5 p-5 rounded-2xl bg-[#11192B] border border-slate-800/90 flex flex-col justify-between">
          <div>
            <h2 className="text-sm font-bold text-white">Equilíbrio por Bloco Temático</h2>
            <p className="text-xs text-slate-400">Média de domínio nos 3 eixos da prova</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 items-center gap-3 my-2">
            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={blockStats}
                    dataKey="value"
                    nameKey="short"
                    cx="50%"
                    cy="50%"
                    innerRadius={44}
                    outerRadius={68}
                    paddingAngle={4}
                    stroke="none"
                  >
                    {blockStats.map((entry, idx) => (
                      <Cell key={idx} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0B1120',
                      borderColor: '#334155',
                      borderRadius: '10px',
                      fontSize: '12px',
                      color: '#F1F5F9',
                    }}
                    formatter={(_v: number, _n: string, item: { payload?: { realPct?: number; name?: string } }) => [
                      `${item?.payload?.realPct ?? 0}%`,
                      item?.payload?.name ?? '',
                    ]}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-3">
              {blockStats.map((b) => (
                <div key={b.short} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 text-slate-200 font-medium">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: b.color }} />
                      {b.short}
                    </span>
                    <span className="font-mono font-bold text-white">{b.realPct}%</span>
                  </div>
                  <div className="text-[11px] text-slate-400 pl-4">{b.name.split('· ')[1]}</div>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={() => onNavigate('topics')}
            className="w-full py-2 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-xs font-semibold text-teal-300 border border-slate-700/80 transition cursor-pointer"
          >
            Abrir Trilha Completa dos 9 Pontos →
          </button>
        </div>
      </div>

      {/* Quick Matrix of all 9 Topics */}
      <div className="p-5 rounded-2xl bg-[#11192B] border border-slate-800/90">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-sm font-bold text-white">Matriz Rápida de Prontidão (01–09)</h2>
            <p className="text-xs text-slate-400">Clique em qualquer ponto para abrir plano de aula, slides, flashcards e quiz</p>
          </div>
          <button
            onClick={() => onNavigate('rehearsal')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-500/15 hover:bg-teal-500/25 text-teal-300 text-xs font-semibold border border-teal-500/30 transition cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            Sortear Ponto para Ensaio
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {STUDY_TOPICS.map((topic) => {
            const m = metricsByTopic[topic.id];
            const badgeStyle =
              m.status === 'mastered'
                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                : m.status === 'ready'
                ? 'bg-teal-500/15 text-teal-300 border-teal-500/30'
                : m.status === 'in-progress'
                ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                : 'bg-slate-800 text-slate-400 border-slate-700';
            const badgeText =
              m.status === 'mastered'
                ? 'Dominado'
                : m.status === 'ready'
                ? 'Pronto p/ Banca'
                : m.status === 'in-progress'
                ? 'Em Estudo'
                : 'Não Iniciado';

            return (
              <button
                key={topic.id}
                onClick={() => onNavigate('topic-detail', topic.id)}
                className="group p-3.5 rounded-xl bg-[#0D1424] hover:bg-[#131D33] border border-slate-800 hover:border-teal-500/40 text-left transition cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="font-mono text-xs font-bold text-teal-400">
                    PONTO {String(topic.number).padStart(2, '0')}
                  </span>
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${badgeStyle}`}>
                    {badgeText}
                  </span>
                </div>
                <div className="text-sm font-semibold text-white group-hover:text-teal-200 transition line-clamp-1">
                  {topic.shortTitle}
                </div>
                <div className="mt-2.5 flex items-center gap-2">
                  <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-teal-500 to-cyan-400 rounded-full transition-all duration-500"
                      style={{ width: `${m.overallPct}%` }}
                    />
                  </div>
                  <span className="font-mono text-xs font-bold text-slate-300">{m.overallPct}%</span>
                </div>
                <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500 font-mono">
                  <span>Quiz: {m.quizPct}%</span>
                  <span>Slides: {m.slidesPct}%</span>
                  <span>
                    Ensaio:{' '}
                    {m.bestRehearsalSec
                      ? `${Math.floor(m.bestRehearsalSec / 60)}m`
                      : '—'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
