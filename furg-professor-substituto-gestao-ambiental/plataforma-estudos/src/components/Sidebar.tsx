import React, { useRef, useState } from 'react';
import {
  LayoutDashboard,
  Map,
  Timer,
  ClipboardCheck,
  Headphones,
  Download,
  Upload,
  RotateCcw,
} from 'lucide-react';
import { STUDY_TOPICS } from '../data';
import type { AppView } from '../types';
import type { TopicMetrics } from '../hooks/useStudyStore';

interface SidebarProps {
  activeView: AppView;
  selectedTopicId: string;
  onNavigate: (view: AppView, topicId?: string) => void;
  overallPct: number;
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
  metricsByTopic,
  onExportJSON,
  onImportJSON,
  onReset,
}) => {
  const [feedback, setFeedback] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const downloadBackup = () => {
    const json = onExportJSON();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `progresso-furg-ga-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = onImportJSON(String(reader.result ?? ''));
      setFeedback(ok ? 'Progresso restaurado' : 'Arquivo inválido');
      setTimeout(() => setFeedback(null), 2500);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const itemClass = (active: boolean) =>
    `rail-btn ${active ? 'rail-btn-active' : ''}`;

  return (
    <aside className="rail" aria-label="Conteúdos da vaga">
      <div className="rail-brand" title="Acervo independente da seleção IO/FURG">
        <span>IO</span>
      </div>

      <nav className="rail-nav">
        <button
          type="button"
          className={itemClass(activeView === 'dashboard')}
          onClick={() => onNavigate('dashboard')}
        >
          <LayoutDashboard className="w-5 h-5" />
          <span>Painel</span>
          <em className="rail-flyout">
            <strong>Painel do aluno</strong>
            Evolução geral da preparação para a prova didática.
          </em>
        </button>
        <button
          type="button"
          className={itemClass(activeView === 'topics')}
          onClick={() => onNavigate('topics')}
        >
          <Map className="w-5 h-5" />
          <span>Roteiro</span>
          <em className="rail-flyout">
            <strong>Roteiro dos 9 pontos</strong>
            Blocos A, B e C do sorteio da prova didática.
          </em>
        </button>

        <div className="rail-rule" />

        {STUDY_TOPICS.map((topic) => {
          const metrics = metricsByTopic[topic.id];
          const active = activeView === 'topic-detail' && selectedTopicId === topic.id;
          return (
            <button
              key={topic.id}
              type="button"
              className={itemClass(active)}
              onClick={() => onNavigate('topic-detail', topic.id)}
            >
              <b>{String(topic.number).padStart(2, '0')}</b>
              <span>
                {
                  ['Extensão', 'Educação', 'Políticas', 'Setores', 'Ferramentas', 'Conflitos', 'Saberes', 'Território', 'Energia'][
                    topic.number - 1
                  ]
                }
              </span>
              <i style={{ width: `${metrics.overallPct}%` }} />
              <em className="rail-flyout">
                <strong>
                  Ponto {String(topic.number).padStart(2, '0')} · {metrics.overallPct}%
                </strong>
                {topic.shortTitle}
                <small>{topic.disciplina}</small>
              </em>
            </button>
          );
        })}

        <div className="rail-rule" />

        <button
          type="button"
          className={itemClass(activeView === 'podcasts')}
          onClick={() => onNavigate('podcasts', selectedTopicId)}
        >
          <Headphones className="w-5 h-5" />
          <span>Áudios</span>
          <em className="rail-flyout">
            <strong>Podcasts de fixação</strong>
            Um episódio longo por ponto, com o conteúdo e a ficha.
          </em>
        </button>
        <button
          type="button"
          className={itemClass(activeView === 'rehearsal')}
          onClick={() => onNavigate('rehearsal', selectedTopicId)}
        >
          <Timer className="w-5 h-5" />
          <span>Ensaio</span>
          <em className="rail-flyout">
            <strong>Ensaio de 45 min</strong>
            Sorteio do ponto e cronômetro da prova didática.
          </em>
        </button>
        <button
          type="button"
          className={itemClass(activeView === 'action-plan')}
          onClick={() => onNavigate('action-plan')}
        >
          <ClipboardCheck className="w-5 h-5" />
          <span>Edital</span>
          <em className="rail-flyout">
            <strong>Plano do certame</strong>
            Prazos, banca, títulos e checklist da inscrição.
          </em>
        </button>
      </nav>

      <div className="rail-foot">
        <span className="rail-pct">{overallPct}%</span>
        <button type="button" title="Exportar progresso" onClick={downloadBackup}>
          <Download className="w-3.5 h-3.5" />
        </button>
        <button type="button" title="Importar progresso" onClick={() => fileInputRef.current?.click()}>
          <Upload className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          title="Zerar progresso deste navegador"
          onClick={() => {
            if (window.confirm('Zerar o progresso salvo neste navegador?')) onReset();
          }}
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json"
          className="hidden"
          onChange={importFile}
        />
        {feedback && <small>{feedback}</small>}
      </div>
    </aside>
  );
};
