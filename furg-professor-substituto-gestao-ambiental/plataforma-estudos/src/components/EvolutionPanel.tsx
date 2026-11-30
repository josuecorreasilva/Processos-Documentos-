import React from 'react';
import { STUDY_TOPICS } from '../data';
import type { TopicMetrics } from '../hooks/useStudyStore';
import type { StudyTopic } from '../types';
import type { AppView } from '../types';

export interface EvolutionStats {
  overallPct: number;
  masteredCount: number;
  totalMinutes: number;
  todayMinutes: number;
  avgQuiz: number;
  rehearsalCount: number;
  streakDays: number;
  recommendedTopic: StudyTopic;
}

interface EvolutionPanelProps {
  stats: EvolutionStats;
  metricsByTopic: Record<string, TopicMetrics>;
  onNavigate: (view: AppView, topicId?: string) => void;
}

function Ring({ value }: { value: number }) {
  const size = 108;
  const stroke = 9;
  const radius = (size - stroke) / 2;
  const circ = 2 * Math.PI * radius;
  const dash = circ * Math.min(100, Math.max(0, value)) / 100;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden>
      <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#1e293b" strokeWidth={stroke} />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="#2dd4bf"
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={`${dash} ${circ - dash}`}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
    </svg>
  );
}

export const EvolutionPanel: React.FC<EvolutionPanelProps> = ({ stats, metricsByTopic, onNavigate }) => {
  const list = STUDY_TOPICS.map((topic) => metricsByTopic[topic.id]);
  const avg = (pick: (m: TopicMetrics) => number) =>
    Math.round(list.reduce((sum, item) => sum + pick(item), 0) / Math.max(1, list.length));

  const funnel = [
    { label: 'Núcleo do plano', value: avg((m) => m.syllabusPct) },
    { label: 'Slides e fala', value: avg((m) => m.slidesPct) },
    { label: 'Flashcards', value: avg((m) => m.flashcardsPct) },
    { label: 'Quiz da banca', value: avg((m) => m.quizPct) },
    { label: 'Ensaio de 45 min', value: avg((m) => m.rehearsalPct) },
  ];

  return (
    <aside className="evolution" aria-label="Evolução do conteúdo">
      <p className="evo-kicker">Evolução do conteúdo</p>
      <div className="evo-ring">
        <Ring value={stats.overallPct} />
        <div>
          <strong>{stats.overallPct}%</strong>
          <span>dos 9 pontos</span>
        </div>
      </div>
      <p className="evo-note">
        Acervo da seleção de Professor Substituto em Gestão Ambiental, IO/FURG, Edital 21/2026.
        O progresso fica neste navegador.
      </p>

      <dl className="evo-stats">
        <div>
          <dt>Minutos</dt>
          <dd>{stats.totalMinutes}</dd>
        </div>
        <div>
          <dt>Hoje</dt>
          <dd>{stats.todayMinutes}</dd>
        </div>
        <div>
          <dt>Quiz</dt>
          <dd>{stats.avgQuiz}%</dd>
        </div>
        <div>
          <dt>Ensaios</dt>
          <dd>{stats.rehearsalCount}</dd>
        </div>
      </dl>

      <h2>Funil da preparação</h2>
      <ul className="evo-funnel">
        {funnel.map((step, index) => (
          <li key={step.label} style={{ width: `${100 - index * 8}%` }}>
            <span>{step.label}</span>
            <b>{step.value}%</b>
            <i style={{ width: `${step.value}%` }} />
          </li>
        ))}
      </ul>

      <h2>Pontos</h2>
      <ul className="evo-points">
        {STUDY_TOPICS.map((topic) => {
          const metrics = metricsByTopic[topic.id];
          return (
            <li key={topic.id}>
              <button type="button" onClick={() => onNavigate('topic-detail', topic.id)}>
                <span>
                  {String(topic.number).padStart(2, '0')} {topic.shortTitle}
                </span>
                <b>{metrics.overallPct}%</b>
              </button>
              <i style={{ width: `${metrics.overallPct}%` }} />
            </li>
          );
        })}
      </ul>

      <button
        type="button"
        className="evo-next"
        onClick={() => onNavigate('topic-detail', stats.recommendedTopic.id)}
      >
        Continuar pelo ponto mais aberto
        <strong>{stats.recommendedTopic.shortTitle}</strong>
      </button>
      <p className="evo-foot">
        {stats.masteredCount} ponto{stats.masteredCount === 1 ? '' : 's'} em domínio alto
        {stats.streakDays > 0 ? ` · ${stats.streakDays} dia${stats.streakDays === 1 ? '' : 's'} seguido${stats.streakDays === 1 ? '' : 's'}` : ''}
      </p>
    </aside>
  );
};
