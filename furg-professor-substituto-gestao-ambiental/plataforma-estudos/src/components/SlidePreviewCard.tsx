import React from 'react';
import type { SlideSpec, StudyTopic } from '../types';
import { Mic, Sparkles } from 'lucide-react';

interface SlidePreviewCardProps {
  topic: StudyTopic;
  slide: SlideSpec;
  slideIndex: number;
  totalSlides: number;
  showNotes?: boolean;
  compact?: boolean;
}

export const SlidePreviewCard: React.FC<SlidePreviewCardProps> = ({
  topic,
  slide,
  slideIndex,
  totalSlides,
  showNotes = true,
  compact = false,
}) => {
  const { theme } = topic;

  const renderBulletText = (item: [string, string] | string) => {
    if (Array.isArray(item)) {
      return (
        <span>
          <strong className="font-semibold text-white">{item[0]}</strong>{' '}
          <span className="text-slate-300">{item[1]}</span>
        </span>
      );
    }
    return <span className="text-slate-200">{item}</span>;
  };

  const colsList = slide.cols ?? slide.columns ?? [];
  const refsList = slide.references ?? slide.refs ?? [];

  return (
    <div className="space-y-3">
      {/* 16:9 Thematic Slide Frame matching each Point's custom PPTX identity */}
      <div
        className="relative rounded-2xl overflow-hidden border border-slate-700/80 shadow-2xl shadow-black/50 bg-[#0E1626]"
        style={
          slide.kind === 'cover'
            ? {
                background: `linear-gradient(135deg, ${theme.primaryHex} 0%, ${theme.secondaryDarkHex} 100%)`,
              }
            : undefined
        }
      >
        {/* Top Thematic Accent Strip */}
        <div
          className="h-1.5 w-full"
          style={{
            background: `linear-gradient(90deg, ${theme.primaryHex} 0%, ${theme.secondaryHex} 55%, ${theme.accentHex} 100%)`,
          }}
        />

        {slide.kind === 'cover' ? (
          <div className={`grid grid-cols-1 md:grid-cols-[1.55fr_1fr] ${compact ? 'min-h-[320px]' : 'min-h-[430px]'}`}>
            <div className={compact ? 'p-5 flex flex-col justify-between' : 'p-6 sm:p-8 flex flex-col justify-between'}>
              <div className="space-y-3">
                <div
                  className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-widest px-3 py-1 rounded-full text-white font-bold"
                  style={{
                    backgroundColor: `${theme.secondaryHex}cc`,
                    border: `1px solid ${theme.accentHex}88`,
                  }}
                >
                  <Sparkles className="w-3 h-3" style={{ color: theme.accentHex }} />
                  Ponto {String(topic.number).padStart(2, '0')} · {theme.themeName}
                </div>
                <div className="text-[11px] font-mono font-bold uppercase tracking-wider" style={{ color: theme.accentHex }}>
                  FURG · Instituto de Oceanografia · Prova Didática (Edital nº 21/2026)
                </div>
                <h3 className="text-xl sm:text-2xl font-extrabold text-white leading-snug">
                  {topic.title}
                </h3>
                <div className="w-24 h-1 rounded-full" style={{ backgroundColor: theme.accentHex }} />
              </div>

              <div className="mt-6 pt-4 border-t border-white/15 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <div className="text-sm font-bold text-white">Candidata: Júlia Celestino Luçardo</div>
                  <div className="text-xs text-slate-200/85 mt-0.5">
                    Tecnóloga em Saneamento Ambiental · Me. em Ciências Ambientais · Doutoranda PPG MACSA/UFPel
                  </div>
                  <div className="text-xs mt-1 font-semibold" style={{ color: theme.accentHex }}>
                    Disciplina(s): {topic.disciplina}
                  </div>
                </div>
                <div className="text-right text-[11px] font-mono text-slate-300/85">
                  <div>Rio Grande – RS · 45 min</div>
                  <div>{topic.pptxFilename}</div>
                </div>
              </div>
            </div>

            {/* Bespoke Editorial Illustration Panel */}
            <div
              className="relative min-h-[220px] md:min-h-full overflow-hidden border-t-2 md:border-t-0 md:border-l-4"
              style={{ borderColor: theme.accentHex }}
            >
              <img
                src={theme.illustrationUrl}
                alt={`Ilustração editorial — ${theme.themeName}`}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/65 to-transparent flex items-end justify-end p-3">
                <span className="text-[10px] font-mono uppercase tracking-wider text-white/90 bg-black/45 px-2 py-0.5 rounded backdrop-blur-xs">
                  Identidade Visual · {theme.themeName}
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className={compact ? 'p-5 min-h-[320px] flex flex-col' : 'p-6 sm:p-8 min-h-[430px] flex flex-col'}>
            {/* Slide Header */}
            <div className="mb-4 pb-3 border-b border-slate-800 flex items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  {slide.section && (
                    <span
                      className="text-[11px] font-mono font-bold uppercase tracking-widest"
                      style={{ color: theme.accentHex }}
                    >
                      {slide.section}
                    </span>
                  )}
                  <span
                    className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full text-white/90"
                    style={{ backgroundColor: `${theme.secondaryHex}55`, border: `1px solid ${theme.secondaryHex}` }}
                  >
                    {theme.themeName}
                  </span>
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-white mt-1 leading-snug">
                  {slide.title}
                </h3>
              </div>
              <span
                className="font-mono text-xs px-2.5 py-0.5 rounded text-white font-bold shrink-0"
                style={{ backgroundColor: theme.secondaryDarkHex, border: `1px solid ${theme.secondaryHex}` }}
              >
                {slideIndex + 1} / {totalSlides}
              </span>
            </div>

            {/* Slide Body by Layout Kind */}
            <div className="flex-1">
              {slide.kind === 'diagram_visual' && (
                <div className="space-y-3">
                  <div
                    className="rounded-xl overflow-hidden bg-white p-2 sm:p-3 border-t-4 shadow-lg"
                    style={{ borderColor: theme.secondaryHex }}
                  >
                    <img
                      src={theme.diagramUrl}
                      alt={slide.title ?? `Diagrama científico — Ponto ${topic.number}`}
                      className="w-full h-auto max-h-[360px] object-contain mx-auto"
                    />
                  </div>
                  {slide.caption && (
                    <div
                      className="p-3 rounded-xl text-xs sm:text-sm font-medium text-slate-100 border-l-4"
                      style={{
                        backgroundColor: `${theme.primaryHex}cc`,
                        borderColor: theme.accentHex,
                      }}
                    >
                      {slide.caption}
                    </div>
                  )}
                </div>
              )}

              {slide.kind === 'objectives' && (
                <div className="space-y-4">
                  <div
                    className="p-4 rounded-xl border"
                    style={{ backgroundColor: `${theme.primaryHex}dd`, borderColor: `${theme.secondaryHex}80` }}
                  >
                    <div
                      className="text-[10px] font-mono font-bold uppercase tracking-wider mb-1"
                      style={{ color: theme.accentHex }}
                    >
                      Objetivo Geral
                    </div>
                    <p className="text-sm text-slate-100 leading-relaxed">{slide.general}</p>
                  </div>
                  <div>
                    <div
                      className="text-[10px] font-mono font-bold uppercase tracking-wider mb-2"
                      style={{ color: theme.accentHex }}
                    >
                      Objetivos Específicos
                    </div>
                    <ol className="space-y-2">
                      {slide.specifics?.map((s, idx) => (
                        <li key={idx} className="flex gap-2.5 text-sm text-slate-200">
                          <span
                            className="font-mono text-xs font-bold text-white w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5"
                            style={{ backgroundColor: theme.secondaryHex }}
                          >
                            {idx + 1}
                          </span>
                          <span>{s}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                  {slide.roadmap && (
                    <div
                      className="p-3 rounded-lg border-l-4 text-xs text-slate-100 font-medium"
                      style={{ backgroundColor: `${theme.secondaryDarkHex}66`, borderColor: theme.accentHex }}
                    >
                      <span
                        className="text-[10px] font-mono uppercase tracking-wider block mb-0.5"
                        style={{ color: theme.accentHex }}
                      >
                        Roteiro da Aula (45 min)
                      </span>
                      {slide.roadmap}
                    </div>
                  )}
                </div>
              )}

              {slide.kind === 'callout_bullets' && (
                <div className="space-y-4">
                  {slide.callout_text && (
                    <div
                      className="p-3.5 rounded-xl border-l-4 border border-slate-700/60"
                      style={{ backgroundColor: `${theme.primaryHex}cc`, borderLeftColor: theme.accentHex }}
                    >
                      <div
                        className="text-[10px] font-mono font-bold uppercase tracking-wider mb-1"
                        style={{ color: theme.accentHex }}
                      >
                        {slide.callout_label ?? 'Destaque'}
                      </div>
                      <p className="text-sm font-semibold text-white">{slide.callout_text}</p>
                    </div>
                  )}
                  <ul className="space-y-2.5">
                    {slide.bullets?.map((b, idx) => (
                      <li key={idx} className="flex gap-2.5 text-sm leading-relaxed">
                        <span
                          className="w-1.5 h-1.5 rounded-full mt-2 shrink-0"
                          style={{ backgroundColor: theme.accentHex }}
                        />
                        <div>{renderBulletText(b)}</div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {slide.kind === 'two_cols_contrast' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-700/80">
                    <div
                      className="text-xs font-bold uppercase tracking-wider pb-2 mb-2.5 border-b border-slate-700 text-white"
                      style={{ borderBottomColor: `${theme.secondaryHex}88` }}
                    >
                      {slide.left_title}
                    </div>
                    <ul className="space-y-2 text-sm text-slate-300">
                      {slide.left_items?.map((item, idx) => (
                        <li key={idx} className="flex gap-2">
                          <span style={{ color: theme.secondaryHex }}>▸</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div
                    className="p-4 rounded-xl border"
                    style={{ backgroundColor: `${theme.primaryHex}cc`, borderColor: `${theme.accentHex}70` }}
                  >
                    <div
                      className="text-xs font-bold uppercase tracking-wider pb-2 mb-2.5 border-b"
                      style={{ color: theme.accentHex, borderBottomColor: `${theme.accentHex}44` }}
                    >
                      {slide.right_title}
                    </div>
                    <ul className="space-y-2 text-sm text-slate-100">
                      {slide.right_items?.map((item, idx) => (
                        <li key={idx} className="flex gap-2">
                          <span style={{ color: theme.accentHex }}>▸</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {slide.kind === 'horizontal_bands' && (
                <div className="space-y-2.5">
                  {slide.rows?.map((row, idx) => {
                    const isLast = idx === (slide.rows?.length ?? 0) - 1 && slide.highlight_last;
                    return (
                      <div
                        key={idx}
                        className="grid grid-cols-1 sm:grid-cols-[200px_1fr] rounded-xl overflow-hidden border border-slate-700/70"
                      >
                        <div
                          className="px-3.5 py-2.5 text-xs font-bold uppercase tracking-wide flex items-center"
                          style={{
                            backgroundColor: isLast ? theme.primaryHex : theme.secondaryDarkHex,
                            color: isLast ? theme.accentHex : '#FFFFFF',
                          }}
                        >
                          {row[0]}
                        </div>
                        <div className="px-4 py-2.5 text-sm text-slate-200 bg-slate-900/70 flex items-center">
                          {row[1]}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {slide.kind === 'bullets_kpi' && (
                <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-4">
                  <ul className="space-y-2.5">
                    {slide.bullets?.map((b, idx) => (
                      <li key={idx} className="flex gap-2.5 text-sm leading-relaxed">
                        <span
                          className="w-1.5 h-1.5 rounded-full mt-2 shrink-0"
                          style={{ backgroundColor: theme.accentHex }}
                        />
                        <div>{renderBulletText(b)}</div>
                      </li>
                    ))}
                  </ul>
                  <div
                    className="p-4 rounded-xl border-t-4 border border-slate-700/70 flex flex-col justify-between"
                    style={{
                      background: `linear-gradient(180deg, ${theme.primaryHex}dd 0%, #0E1626 100%)`,
                      borderTopColor: theme.accentHex,
                    }}
                  >
                    <div>
                      <div
                        className="text-[10px] font-mono uppercase tracking-wider font-bold"
                        style={{ color: theme.accentHex }}
                      >
                        {slide.kpi_label}
                      </div>
                      <div className="text-2xl font-extrabold text-white font-mono mt-1.5 leading-tight">
                        {slide.kpi_value}
                      </div>
                      {(slide.kpi_sub ?? slide.kpi_caption) && (
                        <p className="text-xs text-slate-200 mt-2 leading-relaxed">
                          {slide.kpi_sub ?? slide.kpi_caption}
                        </p>
                      )}
                    </div>
                    {(slide.kpi_source || slide.kpi_note) && (
                      <div className="mt-3 pt-3 border-t border-white/15 space-y-1">
                        {slide.kpi_source && (
                          <div className="text-xs font-bold" style={{ color: theme.accentHex }}>
                            {slide.kpi_source}
                          </div>
                        )}
                        {slide.kpi_note && (
                          <p className="text-[11px] text-slate-300 leading-relaxed">{slide.kpi_note}</p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {slide.kind === 'four_cards_header' && (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {slide.cards?.map((card, idx) => {
                      const isLast = idx === (slide.cards?.length ?? 0) - 1;
                      return (
                        <div
                          key={idx}
                          className="rounded-xl overflow-hidden border border-slate-700/80 bg-slate-900/70 flex flex-col"
                        >
                          <div
                            className="px-3 py-2 text-xs font-bold"
                            style={{
                              backgroundColor: isLast ? theme.primaryHex : theme.secondaryHex,
                              color: isLast ? theme.accentHex : '#FFFFFF',
                            }}
                          >
                            {card.header}
                          </div>
                          <ul className="p-3 space-y-1.5 text-xs text-slate-300 flex-1">
                            {card.items.map((it, i) => (
                              <li key={i} className="flex gap-1.5">
                                <span style={{ color: theme.accentHex }}>•</span>
                                <span>{it}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      );
                    })}
                  </div>
                  {slide.footer_note && (
                    <div
                      className="p-3 rounded-lg bg-slate-900/90 border-l-4 text-xs font-semibold text-slate-100"
                      style={{ borderColor: theme.accentHex }}
                    >
                      {slide.footer_note}
                    </div>
                  )}
                </div>
              )}

              {slide.kind === 'four_cols' && (
                <div
                  className={`grid grid-cols-1 sm:grid-cols-2 ${
                    colsList.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-4'
                  } gap-3`}
                >
                  {colsList.map((col, idx) => {
                    const isDark =
                      ('dark' in col && col.dark) ||
                      ('highlight' in col && col.highlight) ||
                      idx === colsList.length - 1;
                    return (
                      <div
                        key={idx}
                        className="p-3.5 rounded-xl border border-slate-700/80 border-t-4"
                        style={{
                          backgroundColor: isDark ? `${theme.primaryHex}dd` : 'rgba(15, 23, 42, 0.75)',
                          borderTopColor: isDark ? theme.accentHex : theme.secondaryHex,
                        }}
                      >
                        <div
                          className="text-xs font-bold mb-2 pb-1.5 border-b border-white/10"
                          style={{ color: isDark ? theme.accentHex : '#FFFFFF' }}
                        >
                          {col.title}
                        </div>
                        <ul className="space-y-1.5 text-xs text-slate-200">
                          {col.items.map((it, i) => (
                            <li key={i} className="flex gap-1.5">
                              <span style={{ color: isDark ? theme.accentHex : theme.secondaryHex }}>•</span>
                              <span>{it}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  })}
                </div>
              )}

              {slide.kind === 'table_slide' && (
                <div className="space-y-2.5 overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr style={{ backgroundColor: theme.primaryHex }} className="text-white">
                        {slide.headers?.map((h, i) => (
                          <th key={i} className="p-2.5 font-bold border border-slate-700/80">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {slide.rows?.map((r, rIdx) => (
                        <tr
                          key={rIdx}
                          className={rIdx % 2 === 0 ? 'bg-slate-900/70' : 'bg-slate-900/40'}
                        >
                          {r.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              className={`p-2.5 border border-slate-800 ${
                                cIdx === 0 ? 'font-semibold text-white' : 'text-slate-300'
                              }`}
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {slide.caption && (
                    <p className="text-[11px] italic text-slate-400">{slide.caption}</p>
                  )}
                </div>
              )}

              {slide.kind === 'case_activity' && (
                <div className="grid grid-cols-1 lg:grid-cols-[1.25fr_1fr] gap-4">
                  <div className="rounded-xl overflow-hidden border border-slate-700/80 bg-slate-900/75">
                    <div
                      className="px-4 py-2 text-xs font-bold uppercase tracking-wider text-white"
                      style={{ backgroundColor: theme.secondaryHex }}
                    >
                      {slide.case_header}
                    </div>
                    <ul className="p-4 space-y-2 text-sm text-slate-200">
                      {slide.case_items?.map((it, i) => (
                        <li key={i} className="flex gap-2">
                          <span style={{ color: theme.accentHex }}>▸</span>
                          <span>{it}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div
                    className="rounded-xl overflow-hidden border flex flex-col justify-between"
                    style={{ backgroundColor: `${theme.primaryHex}dd`, borderColor: `${theme.accentHex}55` }}
                  >
                    <div>
                      <div
                        className="px-4 py-2 text-xs font-bold uppercase tracking-wider"
                        style={{ backgroundColor: theme.secondaryDarkHex, color: theme.accentHex }}
                      >
                        {slide.activity_header}
                      </div>
                      <ul className="p-4 space-y-2 text-sm text-slate-100">
                        {slide.activity_items?.map((it, i) => (
                          <li key={i} className="flex gap-2">
                            <span style={{ color: theme.accentHex }}>▸</span>
                            <span>{it}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    {slide.eval_note && (
                      <div
                        className="m-3 p-2.5 rounded-lg text-xs text-slate-100 border"
                        style={{ backgroundColor: `${theme.secondaryDarkHex}cc`, borderColor: `${theme.secondaryHex}` }}
                      >
                        {slide.eval_note}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {slide.kind === 'refs_closing' && (
                <div className="grid grid-cols-1 lg:grid-cols-[1fr_210px] gap-4">
                  <div className="space-y-3">
                    {slide.takeaways && slide.takeaways.length > 0 && (
                      <div
                        className="p-3.5 rounded-xl border"
                        style={{ backgroundColor: `${theme.primaryHex}dd`, borderColor: `${theme.accentHex}66` }}
                      >
                        <div
                          className="text-[10px] font-mono font-bold uppercase tracking-wider mb-1.5"
                          style={{ color: theme.accentHex }}
                        >
                          Síntese Final · Mensagens-Chave
                        </div>
                        <ul className="space-y-1 text-xs text-slate-100 leading-relaxed">
                          {slide.takeaways.map((tk, idx) => (
                            <li key={idx} className="flex gap-2">
                              <span style={{ color: theme.accentHex }}>▪</span>
                              <span>{tk}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    <ul className="space-y-1.5 text-xs text-slate-300 leading-relaxed">
                      {refsList.map((ref, idx) => (
                        <li key={idx} className="flex gap-2">
                          <span className="font-mono" style={{ color: theme.accentHex }}>
                            [{idx + 1}]
                          </span>
                          <span>{ref}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Framed Visual Closing Anchor */}
                  <div
                    className="rounded-xl overflow-hidden border flex flex-col bg-slate-900/80"
                    style={{ borderColor: `${theme.accentHex}66` }}
                  >
                    <img
                      src={theme.illustrationUrl}
                      alt={theme.themeName}
                      className="w-full h-40 object-cover"
                    />
                    <div
                      className="p-3 text-center flex-1 flex flex-col justify-center"
                      style={{ backgroundColor: theme.primaryHex }}
                    >
                      <div className="text-xs font-bold text-white">Obrigada pela atenção!</div>
                      <div className="text-[11px] mt-1 font-mono" style={{ color: theme.accentHex }}>
                        Ponto {String(topic.number).padStart(2, '0')} · IO/FURG
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Slide Footer */}
            <div className="mt-4 pt-2.5 border-t border-slate-800/90 flex items-center justify-between text-[11px] text-slate-400 font-mono">
              <span>
                IO/FURG · Ponto {String(topic.number).padStart(2, '0')} · {theme.themeName}
              </span>
              <span>{topic.pptxFilename}</span>
            </div>
          </div>
        )}
      </div>

      {/* Speaker Notes Panel */}
      {showNotes && slide.notes && (
        <div
          className="p-4 rounded-xl bg-[#11192B] border flex gap-3 items-start"
          style={{ borderColor: `${theme.accentHex}44` }}
        >
          <div
            className="p-2 rounded-lg shrink-0"
            style={{ backgroundColor: `${theme.accentHex}22`, color: theme.accentHex }}
          >
            <Mic className="w-4 h-4" />
          </div>
          <div>
            <div
              className="text-[11px] font-mono font-bold uppercase tracking-wider mb-0.5"
              style={{ color: theme.accentHex }}
            >
              Roteiro de Fala & Cronometragem (Notas do Apresentador)
            </div>
            <p className="text-sm text-slate-200 leading-relaxed">{slide.notes}</p>
          </div>
        </div>
      )}
    </div>
  );
};
