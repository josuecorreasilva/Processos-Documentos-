import React, { useState } from 'react';
import {
  AlertTriangle,
  Copy,
  Check,
  CheckCircle2,
  Circle,
  Users,
  Calculator,
  Calendar,
  ExternalLink,
} from 'lucide-react';
import {
  ACTION_CHECKLIST,
  BANCA_EXAMINADORA,
  EDITAL_INFO,
  EMAIL_CONSULTA_TEMPLATE,
} from '../data';

interface ActionPlanViewProps {
  checklist: Record<string, boolean>;
  onToggleChecklist: (id: string) => void;
}

export const ActionPlanView: React.FC<ActionPlanViewProps> = ({
  checklist,
  onToggleChecklist,
}) => {
  const [copied, setCopied] = useState(false);

  // Interactive Titles Calculator state
  const [titulacao, setTitulacao] = useState<'mestrado' | 'doutorado'>('mestrado');
  const [semestresDocencia, setSemestresDocencia] = useState(2);
  const [artigos, setArtigos] = useState(3);
  const [extensaoEventos, setExtensaoEventos] = useState(4);

  const scoreIO = Number(
    Math.min(
      10,
      (titulacao === 'doutorado' ? 4.0 : 3.0) +
        Math.min(2.5, semestresDocencia * 0.5) +
        Math.min(2.5, artigos * 0.5) +
        Math.min(1.0, extensaoEventos * 0.25),
    ).toFixed(2),
  );

  const scoreCOEPEA = Number(
    Math.min(
      10,
      (titulacao === 'doutorado' ? 3.5 : 2.0) +
        Math.min(2.5, semestresDocencia * 0.5) +
        Math.min(2.5, artigos * 0.5) +
        Math.min(1.5, extensaoEventos * 0.25),
    ).toFixed(2),
  );

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(EMAIL_CONSULTA_TEMPLATE);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const phases: Array<'Urgente' | 'Inscrição & Títulos' | 'Prova Didática'> = [
    'Urgente',
    'Inscrição & Títulos',
    'Prova Didática',
  ];

  const doneCount = ACTION_CHECKLIST.filter((a) => checklist[a.id]).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="text-xs font-mono font-bold uppercase tracking-wider text-teal-400">
          {EDITAL_INFO.editalNumero} · Processo {EDITAL_INFO.processo}
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-0.5">
          Centro Estratégico — Edital, Banca & Exame de Títulos
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          {EDITAL_INFO.unidade} · {EDITAL_INFO.regime} · {EDITAL_INFO.remuneracao}
        </p>
      </div>

      {/* Key Dates Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'Inscrições', value: EDITAL_INFO.inscricoes, accent: 'text-teal-300' },
          { label: 'Isenção CadÚnico', value: EDITAL_INFO.isencao, accent: 'text-amber-300' },
          { label: 'Taxa de Inscrição', value: EDITAL_INFO.taxa, accent: 'text-sky-300' },
          { label: 'Contato IO/FURG', value: EDITAL_INFO.contatoIO, accent: 'text-emerald-300' },
        ].map((item, idx) => (
          <div key={idx} className="p-3.5 rounded-xl bg-[#11192B] border border-slate-800/90">
            <div className="text-[11px] font-mono text-slate-400 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-500" />
              {item.label}
            </div>
            <div className={`text-xs font-bold mt-1.5 ${item.accent}`}>{item.value}</div>
          </div>
        ))}
      </div>

      {/* CRITICAL ELIGIBILITY ALERT + COPY EMAIL */}
      <div className="p-5 rounded-2xl bg-gradient-to-br from-amber-500/15 via-[#171620] to-[#11192B] border border-amber-500/40 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3 max-w-3xl">
            <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-300 shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-amber-200 uppercase tracking-wide">
                Alerta Crítico de Habilitação — Item 1.2 do Edital nº 21/2026
              </h2>
              <p className="text-sm text-slate-200 mt-1 leading-relaxed">
                O Mestrado em Ciências Ambientais atende literalmente, mas a graduação em{' '}
                <strong className="text-white">Tecnologia em Saneamento Ambiental</strong> não está listada nominalmente (embora compartilhe o mesmo Eixo Tecnológico <em>"Ambiente e Saúde"</em> do CNCST/MEC). Envie a consulta formal abaixo por escrito para{' '}
                <span className="font-mono text-amber-200">docadm@furg.br</span> e PROGEP/FURG antes de 07/12/2026.
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleCopyEmail}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copied ? 'E-mail Copiado!' : 'Copiar Modelo de E-mail'}
            </button>
            <a
              href={EDITAL_INFO.portal}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700"
            >
              Portal PROGEP
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        <pre className="p-4 rounded-xl bg-[#0A0F1B]/90 border border-slate-800 text-xs text-slate-300 whitespace-pre-wrap font-sans leading-relaxed max-h-56 overflow-y-auto">
          {EMAIL_CONSULTA_TEMPLATE}
        </pre>
      </div>

      {/* Checklist + Interactive Titles Simulator */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Action Checklist */}
        <div className="xl:col-span-7 p-5 rounded-2xl bg-[#11192B] border border-slate-800/90 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-white">Checklist Operacional do Certame</h2>
              <p className="text-xs text-slate-400">
                Controle passo a passo de inscrição, 4 PDFs obrigatórios (máx. 50 MB cada) e preparação da banca
              </p>
            </div>
            <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-teal-500/15 text-teal-300 border border-teal-500/30">
              {doneCount}/{ACTION_CHECKLIST.length}
            </span>
          </div>

          {phases.map((phase) => (
            <div key={phase} className="space-y-2">
              <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-slate-400 pt-1">
                {phase}
              </div>
              {ACTION_CHECKLIST.filter((i) => i.phase === phase).map((item) => {
                const checked = Boolean(checklist[item.id]);
                return (
                  <button
                    key={item.id}
                    onClick={() => onToggleChecklist(item.id)}
                    className={`w-full text-left p-3.5 rounded-xl border transition flex items-start gap-3 cursor-pointer ${
                      checked
                        ? 'bg-emerald-950/20 border-emerald-500/35'
                        : item.critical
                        ? 'bg-amber-950/20 border-amber-500/35 hover:border-amber-400/60'
                        : 'bg-[#0B1221] border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    {checked ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <Circle className="w-5 h-5 text-slate-500 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <div
                        className={`text-sm font-semibold ${
                          checked ? 'text-emerald-200 line-through opacity-80' : 'text-white'
                        }`}
                      >
                        {item.title}
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">{item.detail}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        {/* Interactive Titles Calculator */}
        <div className="xl:col-span-5 p-5 rounded-2xl bg-[#11192B] border border-slate-800/90 space-y-4">
          <div className="flex items-center gap-2">
            <Calculator className="w-4 h-4 text-teal-400" />
            <h2 className="text-sm font-bold text-white">Simulador — Exame de Títulos (Peso 5)</h2>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Compare sua estimativa nos dois referenciais normativos (há divergência documentada entre a Tabela IO <span className="font-mono text-slate-300">018367.pdf</span> e o Art. 24 da Res. COEPEA 310/2025 para o peso do Mestrado).
          </p>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3.5 rounded-xl bg-teal-950/40 border border-teal-500/35 text-center">
              <div className="text-[10px] font-mono uppercase text-teal-300">Tabela IO (018367)</div>
              <div className="text-2xl font-mono font-extrabold text-white mt-1">{scoreIO}</div>
              <div className="text-[10px] text-slate-400">de 10,0 pontos</div>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-900/90 border border-amber-500/35 text-center">
              <div className="text-[10px] font-mono uppercase text-amber-300">Res. COEPEA 310</div>
              <div className="text-2xl font-mono font-extrabold text-white mt-1">{scoreCOEPEA}</div>
              <div className="text-[10px] text-slate-400">de 10,0 pontos</div>
            </div>
          </div>

          <div className="space-y-3 pt-1">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                Maior Titulação Concluída
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(['mestrado', 'doutorado'] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setTitulacao(t)}
                    className={`py-2 rounded-lg text-xs font-bold capitalize border transition cursor-pointer ${
                      titulacao === t
                        ? 'bg-teal-500/20 text-teal-200 border-teal-400'
                        : 'bg-[#0B1221] text-slate-400 border-slate-800'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-300">Semestres de docência / monitoria</span>
                <span className="font-mono text-teal-300 font-bold">{semestresDocencia}</span>
              </div>
              <input
                type="range"
                min={0}
                max={8}
                value={semestresDocencia}
                onChange={(e) => setSemestresDocencia(Number(e.target.value))}
                className="w-full accent-teal-400 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-300">Artigos / capítulos / produção científica</span>
                <span className="font-mono text-teal-300 font-bold">{artigos}</span>
              </div>
              <input
                type="range"
                min={0}
                max={10}
                value={artigos}
                onChange={(e) => setArtigos(Number(e.target.value))}
                className="w-full accent-teal-400 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-300">Projetos de extensão, eventos e cursos</span>
                <span className="font-mono text-teal-300 font-bold">{extensaoEventos}</span>
              </div>
              <input
                type="range"
                min={0}
                max={10}
                value={extensaoEventos}
                onChange={(e) => setExtensaoEventos(Number(e.target.value))}
                className="w-full accent-teal-400 cursor-pointer"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Banca Examinadora Profiles */}
      <div className="p-5 rounded-2xl bg-[#11192B] border border-slate-800/90 space-y-4">
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-amber-400" />
          <h2 className="text-sm font-bold text-white">
            Radiografia da Banca Examinadora (Portaria nº 3876/2026 — IO/FURG)
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {BANCA_EXAMINADORA.map((member, idx) => (
            <div
              key={idx}
              className="p-4 rounded-xl bg-[#0B1221] border border-slate-800 space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-sm font-bold text-white">{member.name}</div>
                  <div className="text-xs text-teal-400 font-medium">{member.role}</div>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-400">
                  IO/FURG
                </span>
              </div>
              <div className="text-xs text-slate-300">
                <strong className="text-slate-200">Áreas:</strong> {member.focus}
              </div>
              <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/25 text-xs text-amber-200/95 leading-relaxed">
                <strong>Estratégia na aula:</strong> {member.tip}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
